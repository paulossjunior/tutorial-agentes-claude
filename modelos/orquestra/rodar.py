"""Roda a mesma tarefa de formas diferentes e anota nota, custo e tempo.

python3 rodar.py um        um agente faz tudo
python3 rodar.py dupla     um faz, outro confere
python3 rodar.py equipe    um coordena quatro ajudantes
python3 rodar.py placar    compara o que já rodou
"""

import json
import os
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

AQUI = Path(__file__).parent
SAIDA = Path(os.environ.get("SAIDA", Path.home() / "orquestra-provas"))
PLACAR = SAIDA / "placar.jsonl"
MODELO = os.environ.get("MODELO", "sonnet")
TETO = os.environ.get("TETO", "2")  # em dólares, por execução


def rodar(forma):
    pasta = SAIDA / f"{forma}-{datetime.now():%d%H%M%S}"
    shutil.copytree(AQUI / "bazar", pasta)
    for comando in (["init", "-q"], ["add", "-A"], ["commit", "-qm", "Começo"]):
        subprocess.run(["git", *comando], cwd=pasta, check=True)
    ferramentas = "Read,Edit,Write,Glob,Grep,Bash(python3 *)"
    comando = [os.environ.get("CLAUDE", "claude"), "-p", (AQUI / "pedidos" / f"{forma}.md").read_text(encoding="utf-8"),
               "--model", MODELO, "--max-budget-usd", TETO, "--output-format", "json",
               "--setting-sources", "project", "--permission-mode", "dontAsk",
               "--allowedTools", ferramentas + ("" if forma == "um" else ",Agent")]
    if forma == "um":
        comando += ["--disallowedTools", "Agent"]
    print(f"Rodando {forma} em {pasta}. Leva alguns minutos.", flush=True)
    feito = subprocess.run(comando, cwd=pasta, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    try:
        r = json.loads(feito.stdout)
    except json.JSONDecodeError:
        sys.exit(f"O Claude Code não respondeu:\n{feito.stdout}\n{feito.stderr}")
    (pasta.parent / f"{pasta.name}.json").write_text(feito.stdout, encoding="utf-8")
    prova = subprocess.run([sys.executable, AQUI / "nota.py", pasta], capture_output=True, text=True, timeout=60)
    nota = int(prova.stdout.split()[1]) if prova.stdout.startswith("Nota") else 0
    uso = r.get("modelUsage", {}).values()
    linha = {"forma": forma, "nota": nota, "custo": r.get("total_cost_usd", 0), "segundos": r.get("duration_ms", 0) / 1000,
             "tokens": sum(u["inputTokens"] + u["outputTokens"] + u["cacheReadInputTokens"] + u["cacheCreationInputTokens"] for u in uso),
             "modelo": ", ".join(r.get("modelUsage", {})), "fim": r.get("subtype", "")}
    with PLACAR.open("a", encoding="utf-8") as f:
        f.write(json.dumps(linha, ensure_ascii=False) + "\n")
    print(prova.stdout.strip())
    if linha["fim"] != "success":
        print(f"Atenção: parou antes do fim ({linha['fim']}).")
    print(f"US$ {linha['custo']:.2f}, {linha['segundos']:.0f} segundos")


def placar():
    if not PLACAR.exists():
        sys.exit("Nada rodou ainda.")
    linhas = [json.loads(x) for x in PLACAR.read_text(encoding="utf-8").splitlines()]
    print(f"{'forma':8}{'vezes':>6}{'nota média':>12}{'pior':>6}{'US$':>8}{'segundos':>10}{'mil tokens':>12}")
    for forma in ("um", "dupla", "equipe"):
        x = [l for l in linhas if l["forma"] == forma]
        if x:
            media = lambda campo: sum(l[campo] for l in x) / len(x)
            print(f"{forma:8}{len(x):6}{media('nota'):12.1f}{min(l['nota'] for l in x):6}{media('custo'):8.2f}"
                  f"{media('segundos'):10.0f}{media('tokens') / 1000:12.0f}")


if __name__ == "__main__":
    escolha = sys.argv[1] if len(sys.argv) == 2 else ""
    if escolha == "placar":
        placar()
    elif escolha in ("um", "dupla", "equipe"):
        SAIDA.mkdir(parents=True, exist_ok=True)
        rodar(escolha)
    else:
        sys.exit(__doc__)
