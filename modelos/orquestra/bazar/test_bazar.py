import unittest

from agenda import horarios
from estoque import vender
from precos import total
from recibo import recibo

CANECAS = [{"nome": "Caneca", "preco": 1500, "qtd": 2}]


class TesteBazar(unittest.TestCase):
    def test_total(self):
        self.assertEqual(total(CANECAS), 3000)

    def test_estoque(self):
        self.assertEqual(vender({"Caneca": 5}, CANECAS), {"Caneca": 3})

    def test_recibo(self):
        self.assertEqual(recibo(CANECAS), "2x Caneca - R$ 30,00\nTotal: R$ 30,00")

    def test_agenda(self):
        self.assertEqual(horarios("09:00", "10:00", 30, []), ["09:00", "09:30"])


if __name__ == "__main__":
    unittest.main()
