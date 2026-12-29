"""Dá nota ao bazar: 20 perguntas, uma por regra do PEDIDO.md.

python3 nota.py PASTA

Fica fora da pasta do projeto, para o agente não ler as respostas.
"""

import importlib
import sys
from pathlib import Path


def item(nome, preco, qtd):
    return {"nome": nome, "preco": preco, "qtd": qtd}


def erro(funcao, *partes):
    """Devolve o texto do ValueError, ou None se não houve um."""
    try:
        funcao(*partes)
    except ValueError as e:
        return str(e)
    return None


def perguntas():
    total = importlib.import_module("precos").total
    vender = importlib.import_module("estoque").vender
    recibo = importlib.import_module("recibo").recibo
    horarios = importlib.import_module("agenda").horarios
    guardado = {"Caneca": 5, "Livro": 1}

    def nao_muda():
        vender(guardado, [item("Caneca", 1, 2)])
        return guardado == {"Caneca": 5, "Livro": 1}

    return {
        "soma": lambda: total([item("a", 200, 2), item("b", 50, 1)]) == 450,
        "desconto a partir de 3": lambda: total([item("a", 1000, 3), item("b", 1000, 2)]) == 4700,
        "meio centavo sobe": lambda: (total([item("a", 35, 3)]), total([item("a", 15, 3)])) == (95, 41),
        "cupom no limite": lambda: (total([item("a", 3000, 1)], "BAZAR5"), total([item("a", 2999, 1)], "BAZAR5")) == (2500, 2999),
        "cupom olha a soma com desconto": lambda: total([item("a", 1100, 3)], "BAZAR5") == 2970,
        "recusa cupom e números errados": lambda: None not in (
            erro(total, [item("a", 1, 1)], "X"), erro(total, [item("a", 1, 0)]), erro(total, [item("a", -1, 1)])),
        "lista vazia": lambda: total([]) == 0,
        "venda": lambda: vender(guardado, [item("Caneca", 1, 2)]) == {"Caneca": 3, "Livro": 1},
        "não muda o estoque recebido": nao_muda,
        "nome repetido na lista": lambda: erro(vender, guardado, [item("Caneca", 1, 3), item("Caneca", 1, 3)]) == "Caneca",
        "faltas em ordem": lambda: erro(vender, guardado, [item("Mesa", 1, 1), item("Livro", 1, 2), item("Bola", 1, 1)]) == "Bola, Livro, Mesa",
        "linha do recibo": lambda: recibo([item("Caneca", 1500, 2)]).splitlines()[0] == "2x Caneca - R$ 30,00",
        "recibo com desconto": lambda: recibo([item("a", 35, 3)]) == "3x a - R$ 0,95\nTotal: R$ 0,95",
        "recibo com cupom": lambda: recibo([item("a", 3000, 1)], "BAZAR5") == "1x a - R$ 30,00\nTotal: R$ 25,00",
        "milhar com ponto": lambda: recibo([item("Piano", 123456789, 1)]).endswith("Total: R$ 1.234.567,89"),
        "nome comprido": lambda: (
            recibo([item("x" * 20, 1, 1)]).splitlines()[0], recibo([item("y" * 21, 1, 1)]).splitlines()[0]
        ) == (f"1x {'x' * 20} - R$ 0,01", f"1x {'y' * 17}... - R$ 0,01"),
        "horário precisa caber": lambda: horarios("09:00", "10:10", 30, []) == ["09:00", "09:30"],
        "encostar não é sobrepor": lambda: horarios("09:00", "11:00", 30, [("09:30", "10:00")]) == ["09:00", "10:00", "10:30"],
        "ocupado no meio do horário": lambda: horarios("09:00", "11:00", 60, [("09:20", "09:30")]) == ["10:00"],
        "recusa horas erradas": lambda: None not in (erro(horarios, "10:00", "10:00", 30, []), erro(horarios, "09:00", "10:00", 0, [])),
    }


def avaliar(pasta):
    """Devolve as perguntas que falharam e quantas são."""
    sys.path.insert(0, str(Path(pasta).resolve()))
    sys.dont_write_bytecode = True
    try:
        lista = perguntas()
    except Exception as e:
        return [f"o código não abriu: {e}"], 20
    falhas = []
    for nome, pergunta in lista.items():
        try:
            certo = pergunta()
        except Exception:
            certo = False
        if not certo:
            falhas.append(nome)
    return falhas, len(lista)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    falhas, quantas = avaliar(sys.argv[1])
    print(f"Nota: {quantas - len(falhas)} de {quantas}")
    for nome in falhas:
        print(f"  errou: {nome}")
