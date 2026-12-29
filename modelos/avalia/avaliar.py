"""Roda um pedido em todos os casos, mais de uma vez, e mostra onde ele erra.

python3 avaliar.py pedido-1.md
python3 avaliar.py pedido-2.md 5      cinco vezes cada caso, em vez de três
"""

import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).parent


def perguntar(pedido, mensagem):
    """Uma pergunta, sem ferramentas. Devolve a resposta e o custo."""
    feito = subprocess.run(
        [os.environ.get("CLAUDE", "claude"), "-p", f"<mensagem>{mensagem}</mensagem>", "--system-prompt", pedido,
         "--model", os.environ.get("MODELO", "haiku"), "--tools", "", "--setting-sources", "project",
         "--output-format", "json", "--max-budget-usd", "0.20"],
        capture_output=True, text=True, stdin=subprocess.DEVNULL, cwd=AQUI)
    try:
        r = json.loads(feito.stdout)
    except json.JSONDecodeError:
        return f"(sem resposta: {feito.stderr.strip()[:80]})", 0
    return str(r.get("result", "")).strip().lower().rstrip("."), r.get("total_cost_usd", 0)


def main(arquivo, vezes):
    pedido = Path(arquivo).read_text(encoding="utf-8")
    casos = [json.loads(x) for x in (AQUI / "casos.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]
    with ThreadPoolExecutor(6) as fila:
        respostas = list(fila.map(lambda c: perguntar(pedido, c["mensagem"]), casos * vezes))

    sempre = {False: 0, True: 0}
    for i, caso in enumerate(casos):
        ditas = [respostas[i + v * len(casos)][0] for v in range(vezes)]
        certas = ditas.count(caso["certo"])
        guardado = caso.get("guardado", False)
        sempre[guardado] += certas == vezes
        if certas < vezes:
            print(f"{certas}/{vezes}  {caso['mensagem']}\n      certo: {caso['certo']}; respondeu: {', '.join(sorted(set(ditas) - {caso['certo']}))}"
                  + ("  (guardado)" if guardado else ""))
    guardados = sum(c.get("guardado", False) for c in casos)
    print(f"\nAcertou todas as vezes: {sempre[False]} de {len(casos) - guardados} casos de treino, {sempre[True]} de {guardados} guardados")
    print(f"Respostas certas: {sum(r[0] == c['certo'] for r, c in zip(respostas, casos * vezes))} de {len(respostas)}. "
          f"Custo: US$ {sum(r[1] for r in respostas):.2f}")


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) == 3 else 3)
