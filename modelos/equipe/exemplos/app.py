"""Mural de recados, só com a biblioteca padrão do Python."""

import html
import os
import sqlite3
import sys
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

LIMITE = 280
CORPO_MAXIMO = 10_000

PAGINA = """<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Mural de recados</title>
<h1>Mural de recados</h1>
{aviso}
<form method="post" action="/">
  <label>Seu recado <input name="texto" maxlength="280" required></label>
  <button>Publicar</button>
</form>
<ul>{recados}</ul>
</html>"""


def banco():
    conexao = sqlite3.connect(os.environ.get("BANCO", "mural.db"))
    conexao.execute("CREATE TABLE IF NOT EXISTS recados (id INTEGER PRIMARY KEY, texto TEXT NOT NULL)")
    return conexao


def listar():
    conexao = banco()
    try:
        return [texto for (texto,) in conexao.execute("SELECT texto FROM recados ORDER BY id DESC")]
    finally:
        conexao.close()


def guardar(texto):
    conexao = banco()
    try:
        with conexao:
            conexao.execute("INSERT INTO recados (texto) VALUES (?)", (texto,))
    finally:
        conexao.close()


class Mural(BaseHTTPRequestHandler):
    def do_GET(self):
        self.tratar(self.ler)

    def do_POST(self):
        self.tratar(self.publicar)

    def tratar(self, acao):
        try:
            acao()
        except Exception:
            traceback.print_exc(file=sys.stderr)
            self.responder(500, "Erro interno")

    def ler(self):
        if self.path == "/saude":
            listar()
            self.responder(200, "ok")
        elif self.path == "/":
            self.mostrar(200)
        else:
            self.responder(404, "Página não encontrada")

    def publicar(self):
        if self.path != "/":
            return self.responder(404, "Página não encontrada")
        tamanho = int(self.headers.get("Content-Length", 0))
        if tamanho > CORPO_MAXIMO:
            self.close_connection = True
            return self.responder(413, "Recado grande demais")
        dados = parse_qs(self.rfile.read(tamanho).decode("utf-8", "replace"))
        texto = dados.get("texto", [""])[0].strip()
        if not texto:
            return self.mostrar(400, "Escreva um recado antes de publicar.")
        if len(texto) > LIMITE:
            return self.mostrar(400, f"O recado tem {len(texto)} letras. O limite é {LIMITE}.")
        guardar(texto)
        self.send_response(303)
        self.send_header("Location", "/")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def mostrar(self, status, aviso=""):
        recados = "".join(f"<li>{html.escape(texto)}</li>" for texto in listar())
        aviso = f'<p role="alert">{html.escape(aviso)}</p>' if aviso else ""
        self.responder(status, PAGINA.format(aviso=aviso, recados=recados))

    def responder(self, status, texto):
        corpo = texto.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORTA", "8090"))), Mural).serve_forever()
