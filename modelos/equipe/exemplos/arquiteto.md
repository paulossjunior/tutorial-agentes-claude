### Rotas
| Método e caminho | Entrada | Resposta | Erros |
|---|---|---|---|
| GET / | nenhuma | 200, com o formulário e a lista | 500 se o banco falhar |
| POST / | formulário com `texto` | 303 para `/` | 400 com aviso, 413 se o corpo passar de 10.000 bytes |
| GET /saude | nenhuma | 200 com `ok`, depois de consultar o banco | 500 |
| Outros caminhos | | | 404 |

### Dados
Tabela `recados`: `id` (inteiro, chave) e `texto` (texto, obrigatório). A tabela é criada se não existir. Não há versão anterior do banco.

### Decisões
- Ordenar por `id`, do maior para o menor. Descartado: guardar a hora. Ninguém pediu a hora, e o `id` já dá a ordem de chegada.
- Responder 303 depois de publicar. Descartado: devolver a página direto. Assim, atualizar a página não publica de novo.
- Abrir uma conexão com o banco por requisição. Descartado: uma conexão compartilhada, que exigiria controle entre as linhas de execução.

### Segurança
- Script no recado: `html.escape` em todo texto mostrado na página.
- Injeção de SQL: parâmetros com `?`, nunca texto colado na consulta.
- Corpo gigante: recusado pelo tamanho declarado, antes de ler.
- Vazamento em erro: resposta "Erro interno" para a pessoa, traceback só em `stderr`.

### Ordem de construção
1. `/saude` e a criação da tabela. Pronto quando responde `ok`.
2. Listar e publicar. Pronto quando CA1 passa.
3. Validação e avisos. Pronto quando CA2 e CA3 passam.
4. Texto escapado. Pronto quando CA4 passa.
