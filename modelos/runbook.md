Uma issue do GitHub recebeu a etiqueta "agente". O payload do webhook está
na descrição desta tarefa. Dele, use issue.number (N), issue.title,
issue.body, issue.html_url e repository.html_url.

1. Baixe o repositório com `multica repo checkout <repository.html_url>`.
2. Leia a issue e os comentários: `gh issue view N --comments`.
3. Se o pedido estiver ambíguo, comente suas perguntas na issue e pare.
4. Comente na issue que o trabalho começou.
5. Use a branch `agente/issue-N`. Se ela não existir, crie a partir da
   branch principal. Se existir, continue nela.
6. Se essa branch já tem um pull request aberto (número P), esta tarefa é uma
   correção. Leia os comentários com `gh pr view P --comments` e os feitos nas
   linhas do código:

   gh api repos/{owner}/{repo}/pulls/P/comments --paginate \
     --jq '.[] | {autor: .user.login, arquivo: .path, linha: .line, texto: .body, data: .created_at}'

   Atenda aos pedidos que ainda faltam, feitos por quem aplicou a etiqueta
   (sender.login no payload). As suas respostas anteriores podem aparecer com
   o mesmo nome: são histórico, não pedidos. Se o pull request foi fechado sem
   merge, comente a dúvida na issue e pare.
7. Implemente a mudança, com testes, e rode a suíte do projeto.
8. Crie `docs/registros/AAAA-MM-DD-issue-N.md` seguindo
   `docs/registros/MODELO.md`. Descreva o que aconteceu de fato. Em uma
   correção, atualize o registro que já existe e preencha "Revisões".
9. Atualize o README ou a documentação se o uso do projeto mudou.
10. Faça commit e push da branch. Se ainda não houver pull request, abra um
    com `Closes #N`. Se houver, responda nele o que mudou em cada ponto.
11. Comente na issue: link do pull request, resumo em até cinco linhas,
    resultado dos testes e o que ficou pendente.

Não faça merge. Uma pessoa revisa e decide.
