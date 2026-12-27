# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["crewai[anthropic]==1.15.55", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Um agente com CrewAI que usa o servidor MCP do mural.

uv run --env-file .env mcp_crewai.py "Publique um recado de boas-vindas no mural."

O servidor é o mural_mcp.py. Para usar outro, escreva o nome dele no fim do comando.
"""

import json
import os
import sys

from crewai import LLM, Agent
from crewai.events import crewai_event_bus
from crewai.events.types.tool_usage_events import ToolUsageFinishedEvent
from crewai.mcp import MCPServerStdio
from opentelemetry.trace import StatusCode

import rastro

llm = LLM(model=f"anthropic/{os.environ.get('MODELO', 'claude-sonnet-5-6')}")
SERVIDOR = sys.argv[2] if len(sys.argv) > 2 else "mural_mcp.py"
# O CrewAI usa este comando no nome da ferramenta: uv_run_mural_mcp_py_publicar_recado.
MURAL = MCPServerStdio(command="uv", args=["run", SERVIDOR])


@crewai_event_bus.on(ToolUsageFinishedEvent)
def anotar_ferramenta(origem, evento):
    """O CrewAI avisa quando uma ferramenta termina. Cada aviso vira um trecho dentro do rastro do agente."""
    span = rastro.rastreador.start_span(f"execute_tool {evento.tool_name}", start_time=int(evento.started_at.timestamp() * 1e9))
    span.set_attributes({"langsmith.span.kind": "tool", "gen_ai.operation.name": "execute_tool", "gen_ai.tool.name": evento.tool_name})
    if rastro.TEXTO:
        span.set_attributes({"gen_ai.tool.call.arguments": json.dumps(evento.tool_args, ensure_ascii=False),
                             "gen_ai.tool.call.result": str(evento.output)})
    if evento.failure:
        span.set_status(StatusCode.ERROR, evento.failure.message if rastro.TEXTO else "a ferramenta recusou o pedido")
    span.end(int(evento.finished_at.timestamp() * 1e9))


@rastro.medir
def trabalhar(nome, pedido):
    agente = Agent(
        role="Responsável pelo mural de recados",
        goal="Cuidar do mural com as ferramentas do mural",
        backstory="Você responde em uma frase, em português.",
        llm=llm,
        mcps=[MURAL],
        max_iter=15,
    )
    resposta = agente.kickoff(pedido)
    uso = resposta.usage_metrics or {}
    rastro.anotar(uso.get("prompt_tokens", 0), uso.get("completion_tokens", 0))
    return resposta.raw


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    print("\n" + trabalhar("mural", sys.argv[1]))
