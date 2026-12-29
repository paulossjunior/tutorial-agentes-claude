# O caixa do bazar

O bazar da escola precisa de quatro funções em Python, uma em cada arquivo.
Só a biblioteca padrão. Todo valor em dinheiro é um número inteiro, em centavos.

Um item é um dicionário: `{"nome": "Caneca", "preco": 1500, "qtd": 2}`.

## 1. precos.py: `total(itens, cupom=None)`

- Soma preço vezes quantidade de cada item.
- Item com quantidade 3 ou mais tem 10% de desconto na linha dele. Meio centavo sempre sobe: 94,5 vira 95.
- O cupom `"BAZAR5"` tira 500 centavos, só quando a soma, já com os descontos, é de 3000 ou mais.
- Cupom desconhecido, quantidade menor que 1 ou preço negativo: `ValueError`.
- Lista vazia: 0.

## 2. estoque.py: `vender(estoque, itens)`

- `estoque` é um dicionário de nome para quantidade. Devolve um estoque novo, com a venda descontada. Não muda o que recebeu.
- O mesmo nome pode aparecer em duas linhas da lista. Some as duas.
- Se faltar qualquer coisa, nada é vendido: `ValueError`, com os nomes que faltam em ordem alfabética, separados por vírgula e espaço.
- Nome que não existe no estoque conta como falta.

## 3. recibo.py: `recibo(itens, cupom=None)`

- Devolve um texto com uma linha por item, na ordem recebida, e a linha do total no fim.
- Linha de item: `2x Caneca - R$ 30,00`. O valor é o da linha, já com o desconto de quantidade.
- Linha final: `Total: R$ 30,00`. Usa a função `total` de `precos.py`, com o cupom.
- Milhar com ponto: `R$ 1.234,50`.
- Nome com mais de 20 letras: as 17 primeiras e três pontos.

## 4. agenda.py: `horarios(inicio, fim, minutos, ocupados)`

- Lista os horários livres para retirar compras. Horas são textos como `"09:00"`.
- O primeiro horário é `inicio`. Os outros vêm de `minutos` em `minutos`.
- Um horário só entra se terminar até `fim` e não se sobrepuser a nenhum período de `ocupados`, uma lista de pares como `("10:00", "10:30")`.
- Encostar não é sobrepor: quem termina às 10:00 não atrapalha quem começa às 10:00.
- `fim` igual ou antes de `inicio`, ou `minutos` menor que 1: `ValueError`.
