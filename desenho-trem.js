// Anima a linha de metrô do tutorial, em 3D. Sem bibliotecas.
// Usa os dois desenhos SVG da página, o largo e o alto. Sem JavaScript, eles continuam lá, parados.
{
// Uma parada por estação, na ordem do desenho: [título, explicação, tipo, corpo, carga do trem, observação].
// O pedido, a entrega e a correção são os do nosso teste.
const PARADAS=[
['Issue','Você escreve o pedido no GitHub e põe a etiqueta agente.','Pedido','Cumprimentar pelo nome informado\n\nAo rodar python3 ola.py Ana, o programa deve imprimir Olá, Ana! Inclua testes.','','Etiqueta: agente'],
['Multica','A cada 30 minutos, em dias úteis, ele manda o agente procurar uma issue.','Dados','Automação: Buscar issues novas\nAgente: Dev\nHorário: */30 8-18 * * 1-5','o pedido','O trem só atravessa quando o seu servidor busca. Nenhuma porta fica aberta para a internet.'],
['Claude Code','Lê o projeto e faz a menor mudança que resolve o pedido.','Código','$ python3 ola.py Ana\nOlá, Ana!\n\n$ python3 ola.py\nOlá, mundo!','a tarefa','O que o programa novo responde.'],
['Testes','O agente confere o próprio trabalho antes de entregar.','Comando','python3 -m unittest\n\n15 testes, todos passaram.','o código','Se um teste falha, ele volta ao código.'],
['Registro','Um documento conta o que mudou e por quê.','Resposta','docs/registros/2026-12-27-issue-6.md\n\nPedido, o que mudou, decisões, como verificar e pendências.','o que mudou','Vai no mesmo pull request que o código.'],
['Pull request','A mudança chega ao GitHub, pronta para você ler.','Comentário','Agente: pull request aberto: #7\n\nDois testes novos, uso no README e registro em docs/registros.','a entrega','O agente avisa em um comentário na issue.'],
['Você','Lê, testa e decide. Só você faz o merge.','Comentário','Em ola.py, tire os espaços antes e depois do nome. Inclua um teste.','o aviso','Falta algo? Comente na issue, e o trem parte de novo na próxima busca. Está certo? Faça o merge.']];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,SVG='http://www.w3.org/2000/svg';
const novo=(tag,classe,pai,html)=>{const e=document.createElement(tag);if(classe)e.className=classe;if(html!=null)e.innerHTML=html;if(pai)pai.append(e);return e};
const [largo,alto]=['largo','alto'].map(c=>document.querySelector(`.capa svg.${c}, .passo svg.${c}`));

const cena=novo('div','cena linha3d'),topo=novo('div','cena-topo',cena),lado=novo('div','cena-lado',topo),legenda=novo('div','cena-legenda',lado),carta=novo('div','carta',topo),palco=novo('div','cena-palco',cena),mundo=novo('div','mundo',palco);
mundo.setAttribute('role','img');mundo.setAttribute('aria-label',largo.getAttribute('aria-label'));
largo.before(cena);

// Separa cada desenho em dois andares: o chão, com a linha, e as estações, com os nomes.
const montar=(svg,nome)=>{
  const [,,w,h]=svg.getAttribute('viewBox').split(' ').map(Number),cima=svg.cloneNode(false),via=svg.querySelector('.via-l');
  svg.querySelector('.trem').parentNode.remove();
  // Inclinado, o desenho pede letra maior, e o canto de cima fica para o botão.
  if(nome==='l'){for(const e of svg.querySelectorAll('text'))e.setAttribute('font-size',{30:30,28:33,23:27}[e.getAttribute('font-size')]);
    const s=[...svg.querySelectorAll('text')].find(e=>e.textContent==='Seu servidor');s.setAttribute('y',384)}
  const bolas=[...svg.querySelectorAll('circle')];
  for(const e of bolas){let t=e.nextElementSibling;const g=document.createElementNS(SVG,'g');g.setAttribute('class','parada');g.append(e);
    for(let i=0;i<2;i++){const s=t.nextElementSibling;g.append(t);t=s}cima.append(g)}
  const feita=via.cloneNode();feita.setAttribute('class','percorrida');via.after(feita);
  for(const e of[svg,cima]){e.removeAttribute('role');e.removeAttribute('aria-label');e.setAttribute('class','andar '+nome);e.setAttribute('aria-hidden','true')}
  cima.classList.add('cima');mundo.append(svg,cima);
  // Em que ponto da linha fica cada estação.
  const total=via.getTotalLength(),onde=bolas.map(b=>{const x=+b.getAttribute('cx'),y=+b.getAttribute('cy');let m=1e9,k=0;
    for(let i=0;i<=600;i++){const p=via.getPointAtLength(total*i/600),d=Math.hypot(p.x-x,p.y-y);if(d<m){m=d;k=total*i/600}}return k});
  feita.style.strokeDasharray=`0 ${total*2}`;
  return{w,h,via,feita,total,onde,andares:[svg,cima],paradas:[...cima.querySelectorAll('.parada')]}};
const D={l:montar(largo,'l'),e:montar(alto,'e')};

const vagao=novo('div','vagao',mundo);
for(let i=0;i<6;i++)novo('i','lateral',vagao).style.transform=`translateZ(${i*1.6}px)`;
novo('div','teto',vagao,'<s></s><s></s><s></s>').style.transform='translateZ(10px)';
const carga=novo('div','carga',mundo);

let lugar='l',atual=0,de=0,t=0,tocando=false,visivel=false,ligado=false,ultimo=0,giro=-4,alvo=-4,incl=30,frente=false,escala=1,larg=600,altu=200,arrasta=null;
const VIAGEM=1.9,dura=()=>VIAGEM+Math.min(6.5,2.4+PARADAS[atual][3].length/42);
const virar=()=>{mundo.style.transform=`translate(-50%,-50%) rotateX(${frente?0:incl}deg) rotateZ(${frente?0:giro}deg)`};
function medir(){
  const W=palco.clientWidth;lugar=W<520?'e':'l';const d=D[lugar];palco.classList.toggle('estreito',lugar==='e');
  larg=lugar==='l'?W-34:Math.min(380,W-24);escala=larg/d.w;altu=d.h*escala;incl=lugar==='l'?26:18;if(!arrasta)alvo=giro=lugar==='l'?-3:-2;
  mundo.style.width=larg+'px';mundo.style.height=altu+'px';
  for(const k in D)for(const a of D[k].andares)a.style.setProperty('display',k===lugar?'block':'none','important');
  palco.style.height=Math.round(altu+(lugar==='l'?84:76))+'px';
  const c=(lugar==='l'?92:56)*escala,l=(lugar==='l'?34:28)*escala;
  vagao.style.width=c+'px';vagao.style.height=l+'px';vagao.style.margin=`${-l/2}px 0 0 ${-c/2}px`;
  virar()}
function desenhar(){
  const d=D[lugar],u=Math.min(1,t/VIAGEM),k=u*u*(3-2*u),n=d.onde[de]+(d.onde[atual]-d.onde[de])*k;
  const p=d.via.getPointAtLength(n),a=d.via.getPointAtLength(Math.max(0,n-3)),b=d.via.getPointAtLength(Math.min(d.total,n+3)),g=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  const x=p.x*escala,y=p.y*escala;
  vagao.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,9px) rotateZ(${g.toFixed(1)}deg)`;
  // O nome da carga anda do lado de dentro da curva, longe dos nomes das estações.
  const txt=PARADAS[atual][4];if(carga.textContent!==txt)carga.textContent=txt;
  carga.classList.toggle('some',!txt||lugar==='e');carga.style.transform=`translate3d(${x.toFixed(1)}px,${(y+(p.y<213?1:-1)*34).toFixed(1)}px,20px) translate(-50%,-50%)`;
  d.feita.style.strokeDasharray=`${n.toFixed(1)} ${d.total*2}`;
  d.paradas.forEach((e,i)=>{e.classList.toggle('aqui',i===atual&&u>.92);e.classList.toggle('foi',n>=d.onde[i]-1&&!(i===atual&&u>.92))})}
function andar(agora){
  if(!visivel){ligado=false;return}
  const dt=Math.min(.05,(agora-ultimo)/1000);ultimo=agora;
  if(tocando||t<VIAGEM){t+=dt;if(tocando&&t>dura())ir((atual+1)%PARADAS.length)}
  giro+=(alvo+(quieto||arrasta?0:Math.sin(agora/3800)*1.2)-giro)*Math.min(1,dt*5);virar();desenhar();
  if(!quieto||arrasta||tocando||t<VIAGEM)requestAnimationFrame(andar);else ligado=false}
const acordar=()=>{if(!ligado&&visivel){ligado=true;ultimo=performance.now();requestAnimationFrame(andar)}};
function ir(n){
  // Anda uma estação por vez, para a frente ou para trás. Na volta ao começo, sai um trem novo.
  de=Math.abs(n-atual)===1?atual:n;atual=n;t=de===n||quieto?VIAGEM:0;
  const [nome,faz,tipo,corpo,,obs]=PARADAS[n];
  legenda.innerHTML='<b></b><span></span>';legenda.firstChild.textContent=`${n+1}. ${nome}`;legenda.lastChild.textContent=faz;
  carta.replaceChildren();const cab=novo('div','carta-cab',carta);
  novo('span','tipo',cab).textContent=tipo;novo('span','rota',cab).textContent=nome;novo('span','conta',cab).textContent=`${n+1} de ${PARADAS.length}`;
  novo('div',/Comando|Dados|Código/.test(tipo)?'corpo mono':'corpo',carta).textContent=corpo;
  novo('p','obs',carta).textContent=obs;
  desenhar();acordar()}
const pular=n=>{ir((n+PARADAS.length)%PARADAS.length);tocando=false;rotulo()};

const barra=novo('div','cena-barra',lado),botao=(txt,f)=>{const b=novo('button','botao',barra,txt);b.type='button';b.addEventListener('click',f);return b};
const rotulo=()=>{toca.textContent=tocando?'Pausar':'Animar'};
botao('Anterior',()=>pular(atual-1));
const toca=botao('Animar',()=>{tocando=!tocando;rotulo();acordar()});
botao('Próximo',()=>pular(atual+1));
const olhar=novo('button','olhar',palco,'Ver de frente');olhar.type='button';olhar.addEventListener('pointerdown',e=>e.stopPropagation());
olhar.addEventListener('click',()=>{frente=!frente;olhar.textContent=frente?'Ver em 3D':'Ver de frente';virar()});
for(const k in D)D[k].paradas.forEach((e,i)=>e.addEventListener('click',()=>pular(i)));

palco.addEventListener('pointerdown',e=>{if(!frente)arrasta={x:e.clientX,g:alvo,id:e.pointerId}});
palco.addEventListener('pointermove',e=>{if(!arrasta)return;const dx=e.clientX-arrasta.x;
  if(!arrasta.anda&&Math.abs(dx)>4){arrasta.anda=true;palco.setPointerCapture(arrasta.id);palco.classList.add('girando');acordar()}
  if(arrasta.anda)alvo=Math.max(-24,Math.min(18,arrasta.g-dx*.1))});
for(const n of['pointerup','pointercancel','pointerleave'])palco.addEventListener(n,()=>{arrasta=null;palco.classList.remove('girando')});
let antes=0;new ResizeObserver(()=>{if(palco.clientWidth!==antes){antes=palco.clientWidth;medir();desenhar()}}).observe(palco);
new IntersectionObserver(([e])=>{visivel=e.isIntersecting;acordar()},{threshold:.1}).observe(palco);
tocando=!quieto;medir();ir(0);rotulo();
}
