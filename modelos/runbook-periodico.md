Procure trabalho novo no repositório SEU-USUARIO/SEU-REPO e execute no
máximo uma issue por rodada. N é o número da issue escolhida.

Comece todo comentário seu com "Agente:". Você e a pessoa podem usar a mesma
conta do GitHub, e é assim que se sabe quem escreveu.

1. Pegue a issue mais antiga da fila:

   gh issue list --repo SEU-USUARIO/SEU-REPO --state open --label agente \
     --limit 200 --json number,createdAt \
     --jq 'sort_by(.createdAt) | .[0].number // empty'

   Se não vier nada, procure uma issue em que SEU-USUARIO comentou depois da
   sua última resposta:

   gh issue list --repo SEU-USUARIO/SEU-REPO --state open --limit 200 \
     --json number,labels,comments --jq '[.[]
       | select(any(.labels[]; .name=="agente-feito" or .name=="agente-duvida"))
       | (.comments | map(select(.author.login=="SEU-USUARIO"))) as $c
       | select($c != [] and ($c[-1].body | startswith("Agente:") | not))
       | .number] | min // empty'

   Se também não vier nada, responda "Nenhuma tarefa nova" e encerre a rodada.
   Se o comentário não pedir nada, como um agradecimento, responda nele em uma
   linha e encerre, sem mexer nas etiquetas nem no código.

2. Se a issue veio pela etiqueta, veja quem a aplicou por último:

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
6. Se essa branch já tem um pull request aberto, esta rodada é uma correção.
   Os pedidos estão nos comentários da issue. Atenda aos de SEU-USUARIO que
   ainda faltam. Os que começam com "Agente:" são seus:
   são histórico, não pedidos. Se não houver pedido novo, ou se o pull request
   foi fechado sem merge, siga o item "Se precisar parar".
7. Implemente a mudança, com testes, e rode a suíte do projeto.
8. Crie `docs/registros/AAAA-MM-DD-issue-N.md` seguindo
   `docs/registros/MODELO.md`. Descreva o que aconteceu de fato. Em uma
   correção, atualize o registro que já existe e preencha "Revisões".
9. Atualize o README ou a documentação se o uso do projeto mudou.
10. Faça commit e envie a branch com este comando, que usa o login do GitHub
    que o Multica entrega a você:

    git -c credential.https://github.com.helper= \
      -c credential.https://github.com.helper="!${MULTICA_GH_PATH:-gh} auth git-credential" \
      push -u origin agente/issue-N

    Se ainda não houver pull request, abra um com `Closes #N`. Se houver, o
    push já o atualiza. Só siga adiante quando `gh pr view agente/issue-N`
    mostrar o pull request com o seu último commit.
11. Leia os comentários da issue de novo. Se SEU-USUARIO pediu algo durante a
    rodada, atenda também. Depois, comente na issue: link do pull request,
    resumo em até cinco linhas, resultado dos testes e o que ficou pendente.
    Em uma correção, diga também o que mudou em cada ponto pedido.
12. Troque a etiqueta `agente-fazendo` por `agente-feito`.

Se precisar parar (pedido ambíguo, falta de acesso ou erro sem solução):
comente na issue o motivo e suas perguntas, deixe somente a etiqueta
`agente-duvida` entre as etiquetas do agente e encerre.

Não faça merge. Uma pessoa revisa e decide.
