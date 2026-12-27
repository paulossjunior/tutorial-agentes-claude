## Relatorio
| Caso | O que enviei | O que esperava | O que voltou | Passou |
|---|---|---|---|---|
| UC1 | GET / sem recados | 200 e lista vazia | 200, `<ul></ul>` | sim |
| UC2 | POST / com `texto=Bom dia`, depois GET / | 303, e o recado na lista | 303, `<li>Bom dia</li>` | sim |
| UC2 | Mais um recado, depois GET / | O novo acima do antigo | O novo veio primeiro | sim |
| UC2 | POST / com `texto=` | 400 e aviso | 400, "Escreva um recado antes de publicar." | sim |
| UC2 | POST / com três espaços | 400 e aviso | 400, o mesmo aviso | sim |
| UC2 | POST / com 280 letras "á" | 303 | 303 | sim |
| UC2 | POST / com 281 letras | 400 e o limite | 400, "O recado tem 281 letras. O limite é 280." | sim |
| UC1 | GET / depois das recusas | Os recados recusados não aparecem | Não apareceram | sim |

Não testei a falha do banco de UC1: a ferramenta só envia requisições e não consegue provocá-la.

## Aprovado
True
