# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["langgraph==1.3.6", "langgraph-checkpoint-sqlite==3.2.0", "langchain==1.7.1", "langchain-anthropic==1.9.3", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Um turno da equipe do LangChain. Quem chama é o plantao.py.

turno_langchain.py 1            escreve o plano da issue 1 e para
turno_langchain.py 1 RESPOSTA   continua: aprovar, ou o que mudar no plano
"""

import sys

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.types import Command

import comum
import plantao
import rastro
from equipe_langgraph import montar


def turno(numero, resposta):
    gaveta = {"configurable": {"thread_id": f"issue-{numero}"}}
    with SqliteSaver.from_conn_string(str(plantao.CADERNO / "langchain.db")) as memoria:
        equipe = montar(memoria)
        if not resposta:
            memoria.delete_thread(f"issue-{numero}")
            return equipe.invoke({"numero": numero}, gaveta)
        if "aprovacao" not in equipe.get_state(gaveta).next:
            sys.exit(f"A issue {numero} não tem um plano à espera.")
        pedido = comum.receber(numero)  # volta à branch desta issue e relê os comentários
        return equipe.invoke(Command(resume=resposta, update={"pedido": pedido}), gaveta)


if __name__ == "__main__":
    numero, resposta = int(sys.argv[1]), " ".join(sys.argv[2:])
    with rastro.trabalho(f"issue-{numero}"):
        saida = turno(numero, resposta)
    if parada := saida.get("__interrupt__"):
        plantao.entregar(True, parada[0].value)
    else:
        plantao.entregar(False, saida["resultado"])
