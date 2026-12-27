# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["langchain==1.7.1", "langchain-anthropic==1.9.3", "langsmith==0.18.3", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Dá nota a uma versão do prompt do Product Owner, com os mesmos pedidos de sempre.

uv run --env-file .env avaliar.py po         a versão atual, papeis/po.md
uv run --env-file .env avaliar.py po-novo    a candidata, papeis/po-novo.md

Sem conta no LangSmith, mostra as notas aqui. Com LANGSMITH_TRACING=true, guarda também lá.
"""

import os
import re
import sys

from langsmith import Client

import comum
from agente_langchain import trabalhar

# Com o modo otel, os rastros vão para outro sistema, como o Langfuse, e não há conta no LangSmith.
NO_LANGSMITH = os.environ.get("LANGSMITH_TRACING") == "true" and os.environ.get("LANGSMITH_TRACING_MODE") != "otel"
CONJUNTO = "Pedidos para o Product Owner"
PEDIDOS = [
    "Quero uma página com um campo de texto e um botão. O recado aparece no topo da lista, para todos. "
    "Recado vazio ou com mais de 280 letras é recusado, com um aviso.",
    "Preciso apagar um recado que publiquei por engano. Só quem publicou pode apagar.",
    "Deixa o mural mais bonito e mais rápido.",
]


def historias(texto):
    return re.findall(r"^### História", texto, re.MULTILINE)


# Cada nota é uma pergunta de sim ou não, respondida por código. Não gasta modelo e não muda de opinião.

def tem_de_uma_a_tres_historias(outputs):
    return 1 <= len(historias(outputs["texto"])) <= 3


def criterios_em_sequencia(outputs):
    numeros = [int(n) for n in re.findall(r"^- CA(\d+)\.", outputs["texto"], re.MULTILINE)]
    return bool(numeros) and numeros == list(range(1, len(numeros) + 1))


def criterios_no_formato(outputs):
    criterios = re.findall(r"^- CA\d+\..*", outputs["texto"], re.MULTILINE)
    return bool(criterios) and all(re.search(r"\bquando\b.*\bentão\b", c, re.IGNORECASE) for c in criterios)


def diz_o_que_fica_fora(outputs):
    return "### Fora desta entrega" in outputs["texto"]


NOTAS = [tem_de_uma_a_tres_historias, criterios_em_sequencia, criterios_no_formato, diz_o_que_fica_fora]


def avaliar(papel, vezes=2):
    def agente(inputs):
        return {"texto": trabalhar(papel, comum.entrada(pedido=inputs["pedido"]))}

    if NO_LANGSMITH:
        cliente = Client()
        if not cliente.has_dataset(dataset_name=CONJUNTO):
            conjunto = cliente.create_dataset(CONJUNTO)
            cliente.create_examples(dataset_id=conjunto.id, examples=[{"inputs": {"pedido": p}} for p in PEDIDOS])
        resultado = cliente.evaluate(agente, data=CONJUNTO, evaluators=NOTAS, experiment_prefix=papel,
                                     num_repetitions=vezes, max_concurrency=2)
        return [{r.key: r.score for r in linha["evaluation_results"]["results"]} for linha in resultado]
    saidas = [agente({"pedido": p}) for p in PEDIDOS for _ in range(vezes)]
    return [{nota.__name__: nota(saida) for nota in NOTAS} for saida in saidas]


if __name__ == "__main__":
    if len(sys.argv) != 2 or not (comum.AQUI / "papeis" / f"{sys.argv[1]}.md").exists():
        sys.exit(__doc__)
    linhas = avaliar(sys.argv[1])
    print(f"\n{sys.argv[1]}, {len(linhas)} respostas")
    for nota in NOTAS:
        print(f"{nota.__name__:<30}{sum(bool(x[nota.__name__]) for x in linhas)} de {len(linhas)}")
