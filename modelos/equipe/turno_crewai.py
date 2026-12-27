# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["crewai[anthropic]==1.15.55", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Um turno da equipe do CrewAI. Quem chama é o plantao.py.

turno_crewai.py 1            escreve o plano da issue 1 e para
turno_crewai.py 1 RESPOSTA   continua: aprovar, ou o que mudar no plano
"""

import sys

from crewai.flow import HumanFeedbackPending, HumanFeedbackProvider
from crewai.flow.flow_config import flow_config

import comum
import plantao
import rastro
from equipe_crewai import Equipe


class PelaIssue(HumanFeedbackProvider):
    """Em vez de esperar no terminal, para o programa. O CrewAI guarda o estado sozinho."""

    def request_feedback(self, context, flow):
        raise HumanFeedbackPending(context=context)


def turno(numero, resposta):
    gaveta = plantao.CADERNO / f"crewai-{numero}"  # guarda o nome que o CrewAI deu a este trabalho
    if not resposta:
        return gaveta, Equipe().kickoff(inputs={"numero": numero})
    equipe = Equipe.from_pending(gaveta.read_text())
    equipe.state.pedido = comum.receber(numero)  # volta à branch desta issue e relê os comentários
    if resposta == "aprovar":
        return gaveta, equipe.resume("aprovar")
    equipe.state.pedido += f"\n\nMude no plano: {resposta}"
    return gaveta, equipe.resume("refazer")


if __name__ == "__main__":
    flow_config.hitl_provider = PelaIssue()
    numero, resposta = int(sys.argv[1]), " ".join(sys.argv[2:])
    with rastro.trabalho(f"issue-{numero}"):
        gaveta, saida = turno(numero, resposta)
    if isinstance(saida, HumanFeedbackPending):
        gaveta.write_text(saida.context.flow_id)
        plantao.entregar(True, str(saida.context.method_output))
    else:
        plantao.entregar(False, str(saida))
