// Dados do desenho do projeto da equipe, em CrewAI ou LangChain: data-ferramenta, na página, escolhe. Quem desenha é o arquitetura.js.
{
const LC=document.querySelector('.cena').dataset.ferramenta==='langchain',nome=LC?'LangChain':'CrewAI',arq=LC?'equipe_langgraph.py':'equipe_crewai.py',rodar=`cd ~/equipe\nuv run --env-file .env ${arq} 1`;
window.DESENHO={
titulo:`Projeto com ${nome}`,
descricao:`Diagrama de contêineres do projeto com ${nome}, no estilo C4. Você e o GitHub, o seu servidor com o programa da equipe, os prompts, a pasta de trabalho${LC?' e a memória':''}, e o Claude. Os passos estão escritos na lista abaixo.`,
agentes:['Product Owner','Analista','Arquiteto','Desenvolvedor','Tester','Pentester','Documentador'],

// Este desenho cabe na coluna do texto: tem menos peças e outro tamanho.
corte:560,fila:true,folga:78,
quadro:{l:[700,600],e:LC?[360,636]:[360,608]},
piso:{l:[0,196,700,404],e:LC?[0,122,360,404]:[0,122,360,376]},

// Lugar de cada peça: [x, y, largura, altura] na tela larga (l) e na estreita (e).
pecas:{
  voce:{cor:'pessoa',icone:'pessoa',nome:'Você',tipo:'Pessoa',faz:'Pede, aprova o plano e decide o merge',l:[0,0,170,118],e:[0,0,100,76]},
  github:{cor:'fora',icone:'ramo',nome:'GitHub',tipo:'Sistema externo',faz:'Guarda o pedido e o código',l:[265,0,215,118],e:[135,0,225,76],fichas:['Issue','Pull request']},
  claude:{cor:'fora',icone:'faisca',nome:'Claude',tipo:'Sistema externo: API',faz:'Pensa e escreve por cada agente',l:[535,0,165,118],e:[80,LC?560:532,215,76]},
  equipe:{cor:'dentro',icone:'equipe',nome:'Equipe',tipo:`Contêiner: ${arq}, ${LC?'LangGraph':'CrewAI Flows'}`,faz:'Passa a entrega de um agente para o próximo.',l:[20,222,660,150],e:[10,150,340,150],agentes:true},
  prompts:{cor:'dentro',icone:'fala',nome:'Prompts',tipo:'Contêiner: arquivos',faz:'O papel de cada agente',l:[20,450,190,92],e:[10,352,152,66]},
  pasta:{cor:'dentro',icone:'pasta',nome:'Pasta de trabalho',tipo:'Contêiner: Git',faz:'Código, testes e documentação',l:LC?[245,450,215,92]:[245,450,435,92],e:[198,352,152,66]},
  ...(LC&&{memoria:{cor:'dentro',icone:'banco',nome:'Memória',tipo:'Contêiner: SQLite',faz:'O plano, até você aprovar',l:[495,450,185,92],e:[10,440,152,66]}})},
setas:{
  pede:{para:'github',de:'voce',l:'M170 59H265',e:'M100 38H135',txt:'abre a issue,<br>faz o merge',pos:[216,59]},
  chama:{para:'equipe',de:'voce',l:'M85 118V222',e:'M50 76V150',txt:'roda o comando,<br>aprova o plano',pos:[85,168]},
  le:{para:'github',de:'equipe',l:'M325 222V118',e:'M215 150V76',txt:'lê a issue',pos:[325,168]},
  entrega:{para:'github',de:'equipe',l:'M425 222V118',e:'M300 150V76',txt:'abre o<br>pull request',pos:[425,168]},
  pergunta:{para:'claude',de:'equipe',l:'M617 222V118',e:LC?'M187 300V560':'M180 300V532',txt:'consulta<br>pela internet',pos:[617,168]},
  regras:{para:'prompts',de:'equipe',l:'M115 372V450',e:'M86 300V352',txt:'lê o papel',pos:[115,411]},
  escreve:{para:'pasta',de:'equipe',l:'M352 372V450',e:'M274 300V352',txt:'escreve e testa',pos:[352,411]},
  ...(LC&&{guarda:{para:'memoria',de:'equipe',l:'M587 372V450',e:'M173 300V473H162',txt:'guarda onde parou',pos:[587,411]}})},

// As mensagens, na ordem. Os comandos são os do tutorial; as respostas dos agentes, as da pasta exemplos.
// [passo, seta, texto do pacote, tipo, corpo, opções: a = agente, volta = vem pela mesma seta, vai = pergunta antes, ficha, obs]
mensagens:[
[0,'pede','issue 1','Pedido','Criar o mural de recados\n\nQuero uma página com um campo de texto e um botão. O recado aparece no topo da lista, para todos. Recado vazio ou com mais de 280 letras é recusado, com um aviso.'],
[1,'chama','comando','Comando',rodar,{obs:'O 1 é o número da issue.'}],
[1,'le','o que diz a issue?','Dados','Título e texto da issue 1.',{volta:1,obs:'Quem busca é o comum.py, um programa simples, sem IA.'}],
[2,'regras','papel','Dados','papeis/po.md\n\nO cargo, a missão e as regras do Product Owner.',{a:0,volta:1,obs:'Cada agente lê o próprio arquivo antes de trabalhar.'}],
[2,'pergunta','histórias','Resposta','História 1: publicar um recado\n\nCA1. Dado que já existe um recado, quando publico outro, então o novo aparece acima do antigo.\nCA2. Dado o campo vazio ou só com espaços, quando publico, então nada é guardado e vejo um aviso.',{a:0,vai:'pedido'}],
[2,'pergunta','regras','Resposta','RN1. O texto tem de 1 a 280 letras, contadas depois de tirar os espaços do começo e do fim.\nRN2. A ordem é a de chegada, do mais novo ao mais antigo.\nRN3. O texto é mostrado como foi escrito, sem ser interpretado como HTML.',{a:1,vai:'histórias'}],
[2,'pergunta','decisões','Decisão','Ordenar por id, do maior para o menor.\nDescartado: guardar a hora. Ninguém pediu a hora, e o id já dá a ordem de chegada.',{a:2,vai:'regras'}],
...(LC?[
[3,'guarda','onde parou','Dados','{\n  "thread_id": "issue-1",\n  "next": ["aprovacao"]\n}',{obs:'O programa termina aqui. Você pode ler o plano com calma e responder outro dia.'}],
[3,'chama','aprovar','Comando',rodar+' aprovar',{obs:'Ou escreva o que mudar no lugar de aprovar, entre aspas: a equipe refaz o plano.'}]]:[
[3,'chama','o plano','Dados','Escreva aprovar para seguir, ou diga o que mudar no plano:',{volta:1,obs:'O programa fica parado no terminal, à sua espera. Por isso o tutorial usa o tmux.'}],
[3,'chama','aprovar','Decisão','aprovar',{obs:'Ou diga o que mudar. O CrewAI usa o modelo para entender se a sua resposta aprova ou pede mudança.'}]]),
[4,'pergunta','código','Código','# app.py\ntexto = dados.get("texto", [""])[0].strip()\nif not texto:\n    return self.mostrar(400, "Escreva um recado antes de publicar.")',{a:3,vai:'plano'}],
[4,'escreve','testes','Decisão','python3 -m unittest\n\nRan 5 tests\nOK\n\nPassou: segue para os testers.',{a:3,obs:'Se falhasse, voltaria ao Desenvolvedor, com o erro. São até três rodadas.'}],
[5,'pergunta','parecer','Decisão','Enviei 281 letras. Esperava uma recusa com o limite.\nVoltou 400: “O recado tem 281 letras. O limite é 280.”\n\naprovado: true',{a:4,vai:'mural de teste'}],
[5,'pergunta','parecer','Decisão','Enviei  <script>alert(1)</script>\nVoltou  &lt;script&gt;  Resistiu.\n\naprovado: true',{a:5,vai:'mural de teste',obs:LC?'No LangGraph, os dois testers trabalham ao mesmo tempo.':'No nosso Flow, os testers trabalham um depois do outro.'}],
[6,'pergunta','registro','Resposta','O que mudou: agora existe um mural. O recado novo aparece no topo.\nDecisões: a ordem vem do id, e não da hora.\nTestes: cinco testes automáticos passaram.',{a:6,vai:'entrega'}],
[6,'entrega','pull request','Comando','gh pr create --base main --head equipe/issue-1 \\\n  --title "Issue 1: entrega da equipe de agentes" \\\n  --body "Closes #1 …"',{ficha:1}],
[6,'pede','merge','Decisão','Li o pull request e abri o mural. Está como pedi.\n\nMerge pull request',{ficha:1,obs:'Só você faz o merge. A equipe nunca faz isso por você.'}]
]};
}
