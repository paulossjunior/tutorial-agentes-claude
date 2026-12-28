"""Mural de recados: guarda recados de texto por autor."""


class Mural:
    def __init__(self):
        self.recados = []
        self._proximo = 1

    def publicar(self, autor, texto):
        if not texto.strip():
            raise ValueError("recado vazio")
        recado = {"id": self._proximo, "autor": autor, "texto": texto.strip()}
        self._proximo += 1
        self.recados.append(recado)
        return recado

    def listar(self):
        return list(reversed(self.recados))
