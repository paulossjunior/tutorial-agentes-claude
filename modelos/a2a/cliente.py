"""Outro programa, que só conhece o endereço do agente.

uv run cliente.py "2 canecas e 1 livro"
"""

import asyncio
import sys

import httpx
from a2a.client import A2ACardResolver, ClientConfig, create_client
from a2a.client.errors import AgentCardResolutionError
from a2a.helpers import get_artifact_text, get_message_text, new_text_message
from a2a.types import Role, SendMessageRequest, TaskState


async def main(pedido):
    async with httpx.AsyncClient() as http:
        cartao = await A2ACardResolver(httpx_client=http, base_url="http://127.0.0.1:9999").get_agent_card()
    print(f"Achei: {cartao.name}. {cartao.description}")
    for habilidade in cartao.skills:
        print(f"  sabe: {habilidade.name} (exemplo: {habilidade.examples[0]})")

    cliente = await create_client(agent=cartao, client_config=ClientConfig(streaming=False))
    pergunta = SendMessageRequest(message=new_text_message(pedido, role=Role.ROLE_USER))
    async for parte in cliente.send_message(pergunta):
        tarefa = parte.task
        print(f"Situação: {TaskState.Name(tarefa.status.state)}")
        for artefato in tarefa.artifacts:
            print(get_artifact_text(artefato))
        if not tarefa.artifacts:
            print(get_message_text(tarefa.status.message))
    await cliente.close()


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    try:
        asyncio.run(main(sys.argv[1]))
    except AgentCardResolutionError:
        sys.exit("Não achei o agente em http://127.0.0.1:9999. O servidor está ligado no outro terminal?")
