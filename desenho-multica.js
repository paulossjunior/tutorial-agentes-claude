// Dados do desenho do servidor com o Multica. Quem desenha é o arquitetura.js.
window.DESENHO={
titulo:'Servidor com o Multica',
descricao:'Diagrama de contêineres do servidor com o Multica, no estilo C4. Você e o GitHub, o seu servidor com Multica, daemon, banco de dados, agente e pasta de trabalho, e o Claude. Os passos estão escritos na lista abaixo.',
// Um agente só: aqui, cada ficha é uma atividade dele, e não uma pessoa da equipe.
atividades:true,
agentes:[['Ler o pedido','lupa'],['Programar','pasta'],['Rodar os testes','terminal'],['Registrar','fala']],

// Lugar de cada peça: [x, y, largura, altura] na tela larga (l) e na estreita (e).
pecas:{
  voce:{cor:'pessoa',icone:'pessoa',nome:'Você',tipo:'Pessoa',faz:'Pede, revisa e decide o merge',l:[0,0,185,128],e:[0,0,100,76]},
  github:{cor:'fora',icone:'ramo',nome:'GitHub',tipo:'Sistema externo',faz:'Guarda os pedidos, a conversa e o código',l:[345,0,280,128],e:[135,0,225,76],fichas:['Issue','Comentários','Pull request']},
  claude:{cor:'fora',icone:'faisca',nome:'Claude',tipo:'Sistema externo: Anthropic',faz:'Pensa e escreve pelo agente',l:[705,0,215,128],e:[110,622,215,76]},
  multica:{cor:'dentro',icone:'relogio',nome:'Multica',tipo:'Contêineres: site e API',faz:'Marca a hora da busca e mostra o histórico',l:[28,250,195,128],e:[10,146,145,74]},
  daemon:{cor:'dentro',icone:'terminal',nome:'Daemon',tipo:'Contêiner: programa do Multica',faz:'Pega a tarefa e abre o Claude Code',l:[335,250,195,128],e:[185,146,135,74]},
  banco:{cor:'dentro',icone:'banco',nome:'Banco de dados',tipo:'Contêiner: PostgreSQL',faz:'Guarda agentes, horários e execuções',l:[335,462,195,122],e:[10,250,145,74]},
  agente:{cor:'dentro',icone:'equipe',nome:'Agente Dev',tipo:'Contêiner: Claude Code',l:[622,250,298,170],e:[10,356,340,140],agentes:true},
  pasta:{cor:'dentro',icone:'pasta',nome:'Pasta de trabalho',tipo:'Contêiner: clone do Git',faz:'Código, testes e registro',l:[622,496,298,88],e:[10,526,185,66]}},
setas:{
  pede:{para:'github',de:'voce',l:'M185 64H345',e:'M100 38H135',txt:'conversa pelos<br>comentários da issue',pos:[265,64]},
  olha:{para:'multica',de:'voce',l:'M110 128V250',e:'M55 76V146',txt:'acompanha<br>no navegador',pos:[110,186]},
  guarda:{para:'banco',de:'multica',l:'M125 378V511Q125 523 137 523H335',e:'M80 220V250',txt:'guarda e lê',pos:[230,523]},
  busca:{para:'multica',de:'daemon',l:'M335 314H223',e:'M185 183H155',txt:'pede tarefa e<br>conta o que fez',pos:[279,314]},
  abre:{para:'agente',de:'daemon',l:'M530 314H622',e:'M285 220V356',txt:'abre com<br>o roteiro',pos:[574,314]},
  fala:{para:'github',de:'agente',l:'M650 250V212Q650 200 638 200H442Q430 200 430 188V128',e:'M331 356V76',txt:'lê a issue e responde<br>nos comentários',pos:[515,200]},
  entrega:{para:'github',de:'agente',l:'M690 250V172Q690 160 678 160H602Q590 160 590 148V128',e:'M347 356V76',txt:'abre o<br>pull request',pos:[645,160]},
  pergunta:{para:'claude',de:'agente',l:'M810 250V128',e:'M214 496V622',txt:'consulta<br>pela internet',pos:[810,190]},
  escreve:{para:'pasta',de:'agente',l:'M790 420V496',e:'M100 496V526',txt:'escreve e testa',pos:[790,458]}},

// As mensagens, na ordem. O pedido, as respostas e os comentários são os do nosso teste; os comandos, os do roteiro do agente.
// [passo, seta, texto do pacote, tipo, corpo, opções: a = atividade, volta = vem pela mesma seta, vai = pergunta antes, obs]
mensagens:[
[0,'pede','pedido','Pedido','Cumprimentar pelo nome informado\n\nAo rodar python3 ola.py Ana, o programa deve imprimir Olá, Ana! Sem nome, continua imprimindo Olá, mundo! Inclua testes.',{obs:'Etiqueta: agente'}],
[1,'guarda','hora de buscar','Dados','Automação: Buscar issues novas\nAgente: Dev\nHorário: */30 8-18 * * 1-5\nFuso: America/Sao_Paulo',{obs:'A cada 30 minutos, das 8h às 18h30, de segunda a sexta. O relógio é do próprio Multica.'}],
[2,'busca','há tarefa?','Pedido','Há alguma execução esperando por este servidor?',{obs:'É o daemon que pergunta ao Multica. Nenhuma porta fica aberta para a internet.'}],
[2,'busca','execução','Dados','Procure trabalho novo no repositório SEU-USUARIO/SEU-REPO e execute no máximo uma issue por rodada.\n\n[segue o roteiro completo]',{volta:1,obs:'É o começo do arquivo runbook-periodico.md.'}],
[2,'abre','roteiro e regras','Dados','- Leia o CLAUDE.md do repositório antes de mudar qualquer arquivo.\n- Faça a menor mudança que resolve o pedido.\n- Rode os testes. Relate falhas com a saída real, sem esconder nada.\n- Nunca faça merge, push na branch principal ou push forçado.',{obs:'São regras do arquivo agente.md. O Claude Code roda na conta multica, que não administra a máquina.'}],
[3,'pergunta','procurar issue','Decisão','Pegar a issue mais antiga com a etiqueta agente.\nSe não houver, procurar uma com comentário novo seu.\nSe também não houver, encerrar.',{a:0,vai:'roteiro',obs:'O modelo já trabalha aqui: cada busca gasta um pouco do seu plano, mesmo sem issue nova.'}],
[3,'fala','há pedido?','Comando','gh issue list --repo SEU-USUARIO/SEU-REPO \\\n  --state open --label agente --limit 200 \\\n  --json number,createdAt',{a:0}],
[3,'fala','issue 6','Dados','[{\n  "number": 6,\n  "createdAt": "…"\n}]',{a:0,volta:1}],
[3,'fala','etiqueta','Decisão','Quem pôs a etiqueta foi você. Posso atender.\n\ngh issue edit 6 \\\n  --remove-label agente,agente-feito,agente-duvida \\\n  --add-label agente-fazendo',{a:0,obs:'Quem decide é o modelo, seguindo o roteiro. Se a etiqueta for de outra pessoa, ele para e avisa na issue.'}],
[4,'escreve','projeto','Comando','multica repo checkout \\\n  https://github.com/SEU-USUARIO/SEU-REPO',{a:0,obs:'A cópia do projeto fica no servidor, na branch agente/issue-6.'}],
[4,'pergunta','código','Código','$ python3 ola.py Ana\nOlá, Ana!\n\n$ python3 ola.py\nOlá, mundo!',{a:1,vai:'issue e projeto',obs:'O que o programa novo responde.'}],
[4,'escreve','testes','Decisão','python3 -m unittest\n\n15 testes, todos passaram.\nPosso entregar.',{a:2}],
[4,'escreve','registro','Resposta','docs/registros/2026-12-27-issue-6.md\n\nPedido, o que mudou, decisões, como verificar e pendências.',{a:3,obs:'O registro vai no mesmo pull request que o código.'}],
[5,'entrega','pull request','Comando','git push -u origin agente/issue-6\n\ngh pr create … "Closes #6"',{a:3,obs:'Os comandos estão resumidos. “Closes” fecha a issue sozinha quando você faz o merge.'}],
[5,'fala','comentário: a entrega','Comentário','Agente: pull request aberto: #7\n\n- python3 ola.py Ana imprime Olá, Ana!; sem nome, continua Olá, mundo!\n- Dois testes novos, uso no README e registro em docs/registros\n\nTestes: python3 -m unittest, 15 testes, todos passaram.',{a:3,obs:'Etiqueta: agente-feito'}],
[5,'busca','histórico','Dados','Execução concluída.\n\nO daemon manda ao Multica o que o agente fez: as ferramentas que usou e um resumo das saídas.',{obs:'Esse histórico pode ter trechos do seu código. Ele fica no banco do seu servidor.'}],
[5,'olha','ver o agente','Dados','http://localhost:3000\n\nTeam → My agents → Dev\nNow: o que ele faz agora\nRecent work: o que já fez',{obs:'É opcional, e passa pelo túnel SSH. Para conversar com o agente, use a issue.'}],
[6,'pede','comentário: correção','Comentário','Em ola.py, tire os espaços antes e depois do nome. Com "  Ana ", o resultado deve ser "Olá, Ana!". Inclua um teste.',{obs:'Só o comentário já basta: na próxima busca, o agente lê e corrige.'}],
[6,'pergunta','correção','Código','# ola.py\ndef saudacao(nome):\n    return f"Olá, {nome.strip() or \'mundo\'}!"',{a:1,vai:'comentário'}],
[6,'fala','comentário: o que mudou','Comentário','Agente: [o que mudou em cada ponto que você pediu e o resultado dos testes]',{a:3,obs:'O pull request é o mesmo, com mais um commit.'}],
[6,'pede','merge','Decisão','Li o pull request 7 e testei o programa. Está como pedi.\n\nMerge pull request',{obs:'Só você faz o merge. É a única parte da conversa fora da issue.'}]
]
};
