Uma issue do GitHub recebeu a etiqueta "agente". O payload do webhook está
na descrição desta tarefa. Dele, use issue.number (N), issue.title,
issue.body, issue.html_url e repository.html_url.

1. Baixe o repositório com `multica repo checkout <repository.html_url>`.
2. Leia a issue e os comentários: `gh issue view N --comments`.
3. Se o pedido estiver ambíguo, comente suas perguntas na issue e pare.
4. Comente na issue que o trabalho começou.
5. Crie a branch `agente/issue-N` a partir da branch principal.
6. Implemente a mudança, com testes, e rode a suíte do projeto.
7. Crie `docs/registros/AAAA-MM-DD-issue-N.md` seguindo
   `docs/registros/MODELO.md`. Descreva o que aconteceu de fato.
8. Atualize o README ou a documentação se o uso do projeto mudou.
9. Faça commit e push da branch. Abra um pull request com `Closes #N`.
10. Comente na issue: link do pull request, resumo em até cinco linhas,
    resultado dos testes e o que ficou pendente.

Não faça merge. Uma pessoa revisa e decide.
