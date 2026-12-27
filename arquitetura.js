// Diagrama de contêineres no estilo do modelo C4 (c4model.com), em 3D e animado. Sem bibliotecas.
// A lista de passos da página é o texto do desenho e continua lá sem JavaScript.
{
const cena=document.querySelector('.cena'),passos=[...document.querySelectorAll('.cena-passos li')];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const novo=(tag,classe,pai,html)=>{const e=document.createElement(tag);if(classe)e.className=classe;if(html!=null)e.innerHTML=html;if(pai)pai.append(e);return e};
const traco=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONE={
  pessoa:'<circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-4.6 3.4-7.5 8-7.5s8 2.9 8 7.5"/>',
  ramo:'<circle cx="6" cy="5" r="2.3"/><circle cx="6" cy="19" r="2.3"/><circle cx="18" cy="8" r="2.3"/><path d="M6 7.3v9.4M18 10.3c0 4.2-6 3.4-10.6 6.8"/>',
  faisca:'<path d="M12 3l1.9 5.6a2.4 2.4 0 0 0 1.5 1.5L21 12l-5.6 1.9a2.4 2.4 0 0 0-1.5 1.5L12 21l-1.9-5.6a2.4 2.4 0 0 0-1.5-1.5L3 12l5.6-1.9a2.4 2.4 0 0 0 1.5-1.5z"/>',
  relogio:'<circle cx="12" cy="12" r="9"/><path class="ponteiro" d="M12 12V6.5"/><path d="M12 12l3.6 2"/>',
  terminal:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17"/>',
  equipe:'<circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.4 2.6-5.5 6-5.5s6 2.1 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14c2.2.2 3.8 1.9 3.8 4.4"/>',
  pasta:'<path d="M3 7a2 2 0 0 1 2-2h4l2.2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 11.2L8 13.3l2 2.1M14 11.2l2 2.1-2 2.1"/>',
  fala:'<path d="M4 5h16v11h-9l-4.5 4V16H4z"/>',
  banco:'<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>'};
const AGENTES=['Product Owner','Analista','Arquiteto','Desenvolvedor','Tester','Pentester','Documentador'];

// [x, y, largura, altura] na tela larga e na estreita.
const PECAS={
  voce:{cor:'pessoa',icone:'pessoa',nome:'Você',tipo:'Pessoa',faz:'Pede, aprova o plano e decide o merge',l:[0,0,185,128],e:[0,0,100,76]},
  github:{cor:'fora',icone:'ramo',nome:'GitHub',tipo:'Sistema externo',faz:'Guarda os pedidos, a conversa e o código',l:[345,0,280,128],e:[135,0,225,76],fichas:['Issue','Comentários','Pull request']},
  claude:{cor:'fora',icone:'faisca',nome:'Claude',tipo:'Sistema externo: API da Anthropic',faz:'Pensa e escreve por cada agente',l:[705,0,215,128],e:[110,622,215,76]},
  relogio:{cor:'dentro',icone:'relogio',nome:'Relógio',tipo:'Contêiner: systemd',faz:'Chama o plantão a cada 5 minutos',l:[28,250,185,128],e:[10,146,145,74]},
  plantao:{cor:'dentro',icone:'terminal',nome:'Plantão',tipo:'Contêiner: Python',faz:'Acha o próximo pedido e cuida das etiquetas',l:[330,250,195,128],e:[185,146,135,74]},
  memoria:{cor:'dentro',icone:'banco',nome:'Memória',tipo:'Contêiner: arquivos, SQLite',faz:'Guarda o plano até você aprovar',l:[330,462,195,122],e:[10,250,145,74]},
  equipe:{cor:'dentro',icone:'equipe',nome:'Equipe',tipo:'Contêiner: CrewAI ou LangChain',l:[622,250,298,170],e:[10,356,340,140],agentes:true},
  pasta:{cor:'dentro',icone:'pasta',nome:'Pasta de trabalho',tipo:'Contêiner: clone do Git',faz:'Código, testes e documentação',l:[622,496,298,88],e:[10,526,185,66]}};
const SETAS={
  pede:{de:'voce',l:'M185 64H345',e:'M100 38H135',txt:'conversa pelos<br>comentários da issue',pos:[265,64]},
  acorda:{de:'relogio',l:'M213 314H330',e:'M155 183H185',txt:'acorda',pos:[269,314]},
  busca:{de:'plantao',l:'M402 250V128',e:'M215 146V76',txt:'lê a issue e responde<br>nos comentários',pos:[402,190]},
  chama:{de:'plantao',l:'M525 314H622',e:'M285 220V356',txt:'entrega<br>a issue',pos:[571,314]},
  guarda:{de:'plantao',l:'M427 378V462',e:'M215 220V287H155',txt:'guarda onde parou',pos:[427,420]},
  pergunta:{de:'equipe',l:'M810 250V128',e:'M214 496V622',txt:'consulta<br>pela internet',pos:[810,190]},
  escreve:{de:'equipe',l:'M774 420V496',e:'M100 496V526',txt:'escreve e testa',pos:[774,458]},
  entrega:{de:'equipe',l:'M690 250V200Q690 188 678 188H592Q580 188 580 176V128',e:'M338 356V76',txt:'abre o<br>pull request',pos:[634,188]}};

// Cada viagem: seta, começo, duração, texto do pacote, agente aceso e se volta pela mesma seta.
const v=(seta,t,dur,txt='',a=null,volta=false)=>({seta,t,f:t+dur,txt,a,volta});
const pensa=(a,t)=>[v('pergunta',t,.85,'pergunta',a),v('pergunta',t+.9,.85,'resposta',a,true)];
const PASSOS=[
  {dura:4,viagens:[v('pede',.4,1.8,'pedido')]},
  {dura:3.6,viagens:[v('acorda',.6,1.4,'hora de olhar')]},
  {dura:5.4,viagens:[v('busca',.4,1.5,'há pedido?'),v('busca',2.3,1.5,'issue 1',null,true)]},
  {dura:8.2,viagens:[v('chama',.3,1.1,'issue 1',0),...pensa(0,1.6),...pensa(1,3.6),...pensa(2,5.6)]},
  {dura:7,viagens:[v('guarda',.3,1.2,'plano'),v('busca',1.8,1.6,'comentário: o plano'),v('pede',4,1.8,'comentário: aprovar')]},
  {dura:9.8,viagens:[...pensa(3,.3),v('escreve',2.2,.8,'código',3),...pensa(4,3.3),...pensa(5,5.2),...pensa(6,7.1),v('escreve',9,.7,'registro',6)]},
  {dura:5.8,viagens:[v('entrega',.3,1.9,'pull request'),v('pede',3.1,1.6,'merge')]}];

const legenda=novo('p','cena-legenda'),palco=novo('div','cena-palco'),quadro=novo('div','mundo',palco);
palco.setAttribute('role','img');palco.setAttribute('aria-label','Diagrama de contêineres do servidor da equipe, no estilo C4. Você e o GitHub, o seu servidor com relógio, plantão, memória, equipe e pasta de trabalho, e o Claude. Os passos estão escritos na lista abaixo.');
novo('div','c4-titulo',palco,'<b>Servidor da equipe</b> Diagrama de contêineres');
const piso=novo('div','piso',quadro,'<span><b>Seu servidor</b> [Sistema]</span>');
const chao=novo('div','chao',quadro);
const cor=c=>`<marker id="ponta-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ponta ${c}" d="M0 0L10 5L0 10z"/></marker>`;
chao.innerHTML=`<svg><defs>${cor('calma')}${cor('viva')}</defs>${Object.keys(SETAS).map(k=>`<path class="seta" data-k="${k}"/>`).join('')}</svg>`;
for(const k in SETAS){const s=SETAS[k];s.p=chao.querySelector(`[data-k=${k}]`);s.t=novo('div','frase',quadro,s.txt)}
for(const k in PECAS){const p=PECAS[k];
  p.sombra=novo('div','sombra',quadro);
  p.g=novo('div','caixa '+p.cor,quadro);p.z=14;p.agora=14;
  for(let i=1;i<=7;i++)novo('i','camada',p.g).style.transform=`translateZ(${-i*2}px)`;
  const f=novo('div','rosto',p.g,`<div class="cab">${traco(ICONE[p.icone])}<div><b>${p.nome}</b><small>[${p.tipo}]</small></div></div>`);
  if(p.faz)novo('p','',f,p.faz);
  if(p.fichas){const d=novo('div','fichas',f);p.partes=p.fichas.map((n,i)=>novo('span','',d,(i===1?traco(ICONE.fala):'')+n))}
  if(p.agentes){const d=novo('div','agentes',f);p.partes=AGENTES.map(n=>novo('span','',d,traco(ICONE.pessoa)+`<em>${n}</em>`))}}
const pacotes=[0,1].map(()=>{const g=novo('div','pacote',quadro);g.innerHTML='<i></i><b></b>';return g});

let lugar='l',giro=-6,alvo=giro,incl=27,frente=false,passo=0,t=0,tocando=false,visivel=false,ligado=false,ultimo=0,escala=1,dx=0,dy=0,arrasta=null,larg=905,alt=610;
const virar=()=>{quadro.style.transform=`translate(${dx-larg/2}px,${dy-alt/2}px) scale(${escala}) rotateX(${frente?0:incl}deg) rotateZ(${frente?0:giro}deg)`};

function medir(){
  const W=palco.clientWidth;lugar=W<700?'e':'l';palco.classList.toggle('estreito',lugar==='e');
  [larg,alt]=lugar==='l'?[935,625]:[360,700];
  quadro.style.width=larg+'px';quadro.style.height=alt+'px';
  const por=(e,[x,y,w,h])=>{e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px'};
  por(piso,lugar==='l'?[0,218,935,407]:[0,118,360,488]);
  for(const k in PECAS){const p=PECAS[k];por(p.g,p[lugar]);por(p.sombra,p[lugar])}
  for(const k in SETAS){const s=SETAS[k];s.p.setAttribute('d',s[lugar]);s.t.style.left=s.pos[0]+'px';s.t.style.top=s.pos[1]+'px'}
  incl=lugar==='l'?27:20;if(!arrasta)alvo=giro=lugar==='l'?-6:-3;
  // Mede o quadro já inclinado, ajusta a escala à largura e centraliza.
  dx=dy=0;escala=.9;const margem=lugar==='l'?22:10,topo=58;
  for(let i=0;i<3;i++){
    virar();const o=palco.getBoundingClientRect(),r=[piso,...Object.values(PECAS).map(p=>p.g)].map(e=>e.getBoundingClientRect());
    const x0=Math.min(...r.map(q=>q.left)),x1=Math.max(...r.map(q=>q.right)),y0=Math.min(...r.map(q=>q.top)),y1=Math.max(...r.map(q=>q.bottom));
    const k=Math.min((lugar==='l'?1.12:1)/escala,(W-2*margem)/(x1-x0));
    palco.style.height=Math.round((y1-y0)*k+topo+26)+'px';
    dx=(dx-((x0+x1)/2-o.left-W/2))*k;dy=(dy-((y0+y1)/2-o.top-o.height/2))*k+(topo-26)/2;escala*=k}
  virar()}

function desenhar(dt){
  const S=PASSOS[passo],acesas=new Set,vivas=new Set;let agente=null;
  const ponta=w=>{const s=SETAS[w.seta];return[s.de,{pede:'github',busca:'github',entrega:'github',acorda:'plantao',chama:'equipe',guarda:'memoria',pergunta:'claude',escreve:'pasta'}[w.seta]]};
  const parado=quieto&&!tocando;
  for(const w of S.viagens)if(parado||t>=w.t-.15&&t<=w.f+.35){for(const k of ponta(w))acesas.add(k);vivas.add(w.seta);if(w.a!=null)agente=w.a}
  for(const k in PECAS){const p=PECAS[k],on=acesas.has(k);
    p.agora+=((on?40:p.z)-p.agora)*(quieto?1:Math.min(1,dt*7));
    p.g.style.transform=`translateZ(${p.agora.toFixed(1)}px)`;p.g.classList.toggle('acesa',on);
    p.sombra.style.transform=`translate3d(${(p.agora*.28).toFixed(1)}px,${(p.agora*.5).toFixed(1)}px,1px)`;
    if(p.agentes)p.partes.forEach((e,i)=>e.classList.toggle('on',parado?S.viagens.some(w=>w.a===i):on&&agente===i));
    if(p.fichas){const qual=passo===6?2:passo===4?1:0;p.partes.forEach((e,i)=>e.classList.toggle('on',on&&i===qual))}}
  for(const k in SETAS){SETAS[k].p.classList.toggle('viva',vivas.has(k));SETAS[k].t.classList.toggle('viva',vivas.has(k))}
  const voando=parado?S.viagens.filter((w,i,l)=>w.txt&&l.findIndex(o=>o.seta===w.seta)===i).slice(0,2):S.viagens.filter(w=>t>=w.t&&t<=w.f+.12).slice(0,2);
  pacotes.forEach((g,i)=>{const w=voando[i];g.style.visibility=w?'visible':'hidden';if(!w)return;
    const p=SETAS[w.seta].p,n=p.getTotalLength(),u=parado?.5:Math.min(1,(t-w.t)/(w.f-w.t)),k=u*u*(3-2*u),q=p.getPointAtLength(n*(w.volta?1-k:k)),z=46+Math.sin(Math.PI*k)*Math.min(46,n*.35);
    g.style.transform=`translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,${z.toFixed(1)}px)`;
    if(g.dataset.txt!==w.txt){g.dataset.txt=w.txt;g.lastChild.textContent=w.txt}})}

function andar(agora){
  if(!visivel){ligado=false;return}
  const dt=Math.min(.05,(agora-ultimo)/1000);ultimo=agora;
  if(tocando){t+=dt;if(t>PASSOS[passo].dura)ir((passo+1)%PASSOS.length,true)}
  giro+=(alvo+(quieto||arrasta?0:Math.sin(agora/3800)*1.6)-giro)*Math.min(1,dt*5);
  virar();desenhar(dt);
  if(!quieto||arrasta||tocando)requestAnimationFrame(andar);else ligado=false}
const acordar=()=>{if(!ligado&&visivel){ligado=true;ultimo=performance.now();requestAnimationFrame(andar)}};
function ir(n,segue){
  passo=n;t=0;passos.forEach((l,i)=>{l.classList.toggle('agora',i===n);l.firstElementChild.setAttribute('aria-pressed',i===n)});
  legenda.replaceChildren(...passos[n].firstElementChild.cloneNode(true).childNodes);legenda.firstChild.prepend(`${n+1}. `);
  if(!segue){tocando=!quieto;rotulo();desenhar(0)}acordar()}

const barra=novo('div','cena-barra');
const botao=(txt,f)=>{const b=novo('button','botao',barra,txt);b.type='button';b.addEventListener('click',f);return b};
const rotulo=()=>{toca.textContent=tocando?'Pausar':'Animar'};
botao('Anterior',()=>ir((passo+PASSOS.length-1)%PASSOS.length));
const toca=botao('Animar',()=>{tocando=!tocando;rotulo();acordar()});
botao('Próximo',()=>ir((passo+1)%PASSOS.length));
const olhar=botao('Ver de frente',()=>{frente=!frente;olhar.textContent=frente?'Ver em 3D':'Ver de frente';const de=quadro.style.transform;medir();const para=quadro.style.transform;quadro.style.transform=de;quadro.offsetWidth;quadro.classList.add('virando');quadro.style.transform=para;setTimeout(()=>quadro.classList.remove('virando'),500)});
novo('span','cena-dica',barra,'Arraste o desenho para girar');
const chave=novo('p','cena-chave',null,[['pessoa','Pessoa'],['dentro','Contêiner: programa ou pasta no seu servidor'],['fora','Sistema de outra empresa']].map(([c,n])=>`<span><i class="${c}"></i>${n}</span>`).join('')+'<span><i class="linha"></i>Quem chama quem</span>');
passos.forEach((l,i)=>{const b=document.createElement('button');b.type='button';b.append(...l.childNodes);l.append(b);b.addEventListener('click',()=>ir(i))});
cena.prepend(legenda,palco,chave,barra);

palco.addEventListener('pointerdown',e=>{if(frente)return;arrasta={x:e.clientX,g:alvo};palco.setPointerCapture(e.pointerId);palco.classList.add('girando');acordar()});
palco.addEventListener('pointermove',e=>{if(arrasta)alvo=Math.max(-32,Math.min(22,arrasta.g-(e.clientX-arrasta.x)*.12))});
for(const n of['pointerup','pointercancel'])palco.addEventListener(n,()=>{arrasta=null;palco.classList.remove('girando')});
let antes=0;new ResizeObserver(()=>{if(palco.clientWidth!==antes){antes=palco.clientWidth;medir();desenhar(0)}}).observe(palco);
new IntersectionObserver(([e])=>{visivel=e.isIntersecting;acordar()},{threshold:.1}).observe(palco);
medir();ir(0);
}
