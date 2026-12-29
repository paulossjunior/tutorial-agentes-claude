"""Uma fila que sabe retomar: cada parte do bazar é um pedido ao Claude Code.

python3 fila.py PASTA

Pode parar no meio, com Ctrl+C, e rodar de novo. O que está pronto não se repete.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

PARTES = {"precos": "test_total", "estoque": "test_estoque", "recibo": "test_recibo", "agenda": "test_agenda"}
TENTATIVAS = 2
TETO_TOTAL = float(os.environ.get("TETO_TOTAL", "2"))  # em dólares, somando tudo


def git(*partes):
    return subprocess.run(["git", *partes], check=True, capture_output=True, text=True).stdout


def passou(teste):
    """Quem diz se ficou pronto é o teste, não o agente."""
    return subprocess.run([sys.executable, "-B", "-m", "unittest", f"test_bazar.TesteBazar.{teste}"],
                          capture_output=True, timeout=60).returncode == 0


def pedir(parte):
    """Faz um pedido e devolve quanto custou."""
    feito = subprocess.run(
        [os.environ.get("CLAUDE", "claude"), "-p", f"Leia o PEDIDO.md e escreva só o arquivo {parte}.py. Confira com python3 -c.",
         "--model", os.environ.get("MODELO", "sonnet"), "--max-budget-usd", "1", "--output-format", "json",
         "--setting-sources", "project", "--permission-mode", "dontAsk",
         "--allowedTools", f"Read,Edit(/{parte}.py),Write(/{parte}.py),Bash(python3 *)", "--disallowedTools", "Agent"],
        capture_output=True, text=True, stdin=subprocess.DEVNULL)
    try:
        return json.loads(feito.stdout).get("total_cost_usd", 0)
    except json.JSONDecodeError:
        sys.exit(f"O Claude Code não respondeu:\n{feito.stdout}\n{feito.stderr}")


def main(pasta):
    os.chdir(pasta)
    caderno = Path(".git/gasto.txt")  # fora dos commits
    gasto = float(caderno.read_text()) if caderno.exists() else 0
    for parte, teste in PARTES.items():
        git("checkout", "--", f"{parte}.py")  # joga fora o que ficou pela metade
        if passou(teste):
            print(f"{parte}: já estava pronta, pulei")
            continue
        for tentativa in range(1, TENTATIVAS + 1):
            if gasto >= TETO_TOTAL:
                sys.exit(f"Parei no teto de US$ {TETO_TOTAL:.2f}. Nada se perdeu: aumente o teto e rode de novo.")
            print(f"{parte}: tentativa {tentativa}", flush=True)
            gasto += pedir(parte)
            caderno.write_text(str(gasto))
            if passou(teste):
                git("commit", "-qm", f"Escreve {parte}.py", "--", f"{parte}.py")
                print(f"{parte}: pronta")
                break
            git("checkout", "--", f"{parte}.py")
        else:
            sys.exit(f"{parte}: não passou em {TENTATIVAS} tentativas. Melhore o pedido antes de insistir.")
    print(f"Tudo pronto. Gasto: US$ {gasto:.2f}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    try:
        main(sys.argv[1])
    except KeyboardInterrupt:
        sys.exit("\nParei. Rode de novo para continuar.")
