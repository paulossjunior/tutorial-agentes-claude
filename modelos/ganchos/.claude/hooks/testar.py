"""Depois de cada mudança em um arquivo, roda o teste dele e conta o resultado ao agente."""

import json
import subprocess
import sys
from pathlib import Path

TESTES = {"precos.py": "test_total", "estoque.py": "test_estoque", "recibo.py": "test_recibo", "agenda.py": "test_agenda"}

acao = json.load(sys.stdin)
arquivo = Path(acao["tool_input"].get("file_path", "")).name
if arquivo not in TESTES:
    sys.exit(0)
teste = subprocess.run([sys.executable, "-B", "-m", "unittest", f"test_bazar.TesteBazar.{TESTES[arquivo]}"],
                       cwd=acao["cwd"], capture_output=True, text=True, timeout=50)
with open(Path(acao["cwd"]) / "ganchos.log", "a", encoding="utf-8") as registro:
    registro.write(f"testar {arquivo}: {'passou' if teste.returncode == 0 else 'falhou'}\n")
if teste.returncode:
    print(f"O teste de {arquivo} falhou:\n{teste.stderr[-1500:]}", file=sys.stderr)
    sys.exit(2)  # 2 manda o texto acima para o agente
