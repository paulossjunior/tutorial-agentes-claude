# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["langchain==1.7.1", "langchain-anthropic==1.9.3", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Um agente da equipe, com LangChain.

uv run --env-file .env agente_langchain.py po provas/pedido.md
"""

import os
import sys

from langchain.agents import create_agent

import comum
import rastro

MODELO = f"anthropic:{os.environ.get('MODELO', 'claude-sonnet-5-6')}"


@rastro.medir
def trabalhar(nome, mensagem, formato=None, ferramentas=()):
    """Cria o agente a partir do prompt em papeis/ e pede uma entrega."""
    papel = comum.papel(nome)
    print(f"\n=== {papel.cargo}")
    agente = create_agent(
        MODELO,
        system_prompt=papel.texto,
        tools=list(ferramentas),
        response_format=formato,
    )
    resposta = agente.invoke({"messages": [("user", mensagem)]}, {"recursion_limit": 80})
    usos = [m.usage_metadata for m in resposta["messages"] if getattr(m, "usage_metadata", None)]
    rastro.anotar(sum(u["input_tokens"] for u in usos), sum(u["output_tokens"] for u in usos))
    return resposta["structured_response"] if formato else resposta["messages"][-1].text


if __name__ == "__main__":
    from provar import provar
    provar(trabalhar, *sys.argv[1:])
