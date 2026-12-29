"""Porteiro: olha cada ação do agente antes de ela acontecer.

Saída 2 barra a ação, e o texto do erro volta para o agente.
"""

import json
import sys
from pathlib import Path

PODE_ESCREVER = {"resumo.md"}

try:
    acao = json.load(sys.stdin)
    projeto = Path(acao["cwd"]).resolve()
    dados = acao["tool_input"]
    texto = json.dumps(dados, ensure_ascii=False)
    if "segredo" in texto:
        print("Barrado: ninguém mexe no segredo.txt.", file=sys.stderr)
        sys.exit(2)
    if acao["tool_name"] in ("Write", "Edit"):
        alvo = (projeto / dados["file_path"]).resolve()
        if alvo.parent != projeto or alvo.name not in PODE_ESCREVER:
            print(f"Barrado: só pode escrever em {', '.join(PODE_ESCREVER)}.", file=sys.stderr)
            sys.exit(2)
except (KeyError, ValueError) as erro:
    print(f"Barrado: não entendi a ação ({erro}).", file=sys.stderr)
    sys.exit(2)
