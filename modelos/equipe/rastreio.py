"""Confere se cada requisito da especificação aparece em algum teste.

python3 rastreio.py specs/001-mural/spec.md test_app.py

Procura os códigos FR-001, RF-001 e CA1. Termina com erro se faltar algum nos testes.
"""

import re
import sys
from pathlib import Path

CODIGO = re.compile(r"\b(?:FR-\d{3}|RF-\d{3}|CA\d+)\b")

if len(sys.argv) < 3:
    sys.exit(__doc__)

especificacao, *testes = [Path(p).read_text(encoding="utf-8") for p in sys.argv[1:]]
pedidos = sorted(set(CODIGO.findall(especificacao)))
cobertos = set(CODIGO.findall("\n".join(testes)))
if not pedidos:
    sys.exit("A especificação não tem requisitos numerados.")
if "NEEDS CLARIFICATION" in especificacao:
    sys.exit("A especificação ainda tem dúvidas marcadas com NEEDS CLARIFICATION.")
faltam = [p for p in pedidos if p not in cobertos]
print(f"{len(pedidos) - len(faltam)} de {len(pedidos)} requisitos têm teste.")
if faltam:
    sys.exit("Sem teste: " + ", ".join(faltam))
