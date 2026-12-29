"""O agente do caixa: recebe uma lista de compras e devolve o total.

Não usa modelo de IA. Quem conversa com ele não precisa saber disso.
"""

import re

import uvicorn
from a2a.helpers import get_message_text, new_task_from_user_message, new_text_message, new_text_part
from a2a.server.agent_execution import AgentExecutor
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.routes import create_agent_card_routes, create_jsonrpc_routes
from a2a.server.tasks import InMemoryTaskStore, TaskUpdater
from a2a.types import AgentCapabilities, AgentCard, AgentInterface, AgentSkill, TaskState
from starlette.applications import Starlette

PRECOS = {"caneca": 1500, "livro": 800, "vaso": 2500}  # em centavos

CARTAO = AgentCard(
    name="Caixa do bazar",
    description="Soma o valor de uma lista de produtos do bazar.",
    version="1.0.0",
    default_input_modes=["text/plain"],
    default_output_modes=["text/plain"],
    capabilities=AgentCapabilities(streaming=False),
    supported_interfaces=[AgentInterface(protocol_binding="JSONRPC", url="http://127.0.0.1:9999", protocol_version="1.0")],
    skills=[AgentSkill(id="somar", name="Somar a compra", description="Recebe produtos e quantidades e devolve o total.",
                       tags=["caixa", "bazar"], examples=["2 canecas e 1 livro"])],
)


def somar(texto):
    itens = [(int(q), nome) for q, nome in re.findall(r"(\d+) (caneca|livro|vaso)s?", texto.lower())]
    if not itens:
        return None
    total = sum(q * PRECOS[nome] for q, nome in itens)
    return f"Total: R$ {total // 100},{total % 100:02d}"


class Caixa(AgentExecutor):
    async def execute(self, context, event_queue):
        tarefa = context.current_task or new_task_from_user_message(context.message)
        if not context.current_task:
            await event_queue.enqueue_event(tarefa)
        andamento = TaskUpdater(event_queue=event_queue, task_id=tarefa.id, context_id=tarefa.context_id)
        resposta = somar(get_message_text(context.message))
        if resposta:
            await andamento.add_artifact(parts=[new_text_part(text=resposta, media_type="text/plain")])
            await andamento.update_status(state=TaskState.TASK_STATE_COMPLETED, message=new_text_message("Pronto."))
        else:
            await andamento.update_status(state=TaskState.TASK_STATE_FAILED,
                                          message=new_text_message("Não achei nenhum produto conhecido."))

    async def cancel(self, context, event_queue):
        raise NotImplementedError("Este agente responde na hora. Não há o que cancelar.")


if __name__ == "__main__":
    atendimento = DefaultRequestHandler(agent_executor=Caixa(), task_store=InMemoryTaskStore(), agent_card=CARTAO)
    rotas = [*create_agent_card_routes(CARTAO), *create_jsonrpc_routes(atendimento, "/")]
    uvicorn.run(Starlette(routes=rotas), host="127.0.0.1", port=9999)
