# /// script
# requires-python = ">=3.11,<3.14"
# ///
"""Atende as issues do GitHub com a equipe de agentes, uma por vez.

uv run --env-file .env plantao.py preparar   cria as etiquetas e a pasta de trabalho
uv run --env-file .env plantao.py            faz uma ronda: atende uma issue, se houver, e termina

Este programa não usa modelo. Sem issue para atender, a ronda não custa nada.
Quem escolhe o CrewAI ou o LangChain é a linha EQUIPE do .env.
"""

import contextlib
import fcntl
import json
import os
import subprocess
import sys
import tempfile
import time
from datetime import date
from pathlib import Path

AQUI = Path(__file__).resolve().parent
OFICINA = AQUI / "mural-plantao"  # só o plantão mexe aqui: ele apaga o que ficou pela metade
CADERNO = AQUI / "plantao"        # o que o plantão precisa lembrar entre uma ronda e outra
os.environ["PROJETO"] = str(OFICINA)  # antes de importar o comum, que lê este endereço

import comum  # noqa: E402

EQUIPES = {"crewai": "turno_crewai.py", "langchain": "turno_langchain.py"}
EQUIPE = os.environ.get("EQUIPE", "")
LIMITE = int(os.environ.get("RONDAS_POR_DIA", "10"))
HORAS = 2  # uma ronda que passa disso é interrompida
MARCA = "Agente:"
PEDIDA, FAZENDO, AGUARDANDO, FEITO, DUVIDA = ETIQUETAS = (
    "equipe", "equipe-fazendo", "equipe-aguardando", "equipe-feito", "equipe-duvida")
TEXTOS = {PEDIDA: "Pedido para a equipe de agentes", FAZENDO: "A equipe está trabalhando",
          AGUARDANDO: "O plano espera a sua resposta", FEITO: "O pull request está pronto para revisão",
          DUVIDA: "A equipe parou e precisa de você"}


# O que falar com o GitHub

def gh(*comando):
    """Tenta três vezes: uma queda rápida da rede não pode perder o trabalho de uma hora."""
    for espera in (5, 20, 0):
        try:
            return comum.rodar("gh", *comando)
        except SystemExit:
            if not espera:
                raise
            time.sleep(espera)


def etiquetar(numero, nova):
    antigas = ",".join(e for e in ETIQUETAS if e != nova)
    gh("issue", "edit", str(numero), "--remove-label", antigas, "--add-label", nova)


def comentar(numero, texto):
    gh("issue", "comment", str(numero), "--body", f"{MARCA} {texto}"[:60000])


def quem_etiquetou(numero):
    nomes = gh("api", f"repos/{{owner}}/{{repo}}/issues/{numero}/events", "--paginate", "--jq",
               f'.[] | select(.event == "labeled" and .label.name == "{PEDIDA}") | .actor.login')
    return nomes.splitlines()[-1] if nomes else ""


# O que decidir, sem modelo

def respostas(issue, eu):
    """Os seus comentários depois do último da equipe."""
    novos = []
    for c in issue["comments"]:
        if c["author"]["login"] == eu:
            novos = [] if c["body"].startswith(MARCA) else [*novos, c["body"].strip()]
    return novos


def ler(novos):
    """Só aprova se todas as respostas forem a palavra aprovar. Na dúvida, refaz o plano."""
    mudancas = [r for r in novos if r.lower().strip(" .!") != "aprovar"]
    return "\n\n".join(mudancas) or "aprovar"


def escolher(issues, eu):
    """Devolve a issue e a resposta ao plano. Resposta vazia: é um pedido, e o plano começa do zero."""
    com = lambda etiqueta: [i for i in issues if etiqueta in {e["name"] for e in i["labels"]}]  # noqa: E731
    for issue in com(AGUARDANDO):
        if PEDIDA not in {e["name"] for e in issue["labels"]} and (novos := respostas(issue, eu)):
            return issue["number"], ler(novos)
    for issue in com(PEDIDA):
        if quem_etiquetou(issue["number"]) == eu:
            return issue["number"], ""
        print(f"Issue {issue['number']}: a etiqueta não foi posta por {eu}. Ignorada.")
    for issue in com(FEITO) + com(DUVIDA):
        if any(r.lower().startswith("corrigir") for r in respostas(issue, eu)):
            return issue["number"], ""
    return None, ""


def dentro_do_limite():
    """Conta as rondas que chamam a equipe. O contador volta a zero todo dia."""
    arquivo = CADERNO / "rondas.json"
    conta = json.loads(arquivo.read_text()) if arquivo.exists() else {}
    feitas = conta.get(str(date.today()), 0)
    if feitas >= LIMITE:
        return False
    arquivo.write_text(json.dumps({str(date.today()): feitas + 1}))
    return True


