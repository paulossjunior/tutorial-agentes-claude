"""Procura nas atas, sem agente e sem internet.

python3 indice.py montar PASTA          lê os .md da pasta e monta o índice
python3 indice.py procurar "4126"       mostra os trechos que combinam
"""

import re
import sqlite3
import sys
from pathlib import Path

BANCO = Path("indice.db")


def montar(pasta):
    BANCO.unlink(missing_ok=True)
    banco = sqlite3.connect(BANCO)
    # remove_diacritics: quem digita "orcamento" acha "orçamento".
    banco.execute("CREATE VIRTUAL TABLE trechos USING fts5(arquivo, texto, tokenize='unicode61 remove_diacritics 2')")
    for arquivo in sorted(Path(pasta).glob("*.md")):
        for texto in arquivo.read_text(encoding="utf-8").split("\n\n"):
            if texto.strip() and not texto.startswith("#"):
                banco.execute("INSERT INTO trechos VALUES (?, ?)", (arquivo.name, texto.strip()))
    banco.commit()
    return banco.execute("SELECT count(*) FROM trechos").fetchone()[0]


def procurar(pergunta, quantos=5):
    """Devolve os trechos que mais combinam com as palavras da pergunta."""
    palavras = [p for p in re.findall(r"\w+", pergunta) if len(p) > 2]
    if not palavras or not BANCO.exists():
        return []
    consulta = " OR ".join(f'"{p}"' for p in palavras)
    return sqlite3.connect(BANCO).execute(
        "SELECT arquivo, texto FROM trechos WHERE trechos MATCH ? ORDER BY bm25(trechos) LIMIT ?", (consulta, quantos)).fetchall()


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "montar":
        print(f"{montar(sys.argv[2])} trechos no índice.")
    elif len(sys.argv) == 3 and sys.argv[1] == "procurar":
        for arquivo, texto in procurar(sys.argv[2]):
            print(f"[{arquivo}] {texto}\n")
    else:
        sys.exit(__doc__)
