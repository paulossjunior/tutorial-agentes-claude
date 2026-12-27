## Titulo
Publicar um recado mostra "Erro interno" quando o tamanho enviado é inválido

## Gravidade
baixa

## Descricao
### O que acontece
Uma requisição para publicar recebeu "Erro interno" em vez de um aviso. O mural continuou no ar.

### Evidência
`ValueError: invalid literal for int() with base 10: 'abc'`, em `publicar`, linha 77 de `app.py`.

### Causa provável
O código converte o cabeçalho `Content-Length` em número sem conferir. O valor recebido foi `abc`. Um navegador comum não envia isso, então a origem mais provável é um programa. Esta parte é hipótese: o registro não mostra quem enviou.

### Como repetir
`curl -i -H 'Content-Length: abc' -X POST http://127.0.0.1:8090/`

### Pronto quando
- Um `Content-Length` que não é número, ou é negativo, recebe 400 com um aviso.
- Existe um teste automático para esse caso.
- Os outros testes continuam passando.