# O trabalho

def entregar(esperando, texto):
    """Chamada pelos arquivos turno_*.py: guarda o resultado para o plantão ler."""
    Path(os.environ["RESULTADO"]).write_text(json.dumps({"esperando": esperando, "texto": texto}), encoding="utf-8")


def limpar():
    comum.rodar("git", "reset", "--quiet", "--hard")
    comum.rodar("git", "clean", "--quiet", "--force", "-d")


def chamar_equipe(numero, resposta):
    """Devolve o resultado, ou None se o programa parou com erro."""
    with tempfile.TemporaryDirectory() as pasta:
        arquivo = Path(pasta) / "resultado.json"
        comando = ["uv", "run", "--quiet", EQUIPES[EQUIPE], str(numero), *([resposta] if resposta else [])]
        with contextlib.suppress(subprocess.TimeoutExpired):
            subprocess.run(comando, cwd=AQUI, env={**os.environ, "RESULTADO": str(arquivo)},
                           stdin=subprocess.DEVNULL, timeout=HORAS * 3600)
        return json.loads(arquivo.read_text(encoding="utf-8")) if arquivo.exists() else None


def atender(numero, resposta):
    etiquetar(numero, FAZENDO)
    limpar()
    resultado = chamar_equipe(numero, resposta)
    if resultado is None:
        comentar(numero, "o programa parou com erro. O motivo está no registro do servidor. "
                         "Para tentar de novo, ponha a etiqueta `equipe`.")
        return etiquetar(numero, DUVIDA)
    texto = resultado["texto"]
    if resultado["esperando"]:
        comentar(numero, f"este é o plano.\n\n{texto[:59000]}\n\n---\n\n"
                         "Para seguir, responda só `aprovar`. Para mudar, escreva o que mudar.")
        return etiquetar(numero, AGUARDANDO)
    pronto = texto.startswith(("https://", "Pull request"))
    comentar(numero, f"{texto}\n\nPara pedir uma correção, comece o comentário com `corrigir`.")
    etiquetar(numero, FEITO if pronto else DUVIDA)


def ronda():
    eu = gh("api", "user", "--jq", ".login")
    issues = json.loads(gh("issue", "list", "--state", "open", "--limit", "200", "--json", "number,labels,comments"))
    issues.sort(key=lambda i: i["number"])
    for issue in issues:  # a trava é nossa: se há issue em andamento, a ronda anterior caiu
        if FAZENDO in {e["name"] for e in issue["labels"]}:
            comentar(issue["number"], "o trabalho foi interrompido no meio. Veja se há um pull request. "
                                      "Para recomeçar, ponha a etiqueta `equipe`.")
            etiquetar(issue["number"], DUVIDA)
    numero, resposta = escolher([i for i in issues if FAZENDO not in {e["name"] for e in i["labels"]}], eu)
    if not numero:
        return print("Nada para atender.")
    if not dentro_do_limite():
        return print(f"Limite de {LIMITE} rondas por dia atingido. A issue {numero} fica na fila.")
    print(f"Issue {numero}: {'resposta ao plano' if resposta else 'plano novo'}, com {EQUIPE}.", flush=True)
    atender(numero, resposta)
    print(f"Issue {numero}: ronda concluída.")


def preparar():
    if not OFICINA.exists():
        endereco = comum.rodar("git", "remote", "get-url", "origin", pasta=AQUI / "mural")
        comum.rodar("git", "clone", "--quiet", endereco, str(OFICINA), pasta=AQUI)
    for nome, texto in TEXTOS.items():
        gh("label", "create", nome, "--force", "--color", "0F6CBD", "--description", texto)
    print(f"Pronto. A equipe é a do {EQUIPE}, e o limite é de {LIMITE} rondas por dia.")


if __name__ == "__main__":
    if EQUIPE not in EQUIPES:
        sys.exit("Falta a linha EQUIPE no .env. Escreva EQUIPE=crewai ou EQUIPE=langchain.")
    if not os.environ.get("ANTHROPIC_API_KEY"):
        sys.exit("Falta a ANTHROPIC_API_KEY no .env.")
    CADERNO.mkdir(exist_ok=True)
    with (CADERNO / "trava").open("w") as trava:
        try:
            fcntl.flock(trava, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            sys.exit("Já há uma ronda em andamento.")
        match sys.argv[1:]:
            case ["preparar"]:
                preparar()
            case []:
                if not OFICINA.exists():
                    sys.exit("Rode antes: uv run --env-file .env plantao.py preparar")
                ronda()
            case _:
                sys.exit(__doc__)
