Procure trabalho novo no repositório SEU-USUARIO/SEU-REPO e execute no
máximo uma issue por rodada. N é o número da issue escolhida.

1. Pegue a issue mais antiga da fila:

   gh issue list --repo SEU-USUARIO/SEU-REPO --state open --label agente \
     --limit 200 --json number,createdAt \
     --jq 'sort_by(.createdAt) | .[0].number // empty'

   Se não vier nada, responda "Nenhuma tarefa nova" e encerre a rodada.

2. Veja quem aplicou a etiqueta por último:

   gh api repos/SEU-USUARIO/SEU-REPO/issues/N/events --paginate \
     --jq '.[] | select(.event=="labeled" and .label.name=="agente") | .actor.login' |
     tail -1

   Se não for SEU-USUARIO, siga o item "Se precisar parar".

3. Reserve a issue, para outra rodada não pegá-la, e comente que começou:

   gh issue edit N --repo SEU-USUARIO/SEU-REPO \
     --remove-label agente,agente-feito,agente-duvida \
     --add-label agente-fazendo

4. Baixe o projeto com
   `multica repo checkout https://github.com/SEU-USUARIO/SEU-REPO`.
   Leia a issue e os comentários com `gh issue view N --comments`.
5. Use a branch `agente/issue-N`. Se ela não existir, crie a partir da
   branch principal. Se existir, continue nela.
6. Se essa branch já tem um pull request aberto (número P), esta rodada é uma
   correção. Leia os comentários gerais e os feitos nas linhas do código:

   gh pr view P --repo SEU-USUARIO/SEU-REPO --comments
   gh api repos/SEU-USUARIO/SEU-REPO/pulls/P/comments --paginate \
     --jq '.[] | {autor: .user.login, arquivo: .path, linha: .line, texto: .body, data: .created_at}'

   Atenda aos pedidos de SEU-USUARIO que ainda faltam. As suas respostas
   anteriores aparecem com o mesmo nome: são histórico, não pedidos. Se o pull
   request foi fechado sem merge, siga o item "Se precisar parar".
7. Implemente a mudança, com testes, e rode a suíte do projeto.
8. Crie `docs/registros/AAAA-MM-DD-issue-N.md` seguindo
   `docs/registros/MODELO.md`. Descreva o que aconteceu de fato. Em uma
   correção, atualize o registro que já existe e preencha "Revisões".
9. Atualize o README ou a documentação se o uso do projeto mudou.
10. Faça commit e push da branch. Se ainda não houver pull request, abra um
    com `Closes #N`. Se houver, responda nele o que mudou em cada ponto.
11. Comente na issue: link do pull request, resumo em até cinco linhas,
    resultado dos testes e o que ficou pendente.
12. Troque a etiqueta `agente-fazendo` por `agente-feito`.

Se precisar parar (pedido ambíguo, falta de acesso ou erro sem solução):
comente na issue o motivo e suas perguntas, deixe somente a etiqueta
`agente-duvida` entre as etiquetas do agente e encerre.

Não faça merge. Uma pessoa revisa e decide.
