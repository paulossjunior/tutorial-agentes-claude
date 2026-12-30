# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["crewai[anthropic]==1.15.55", "opentelemetry-sdk==1.46.2", "opentelemetry-exporter-otlp-proto-http==1.46.2"]
# ///
"""Equipe de agentes com CrewAI Flows.

uv run --env-file .env equipe_crewai.py 1          da issue 1 ao pull request
uv run --env-file .env equipe_crewai.py implantar  põe a main no ar
uv run --env-file .env equipe_crewai.py monitorar  procura falhas e abre issue
"""

import sys
from typing import Literal

from crewai.flow.flow import Flow, listen, or_, router, start
from crewai.flow.human_feedback import human_feedback
from pydantic import BaseModel

import comum
import rastro
from agente_crewai import llm, trabalhar
from formatos import Chamado, Codigo, Documentos, Parecer


class Estado(BaseModel):
    numero: int = 0
    pedido: str = ""
    historias: str = ""
    analise: str = ""
    arquitetura: str = ""
    resumo: str = ""
    problemas: list[str] = []
    pareceres: str = ""
    rodada: int = 0

    def plano(self):
        return comum.entrada(historias=self.historias, analise=self.analise, arquitetura=self.arquitetura)


class Equipe(Flow[Estado]):
    @start()
    def receber(self):
        self.state.pedido = comum.receber(self.state.numero)

    @listen(or_("receber", "refazer"))
    def po(self):
        revisao = self.last_human_feedback.feedback if self.last_human_feedback else ""
        self.state.historias = trabalhar("po", comum.entrada(
            pedido=self.state.pedido, plano_anterior=self.state.plano(), resposta_da_revisao=revisao))

    @listen(po)
    def analista(self):
        self.state.analise = trabalhar("analista", comum.entrada(
            pedido=self.state.pedido, historias=self.state.historias))

    @human_feedback(message="Escreva aprovar para seguir, ou diga o que mudar no plano:",
                    emit=["aprovar", "refazer"], llm=llm, default_outcome="refazer")
    @listen(analista)
    def arquiteto(self):
        self.state.arquitetura = trabalhar("arquiteto", comum.entrada(
            contrato=comum.contrato(), analise=self.state.analise, codigo_atual=comum.codigo_atual()))
        return self.state.plano()

    @listen(or_("aprovar", "corrigir"))
    def desenvolvedor(self):
        self.state.rodada += 1
        codigo = trabalhar("desenvolvedor", comum.entrada(
            contrato=comum.contrato(), plano=self.state.plano(), codigo_atual=comum.codigo_atual(),
            problemas_para_corrigir="\n".join(self.state.problemas)), Codigo)
        comum.gravar(codigo)
        self.state.resumo = codigo.resumo

    @router(desenvolvedor)
    def testes(self) -> Literal["testado", "corrigir", "desistir"]:
        passou, saida = comum.testar()
        self.state.pareceres = comum.entrada(testes_automaticos=saida)
        self.state.problemas = [] if passou else [saida]
        return "testado" if passou else self.nova_rodada()

    @listen("testado")
    def tester(self):
        self.conferir("tester", plano=self.state.plano())

    @listen(tester)
    def pentester(self):
        self.conferir("pentester", arquitetura=self.state.arquitetura, codigo=comum.codigo_atual())

    @router(pentester)
    def decidir(self) -> Literal["documentar", "corrigir", "desistir"]:
        return self.nova_rodada() if self.state.problemas else "documentar"

    @listen("documentar")
    def documentador(self):
        docs = trabalhar("documentador", comum.entrada(
            pedido=self.state.pedido, plano=self.state.plano(), resumo=self.state.resumo,
            codigo=comum.codigo_atual(), pareceres=self.state.pareceres), Documentos)
        return comum.publicar(self.state.numero, docs.readme, docs.registro, self.state.plano())

    @listen("desistir")
    def parar(self):
        return "Parei depois de três rodadas. Falta resolver:\n- " + "\n- ".join(self.state.problemas)

    def nova_rodada(self):
        return "corrigir" if self.state.rodada < comum.RODADAS else "desistir"

    def conferir(self, nome, **partes):
        with comum.copia_de_teste() as requisitar:
            if requisitar is None:
                self.state.problemas.append("A aplicação não respondeu em /saude.")
                return
            pedir = lambda mensagem: trabalhar(nome, mensagem, Parecer, [requisitar])
            parecer = comum.pedir_parecer(pedir, comum.entrada(**partes), requisitar)
        self.state.pareceres += "\n\n" + comum.entrada(**{nome: parecer.relatorio})
        if not parecer.aprovado:
            self.state.problemas += parecer.problemas or [parecer.relatorio]


if __name__ == "__main__":
    match sys.argv[1:]:
        case ["implantar"]:
            print(comum.implantar(lambda texto: trabalhar("devops-deploy", texto, Parecer)))
        case ["monitorar"]:
            print(comum.monitorar(lambda texto: trabalhar("devops-monitoramento", texto, Chamado)))
        case [numero] if numero.isdigit():
            with rastro.trabalho(f"issue-{numero}"):
                print(Equipe().kickoff(inputs={"numero": int(numero)}))
        case _:
            sys.exit(__doc__)
