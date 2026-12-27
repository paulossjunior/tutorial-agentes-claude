## Readme
# Mural de recados

Uma página em que qualquer pessoa deixa um recado curto e todas veem.

## Como rodar
`python3 app.py` e abra http://127.0.0.1:8090. Para mudar a porta ou o arquivo do banco: `PORTA=9000 BANCO=outro.db python3 app.py`.

## Rotas
- `GET /` mostra a página.
- `POST /` publica. Exemplo: `curl -i -d 'texto=Bom dia' http://127.0.0.1:8090/`
- `GET /saude` responde `ok` se o banco está acessível.

## Como testar
`python3 -m unittest`

## Registro
# Criar o mural de recados
**Pedido:** uma página em que todos publicam e leem recados curtos.
**O que mudou:** agora existe um mural. O recado novo aparece no topo. Vazio ou com mais de 280 letras, é recusado com um aviso.
**Decisões:** a ordem vem do `id`, e não da hora, porque ninguém pediu a hora.
**Como verificar:** publique dois recados e veja a ordem. Publique um vazio e veja o aviso.
**Testes:** cinco testes automáticos passaram. O tester aprovou, sem testar a falha do banco. O pentester aprovou, com uma suspeita de gravidade baixa.
**Pendências:** conferir o que acontece com um `Content-Length` que não é número.
