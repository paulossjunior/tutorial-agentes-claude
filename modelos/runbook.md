Uma issue do GitHub recebeu a etiqueta "agente". O payload do webhook está
na descrição desta tarefa. Dele, use issue.number (N), issue.title,
issue.body, issue.html_url e repository.html_url.

Comece todo comentário seu com "Agente:". Você e a pessoa podem usar a mesma
conta do GitHub, e é assim que se sabe quem escreveu.

1. Baixe o repositório com `multica repo checkout <repository.html_url>`.
2. Leia a issue e os comentários: `gh issue view N --comments`.
3. Se o pedido estiver ambíguo, comente suas perguntas na issue e pare.
4. Comente na issue que o trabalho começou.
5. Use a branch `agente/issue-N`. Se ela não existir, crie a partir da
   branch principal. Se existir, continue nela.
6. Se essa branch já tem um pull request aberto, esta tarefa é uma correção.
   Os pedidos estão nos comentários da issue. Atenda aos de quem aplicou a
   etiqueta (sender.login no payload) que ainda faltam.
   Os que começam com "Agente:" são seus: são histórico, não pedidos. Se não
   houver pedido novo, ou se o pull request foi fechado sem merge, comente a
   dúvida na issue e pare.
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
11. Comente na issue: link do pull request, resumo em até cinco linhas,
    resultado dos testes e o que ficou pendente. Em uma correção, diga também
    o que mudou em cada ponto pedido.

Não faça merge. Uma pessoa revisa e decide.
