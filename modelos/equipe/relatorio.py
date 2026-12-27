"""Mostra onde foram o tempo e os tokens. Não usa IA nem internet.

python3 relatorio.py                              todos os trabalhos
python3 relatorio.py issue-1                      um trabalho, agente por agente
python3 relatorio.py issue-1 PRECO-ENTRADA PRECO-SAIDA   com custo, em dólares por milhão de tokens
"""

import json
import sys
from collections import defaultdict
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent / "rastros.jsonl"


def relatorio(linhas, trabalho="", preco_entrada=0.0, preco_saida=0.0):
    chave = "papel" if trabalho else "trabalho"
    soma = defaultdict(lambda: {"vezes": 0, "segundos": 0.0, "entrada": 0, "saida": 0, "erros": 0})
    for linha in linhas:
        if trabalho in ("", linha["trabalho"]):
            for nome in (linha[chave], "TOTAL"):
                s = soma[nome]
                s["vezes"] += 1
                s["erros"] += bool(linha["erro"])
                for campo in ("segundos", "entrada", "saida"):
                    s[campo] += linha[campo]
    total = soma.pop("TOTAL", None)
    if not total:
        return "Nenhuma medida encontrada."
    custo = lambda s: (s["entrada"] * preco_entrada + s["saida"] * preco_saida) / 1e6
    ordem = sorted(soma.items(), key=lambda x: -(custo(x[1]) or x[1]["entrada"] + x[1]["saida"]))
    texto = [f"{chave:<22}{'vezes':>6}{'minutos':>9}{'entrada':>10}{'saída':>9}{'erros':>7}{'US$':>9}"]
    for nome, s in [*ordem, ("TOTAL", total)]:
        valor = f"{custo(s):.3f}" if preco_entrada or preco_saida else "-"
        texto.append(f"{nome:<22}{s['vezes']:>6}{s['segundos'] / 60:>9.1f}{s['entrada']:>10}{s['saida']:>9}"
                     f"{s['erros']:>7}{valor:>9}")
    return "\n".join(texto)


if __name__ == "__main__":
    if not ARQUIVO.exists():
        sys.exit("Ainda não há medidas. Rode um agente primeiro.")
    try:
        trabalho, precos = (sys.argv[1:2] or [""])[0], [float(x.replace(",", ".")) for x in sys.argv[2:4]]
    except ValueError:
        sys.exit(__doc__)
    print(relatorio([json.loads(x) for x in ARQUIVO.read_text(encoding="utf-8").splitlines()], trabalho, *precos))
