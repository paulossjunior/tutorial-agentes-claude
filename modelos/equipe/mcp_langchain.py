# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["langchain[mcp]==1.7.1", "langchain-anthropic==1.9.3", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Um agente com LangChain que usa o servidor MCP do mural.

uv run --env-file .env mcp_langchain.py "Publique um recado de boas-vindas no mural."

O servidor é o mural_mcp.py. Para usar outro, escreva o nome dele no fim do comando.
"""

import asyncio
import os
import sys

from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

import rastro

MODELO = f"anthropic:{os.environ.get('MODELO', 'claude-sonnet-5-6')}"
PAPEL = "Você cuida do mural de recados. Use as ferramentas do mural e responda em uma frase, em português."
SERVIDOR = sys.argv[2] if len(sys.argv) > 2 else "mural_mcp.py"
SERVIDORES = {"mcpServers": {"mural": {"command": "uv", "args": ["run", SERVIDOR]}}}


async def conversar(pedido):
    async with MCPAdapter(SERVIDORES) as mural:  # liga o servidor; ao sair daqui, desliga
        ferramentas = await mural.list_tools()
        print("Ferramentas que o servidor ofereceu:", ", ".join(f.name for f in ferramentas))
        agente = create_agent(MODELO, system_prompt=PAPEL, tools=ferramentas)
        return await agente.ainvoke({"messages": [("user", pedido)]}, {"recursion_limit": 30})


@rastro.medir
def trabalhar(nome, pedido):
    resposta = asyncio.run(conversar(pedido))
    usos = [m.usage_metadata for m in resposta["messages"] if getattr(m, "usage_metadata", None)]
    rastro.anotar(sum(u["input_tokens"] for u in usos), sum(u["output_tokens"] for u in usos))
    return resposta["messages"][-1].text


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    print("\n" + trabalhar("mural", sys.argv[1]))
