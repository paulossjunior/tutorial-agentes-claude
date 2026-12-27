# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["crewai[anthropic]==1.15.55", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Um agente da equipe, com CrewAI.

uv run --env-file .env agente_crewai.py po provas/pedido.md
"""

import os
import sys

from crewai import LLM, Agent
from crewai.tools import tool

import comum
import rastro

llm = LLM(model=f"anthropic/{os.environ.get('MODELO', 'claude-sonnet-5-6')}")


@rastro.medir
def trabalhar(nome, mensagem, formato=None, ferramentas=()):
    """Cria o agente a partir do prompt em papeis/ e pede uma entrega."""
    papel = comum.papel(nome)
    print(f"\n=== {papel.cargo}")
    agente = Agent(
        role=papel.cargo,
        goal=papel.missao,
        backstory=f"Siga estas regras.\n\n{papel.regras}",
        llm=llm,
        tools=[tool(f.__name__)(f) for f in ferramentas],
        max_iter=35,
    )
    resposta = agente.kickoff(mensagem, response_format=formato)
    uso = resposta.usage_metrics or {}
    rastro.anotar(uso.get("prompt_tokens", 0), uso.get("completion_tokens", 0))
    return resposta.pydantic if formato else resposta.raw


if __name__ == "__main__":
    from provar import provar
    provar(trabalhar, *sys.argv[1:])
