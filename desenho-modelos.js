// Dados do desenho de quem usa qual modelo (parte 3 de Domine os agentes). Quem desenha é o arquitetura.js.
window.DESENHO={
titulo:'Equipe de leitura',
descricao:'Diagrama de contêineres da equipe de leitura, no estilo C4. Você, o seu computador com o programa rodar.py, o coordenador em Opus, seis leitores em Haiku, a pasta das atas e a conferência, e o Claude com os dois modelos. Os passos estão escritos na lista abaixo.',
sistema:'Seu computador',legendaDentro:'Contêiner: programa, agente ou pasta no seu computador',
agentes:['Leitor 1','Leitor 2','Leitor 3','Leitor 4','Leitor 5','Leitor 6'],

// Lugar de cada peça: [x, y, largura, altura] na tela larga (l) e na estreita (e).
quadro:{l:[935,625],e:[360,580]},piso:{l:[0,218,935,407],e:[0,118,360,452]},
pecas:{
  voce:{cor:'pessoa',icone:'pessoa',nome:'Você',tipo:'Pessoa',faz:'Escolhe o modelo de cada agente',l:[28,0,185,128],e:[10,0,130,76]},
  claude:{cor:'fora',icone:'faisca',nome:'Claude',tipo:'Sistema externo',faz:'Cobra pelo modelo que responde',l:[665,0,255,128],e:[160,0,190,76],fichas:['Opus','Haiku']},
  programa:{cor:'dentro',icone:'terminal',nome:'rodar.py',tipo:'Contêiner: Python',faz:'Chama o coordenador e soma o custo',l:[28,250,185,128],e:[10,146,145,74]},
  chefe:{cor:'dentro',icone:'pessoa',nome:'Coordenador',tipo:'Contêiner: Opus',faz:'Divide, junta e grava a resposta',l:[330,250,195,128],e:[185,146,140,74]},
  equipe:{cor:'dentro',icone:'equipe',nome:'Leitores',tipo:'Contêiner: seis em Haiku',l:[622,250,298,170],e:[40,290,290,140],agentes:true},
  nota:{cor:'dentro',icone:'lupa',nome:'atas.py',tipo:'Contêiner: Python',faz:'Confere as 30 compras',l:[28,432,185,110],e:[10,484,145,74]},
  pasta:{cor:'dentro',icone:'pasta',nome:'Pasta das atas',tipo:'Contêiner: 24 arquivos',faz:'As atas e a resposta',l:[622,496,298,88],e:[185,484,165,74]}},
setas:{
  pede:{para:'programa',de:'voce',l:'M120 128V250',e:'M75 76V146',txt:'um comando',pos:[120,190]},
  chama:{para:'chefe',de:'programa',l:'M213 314H330',e:'M155 183H185',txt:'o pedido',pos:[271,314]},
  divide:{para:'equipe',de:'chefe',l:'M525 314H622',e:'M255 220V290',txt:'quatro atas<br>para cada',pos:[573,314]},
  pensa:{para:'claude',de:'chefe',l:'M428 250V76Q428 64 440 64H665',e:'M255 146V76',txt:'usa o Opus',pos:[500,64]},
  pergunta:{para:'claude',de:'equipe',l:'M810 250V128',e:'M170 290V76',txt:'usam o Haiku',pos:[810,190]},
  escreve:{para:'pasta',de:'equipe',l:'M790 420V496',e:'M267 430V484',txt:'leem',pos:[790,458]},
  testa:{para:'pasta',de:'chefe',l:'M428 378V496Q428 508 440 508H622',e:'M325 183H333Q345 183 345 195V484',txt:'grava a resposta',pos:[520,508]},
  avalia:{para:'nota',de:'programa',l:'M120 378V432',e:'M24 220V484',txt:'pede a nota',pos:[120,405]},
  confere:{para:'pasta',de:'nota',l:'M213 534H622',e:'M155 521H185',txt:'compara com a lista certa',pos:[330,534]}},

// As mensagens, na ordem. São de uma execução de 30 de dezembro de 2026; os textos longos estão resumidos.
// [passo, seta, texto do pacote, tipo, corpo, opções: a = agente, volta = vem pela mesma seta, vai = pergunta antes, ficha = modelo aceso, obs]
mensagens:[
[0,'pede','comando','Comando','MODELO=opus python3 rodar.py ler-equipe',{obs:'MODELO escolhe só o modelo do coordenador.'}],
[1,'chama','o pedido','Pedido','Você coordena. Não leia as atas.\n\nLeia o PEDIDO.md, liste as atas e divida entre seis leitores, chamados ao mesmo tempo, com quatro atas para cada um.',{obs:'É o começo do arquivo pedidos/ler-equipe.md.'}],
[1,'pensa','como dividir','Decisão','24 atas, seis leitores, quatro atas para cada um.',{vai:'pedido',ficha:0,obs:'Resumo nosso. O Opus lê pouco: o pedido e a lista de arquivos.'}],
[2,'divide','atas 1 a 4','Pedido','Leia o PEDIDO.md e depois, por inteiro, estas quatro atas: ata-01.md, ata-02.md, ata-03.md, ata-04.md.\n\nDevolva as notas fiscais que se encaixam no pedido.',{a:0,obs:'O leitor usa o Haiku porque o arquivo dele, leitor.md, tem a linha model: haiku.'}],
[2,'divide','atas 17 a 20','Pedido','Leia o PEDIDO.md e depois, por inteiro, estas quatro atas: ata-17.md, ata-18.md, ata-19.md, ata-20.md.',{a:4,obs:'Os seis recebem o pedido quase ao mesmo tempo. Aqui mostramos dois.'}],
[3,'escreve','atas','Dados','"Ana disse que gostou do resultado da nota 5316, e o assunto ficou por aí."',{a:4,volta:1,obs:'Um trecho da ata 17.'}],
[3,'pergunta','é aprovação?','Resposta','Nota 5316: R$ 925,00 (5 × R$ 185,00).\nSem aprovação: gostar do resultado não é votação.',{a:4,vai:'quatro atas',ficha:1,obs:'O grosso da leitura acontece aqui, no modelo mais barato.'}],
[4,'divide','seis notas','Resposta','Li o PEDIDO.md e as quatro atas por inteiro.\n\nSeis notas se encaixam: 5316, 5390, 5521, 5534, 5550 e 5596.',{a:4,volta:1,obs:'Ao Opus chega só o resumo, e não as quatro atas.'}],
[5,'pensa','juntar','Decisão','30 notas no total.\n\nPonto a confirmar: em 13 delas, a ata só diz que alguém gostou do resultado.',{vai:'seis relatos',ficha:0,obs:'Juntar e apontar a dúvida é o trabalho que ficou com o modelo maior.'}],
[5,'testa','resposta.txt','Dados','4178\n4187\n4260\n4264\n4329\n…'],
[6,'avalia','confira','Comando','atas.conferir(pasta, certas)',{obs:'Quem confere é um programa, com a lista certa que ele mesmo criou.'}],
[6,'confere','30 de 30','Dados','Achou 30 de 30.\nFaltaram: nenhuma.\nInventadas: nenhuma.'],
[6,'pede','a conta','Resposta','US$ 0.37, 39 segundos\n\nOpus, o coordenador: US$ 0,35\nHaiku, os seis leitores: US$ 0,02',{volta:1,obs:'O Opus sozinho gastou US$ 0,99 na mesma tarefa. A separação por modelo vem do relatório do Claude Code.'}]
]
};
