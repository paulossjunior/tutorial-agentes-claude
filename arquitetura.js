// Desenho em 3D do servidor da equipe. Sem bibliotecas: projeta caixas e cilindros em SVG.
// A lista de passos da página é o texto do desenho e continua lá sem JavaScript.
{
const cena=document.querySelector('.cena'),passos=[...document.querySelectorAll('.cena-passos li')];
const NS='http://www.w3.org/2000/svg',el=(n,a={},pai)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);pai&&pai.append(e);return e};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Medidas do mundo: x para a direita, z para a frente, y para cima.
const AGENTES=['Product Owner','Analista','Arquiteto','Desenvolvedor','Tester','Pentester','Documentador'];
const PISOS=[
  {nome:'GitHub',x:[-8,-2.7],z:[-4.2,-.6]},
  {nome:'API da Anthropic',x:[1.6,5.4],z:[-7.1,-3.7]},
  {nome:'Seu servidor',x:[-1.3,7.6],z:[-1.7,5]}];
const PECAS={
  voce:{nome:'Você',x:-3.3,z:3.3,h:1.25,r:.52,lados:20,cabeca:.46,cor:'pessoa'},
  issue:{nome:'Issue',x:-6.9,z:-2.5,h:1.7,w:1.35,d:.22,cor:'papel',linhas:3},
  pr:{nome:'Pull request',x:-4.2,z:-2.5,h:1.7,w:1.35,d:.22,cor:'papel',linhas:2},
  relogio:{nome:'Relógio',x:.1,z:3.5,h:.45,r:.8,lados:28,cor:'papel',ponteiro:true},
  plantao:{nome:'plantao.py',x:0,z:-.3,h:1.25,w:1.5,d:1.3,cor:'forte'},
  oficina:{nome:'Pasta de trabalho',x:4.6,z:3.5,h:.5,w:2.4,d:1.4,cor:'papel'},
  claude:{nome:'Claude',x:3.5,z:-5.6,h:1.9,r:.95,lados:28,cor:'forte'}};
AGENTES.forEach((nome,i)=>PECAS['a'+i]={nome,agente:true,x:2.45+i*.75,z:.5,h:.85,r:.29,lados:16,cabeca:.24,cor:'agente'});

// Cada viagem: de onde, para onde, começo, fim (em segundos) e o que vai escrito.
const v=(de,para,t,dur,txt)=>({de,para,t,f:t+dur,txt});
const ida=(a,t)=>[v(a,'claude',t,.8,''),v('claude',a,t+.8,.8,'')];
const PASSOS=[
  {dura:4,viagens:[v('voce','issue',.4,1.6,'pedido')]},
  {dura:3.6,viagens:[v('relogio','plantao',.6,1.3,'hora de olhar')]},
  {dura:5,viagens:[v('plantao','issue',.4,1.5,'há pedido?'),v('issue','plantao',2.2,1.5,'issue 1')]},
  {dura:7.4,viagens:[v('plantao','a0',.3,.8,'issue 1'),...ida('a0',1.2),...ida('a1',3),...ida('a2',4.8)]},
  {dura:5.6,viagens:[v('a2','issue',.3,1.8,'plano'),v('voce','issue',2.9,1.5,'aprovar')]},
  {dura:9.6,viagens:[...ida('a3',.3),v('a3','oficina',2,.9,'código'),...ida('a4',3.1),...ida('a5',4.9),...ida('a6',6.7),v('a6','oficina',8.4,.8,'registro')]},
  {dura:5.6,viagens:[v('oficina','pr',.3,1.8,'pull request'),v('voce','pr',2.9,1.5,'merge')]}];

let giro=-.52,alvo=giro,altura=.62,passo=0,t=0,tocando=false,visivel=false,ultimo=0,W=700,H=460,esc=34,cx=0,cy=0;
const P=(x,y,z)=>{const c=Math.cos(giro),s=Math.sin(giro),X=x*c+z*s,Z=z*c-x*s;return[cx+X*esc,cy+(Z*Math.sin(altura)-y*Math.cos(altura))*esc,Z]};
const pts=l=>l.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
const suave=x=>x<0?0:x>1?1:x*x*(3-2*x);

