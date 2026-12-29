"""Quando o agente quer terminar, roda todos os testes. Se algum falha, ele continua.

Só vale se algum .py mudou: uma simples pergunta não precisa passar por aqui.
"""

import json
import subprocess
import sys
from pathlib import Path

evento = json.load(sys.stdin)
if subprocess.run(["git", "diff", "--quiet", "--", ":(glob)*.py"], cwd=evento["cwd"]).returncode == 0:
    sys.exit(0)
testes = subprocess.run([sys.executable, "-B", "-m", "unittest"], cwd=evento["cwd"], capture_output=True, text=True, timeout=50)
passou = testes.returncode == 0
insistiu = evento.get("stop_hook_active", False)  # já barramos uma vez neste pedido
with open(Path(evento["cwd"]) / "ganchos.log", "a", encoding="utf-8") as registro:
    registro.write(f"fim: {'passou' if passou else 'falhou, deixei parar' if insistiu else 'falhou, mandei continuar'}\n")
if not passou and not insistiu:
    print(f"Ainda não terminou. Os testes falham:\n{testes.stderr[-1500:]}", file=sys.stderr)
    sys.exit(2)
