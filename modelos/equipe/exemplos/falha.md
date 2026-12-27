Falha: Erro no mural: ValueError

Evidência, do registro de erros:

Traceback (most recent call last):
  File "/home/multica/mural-no-ar/atual/app.py", line 60, in tratar
    acao()
  File "/home/multica/mural-no-ar/atual/app.py", line 77, in publicar
    tamanho = int(self.headers.get("Content-Length", 0))
              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: 'abc'
