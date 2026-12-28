import unittest

from mural import Mural


class TesteMural(unittest.TestCase):
    def test_publica_e_lista_do_mais_novo(self):
        m = Mural()
        m.publicar("ana", "oi")
        m.publicar("bia", "bom dia")
        self.assertEqual([r["autor"] for r in m.listar()], ["bia", "ana"])

    def test_recusa_recado_vazio(self):
        with self.assertRaises(ValueError):
            Mural().publicar("ana", "  ")


if __name__ == "__main__":
    unittest.main()