const svg=el('svg',{role:'img','aria-label':'Desenho em 3D: você, o GitHub, o seu servidor e a API da Anthropic. Os passos estão escritos na lista abaixo.'});
const palco=document.createElement('div');palco.className='cena-palco';palco.append(svg);
const gPisos=el('g',{},svg),gPecas=el('g',{},svg),gArcos=el('g',{},svg),gNomes=el('g',{},svg),gCubos=el('g',{},svg);

// Contorno no chão de cada peça.
const base=p=>p.lados?Array.from({length:p.lados},(_,i)=>{const a=i/p.lados*2*Math.PI;return[p.x+p.r*Math.cos(a),p.z+p.r*Math.sin(a)]})
  :[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[p.x+a*p.w/2,p.z+b*p.d/2]);
const LUZ=[.35,.94]; // de onde vem a luz, em x e z
function prisma(g,chao,y0,y1){
  const n=chao.length,frente=[];
  for(let i=0;i<n;i++){
    const a=chao[i],b=chao[(i+1)%n],nx=b[1]-a[1],nz=a[0]-b[0],m=Math.hypot(nx,nz);
    if((nz*Math.cos(giro)-nx*Math.sin(giro))/m<=0)continue; // face de costas
    frente.push([a,b,.5+.5*(nx*LUZ[0]+nz*LUZ[1])/m])}
  let h='';
  for(const[a,b,l]of frente)h+=`<polygon class="lado3" style="--l:${l.toFixed(2)}" points="${pts([P(a[0],y0,a[1]),P(b[0],y0,b[1]),P(b[0],y1,b[1]),P(a[0],y1,a[1])])}"/>`;
  return h+`<polygon class="topo3" points="${pts(chao.map(c=>P(c[0],y1,c[1])))}"/>`}

for(const k in PECAS){const p=PECAS[k];p.id=k;p.sobe=0;p.chao=base(p);p.g=el('g',{class:'peca '+p.cor},gPecas);
  p.txt=el('text',{class:'nome'+(p.agente?' agente':''),'text-anchor':'middle'},gNomes);p.txt.textContent=p.nome}
for(const p of PISOS){p.g=el('g',{class:'piso'},gPisos);p.txt=el('text',{class:'nome-piso'},gNomes);p.txt.textContent=p.nome}
const equipe=el('text',{class:'nome','text-anchor':'middle'},gNomes);equipe.textContent='Equipe: CrewAI ou LangChain';

const topo=p=>p.h+(p.cabeca?p.cabeca*1.9:0)+p.sobe;
const arco=(a,b,u)=>{const A=PECAS[a],B=PECAS[b],ya=topo(A)*.8,yb=topo(B)*.8,d=Math.hypot(A.x-B.x,A.z-B.z),k=u*(1-u)*4;
  return[A.x+(B.x-A.x)*u,ya+(yb-ya)*u+k*(1+d*.16),A.z+(B.z-A.z)*u]};

