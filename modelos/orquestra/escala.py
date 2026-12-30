"""Escreve o quebra-cabeça da escala e confere a resposta.

python3 escala.py PASTA

O sorteio é sempre o mesmo. A escala nasce pronta e certa; depois o programa esconde a solução.
"""

import itertools
import random
import sys
from pathlib import Path

DIAS = ["segunda", "terça", "quarta", "quinta", "sexta"]
TURNOS = [f"{d} {t}" for d in DIAS for t in ("manhã", "tarde", "noite")]
COM_EXPERIENCIA = ["Ana", "Bruno", "Célia", "Davi", "Elisa"]
NOVATOS = ["Fábio", "Gilda", "Hugo", "Iara", "Jonas"]


def sortear():
    """Devolve quem pode quando e quem não pode ficar junto."""
    s = random.Random(2026)

    def grupo(nomes):
        """Três turnos para cada nome, em dias diferentes, sem repetir turno."""
        while True:
            fila = [n for n in nomes for _ in range(3)]
            s.shuffle(fila)
            if all(len(set(fila[i:i + 3])) == 3 for i in range(0, 15, 3)):
                return fila

    pares = list(zip(grupo(COM_EXPERIENCIA), grupo(NOVATOS)))
    pode = {n: {t for t, par in zip(TURNOS, pares) if n in par} for n in COM_EXPERIENCIA + NOVATOS}
    for turnos in pode.values():
        turnos.update(s.sample([t for t in TURNOS if t not in turnos], 4))
    livres = [p for p in itertools.product(COM_EXPERIENCIA, NOVATOS) if p not in pares]
    return pode, s.sample(livres, 6)


def escrever(pasta):
    pode, brigados = sortear()
    linhas = ["# Voluntários", ""]
    for nome in sorted(pode):
        marca = "com experiência" if nome in COM_EXPERIENCIA else "primeira vez"
        linhas.append(f"- {nome} ({marca}): " + ", ".join(t for t in TURNOS if t in pode[nome]))
    linhas += ["", "Não podem ficar juntos:", ""] + [f"- {a} e {b}" for a, b in brigados]
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / "voluntarios.md").write_text("\n".join(linhas) + "\n", encoding="utf-8")


def conferir(pasta):
    """Devolve os problemas, por turno. Turno sem problema vale um ponto."""
    pode, brigados = sortear()
    arquivo = pasta / "resposta.txt"
    escala = {}
    for linha in arquivo.read_text(encoding="utf-8").splitlines() if arquivo.exists() else []:
        turno, _, nomes = linha.partition(":")
        escala[turno.strip().lower()] = [n.strip() for n in nomes.split(",") if n.strip()]
    vezes = {n: [t for t in TURNOS if n in escala.get(t, [])] for n in pode}
    problemas = {}
    for t in TURNOS:
        dupla = escala.get(t, [])
        if len(set(dupla)) != 2 or not all(n in pode for n in dupla):
            problemas[t] = "não tem duas pessoas da lista"
        elif not all(t in pode[n] for n in dupla):
            problemas[t] = "alguém não podia nesse turno"
        elif not set(dupla) & set(COM_EXPERIENCIA):
            problemas[t] = "ninguém tem experiência"
        elif any(a in dupla and b in dupla for a, b in brigados):
            problemas[t] = "dupla que não pode ficar junta"
        elif any(len(vezes[n]) != 3 or len({x.split()[0] for x in vezes[n]}) != 3 for n in dupla):
            problemas[t] = "alguém não tem três turnos em três dias"
    return problemas


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    escrever(Path(sys.argv[1]))
    print("voluntarios.md escrito.")
