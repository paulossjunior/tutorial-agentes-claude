# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["langgraph==1.3.6", "langgraph-checkpoint-sqlite==3.2.0", "langchain==1.7.1", "langchain-anthropic==1.9.3"]
# ///
"""Equipe de agentes com LangChain e LangGraph.

uv run --env-file .env equipe_langgraph.py 1                 escreve o plano da issue 1 e espera você
uv run --env-file .env equipe_langgraph.py 1 aprovar         segue até o pull request
uv run --env-file .env equipe_langgraph.py 1 "mude isto"     refaz o plano
uv run --env-file .env equipe_langgraph.py implantar         põe a main no ar
uv run --env-file .env equipe_langgraph.py monitorar         procura falhas e abre issue
"""

import operator
import os
import sys
from typing import Annotated, Literal, TypedDict

from langchain.agents import create_agent
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

import comum
from formatos import Chamado, Codigo, Documentos, Parecer

MODELO = f"anthropic:{os.environ.get('MODELO', 'claude-sonnet-5-6')}"


def trabalhar(nome, mensagem, formato=None, ferramentas=()):
    """Cria o agente a partir do arquivo de papel e pede uma entrega."""
    papel = comum.papel(nome)
    print(f"\n=== {papel.cargo}")
    agente = create_agent(MODELO, tools=list(ferramentas), system_prompt=papel.texto, response_format=formato)
    resposta = agente.invoke({"messages": [("user", mensagem)]}, {"recursion_limit": 80})
    return resposta["structured_response"] if formato else resposta["messages"][-1].text


class Estado(TypedDict, total=False):
    numero: int
    pedido: str
    revisao: str
    historias: str
    analise: str
    arquitetura: str
    resumo: str
    rodada: int
    testes: str
    problemas: list[str]
    pareceres: Annotated[list[dict], operator.add]
    resultado: str


def plano(e):
    return comum.entrada(historias=e.get("historias"), analise=e.get("analise"), arquitetura=e.get("arquitetura"))


def receber(e):
    return {"pedido": comum.receber(e["numero"]), "rodada": 0, "problemas": []}


def po(e):
    return {"historias": trabalhar("po", comum.entrada(
        pedido=e["pedido"], plano_anterior=plano(e), resposta_da_revisao=e.get("revisao")))}


def analista(e):
    return {"analise": trabalhar("analista", comum.entrada(pedido=e["pedido"], historias=e["historias"]))}


def arquiteto(e):
    return {"arquitetura": trabalhar("arquiteto", comum.entrada(
        contrato=comum.contrato(), analise=e["analise"], codigo_atual=comum.codigo_atual()))}


def aprovacao(e) -> Command[Literal["desenvolvedor", "po"]]:
    resposta = interrupt(plano(e))
    if resposta == "aprovar":
        return Command(goto="desenvolvedor")
    return Command(goto="po", update={"revisao": resposta})


def desenvolvedor(e):
    codigo = trabalhar("desenvolvedor", comum.entrada(
        contrato=comum.contrato(), plano=plano(e), codigo_atual=comum.codigo_atual(),
        problemas_para_corrigir="\n".join(e["problemas"])), Codigo)
    comum.gravar(codigo)
    return {"resumo": codigo.resumo, "rodada": e["rodada"] + 1}


def testes(e) -> Command[Literal["tester", "pentester", "desenvolvedor", "parar"]]:
    passou, saida = comum.testar()
    if passou:
        return Command(goto=["tester", "pentester"], update={"testes": saida, "problemas": []})
    return Command(goto=nova_rodada(e), update={"testes": saida, "problemas": [saida]})


def nova_rodada(e):
    return "desenvolvedor" if e["rodada"] < comum.RODADAS else "parar"


def conferir(e, nome, **partes):
    with comum.copia_de_teste() as requisitar:
        if requisitar is None:
            parecer = Parecer(aprovado=False, problemas=["A aplicação não respondeu em /saude."], relatorio="Não rodou.")
        else:
            parecer = trabalhar(nome, comum.entrada(**partes), Parecer, [requisitar])
    return {"pareceres": [{"rodada": e["rodada"], "nome": nome, **parecer.model_dump()}]}


def tester(e):
    return conferir(e, "tester", plano=plano(e))


def pentester(e):
    return conferir(e, "pentester", arquitetura=e["arquitetura"], codigo=comum.codigo_atual())


def desta_rodada(e):
    return [p for p in e["pareceres"] if p["rodada"] == e["rodada"]]


def decidir(e) -> Command[Literal["documentador", "desenvolvedor", "parar"]]:
    problemas = [x for p in desta_rodada(e) if not p["aprovado"] for x in p["problemas"] or [p["relatorio"]]]
    return Command(goto=nova_rodada(e) if problemas else "documentador", update={"problemas": problemas})


def documentador(e):
    pareceres = comum.entrada(testes_automaticos=e["testes"], **{p["nome"]: p["relatorio"] for p in desta_rodada(e)})
    docs = trabalhar("documentador", comum.entrada(
        pedido=e["pedido"], plano=plano(e), resumo=e["resumo"], codigo=comum.codigo_atual(),
        pareceres=pareceres), Documentos)
    return {"resultado": comum.publicar(e["numero"], docs.readme, docs.registro, plano(e))}


def parar(e):
    return {"resultado": "Parei depois de três rodadas. Falta resolver:\n- " + "\n- ".join(e["problemas"])}


def montar(memoria):
    g = StateGraph(Estado)
    for no in (receber, po, analista, arquiteto, aprovacao, desenvolvedor, testes, tester, pentester, documentador, parar):
        g.add_node(no.__name__, no)
    g.add_node("decidir", decidir, defer=True)  # espera os dois testers
    g.add_edge(START, "receber")
    g.add_edge("receber", "po")
    g.add_edge("po", "analista")
    g.add_edge("analista", "arquiteto")
    g.add_edge("arquiteto", "aprovacao")
    g.add_edge("desenvolvedor", "testes")
    g.add_edge("tester", "decidir")
    g.add_edge("pentester", "decidir")
    g.add_edge("documentador", END)
    g.add_edge("parar", END)
    return g.compile(checkpointer=memoria)


def executar(numero, resposta=None):
    config = {"configurable": {"thread_id": f"issue-{numero}"}}
    with SqliteSaver.from_conn_string(str(comum.AQUI / "memoria.db")) as memoria:
        equipe = montar(memoria)
        esperando = "aprovacao" in equipe.get_state(config).next
        if resposta and not esperando:
            sys.exit(f"A issue {numero} não está esperando aprovação.")
        if esperando and not resposta:
            sys.exit(f"A issue {numero} já tem um plano. Responda aprovar, ou diga o que mudar.")
        if not resposta:
            memoria.delete_thread(f"issue-{numero}")
        saida = equipe.invoke(Command(resume=resposta) if resposta else {"numero": numero}, config)
    if parada := saida.get("__interrupt__"):
        return f"{parada[0].value}\n\nPara seguir, repita o comando com aprovar no fim, ou com o que mudar."
    return saida["resultado"]


if __name__ == "__main__":
    match sys.argv[1:]:
        case ["implantar"]:
            print(comum.implantar(lambda texto: trabalhar("devops-deploy", texto, Parecer)))
        case ["monitorar"]:
            print(comum.monitorar(lambda texto: trabalhar("devops-monitoramento", texto, Chamado)))
        case [numero, *resposta] if numero.isdigit():
            print(executar(int(numero), " ".join(resposta)))
        case _:
            sys.exit(__doc__)