function desenhar(dt){
  const S=PASSOS[passo],estreito=W<560,acesos=new Set;
  for(const w of S.viagens){if(t>=w.t-.15&&t<=w.f+.5){acesos.add(w.de);acesos.add(w.para)}}
  if(!tocando)for(const w of S.viagens){acesos.add(w.de);acesos.add(w.para)}
  for(const p of PISOS){const c=[[p.x[0],p.z[0]],[p.x[1],p.z[0]],[p.x[1],p.z[1]],[p.x[0],p.z[1]]];
    p.g.innerHTML=prisma(p.g,c,-.28,0);
    const q=P(p.x[0]+.25,0,p.z[1]-.22);p.txt.setAttribute('x',q[0]);p.txt.setAttribute('y',q[1]);
    const r=P(p.x[1],0,p.z[1]-.22),ang=Math.atan2(r[1]-q[1],r[0]-q[0])*180/Math.PI;p.txt.setAttribute('transform',`rotate(${ang.toFixed(2)} ${q[0].toFixed(1)} ${q[1].toFixed(1)})`)}
  const ordem=Object.values(PECAS).sort((a,b)=>P(a.x,0,a.z)[2]-P(b.x,0,b.z)[2]);
  for(const p of ordem){
    const on=acesos.has(p.id);p.sobe+=((on?.22:0)-p.sobe)*Math.min(1,dt*7);if(quieto)p.sobe=0;
    p.g.classList.toggle('acesa',on);
    const y=p.sobe;let h=`<polygon class="sombra" points="${pts(p.chao.map(c=>P(c[0]+.12,0,c[1]+.12)))}"/>`+prisma(p.g,p.chao,y,p.h+y);
    if(p.cabeca){const q=P(p.x,p.h+p.cabeca*.85+y,p.z);h+=`<circle class="topo3" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(p.cabeca*esc).toFixed(1)}"/>`}
    if(p.linhas)for(let i=0;i<p.linhas;i++){const a=P(p.x-p.w*.32,p.h*(.74-i*.2)+y,p.z+p.d/2),b=P(p.x+p.w*(i%2?.08:.32),p.h*(.74-i*.2)+y,p.z+p.d/2);
      if(Math.cos(giro)>0)h+=`<line class="traco" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`}
    if(p.ponteiro){const m=passo===1&&tocando?t*4:.9,c=P(p.x,p.h+y,p.z);for(const[a,r]of[[m,.6],[m/12-1,.38]]){const q=P(p.x+Math.sin(a)*r,p.h+y,p.z-Math.cos(a)*r);h+=`<line class="traco" x1="${c[0]}" y1="${c[1]}" x2="${q[0]}" y2="${q[1]}"/>`}}
    p.g.innerHTML=h;gPecas.append(p.g);
    const q=P(p.x,topo(p),p.z),fundo=p.cabeca?q[1]-p.cabeca*esc*.4:Math.min(...p.chao.map(c=>P(c[0],topo(p),c[1])[1]));p.txt.setAttribute('x',q[0]);p.txt.setAttribute('y',fundo-(p.agente?12:7));
    p.txt.style.opacity=p.agente?(on&&tocando?1:0):!estreito||on?1:0;p.txt.classList.toggle('aceso',on)}
  const algum=tocando&&[...acesos].some(k=>PECAS[k].agente),e=P(PECAS.a3.x,2.02,PECAS.a3.z);
  equipe.setAttribute('x',e[0]);equipe.setAttribute('y',e[1]);equipe.style.opacity=algum||(estreito&&![...acesos].some(k=>PECAS[k].agente))?0:1;
  let arcos='',cubos='';
  for(const w of S.viagens){
    const parado=!tocando,u=parado?.45:(t-w.t)/(w.f-w.t);
    if(!parado&&(u<-.1||u>1.35))continue;
    const n=26,fim=parado?1:Math.min(1,Math.max(0,u)),l=[];for(let i=0;i<=n;i++)l.push(P(...arco(w.de,w.para,i/n)));
    arcos+=`<polyline class="rota" points="${pts(l)}"/><polyline class="feito" points="${pts(l.slice(0,Math.round(fim*n)+1))}"/>`;
    const k=parado?.45:suave(u);if(!parado&&(u<0||u>1.06))continue;
    const[x,y,z]=arco(w.de,w.para,k),r=.2,a=t*2,c=[0,1,2,3].map(i=>[x+r*Math.cos(a+i*Math.PI/2),z+r*Math.sin(a+i*Math.PI/2)]);
    cubos+=`<g class="peca cubo">${prisma(null,c,y-.15,y+.15)}</g>`;
    if(w.txt){const q=P(x,y+.15,z),L=w.txt.length*7.1+18,X=Math.min(W-L/2-4,Math.max(L/2+4,q[0]));
      const o=parado?1:Math.max(0,Math.min(1,k*9,(.86-k)*9));cubos+=`<g class="aviso" opacity="${o.toFixed(2)}" transform="translate(${X.toFixed(1)} ${(q[1]-20).toFixed(1)})"><rect x="${-L/2}" y="-12" width="${L}" height="24" rx="4"/><text text-anchor="middle" y="4.5">${w.txt}</text></g>`}}
  gArcos.innerHTML=arcos;gCubos.innerHTML=cubos}

