# Contrato do projeto Mural

Um mural de recados na web, pequeno de propósito.

- Python 3.12, só com a biblioteca padrão. Sem dependências.
- Todo o código em `app.py`. Todos os testes em `test_app.py`.
- `python3 app.py` inicia o servidor em `127.0.0.1`, na porta da variável `PORTA`.
- Os dados ficam em SQLite, no arquivo da variável `BANCO`. A tabela é criada na primeira vez.
- `GET /saude` responde 200 com o texto `ok`, depois de consultar o banco.
- Um erro inesperado responde 500 sem detalhes e escreve o traceback em `stderr`.
- Os testes rodam com `python3 -m unittest`, sem depender de rede externa ou de porta fixa.
- Uma versão nova precisa abrir o banco da versão anterior.
