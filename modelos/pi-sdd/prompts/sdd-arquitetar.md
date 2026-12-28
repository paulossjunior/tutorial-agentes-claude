---
description: "SDD: define como construir, sem código"
argument-hint: "<nome> [suas decisões]"
---
Escreva a arquitetura `specs/$1/arquitetura.md` para o que está em `specs/$1/especificacao.md`.

Minhas decisões, que você deve seguir: ${@:2}

Antes, leia os outros textos de `specs/$1/`, o código e a arquitetura atual, se houver. Se ela já existir, mude só o necessário.

Use este formato:

# Arquitetura

## Visão geral
As partes do sistema e o que cada uma faz. Aproveite o que já existe.

## Decisões
### AD-001: Nome curto
- **Escolha:** o que será usado.
- **Alternativa:** o que foi deixado de lado.
- **Por quê:** o motivo, em uma frase.
- **Quem decidiu:** a pessoa ou proposta do agente.

## Requisitos
| Requisito | Onde fica | Como testar |
|---|---|---|
| FR-001 | arquivo e função | o que o teste confere |

## Contratos
Funções, dados e erros que uma parte espera da outra.

## Dúvidas
- [DÚVIDA] Uma pergunta para cada decisão que só a pessoa pode tomar.

Regras:
- Todo requisito aparece na tabela.
- Escolha o mais simples que cumpre os requisitos. Não prepare o que ninguém pediu.
- Banco de dados, biblioteca nova, custo e segurança: se eu não decidi, vira [DÚVIDA].
- Sem dúvidas, escreva "Nenhuma".
- Escreva só esse arquivo. Não escreva código.

No fim, resuma as decisões, diga quais foram propostas suas e faça as perguntas que ficaram.