function medir(){
  W=palco.clientWidth;const estreito=W<560;altura=estreito?.8:.62;H=Math.round(estreito?W*.98:W*.66);
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);
  // Enquadra o mundo inteiro, no giro mais largo permitido.
  esc=1;cx=cy=0;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const g=giro;
  for(const gg of[-.6,-.44]){giro=gg;for(const p of PISOS)for(const x of p.x)for(const z of p.z)for(const y of[-.28,z<-3?2.5:.3]){const q=P(x,y,z);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}}
  giro=g;const m=estreito?8:18;esc=Math.min((W-2*m)/(x1-x0),(H-2*m)/(y1-y0));cx=(W-esc*(x0+x1))/2;cy=(H-esc*(y0+y1))/2}

const quadro=agora=>{
  const dt=Math.min(.05,(agora-ultimo)/1000);ultimo=agora;if(!visivel)return;
  if(tocando){t+=dt;if(t>PASSOS[passo].dura)ir((passo+1)%PASSOS.length,true)}
  giro+=((arrasta?alvo:alvo+(quieto?0:Math.sin(agora/4200)*.07))-giro)*Math.min(1,dt*6);
  desenhar(dt);if(!quieto||arrasta||tocando)requestAnimationFrame(quadro);else ligado=false};
let ligado=false;const acordar=()=>{if(!ligado&&visivel){ligado=true;ultimo=performance.now();requestAnimationFrame(n=>{quadro(n)})}};
function ir(n,segue){passo=n;t=0;passos.forEach((l,i)=>{l.classList.toggle('agora',i===n);l.firstElementChild.setAttribute('aria-pressed',i===n)});
  legenda.replaceChildren(...passos[n].firstElementChild.cloneNode(true).childNodes);legenda.firstChild.prepend(`${n+1}. `);if(!segue){tocando=!quieto;rotulo()}acordar()}

// Controles
const barra=document.createElement('div');barra.className='cena-barra';
const botao=(txt,f)=>{const b=document.createElement('button');b.type='button';b.className='botao';b.textContent=txt;b.addEventListener('click',f);barra.append(b);return b};
const rotulo=()=>{toca.textContent=tocando?'Pausar':'Animar'};
const antes=botao('Anterior',()=>ir((passo+PASSOS.length-1)%PASSOS.length)),toca=botao('Animar',()=>{tocando=!tocando;rotulo();acordar()}),depois=botao('Próximo',()=>ir((passo+1)%PASSOS.length));
const legenda=document.createElement('p');legenda.className='cena-legenda';
const dica=document.createElement('span');dica.className='cena-dica';dica.textContent='Arraste o desenho para girar';barra.append(dica);
passos.forEach((l,i)=>{const b=document.createElement('button');b.type='button';b.append(...l.childNodes);l.append(b);b.addEventListener('click',()=>ir(i))});
cena.prepend(legenda,palco,barra);

let arrasta=null;
palco.addEventListener('pointerdown',e=>{arrasta={x:e.clientX,g:alvo};palco.setPointerCapture(e.pointerId);palco.classList.add('girando');acordar()});
palco.addEventListener('pointermove',e=>{if(arrasta)alvo=Math.max(-1.05,Math.min(.1,arrasta.g+(e.clientX-arrasta.x)*.006))});
for(const n of['pointerup','pointercancel'])palco.addEventListener(n,()=>{arrasta=null;palco.classList.remove('girando')});
new ResizeObserver(()=>{medir();desenhar(0)}).observe(palco);
new IntersectionObserver(([e])=>{visivel=e.isIntersecting;ligado=false;acordar()},{threshold:.15}).observe(palco);
medir();ir(0);
}
