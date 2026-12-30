"""Roda a mesma tarefa de formas diferentes e anota nota, custo e tempo.

python3 rodar.py um           programar: um agente faz tudo
python3 rodar.py dupla        programar: um faz, outro confere
python3 rodar.py equipe       programar: um coordena quatro ajudantes
python3 rodar.py ler-um       ler 24 atas: um agente lê tudo
python3 rodar.py ler-equipe   ler 24 atas: um coordena seis leitores
python3 rodar.py escala       montar uma escala difícil: um agente, só pensando
python3 rodar.py placar       compara o que já rodou
"""

import json
import os
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

import atas
import escala
import nota

AQUI = Path(__file__).parent
SAIDA = Path(os.environ.get("SAIDA", Path.home() / "orquestra-provas"))
PLACAR = SAIDA / "placar.jsonl"
MODELO = os.environ.get("MODELO", "sonnet")
TETO = os.environ.get("TETO", "2")  # em dólares, por execução
FORMAS = ("um", "dupla", "equipe", "ler-um", "ler-equipe", "escala")


def chamar(forma, pasta):
    """Chama o Claude Code sem tela. Só as ferramentas da lista funcionam; o resto é negado."""
    ferramentas = "Read,Write,Glob,Grep" if forma.startswith(("ler", "escala")) else "Read,Edit,Write,Glob,Grep,Bash(python3 *)"
    sozinho = forma in ("um", "ler-um", "escala")
    comando = [os.environ.get("CLAUDE", "claude"), "-p", (AQUI / "pedidos" / f"{forma}.md").read_text(encoding="utf-8"),
               "--model", MODELO, "--max-budget-usd", TETO, "--output-format", "json",
               "--setting-sources", "project", "--permission-mode", "dontAsk",
               "--allowedTools", ferramentas if sozinho else f"{ferramentas},Agent"]
    if sozinho:
        comando += ["--disallowedTools", "Agent"]
    feito = subprocess.run(comando, cwd=pasta, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    (SAIDA / f"{pasta.name}.json").write_text(feito.stdout, encoding="utf-8")
    try:
        return json.loads(feito.stdout)
    except json.JSONDecodeError:
        sys.exit(f"O Claude Code não respondeu:\n{feito.stdout}\n{feito.stderr}")


def rodar(forma):
    pasta = SAIDA / f"{forma}-{datetime.now():%d%H%M%S}"
    ler = forma.startswith("ler")
    shutil.copytree(AQUI / ("atas" if ler else "escala" if forma == "escala" else "bazar"), pasta)
    certas = atas.escrever(pasta) if ler else []
    if forma == "escala":
        escala.escrever(pasta)
    for comando in (["init", "-q"], ["add", "-A"], ["commit", "-qm", "Começo"]):
        subprocess.run(["git", "-c", "user.name=curso", "-c", "user.email=curso@localhost", *comando], cwd=pasta, check=True)
    print(f"Rodando {forma} em {pasta}. Leva de meio a dois minutos.", flush=True)
    comeco = time.monotonic()
    r = chamar(forma, pasta)
    segundos = time.monotonic() - comeco  # o duration_ms do Claude não conta os ajudantes

    if ler:
        achou, faltou, inventou = atas.conferir(pasta, certas)
        pontos, maximo = achou - len(inventou), len(certas)
        print(f"Achou {achou} de {maximo}. Faltaram: {faltou or 'nenhuma'}. Inventadas: {inventou or 'nenhuma'}.")
    elif forma == "escala":
        problemas, maximo = escala.conferir(pasta), len(escala.TURNOS)
        pontos = maximo - len(problemas)
        print(f"Turnos certos: {pontos} de {maximo}" + "".join(f"\n  {t}: {x}" for t, x in problemas.items()))
    else:
        falhas, maximo = nota.avaliar(pasta)
        pontos = maximo - len(falhas)
        print(f"Nota: {pontos} de {maximo}" + "".join(f"\n  errou: {x}" for x in falhas))

    uso = r.get("modelUsage", {})
    tokens = sum(u["inputTokens"] + u["outputTokens"] + u["cacheReadInputTokens"] + u["cacheCreationInputTokens"] for u in uso.values())
    linha = {"forma": forma, "pedido": MODELO, "nota": pontos, "maximo": maximo, "custo": r.get("total_cost_usd", 0),
             "segundos": round(segundos, 1), "tokens": tokens, "modelo": ", ".join(uso), "fim": r.get("subtype", "")}
    with PLACAR.open("a", encoding="utf-8") as f:
        f.write(json.dumps(linha, ensure_ascii=False) + "\n")
    if linha["fim"] != "success":
        print(f"Atenção: parou antes do fim ({linha['fim']}).")
    print(f"US$ {linha['custo']:.2f}, {linha['segundos']:.0f} segundos")


def placar():
    if not PLACAR.exists():
        sys.exit("Nada rodou ainda.")
    linhas = [json.loads(x) for x in PLACAR.read_text(encoding="utf-8").splitlines()]
    print(f"{'forma':12}{'modelo':8}{'vezes':>6}{'nota média':>12}{'pior':>6}{'de':>4}{'US$':>8}{'segundos':>10}{'mil tokens':>12}")
    for forma in FORMAS:
        for modelo in dict.fromkeys(l["pedido"] for l in linhas):
            x = [l for l in linhas if l["forma"] == forma and l["pedido"] == modelo]
            if x:
                media = lambda campo: sum(l[campo] for l in x) / len(x)
                print(f"{forma:12}{modelo:8}{len(x):6}{media('nota'):12.1f}{min(l['nota'] for l in x):6}{x[0]['maximo']:4}"
                      f"{media('custo'):8.2f}{media('segundos'):10.0f}{media('tokens') / 1000:12.0f}")


if __name__ == "__main__":
    escolha = sys.argv[1] if len(sys.argv) == 2 else ""
    if escolha == "placar":
        placar()
    elif escolha in FORMAS:
        SAIDA.mkdir(parents=True, exist_ok=True)
        rodar(escolha)
    else:
        sys.exit(__doc__)
