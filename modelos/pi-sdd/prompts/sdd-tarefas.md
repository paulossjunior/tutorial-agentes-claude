---
description: "SDD: divide a construção em tarefas pequenas"
argument-hint: "<nome>"
---
Escreva `specs/$1/tarefas.md`, a lista do que construir, na ordem.

Antes, leia os outros textos de `specs/$1/` e o código.

Use este formato:

# Tarefas

- [ ] T001 (FR-001) Escrever o teste em `arquivo`
- [ ] T002 (FR-001) Fazer o teste passar em `arquivo`

Regras:
- Cada tarefa cita o requisito que atende e o arquivo que muda.
- O teste vem antes do código que o faz passar.
- Todo requisito tem pelo menos uma tarefa. Tarefa sem requisito não entra.
- Escreva só esse arquivo. Não escreva código.
