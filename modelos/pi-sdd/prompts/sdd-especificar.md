---
description: "SDD: escreve ou muda a especificação, sem código"
argument-hint: "<nome> <pedido>"
---
Escreva a especificação `specs/$1/especificacao.md` para este pedido: ${@:2}

Antes, leia o código e a especificação atual, se houver. Se ela já existir, mude só o que o pedido muda.

Use este formato:

# Título

## Objetivo
Uma ou duas frases: para quem é e o que resolve.

## Requisitos
### FR-001: Nome curto
O sistema deve ...
- **Dado** a situação, **quando** alguém faz algo, **então** acontece isto.

## Fora do escopo
O que não será feito.

## Dúvidas
- [DÚVIDA] Uma pergunta para cada coisa que o pedido não diz.

Regras:
- Diga o que o sistema faz, visto de fora. Biblioteca, classe e banco de dados ficam para a arquitetura.
- Cada requisito tem pelo menos um cenário que dá para testar. Inclua os casos de erro.
- Não invente: o que faltar vira [DÚVIDA]. Sem dúvidas, escreva "Nenhuma".
- Os códigos FR seguem em sequência e nunca são reaproveitados.
- Escreva só esse arquivo. Não escreva código.

No fim, resuma os requisitos e faça as perguntas que ficaram.
