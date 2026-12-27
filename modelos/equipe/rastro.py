"""Mede cada agente com OpenTelemetry.

Sempre: uma linha por agente em rastros.jsonl, com tempo e tokens, sem nenhum texto do trabalho.
Se OTEL_EXPORTER_OTLP_ENDPOINT existir no .env: envia as mesmas medidas a esse endereço.
Se o LangChain já envia direto ao LangSmith (LANGSMITH_TRACING=true): não envia, para o agente não aparecer duas vezes.
Se RASTRO_TEXTO=true: envia também o que cada agente leu e escreveu.
"""

import contextlib
import functools
import json
import os
import sys
from datetime import datetime
from pathlib import Path

from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, SimpleSpanProcessor, SpanExporter, SpanExportResult

ARQUIVO = Path(os.environ.get("RASTROS", Path(__file__).resolve().parent / "rastros.jsonl"))
TEXTO = os.environ.get("RASTRO_TEXTO") == "true"
MODELO = os.environ.get("MODELO", "claude-sonnet-5-6")


class EmArquivo(SpanExporter):
    """Guarda as medidas neste computador. Nenhum texto entra aqui."""

    def export(self, spans):
        with ARQUIVO.open("a", encoding="utf-8") as arquivo:
            for s in spans:
                if "equipe.papel" in s.attributes:
                    arquivo.write(json.dumps({
                        "quando": datetime.fromtimestamp(s.start_time / 1e9).isoformat(timespec="seconds"),
                        "trabalho": s.attributes["equipe.trabalho"], "papel": s.attributes["equipe.papel"],
                        "segundos": round((s.end_time - s.start_time) / 1e9, 1),
                        "entrada": s.attributes.get("gen_ai.usage.input_tokens", 0),
                        "saida": s.attributes.get("gen_ai.usage.output_tokens", 0),
                        "erro": s.attributes.get("error.type", ""),
                    }, ensure_ascii=False) + "\n")
        return SpanExportResult.SUCCESS


fornecedor = TracerProvider(resource=Resource.create({"service.name": "equipe"}))
fornecedor.add_span_processor(SimpleSpanProcessor(EmArquivo()))
DIRETO = os.environ.get("LANGSMITH_TRACING") == "true" and os.environ.get("LANGSMITH_TRACING_MODE") != "otel"
if os.environ.get("OTEL_EXPORTER_OTLP_ENDPOINT") and not DIRETO:
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
    fornecedor.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))
rastreador = fornecedor.get_tracer("equipe")
programa = Path(sys.argv[0]).stem
PADRAO = "prova" if programa.startswith("agente") else (sys.argv[1:2] or [programa])[0]  # implantar, po-novo...
atual = {"nome": PADRAO, "contexto": None}


@contextlib.contextmanager
def trabalho(nome):
    """Junta em um só rastro todos os agentes que rodarem aqui dentro."""
    with rastreador.start_as_current_span(nome) as span:
        atual.update(nome=nome, contexto=trace.set_span_in_context(span))
        try:
            yield
        finally:
            atual.update(nome=PADRAO, contexto=None)


def medir(trabalhar):
    """Etiqueta para a função que chama o agente: abre um trecho, cronometra e anota se deu erro."""
    @functools.wraps(trabalhar)
    def medida(nome, mensagem, *args, **opcoes):
        with rastreador.start_as_current_span(f"invoke_agent {nome}", context=atual["contexto"]) as span:
            span.set_attributes({"equipe.papel": nome, "equipe.trabalho": atual["nome"],
                                 "langsmith.span.kind": "llm", "gen_ai.operation.name": "invoke_agent",
                                 "gen_ai.agent.name": nome, "gen_ai.system": "anthropic", "gen_ai.request.model": MODELO})
            if TEXTO:  # antes de chamar: se der erro, a entrada já está guardada
                span.set_attributes({"gen_ai.prompt.0.role": "user", "gen_ai.prompt.0.content": mensagem})
            try:
                resposta = trabalhar(nome, mensagem, *args, **opcoes)
            except Exception as erro:
                span.set_attribute("error.type", type(erro).__name__)
                raise
            if TEXTO:
                texto = resposta if isinstance(resposta, str) else resposta.model_dump_json()
                span.set_attributes({"gen_ai.completion.0.role": "assistant", "gen_ai.completion.0.content": texto})
            return resposta
    return medida


def anotar(entrada, saida):
    """Quantos tokens o agente leu e escreveu, somando todas as idas e voltas."""
    trace.get_current_span().set_attributes({"gen_ai.usage.input_tokens": entrada, "gen_ai.usage.output_tokens": saida})
