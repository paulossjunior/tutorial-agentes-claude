// Mapa das sete etapas, em 3D, com um trem que percorre o caminho escolhido. Sem bibliotecas.
// Os nomes, os projetos e as semanas vêm da lista de etapas do index.html.
function desenharMapa(lugar,F,feitos){
// Cada passo diz quem anda e de onde para onde: vagão A, B e C. Zero espera onde está. Com as três ferramentas, o trem se divide na etapa 3.
const CAMINHOS=[
['CrewAI, LangChain e Multica','16 semanas',[0,1,2,3,4,5,6],[[],['0-1'],['1-2'],['2-3',0,0],[0,'2-4',0],[0,0,'2-5'],['3-6','4-6','5-6']]],
['Só CrewAI','11 semanas',[0,1,2,3,6],[[],['0-1'],['1-2'],['2-3'],['3-6']]],
['Só LangChain','12 semanas',[0,1,2,4,6],[[],['0-1'],['1-2'],['2-4'],['4-6']]],
['Só Multica','8 semanas',[0,1,5,6],[[],['0-1'],['1-5'],['5-6']]]];
// O que você leva pronto ao sair de cada etapa.
const LEVA=['um CLAUDE.md','uma skill e um hook','um servidor MCP','uma equipe','um assistente','um agente no servidor',''];
const LINHAS={'1-5':'atalho','2-5':'claude','5-6':'claude','2-4':'lang','4-6':'lang','2-3':'crew','3-6':'crew','0-1':'claude','1-2':'claude'};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,VIAGEM=1.9;
const novo=(tag,classe,pai,html)=>{const e=document.createElement(tag);if(classe)e.className=classe;if(html!=null)e.innerHTML=html;if(pai)pai.append(e);return e};
const botao=(classe,pai,txt,f)=>{const b=novo('button',classe,pai,txt);b.type='button';b.addEventListener('click',f);return b};

const cena=novo('div','cena linha3d mapa3d',lugar),rotas=novo('div','cena-rotas',cena,'<span id="rotas">Escolha o seu caminho:</span>'),topo=novo('div','cena-topo',cena),lado=novo('div','cena-lado',topo),legenda=novo('div','cena-legenda',lado),carta=novo('div','carta',topo),palco=novo('div','cena-palco',cena),mundo=novo('div','mundo',palco);
rotas.setAttribute('role','group');rotas.setAttribute('aria-labelledby','rotas');
mundo.innerHTML='<svg class="andar" aria-hidden="true"></svg><svg class="andar cima" role="group" aria-label="Mapa das sete etapas: Claude Code, Claude Code avançado, API e MCP, depois a equipe de agentes com CrewAI, LangChain ou Multica, os três ou só um, e projeto final. Há um atalho da etapa 2 para a 6, o Multica"></svg>';
const [chao,cima]=mundo.children;
const vagoes=[0,1,2].map(()=>{const v=novo('div','vagao',mundo);for(let i=0;i<6;i++)novo('i','lateral',v).style.transform=`translateZ(${i*1.6}px)`;novo('div','teto',v,'<s></s><s></s><s></s>').style.transform='translateZ(10px)';return{v,carga:novo('div','carga',mundo),g:0}});

let rota=0,atual=0,pos=0,de=0,t=VIAGEM,tocando=!quieto,visivel=false,ligado=false,ultimo=0,giro=-3,alvo=-3,incl=26,frente=false,arrasta=null,X=[],Y=[],pes=false,vias={},usadas={};

// Desenha o mapa no tamanho da tela: deitado, ou em pé nas telas estreitas.
function medir(){
 const W=palco.clientWidth,v=pes=W<760,w=v?Math.min(420,W-22):W-Math.max(50,W*.08),z=w<820,mi=w<340,H=v?652:440;
 // Em pé, cada ferramenta tem a sua pista, e os nomes ficam à direita das três.
 const b=mi?30:36,L=mi?28:34;
 X=v?[b,b,b,b+2*L,b+L,b,b]:[.07,.215,.36,.6,.6,.6,.88].map(a=>a*w);Y=v?[30,116,202,318,404,490,596]:[226,226,226,104,226,348,226];
 const meio=(X[2]-X[1])/2;
 const caminho=k=>{const [a,c]=k.split('-'),x=X[a],y=Y[a],p=X[c],q=Y[c],g=(p-x)*.24,r=Math.abs(p-x)*.9;
  if(k==='1-5')return v?`M${x} ${y}H20Q10 ${y} 10 ${y+10}V${q-10}Q10 ${q} 20 ${q}H${p}`:`M${x} ${y}H${x+meio-12}Q${x+meio} ${y} ${x+meio} ${y+12}V${q-12}Q${x+meio} ${q} ${x+meio+12} ${q}H${p}`;
  if(v)return x===p?`M${x} ${y}V${q}`:p>x?`M${x} ${y}V${y+24}L${p} ${y+24+r}V${q}`:`M${x} ${y}V${q-24-r}L${p} ${q-24}V${q}`;
  return y===q?`M${x} ${y}H${p}`:`M${x} ${y}H${x+g}L${p-g} ${q}H${p}`};
 // Trechos que mais de uma linha usa: ficam acesos se alguma delas está no caminho.
 const comum=v?[[`M${X[2]} ${Y[2]}v24`,'2-3 2-4 2-5'],[`M${X[6]} ${Y[6]}v-24`,'5-6 4-6 3-6']]
  :[[`M${X[2]} ${Y[2]}h${(X[3]-X[2])*.24}`,'2-3 2-4 2-5'],[`M${X[6]} ${Y[6]}h${-(X[6]-X[3])*.24}`,'5-6 4-6 3-6'],[`M${X[1]} ${Y[1]}h${meio-12}`,'1-2 1-5'],[`M${X[5]} ${Y[5]}h${-(X[5]-X[2])*.24}`,'2-5 1-5']];
 const nota=(x,y,a,q,c='fraco')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${(mi?12:v?14:z?13:15)+(c==='area'?3:0)}" class="${c}">${q}</text>`;
 const chaves=Object.keys(LINHAS),nomes=X[3]+(mi?24:28);
 for(const s of[chao,cima])s.setAttribute('viewBox',`0 0 ${w} ${H}`);
 chao.innerHTML=(v?`<rect class="zona" x="18" y="246" width="${w-28}" height="292" rx="12"/>`:`<rect class="zona" x="${w*.46}" y="12" width="${w*.28}" height="${H-24}" rx="14"/>`)+chaves.map(k=>`<path class="via ${LINHAS[k]}" data-via="${k}" d="${caminho(k)}"/>`).join('')+comum.map(([d,q])=>`<path class="via claude comum" data-de="${q}" d="${d}"/>`).join('')+chaves.map(k=>`<path class="percorrida" data-via="${k}" d="${caminho(k)}"/>`).join('');
 cima.innerHTML=(v?nota(b+28,165,'start',mi?'Tracejado: atalho do Multica':'Tracejado: atalho para o Multica')+nota(nomes,268,'start','Equipe de Agentes','area')+nota(nomes,286,'start',mi?'os três ou só um':'faça os três ou escolha um'):nota(w*.3,Y[5]+26,'middle','Atalho: o Multica não pede a etapa 3')+nota(X[3],38,'middle','Equipe de Agentes','area')+nota(X[3],59,'middle','faça os três ou escolha um'))+F.map((f,i)=>{
  const x=X[i],y=Y[i],m=f.m||f.n,fs=mi?15:v?17:z?16:19,al=v?19:21,tx=!v?x:i>2&&i<6?nomes:x+(mi?24:28),ty=v?y-(m.length>1?10:2):y+(i===6?48:44),an=v?'start':'middle',cor=i===6?'var(--ink)':`var(--${f.c})`;
  return `<a href="#${f.id}" class="etapa" style="--c:${cor}"><rect x="${v?x-20:x-46}" y="${y-24}" width="${v?w-x-4:92}" height="${v?56:112}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${i===6?20:mi&&v?14:17}"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="600" class="num">${i+1}</text>${m.map((q,j)=>`<text x="${tx}" y="${ty+j*al}" text-anchor="${an}" font-size="${fs}" font-weight="600" class="nome">${q}</text>`).join('')}<text x="${tx}" y="${ty+m.length*al-(v?0:1)}" text-anchor="${an}" font-size="${mi?12:v?14:z?13:15}" class="fraco">${w<290?f.w.replace('Semanas','Sem.'):f.w}</text></a>`}).join('');
 vias={};for(const e of chao.querySelectorAll('.percorrida'))vias[e.dataset.via]={e,n:e.getTotalLength()};
 cima.querySelectorAll('.etapa').forEach((e,i)=>e.addEventListener('click',()=>{const k=CAMINHOS[rota][2].indexOf(i);if(k>=0)pular(k)}));
 palco.classList.toggle('estreito',v);incl=v?16:26;if(!arrasta)alvo=giro=v?-2:-3;
 mundo.style.width=w+'px';mundo.style.height=H+'px';palco.style.height=H+(v?72:64)+'px';
 const c=v?40:54,l=v?17:21;for(const {v:e} of vagoes){e.style.width=c+'px';e.style.height=l+'px';e.style.margin=`${-l/2}px 0 0 ${-c/2}px`}
 escolher();pintar();virar();desenhar(1)}
// Apaga um pouco o que não faz parte do caminho escolhido.
function escolher(){
 const [,,etapas,passos]=CAMINHOS[rota];usadas={};passos.forEach((p,i)=>p.forEach((k,j)=>{if(k)usadas[k]=[i,j]}));
 for(const e of chao.querySelectorAll('.via'))e.classList.toggle('longe',!(e.dataset.de||e.dataset.via).split(' ').some(k=>usadas[k]));
 cima.querySelectorAll('.etapa').forEach((e,i)=>e.classList.toggle('longe',!etapas.includes(i)));
 [...rotas.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',i===rota))}
function pintar(){cima.querySelectorAll('.etapa').forEach((e,i)=>{const n=feitos(F[i]),q=F[i].k.length;e.classList.toggle('feita',n===q);e.setAttribute('aria-label',`Etapa ${i+1}: ${F[i].n.join(' ')}, ${n} de ${q} concluídos`)})}

const virar=()=>{mundo.style.transform=`translate(-50%,-50%) rotateX(${frente?0:incl}deg) rotateZ(${frente?0:giro}deg)`};
// Tudo sai de pos, o ponto do caminho: 2,5 é o meio da viagem entre o terceiro e o quarto passo.
function desenhar(dt){
 const [,,etapas,passos]=CAMINHOS[rota],k=Math.min(passos.length-1,Math.ceil(pos)),u=k?pos-k+1:1,chegou=pos===atual;
 for(const c in vias){const p=usadas[c]?.[0],n=p==null||p>k?0:p<k?1:u;vias[c].e.style.strokeDasharray=`${vias[c].n*n} 9999`;vias[c].e.style.opacity=n?1:0}
 const onde=vagoes.map((_,j)=>{
  // Último trecho deste vagão. Fora da divisão, os três andam juntos.
  let c,f=1;for(let i=0;i<=k;i++){const q=j in passos[i]?passos[i][j]:passos[i][0];if(q){c=q;f=i===k?u:1}}
  if(!c)return{x:X[etapas[0]],y:Y[etapas[0]],g:pes?90:0};
  const {e,n}=vias[c],p=e.getPointAtLength(n*f),a=e.getPointAtLength(Math.max(0,n*f-3)),b=e.getPointAtLength(Math.min(n,n*f+3));
  return{x:p.x,y:p.y,g:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,c}});
 const cola=(j,x,y)=>onde.some((o,i)=>i<j&&Math.abs(o.x-onde[j].x)<x&&Math.abs(o.y-onde[j].y)<y);
 vagoes.forEach((o,j)=>{const p=onde[j],some=cola(j,4,4);o.g+=(p.g-o.g)*Math.min(1,dt*9);
  o.v.style.visibility=some?'hidden':'';o.v.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,9px) rotateZ(${o.g.toFixed(1)}deg)`;
  // A etiqueta aparece só com o vagão andando.
  const anda=!chegou&&passos[k][j],txt=anda?LEVA[+passos[k][j][0]]:'';if(txt)o.carga.textContent=txt;
  o.carga.classList.toggle('some',!txt||pes||cola(j,150,32));o.carga.style.transform=`translate3d(${p.x.toFixed(1)}px,${(p.y+(p.y<70||p.c==='2-5'?34:-34)).toFixed(1)}px,20px) translate(-50%,-50%)`});
 cima.querySelectorAll('.etapa').forEach((e,i)=>e.classList.toggle('aqui',i===etapas[atual]&&Math.abs(pos-atual)<.06))}
function andar(agora){
 if(!visivel){ligado=false;return}
 const dt=Math.min(1,(agora-ultimo)/1000);ultimo=agora;
 if(tocando||t<VIAGEM){t+=dt;if(tocando&&t>VIAGEM+demora())ir((atual+1)%CAMINHOS[rota][2].length);
  const u=Math.min(1,t/VIAGEM);pos=u===1?atual:de+(atual-de)*u*u*(3-2*u)}
 giro+=(alvo+(quieto||arrasta?0:Math.sin(agora/3800)*1.1)-giro)*Math.min(1,dt*5);virar();desenhar(dt);
 if(!quieto||arrasta||tocando||t<VIAGEM)requestAnimationFrame(andar);else ligado=false}
const acordar=()=>{if(!ligado&&visivel){ligado=true;ultimo=performance.now();requestAnimationFrame(andar)}};
const demora=()=>Math.min(7,2.6+carta.textContent.length/60);
function ir(n){
 // Anda um passo por vez. Se o pulo é maior, ou na volta ao começo, sai um trem novo.
 const perto=Math.abs(n-pos)<=1&&n!==pos&&!quieto;atual=n;de=perto?pos:n;pos=de;t=perto?0:VIAGEM;
 const i=CAMINHOS[rota][2][n],f=F[i];
 legenda.innerHTML='<b></b><span></span><a>Ver o que estudar</a>';legenda.children[0].textContent=`${i+1}. ${f.n.join(' ')}`;legenda.children[1].textContent=f.why;legenda.children[2].href='#'+f.id;
 carta.innerHTML='<div class="carta-cab"><span class="tipo">Projeto</span><span class="rota"></span><span class="conta"></span></div><div class="corpo"></div><p class="obs"></p>';
 carta.querySelector('.rota').textContent=f.w;carta.querySelector('.conta').textContent=`${n+1} de ${CAMINHOS[rota][2].length}`;
 carta.querySelector('.corpo').innerHTML=f.p;carta.querySelector('.obs').textContent='Avance quando: '+f.ok[0].toLowerCase()+f.ok.slice(1);
 desenhar(perto?0:1);acordar()}
function pular(n){const q=CAMINHOS[rota][2].length;ir((n+q)%q);tocando=false;rotulo()}

CAMINHOS.forEach(([nome,tempo],i)=>botao('',rotas,`<b>${nome}</b> ${tempo}`,()=>{rota=i;escolher();ir(0);tocando=!quieto;rotulo();acordar()}));
const barra=novo('div','cena-barra',lado);
botao('botao',barra,'Anterior',()=>pular(atual-1));
const toca=botao('botao',barra,'',()=>{tocando=!tocando;rotulo();acordar()});
botao('botao',barra,'Próximo',()=>pular(atual+1));
function rotulo(){toca.textContent=tocando?'Pausar':'Animar'}
const olhar=botao('olhar',palco,'Ver de frente',()=>{frente=!frente;olhar.textContent=frente?'Ver em 3D':'Ver de frente';virar()});olhar.addEventListener('pointerdown',e=>e.stopPropagation());

palco.addEventListener('dragstart',e=>e.preventDefault());
palco.addEventListener('pointerdown',e=>{if(!frente)arrasta={x:e.clientX,g:alvo,id:e.pointerId}});
palco.addEventListener('pointermove',e=>{if(!arrasta)return;const dx=e.clientX-arrasta.x;
 if(!arrasta.anda&&Math.abs(dx)>4){arrasta.anda=true;palco.setPointerCapture(arrasta.id);palco.classList.add('girando');acordar()}
 if(arrasta.anda)alvo=Math.max(-24,Math.min(18,arrasta.g-dx*.1))});
for(const n of['pointerup','pointercancel','pointerleave'])palco.addEventListener(n,()=>{arrasta=null;palco.classList.remove('girando')});
let antes=0;new ResizeObserver(()=>{if(palco.clientWidth!==antes){antes=palco.clientWidth;medir()}}).observe(palco);
new IntersectionObserver(([e])=>{visivel=e.isIntersecting;acordar()},{threshold:.1}).observe(palco);
medir();ir(0);rotulo();
return{pintar};
}
