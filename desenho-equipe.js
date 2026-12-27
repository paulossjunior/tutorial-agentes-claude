// Dados do desenho do servidor da equipe (CrewAI ou LangChain). Quem desenha é o arquitetura.js.
window.DESENHO={
titulo:'Servidor da equipe',
descricao:'Diagrama de contêineres do servidor da equipe, no estilo C4. Você e o GitHub, o seu servidor com relógio, plantão, memória, equipe e pasta de trabalho, e o Claude. Os passos estão escritos na lista abaixo.',
agentes:['Product Owner','Analista','Arquiteto','Desenvolvedor','Tester','Pentester','Documentador'],

// Lugar de cada peça: [x, y, largura, altura] na tela larga (l) e na estreita (e).
pecas:{
  voce:{cor:'pessoa',icone:'pessoa',nome:'Você',tipo:'Pessoa',faz:'Pede, aprova o plano e decide o merge',l:[0,0,185,128],e:[0,0,100,76]},
  github:{cor:'fora',icone:'ramo',nome:'GitHub',tipo:'Sistema externo',faz:'Guarda os pedidos, a conversa e o código',l:[345,0,280,128],e:[135,0,225,76],fichas:['Issue','Comentários','Pull request']},
  claude:{cor:'fora',icone:'faisca',nome:'Claude',tipo:'Sistema externo: API da Anthropic',faz:'Pensa e escreve por cada agente',l:[705,0,215,128],e:[110,622,215,76]},
  relogio:{cor:'dentro',icone:'relogio',nome:'Relógio',tipo:'Contêiner: systemd',faz:'Chama o plantão a cada 5 minutos',l:[28,250,185,128],e:[10,146,145,74]},
  plantao:{cor:'dentro',icone:'terminal',nome:'Plantão',tipo:'Contêiner: Python',faz:'Acha o próximo pedido e cuida das etiquetas',l:[330,250,195,128],e:[185,146,135,74]},
  memoria:{cor:'dentro',icone:'banco',nome:'Memória',tipo:'Contêiner: arquivos, SQLite',faz:'Guarda o plano até você aprovar',l:[330,462,195,122],e:[10,250,145,74]},
  equipe:{cor:'dentro',icone:'equipe',nome:'Equipe',tipo:'Contêiner: CrewAI ou LangChain',l:[622,250,298,170],e:[10,356,340,140],agentes:true},
  pasta:{cor:'dentro',icone:'pasta',nome:'Pasta de trabalho',tipo:'Contêiner: clone do Git',faz:'Código, testes e documentação',l:[622,496,298,88],e:[10,526,185,66]}},
setas:{
  pede:{para:'github',de:'voce',l:'M185 64H345',e:'M100 38H135',txt:'conversa pelos<br>comentários da issue',pos:[265,64]},
  acorda:{para:'plantao',de:'relogio',l:'M213 314H330',e:'M155 183H185',txt:'acorda',pos:[269,314]},
  busca:{para:'github',de:'plantao',l:'M402 250V128',e:'M215 146V76',txt:'lê a issue e responde<br>nos comentários',pos:[402,190]},
  chama:{para:'equipe',de:'plantao',l:'M525 314H622',e:'M285 220V356',txt:'entrega<br>a issue',pos:[571,314]},
  guarda:{para:'memoria',de:'equipe',l:'M642 420V444Q642 456 630 456H586Q574 456 574 468V511Q574 523 562 523H525',e:'M80 356V324',txt:'guarda onde<br>parou',pos:[574,486]},
  pergunta:{para:'claude',de:'equipe',l:'M810 250V128',e:'M214 496V622',txt:'consulta<br>pela internet',pos:[810,190]},
  escreve:{para:'pasta',de:'equipe',l:'M790 420V496',e:'M100 496V526',txt:'escreve e testa',pos:[790,458]},
  entrega:{para:'github',de:'equipe',l:'M690 250V200Q690 188 678 188H592Q580 188 580 176V128',e:'M338 356V76',txt:'abre o<br>pull request',pos:[634,188]}},

// As mensagens, na ordem. Comandos e textos fixos são os do plantao.py; as respostas dos agentes, as da pasta exemplos.
// [passo, seta, texto do pacote, tipo, corpo, opções: a = agente, volta = vem pela mesma seta, vai = pergunta antes, obs]
mensagens:[
[0,'pede','pedido','Pedido','Criar o mural de recados\n\nQuero uma página com um campo de texto e um botão. O recado aparece no topo da lista, para todos. Recado vazio ou com mais de 280 letras é recusado, com um aviso.',{obs:'Etiqueta: equipe'}],
[1,'acorda','hora de olhar','Comando','# plantao.timer\nOnUnitActiveSec=5min\n\n# plantao.service\nuv run --quiet --env-file .env plantao.py',{obs:'Ainda não usa modelo: não custa nada.'}],
[2,'busca','há pedido?','Comando','gh issue list --state open --limit 200 \\\n  --json number,labels,comments'],
[2,'busca','issue 1','Dados','[{\n  "number": 1,\n  "labels": [{"name": "equipe"}],\n  "comments": []\n}]',{volta:1}],
[2,'busca','etiqueta','Decisão','A issue 1 tem a etiqueta equipe, e foi você quem a pôs.\nVou atender.\n\ngh issue edit 1 --add-label equipe-fazendo',{obs:'Quem decide é o programa, por regra fixa. Etiqueta posta por estranho é ignorada.'}],
[3,'chama','issue 1','Comando','uv run turno_langchain.py 1',{obs:'Com o CrewAI, o arquivo é turno_crewai.py.'}],
[3,'pergunta','histórias','Resposta','História 1: publicar um recado\n\nCA1. Dado que já existe um recado, quando publico outro, então o novo aparece acima do antigo.\nCA2. Dado o campo vazio ou só com espaços, quando publico, então nada é guardado e vejo um aviso.',{a:0,vai:'pedido'}],
[3,'pergunta','regras','Resposta','RN1. O texto tem de 1 a 280 letras, contadas depois de tirar os espaços do começo e do fim.\nRN2. A ordem é a de chegada, do mais novo ao mais antigo.\nRN3. O texto é mostrado como foi escrito, sem ser interpretado como HTML.',{a:1,vai:'histórias'}],
[3,'pergunta','decisões','Decisão','Ordenar por id, do maior para o menor.\nDescartado: guardar a hora. Ninguém pediu a hora, e o id já dá a ordem de chegada.\n\nInjeção de SQL: parâmetros com ?, nunca texto colado na consulta.',{a:2,vai:'regras'}],
[4,'guarda','onde parou','Dados','{\n  "thread_id": "issue-1",\n  "next": ["aprovacao"]\n}',{obs:'O programa pode terminar: na próxima ronda, ele continua deste ponto.'}],
[4,'busca','comentário: o plano','Comentário','Agente: este é o plano.\n\n[histórias, regras e decisões]\n\nPara seguir, responda só aprovar. Para mudar, escreva o que mudar.',{obs:'Etiqueta: equipe-aguardando'}],
[4,'pede','comentário: aprovar','Comentário','aprovar',{obs:'Ou escreva o que mudar, por exemplo: “O limite deve ser de 500 letras.” A equipe refaz o plano.'}],
[5,'chama','aprovar','Comando','uv run turno_langchain.py 1 aprovar'],
[5,'pergunta','código','Código','# app.py\ntexto = dados.get("texto", [""])[0].strip()\nif not texto:\n    return self.mostrar(400, "Escreva um recado antes de publicar.")\nif len(texto) > LIMITE:\n    return self.mostrar(400, f"O recado tem {len(texto)} letras. …")\nguardar(texto)',{a:3,vai:'plano'}],
[5,'escreve','testes','Decisão','python3 -m unittest\n\nRan 5 tests\nOK\n\nPassou: segue para os dois testers.',{a:3,obs:'Se falhasse, voltaria ao Desenvolvedor, com o erro. São até três rodadas.'}],
[5,'pergunta','parecer','Decisão','Enviei 281 letras. Esperava uma recusa com o limite.\nVoltou 400: “O recado tem 281 letras. O limite é 280.”\n\naprovado: true',{a:4,vai:'mural de teste'}],
[5,'pergunta','parecer','Decisão','Enviei  <script>alert(1)</script>\nVoltou  &lt;script&gt;  Resistiu.\n\naprovado: true',{a:5,vai:'mural de teste'}],
[5,'pergunta','registro','Resposta','O que mudou: agora existe um mural. O recado novo aparece no topo.\nDecisões: a ordem vem do id, e não da hora.\nTestes: cinco testes automáticos passaram.\nPendências: conferir o que acontece com um Content-Length que não é número.',{a:6,vai:'entrega'}],
[6,'entrega','pull request','Comando','gh pr create --base main --head equipe/issue-1 \\\n  --title "Issue 1: entrega da equipe de agentes" \\\n  --body "Closes #1 …"'],
[6,'busca','comentário: o link','Comentário','Agente: https://github.com/SEU-USUARIO/mural/pull/2\n\nPara pedir uma correção, comece o comentário com corrigir.',{obs:'Etiqueta: equipe-feito'}],
[6,'pede','merge','Decisão','Li o pull request 2 e abri o mural. Está como pedi.\n\nMerge pull request',{obs:'Só você faz o merge. Ou comente na issue: “corrigir: o aviso deve ficar em vermelho.”'}]
]
};
