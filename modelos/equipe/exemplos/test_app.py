import http.client
import os
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.parse import urlencode

import app


class Silencioso(app.Mural):
    def log_message(self, *args):
        pass


class TesteMural(unittest.TestCase):
    def setUp(self):
        pasta = tempfile.TemporaryDirectory()
        self.addCleanup(pasta.cleanup)
        os.environ["BANCO"] = f"{pasta.name}/teste.db"
        self.servidor = ThreadingHTTPServer(("127.0.0.1", 0), Silencioso)
        threading.Thread(target=self.servidor.serve_forever, daemon=True).start()
        self.addCleanup(self.servidor.server_close)
        self.addCleanup(self.servidor.shutdown)

    def pedir(self, metodo, caminho, texto=None):
        conexao = http.client.HTTPConnection("127.0.0.1", self.servidor.server_port, timeout=5)
        self.addCleanup(conexao.close)
        corpo = None if texto is None else urlencode({"texto": texto})
        conexao.request(metodo, caminho, corpo)
        resposta = conexao.getresponse()
        return resposta.status, resposta.read().decode("utf-8")

    def test_recado_aparece_no_topo(self):  # CA1
        self.assertEqual(self.pedir("POST", "/", "primeiro")[0], 303)
        self.pedir("POST", "/", "segundo")
        _, pagina = self.pedir("GET", "/")
        self.assertLess(pagina.index("segundo"), pagina.index("primeiro"))

    def test_recado_vazio_e_recusado(self):  # CA2
        for texto in ("", "   "):
            status, pagina = self.pedir("POST", "/", texto)
            self.assertEqual(status, 400)
            self.assertIn("Escreva um recado", pagina)

    def test_limite_de_280_letras(self):  # CA3
        self.assertEqual(self.pedir("POST", "/", "á" * 280)[0], 303)
        status, pagina = self.pedir("POST", "/", "á" * 281)
        self.assertEqual(status, 400)
        self.assertIn("281 letras", pagina)

    def test_html_aparece_como_texto(self):  # CA4
        self.pedir("POST", "/", "<script>x</script>")
        _, pagina = self.pedir("GET", "/")
        self.assertIn("&lt;script&gt;", pagina)
        self.assertNotIn("<script>", pagina)

    def test_saude(self):
        self.assertEqual(self.pedir("GET", "/saude"), (200, "ok"))


if __name__ == "__main__":
    unittest.main()
