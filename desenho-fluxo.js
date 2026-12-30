// Dados do grafo do LangGraph e do fluxo do CrewAI: data-ferramenta, na página, escolhe. Quem desenha é o arquitetura.js.
// As setas são as de equipe_langgraph.py e equipe_crewai.py. Os textos são os da pasta exemplos.
{
const LC=document.querySelector('.cena').dataset.ferramenta==='langchain',PLANO=['histórias','análise','arquitetura'],TESTES=LC?['testes']:['pareceres'];
const no=(cor,icone,nome,tipo,l,e)=>({cor,icone,nome,tipo,l:[...l,148,74],e:[...e,108,54]}),agente=(...x)=>no('dentro','faisca',...x),programa=(...x)=>no('fora','terminal',...x);
const seta=(de,para,l,e,txt='',pos=[0,0])=>({de,para,l,e,txt,pos});
window.DESENHO={
titulo:LC?'Grafo do LangGraph':'Fluxo do CrewAI',subtitulo:LC?'equipe_langgraph.py':'equipe_crewai.py',
descricao:`${LC?'Grafo da equipe no LangGraph':'Fluxo da equipe no CrewAI'}: cada bloco é um passo, cada seta é uma passagem, e embaixo fica o estado, de onde todos leem e onde todos escrevem. Os passos estão escritos na lista abaixo.`,
sistema:LC?'equipe_langgraph.py':'equipe_crewai.py',unidade:'Um programa',compacto:true,corte:560,folga:52,
legenda:[['dentro','Agente: usa o modelo'],['fora','Programa: sem modelo'],['pessoa','Você']],legendaSeta:'Quem vem depois',
quadro:{l:[760,532],e:[360,536]},piso:{l:[-14,-14,788,560],e:[-8,-8,376,556]},

pecas:{
  receber:programa('Receber',LC?'receber':'@start',[0,0],[0,0]),
  po:agente('Product Owner',LC?'po':'@listen',[204,0],[126,0]),
  analista:agente('Analista',LC?'analista':'@listen',[408,0],[252,0]),
  arquiteto:agente('Arquiteto',LC?'arquiteto':'@listen',[612,0],[252,92]),
  voce:no('pessoa','pessoa','Você',LC?'aprovacao':'@human_feedback',[612,138],[126,92]),
  desenvolvedor:agente('Desenvolvedor',LC?'desenvolvedor':'@listen',[408,138],[126,184]),
  testes:programa('Testes',LC?'testes':'@router',[204,138],[252,184]),
  parar:programa('Parar',LC?'parar':'@listen',[0,138],[0,184]),
  tester:agente('Tester',LC?'tester':'@listen',[0,276],[252,276]),
  pentester:agente('Pentester',LC?'pentester':'@listen',[204,276],[126,276]),
  decidir:programa('Decidir',LC?'decidir':'@router',[408,276],[0,276]),
  documentador:agente('Documentador',LC?'documentador':'@listen',[612,276],[0,368]),
  mesa:{cor:'mesa',icone:'banco',nome:'Estado: a mesa da equipe',tipo:LC?'class Estado, salvo no memoria.db':'class Estado, na memória',l:[0,392,760,88],e:[126,368,234,118],mesa:true,
    fichas:['pedido',...PLANO,'resumo',...(LC?['testes']:[]),'pareceres','problemas']}},

setas:{
  receber_po:seta('receber','po','M148 37H204','M108 27H126'),
  po_analista:seta('po','analista','M352 37H408','M234 27H252'),
  analista_arquiteto:seta('analista','arquiteto','M556 37H612','M306 54V92'),
  arquiteto_voce:seta('arquiteto','voce','M705 74V138','M252 119H234'),
  refazer:seta('voce','po','M655 138V106H278V74','M180 92V54','refazer',[468,106]),
  aprovar:seta('voce','desenvolvedor','M612 175H556','M180 146V184','aprovar',[584,161]),
  escrever:seta('desenvolvedor','testes','M408 175H352','M234 202H252'),
  falhou:seta('testes','desenvolvedor','M310 212V233H440V212','M252 222H234','falhou',[375,233]),
  passou:seta('testes','tester','M230 212V245H70V276','M320 238V276','passou',[150,245]),
  desistir:seta('testes','parar','M204 175H148','M290 184V165H54V184'),
  ...(LC?{
  passou2:seta('testes','pentester','M262 212V276','M276 238V258H200V276'),
  parecer:seta('tester','decidir','M70 350V371H460V350','M306 330V349H70V330')}:{
  seguinte:seta('tester','pentester','M148 313H204','M252 303H234')}),
  parecer2:seta('pentester','decidir','M352 313H408','M126 303H108'),
  corrigir:seta('decidir','desenvolvedor','M500 276V212','M85 276V257H150V238','problemas',[500,243]),
  chega:seta('decidir','parar','M425 276V260H40V212','M40 276V238','3 tentativas',[340,260]),
  documentar:seta('decidir','documentador','M556 313H612','M40 330V368','aprovado',[584,262])},

// [passo, seta, texto do pacote, tipo, corpo, opções: poe = o que quem sai deixou na mesa, le = o que quem chega pega, obs]
mensagens:[
[0,'receber_po','pedido','Dados','Quero uma página com um campo de texto e um botão. O recado aparece no topo da lista, para todos. Recado vazio ou com mais de 280 letras é recusado, com um aviso.',{poe:['pedido'],le:['pedido']}],
[1,'po_analista','histórias','Resposta','CA1. Dado que já existe um recado, quando publico outro, então o novo aparece acima do antigo.\nCA2. Dado o campo vazio ou só com espaços, quando publico, então nada é guardado e vejo um aviso.',{poe:['histórias'],le:['pedido','histórias']}],
[1,'analista_arquiteto','análise','Resposta','RN1. O texto tem de 1 a 280 letras, contadas depois de tirar os espaços do começo e do fim.\nRN2. A ordem é a de chegada, do mais novo ao mais antigo.',{poe:['análise'],le:['análise'],obs:'O contrato e o código não ficam na mesa: o Arquiteto lê na pasta do projeto.'}],
[1,'arquiteto_voce','plano','Decisão','Ordenar por id, do maior para o menor.\nDescartado: guardar a hora. Ninguém pediu a hora, e o id já dá a ordem de chegada.',{poe:['arquitetura'],le:PLANO,obs:LC?'O interrupt salva a mesa e encerra o programa. Você responde quando quiser.':'O programa fica parado no terminal, à sua espera.'}],
[2,'refazer','refazer','Pedido','Mostre também a hora de cada recado.',{le:['pedido',...PLANO],obs:'Exemplo de volta. O Product Owner recebe o plano anterior e a sua frase, e os três refazem.'}],
[2,'aprovar','aprovar','Decisão','aprovar',{le:PLANO}],
[3,'escrever','código','Código','# app.py\ntexto = dados.get("texto", [""])[0].strip()\nif not texto:\n    return self.mostrar(400, "Escreva um recado antes de publicar.")',{poe:['resumo'],obs:'Na mesa fica só o resumo. O código vai para a pasta do projeto.'}],
[3,'falhou','falhou','Dados','python3 -m unittest\n\nRan 5 tests\nFAILED (failures=1)',{poe:['problemas'],le:[...PLANO,'problemas'],obs:'Exemplo de volta. O erro vai inteiro ao Desenvolvedor. São até três tentativas.'}],
[4,'passou','passou','Decisão','python3 -m unittest\n\nRan 5 tests\nOK',{poe:TESTES,le:PLANO,obs:'O Tester não recebe o código: testa como quem usa.'}],
...(LC?[
[4,'passou2','passou','Código','Command(goto=["tester", "pentester"])',{le:['arquitetura'],obs:'Dois nomes no goto: os dois começam juntos. O Pentester lê também o código, na pasta.'}],
[4,'parecer','parecer','Decisão','Enviei 281 letras. Voltou 400: “O recado tem 281 letras. O limite é 280.”\n\naprovado: true',{poe:['pareceres'],le:['pareceres'],obs:'Decidir tem defer=True: espera os dois terminarem.'}]]:[
[4,'seguinte','parecer','Decisão','Enviei 281 letras. Voltou 400: “O recado tem 281 letras. O limite é 280.”\n\naprovado: true',{poe:['pareceres'],le:['arquitetura'],obs:'Um depois do outro. O Pentester lê também o código, na pasta do projeto.'}]]),
[4,'parecer2','parecer','Decisão','Enviei  <script>alert(1)</script>\nVoltou  &lt;script&gt;  Resistiu.\n\naprovado: true',{poe:['pareceres'],le:[LC?'pareceres':'problemas']}],
[5,'corrigir','problemas','Decisão','O Tester aceitou um recado só com espaços.\n\naprovado: false',{poe:LC?['problemas']:[],le:[...PLANO,'problemas'],obs:'Exemplo de volta: se um dos dois reprova, o Desenvolvedor corrige.'}],
[5,'chega','3 tentativas','Decisão','Parei depois de três rodadas. Falta resolver:\n- …',{le:['problemas'],obs:'O freio. A equipe para e mostra o que falta, em vez de gastar sem fim.'}],
[6,'documentar','aprovado','Decisão',LC?'Command(goto="documentador")':'return "documentar"',{le:['pedido',...PLANO,'resumo',...(LC?['testes']:[]),'pareceres'],obs:'Ele escreve o README e o registro, e o programa abre o pull request. O merge é seu.'}]
]};
}
