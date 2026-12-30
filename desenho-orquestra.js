// Dados do desenho da equipe que programa (parte 1 de Domine os agentes). Quem desenha é o arquitetura.js.
window.DESENHO={
titulo:'Equipe de agentes',
descricao:'Diagrama de contêineres da forma equipe, no estilo C4. Você, o seu computador com o programa rodar.py, o coordenador, quatro ajudantes, a cópia da pasta e a nota, e o Claude. Os passos estão escritos na lista abaixo.',
sistema:'Seu computador',legendaDentro:'Contêiner: programa, agente ou pasta no seu computador',
agentes:['Preço','Estoque','Recibo','Agenda'],

// Lugar de cada peça: [x, y, largura, altura] na tela larga (l) e na estreita (e).
quadro:{l:[935,625],e:[360,580]},piso:{l:[0,218,935,407],e:[0,118,360,452]},
pecas:{
  voce:{cor:'pessoa',icone:'pessoa',nome:'Você',tipo:'Pessoa',faz:'Escolhe a forma e lê o placar',l:[28,0,185,128],e:[10,0,130,76]},
  claude:{cor:'fora',icone:'faisca',nome:'Claude',tipo:'Sistema externo: Anthropic',faz:'Pensa e escreve por cada agente',l:[705,0,215,128],e:[160,0,190,76]},
  programa:{cor:'dentro',icone:'terminal',nome:'rodar.py',tipo:'Contêiner: Python',faz:'Copia a pasta, chama o agente e mede',l:[28,250,185,128],e:[10,146,145,74]},
  chefe:{cor:'dentro',icone:'pessoa',nome:'Coordenador',tipo:'Contêiner: Claude Code',faz:'Divide, espera e roda os testes',l:[330,250,195,128],e:[185,146,140,74]},
  equipe:{cor:'dentro',icone:'equipe',nome:'Ajudantes',tipo:'Contêiner: quatro subagentes',l:[622,250,298,170],e:[40,290,290,140],agentes:true},
  nota:{cor:'dentro',icone:'lupa',nome:'nota.py',tipo:'Contêiner: Python',faz:'Dá a nota com 20 perguntas',l:[28,432,185,110],e:[10,484,145,74]},
  pasta:{cor:'dentro',icone:'pasta',nome:'Cópia da pasta',tipo:'Contêiner: arquivos do bazar',faz:'Um arquivo para cada ajudante',l:[622,496,298,88],e:[185,484,165,74]}},
setas:{
  pede:{para:'programa',de:'voce',l:'M120 128V250',e:'M75 76V146',txt:'um comando',pos:[120,190]},
  chama:{para:'chefe',de:'programa',l:'M213 314H330',e:'M155 183H185',txt:'o pedido',pos:[271,314]},
  divide:{para:'equipe',de:'chefe',l:'M525 314H622',e:'M255 220V290',txt:'uma parte<br>para cada',pos:[573,314]},
  pensa:{para:'claude',de:'chefe',l:'M428 250V76Q428 64 440 64H705',e:'M255 146V76',txt:'consulta<br>pela internet',pos:[500,64]},
  pergunta:{para:'claude',de:'equipe',l:'M810 250V128',e:'M170 290V76',txt:'cada um<br>consulta o seu',pos:[810,190]},
  escreve:{para:'pasta',de:'equipe',l:'M790 420V496',e:'M267 430V484',txt:'escreve e confere',pos:[790,458]},
  testa:{para:'pasta',de:'chefe',l:'M428 378V496Q428 508 440 508H622',e:'M325 183H333Q345 183 345 195V484',txt:'roda os testes',pos:[520,508]},
  avalia:{para:'nota',de:'programa',l:'M120 378V432',e:'M24 220V484',txt:'pede a nota',pos:[120,405]},
  confere:{para:'pasta',de:'nota',l:'M213 534H622',e:'M155 521H185',txt:'faz 20 perguntas ao código',pos:[330,534]}},

// As mensagens, na ordem. São de uma execução de 30 de dezembro de 2026; os textos longos estão resumidos.
// [passo, seta, texto do pacote, tipo, corpo, opções: a = agente, volta = vem pela mesma seta, vai = pergunta antes, obs]
mensagens:[
[0,'pede','comando','Comando','python3 rodar.py equipe',{obs:'Com um ou dupla no lugar de equipe, muda só o pedido que o agente recebe.'}],
[1,'chama','o pedido','Pedido','Você coordena. Não escreva código nos quatro arquivos.\n\nLeia o PEDIDO.md e chame quatro ajudantes ao mesmo tempo, um para cada arquivo.',{obs:'É o começo do arquivo pedidos/equipe.md. Antes, o programa fez uma cópia nova da pasta bazar.'}],
[1,'pensa','como dividir','Decisão','Quatro arquivos, quatro ajudantes.\n\nO recibo usa a função de preço, que outro ajudante ainda está escrevendo. Preciso avisar.',{vai:'pedido',obs:'Resumo nosso. Quem decide a divisão é o modelo.'}],
[2,'divide','preço','Pedido','Seu arquivo é precos.py (seção 1 do PEDIDO.md). Mude só ele.',{a:0,obs:'O ajudante começa com a memória vazia: só sabe o que está aqui e no arquivo dele.'}],
[2,'divide','estoque','Pedido','Seu arquivo é estoque.py (seção 2 do PEDIDO.md). Mude só ele.',{a:1}],
[2,'divide','recibo','Pedido','Seu arquivo é recibo.py (seção 3 do PEDIDO.md). Mude só ele.\n\nEle usa a função total(itens, cupom=None) de precos.py, que outro ajudante está escrevendo agora.',{a:2,obs:'Este aviso é o trabalho de um bom coordenador. Sem ele, o ajudante poderia escrever a mesma função de novo.'}],
[2,'divide','agenda','Pedido','Seu arquivo é agenda.py (seção 4 do PEDIDO.md). Mude só ele.',{a:3}],
[3,'pergunta','código','Código','def vender(estoque, itens):\n    pedido = {}\n    for item in itens:\n        pedido[item["nome"]] = …',{a:1,vai:'a parte dele',obs:'Os quatro fazem isto ao mesmo tempo. Cada um paga pela própria leitura do pedido.'}],
[3,'escreve','grava e confere','Comando','python3 -c "from agenda import horarios as h\nassert h(\'09:00\',\'10:00\',30,[]) == [\'09:00\',\'09:30\']"',{a:3,obs:'Cada ajudante muda só o seu arquivo e confere os próprios limites.'}],
[4,'divide','relato','Resposta','Implementei vender em estoque.py, e as regras da seção 2 passaram na conferência.\n\nDúvida: o PEDIDO.md não diz o que fazer com quantidade menor que 1.',{a:1,volta:1,obs:'Volta só um relato curto. O caminho todo fica na memória do ajudante.'}],
[4,'divide','relato','Resposta','As conferências passaram, mas com um substituto de precos.total.\n\nFalta testar com o precos.py real.',{a:2,volta:1,obs:'É o preço de dividir partes que dependem uma da outra: alguém precisa conferir a junção.'}],
[5,'testa','testes','Comando','python3 -m unittest\n\nRan 4 tests\nOK',{obs:'É aqui que as quatro partes se encontram pela primeira vez.'}],
[5,'chama','terminei','Resposta','Os quatro ajudantes terminaram, e os testes passaram (4 de 4). Não precisei devolver nada.\n\nOs testes são poucos e não cobrem desconto, cupom nem horários que se cruzam.',{volta:1}],
[6,'avalia','quanto vale?','Comando','nota.avaliar(pasta)',{obs:'Quem dá a nota é um programa, e não um agente. Ninguém da equipe viu as perguntas.'}],
[6,'confere','20 perguntas','Dados','desconto a partir de 3\nmeio centavo sobe\ncupom no limite\nnome repetido na lista\nhorário precisa caber\n…',{obs:'São os nomes das perguntas no nota.py. O código da equipe acertou as 20.'}],
[6,'pede','placar','Resposta','Nota: 20 de 20\nUS$ 0.26, 32 segundos',{volta:1,obs:'No mesmo dia, um agente sozinho tirou os mesmos 20 por US$ 0,12, em 24 segundos.'}]
]
};
