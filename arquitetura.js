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
  lupa:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  banco:'<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>'};
// Cada página traz as suas peças, setas e mensagens em um arquivo desenho-*.js, carregado antes deste.
const {titulo,descricao,sistema='Seu servidor',legendaDentro='Contêiner: programa ou pasta no seu servidor',subtitulo='Diagrama de contêineres',unidade='Sistema',legenda:LEGENDA=[['pessoa','Pessoa'],['dentro',legendaDentro],['fora','Sistema de outra empresa']],legendaSeta='Quem chama quem',compacto,atividades,corte=700,fila,folga:FOLGA=46,quadro:QUADRO={l:[935,625],e:[360,700]},piso:PISO={l:[0,218,935,407],e:[0,118,360,488]},agentes:AGENTES,pecas:PECAS,setas:SETAS}=window.DESENHO,MSG=window.DESENHO.mensagens.map(([passo,seta,txt,tipo,corpo,o={}])=>({passo,seta,txt,tipo,corpo,...o,viagem:o.vai?2.6:1.5,dura:(o.vai?2.6:1.5)+Math.min(6.5,2+corpo.length/42)}));

const topo=novo('div','cena-topo'),lado=novo('div','cena-lado',topo),legenda=novo('div','cena-legenda',lado),carta=novo('div','carta',topo),palco=novo('div','cena-palco'),quadro=novo('div','mundo',palco);
palco.classList.toggle('compacto',!!compacto);quadro.setAttribute('role','img');quadro.setAttribute('aria-label',descricao);
novo('div','c4-titulo',palco,`<b>${titulo}</b> ${subtitulo}`);
const piso=novo('div','piso',quadro,`<span><b>${sistema}</b> [${unidade}]</span>`);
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
  if(p.fichas){const d=novo('div','fichas',f);p.partes=p.fichas.map((n,i)=>novo('span','',d,(n==='Comentários'?traco(ICONE.fala):'')+n))}
  if(p.agentes){const d=novo('div','agentes',f);d.classList.toggle('fazeres',!!atividades);d.classList.toggle('fila',!!fila);p.partes=AGENTES.map(a=>{const [n,i]=atividades?a:[a,'pessoa'];return novo('span','',d,traco(ICONE[i])+`<em>${n}</em>`)})}}
const pacote=novo('div','pacote',quadro,'<i></i><b></b>');

let lugar='l',giro=-6,alvo=giro,incl=27,frente=false,atual=0,t=0,tocando=false,visivel=false,ligado=false,ultimo=0,escala=1,dx=0,dy=0,arrasta=null,larg=905,alt=610;
const virar=()=>{quadro.style.transform=`translate(${dx-larg/2}px,${dy-alt/2}px) scale(${escala}) rotateX(${frente?0:incl}deg) rotateZ(${frente?0:giro}deg)`};

function medir(){
  const W=palco.clientWidth;lugar=W<corte?'e':'l';palco.classList.toggle('estreito',lugar==='e');
  [larg,alt]=QUADRO[lugar];
  quadro.style.width=larg+'px';quadro.style.height=alt+'px';
  const por=(e,[x,y,w,h])=>{e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px'};
  por(piso,PISO[lugar]);
  for(const k in PECAS){const p=PECAS[k];por(p.g,p[lugar]);por(p.sombra,p[lugar])}
  for(const k in SETAS){const s=SETAS[k];s.p.setAttribute('d',s[lugar]);s.t.style.left=s.pos[0]+'px';s.t.style.top=s.pos[1]+'px'}
  incl=lugar==='l'?27:20;if(!arrasta)alvo=giro=lugar==='l'?-6:-3;
  // Mede o quadro já inclinado, ajusta a escala à largura e centraliza.
  dx=dy=0;escala=.9;const margem=lugar==='l'?22:10,folga=lugar==='l'?FOLGA:56;
  for(let i=0;i<3;i++){
    virar();const o=palco.getBoundingClientRect(),r=[piso,...Object.values(PECAS).map(p=>p.g)].map(e=>e.getBoundingClientRect());
    const x0=Math.min(...r.map(q=>q.left)),x1=Math.max(...r.map(q=>q.right)),y0=Math.min(...r.map(q=>q.top)),y1=Math.max(...r.map(q=>q.bottom));
    const k=Math.min((lugar==='l'?1.12:1)/escala,(W-2*margem)/(x1-x0));
    palco.style.height=Math.round((y1-y0)*k+folga+26)+'px';
    dx=(dx-((x0+x1)/2-o.left-W/2))*k;dy=(dy-((y0+y1)/2-o.top-o.height/2))*k+(folga-26)/2;escala*=k}
  virar()}

function desenhar(dt){
  const m=MSG[atual],s=SETAS[m.seta],acesas=[s.de,s.para];
  for(const k in PECAS){const p=PECAS[k],on=acesas.includes(k);
    p.agora+=((on?40:p.z)-p.agora)*(quieto?1:Math.min(1,dt*7));
    p.g.style.transform=`translateZ(${p.agora.toFixed(1)}px)`;p.g.classList.toggle('acesa',on);
    p.sombra.style.transform=`translate3d(${(p.agora*.28).toFixed(1)}px,${(p.agora*.5).toFixed(1)}px,1px)`;
    if(p.agentes)p.partes.forEach((e,i)=>e.classList.toggle('on',m.a===i));
    if(p.mesa){const antes=MSG.slice(0,atual).flatMap(x=>x.poe||[]);p.partes.forEach((e,i)=>{const f=p.fichas[i];e.classList.toggle('on',!!m.poe?.includes(f));e.classList.toggle('pega',!!m.le?.includes(f));e.classList.toggle('tem',antes.includes(f))})}
    else if(p.fichas){const qual=m.ficha??(m.seta==='entrega'||m.txt==='merge'?2:m.tipo==='Comentário'?1:0);p.partes.forEach((e,i)=>e.classList.toggle('on',on&&i===qual))}}
  for(const k in SETAS){SETAS[k].p.classList.toggle('viva',k===m.seta);SETAS[k].t.classList.toggle('viva',k===m.seta)}
  // O pacote vai, ou vai com a pergunta e volta com a resposta, e então espera a leitura.
  const parado=quieto&&!tocando,meio=m.vai&&t<m.viagem/2&&!parado,volta=m.volta||m.vai&&!meio,txt=meio?m.vai:m.txt;
  let u=parado?.5:Math.min(1,t/m.viagem);if(m.vai&&!parado)u=meio?u*2:u*2-1;
  const n=s.p.getTotalLength(),k=u*u*(3-2*u),q=s.p.getPointAtLength(n*(volta?1-k:k)),z=46+Math.sin(Math.PI*k)*Math.min(46,n*.35);
  pacote.style.transform=`translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,${z.toFixed(1)}px)`;
  if(pacote.lastChild.textContent!==txt)pacote.lastChild.textContent=txt}

function andar(agora){
  if(!visivel){ligado=false;return}
  const dt=Math.min(1,(agora-ultimo)/1000);ultimo=agora;
  if(tocando||t<MSG[atual].viagem){t+=dt;if(tocando&&t>MSG[atual].dura)ir((atual+1)%MSG.length,true)}
  giro+=(alvo+(quieto||arrasta?0:Math.sin(agora/3800)*1.6)-giro)*Math.min(1,dt*5);
  virar();desenhar(dt);
  if(!quieto||arrasta||tocando||t<MSG[atual].viagem)requestAnimationFrame(andar);else ligado=false}
const acordar=()=>{if(!ligado&&visivel){ligado=true;ultimo=performance.now();requestAnimationFrame(andar)}};
const LETRA={Comando:1,Dados:1,'Código':1},SINAL={Pedido:'fala','Comentário':'fala',Comando:'terminal',Dados:'banco','Código':'pasta',Resposta:'faisca','Decisão':'ramo'};
function ir(n,segue){
  const m=MSG[atual=n],s=SETAS[m.seta],nome=k=>m.a!=null&&!atividades&&(PECAS[k].agentes||k===s.de&&!PECAS[s.para].agentes)?AGENTES[m.a]:PECAS[k].nome,quem=nome(s.de),outro=nome(s.para);t=0;
  passos.forEach((l,i)=>{l.classList.toggle('agora',i===m.passo);l.firstElementChild.setAttribute('aria-pressed',i===m.passo)});
  legenda.replaceChildren(...passos[m.passo].firstElementChild.cloneNode(true).childNodes);legenda.firstChild.prepend(`${m.passo+1}. `);
  carta.replaceChildren();
  const cab=novo('div','carta-cab',carta,`<span class="tipo${m.tipo==='Decisão'?' decide':''}">${traco(ICONE[SINAL[m.tipo]])}${m.tipo}</span>`);
  novo('span','rota',cab).textContent=m.volta||m.vai?`${outro} → ${quem}`:`${quem} → ${outro}`;
  novo('span','conta',cab).textContent=`${n+1} de ${MSG.length}`;
  novo('div',LETRA[m.tipo]?'corpo mono':'corpo',carta).textContent=m.corpo;
  if(m.poe?.length||m.le?.length)novo('p','obs troca',carta).textContent=[m.poe?.length&&`${quem} deixa na mesa: ${m.poe.join(', ')}.`,m.le?.length&&`${outro} pega: ${m.le.join(', ')}.`].filter(Boolean).join(' ');
  if(m.obs)novo('p','obs',carta).textContent=m.obs;
  if(!segue)desenhar(0);acordar()}
const pular=n=>{ir((n+MSG.length)%MSG.length);if(tocando){tocando=false;rotulo()}};

const barra=novo('div','cena-barra',lado);
const botao=(txt,f)=>{const b=novo('button','botao',barra,txt);b.type='button';b.addEventListener('click',f);return b};
const rotulo=()=>{toca.textContent=tocando?'Pausar':'Animar'};
botao('Anterior',()=>pular(atual-1));
const toca=botao('Animar',()=>{tocando=!tocando;rotulo();acordar()});
botao('Próximo',()=>pular(atual+1));
const olhar=novo('button','olhar',palco,'Ver de frente');olhar.type='button';olhar.addEventListener('pointerdown',e=>e.stopPropagation());
olhar.addEventListener('click',()=>{frente=!frente;olhar.textContent=frente?'Ver em 3D':'Ver de frente';const de=quadro.style.transform;medir();const para=quadro.style.transform;quadro.style.transform=de;quadro.offsetWidth;quadro.classList.add('virando');quadro.style.transform=para;setTimeout(()=>quadro.classList.remove('virando'),500)});
const chave=novo('p','cena-chave',null,LEGENDA.map(([c,n])=>`<span><i class="${c}"></i>${n}</span>`).join('')+`<span><i class="linha"></i>${legendaSeta}</span><span class="cena-dica">Arraste o desenho para girar</span>`);
passos.forEach((l,i)=>{const b=document.createElement('button');b.type='button';b.append(...l.childNodes);l.append(b);b.addEventListener('click',()=>pular(MSG.findIndex(m=>m.passo===i)))});
cena.prepend(topo,palco,chave);

palco.addEventListener('pointerdown',e=>{if(frente)return;arrasta={x:e.clientX,g:alvo};palco.setPointerCapture(e.pointerId);palco.classList.add('girando');acordar()});
palco.addEventListener('pointermove',e=>{if(arrasta)alvo=Math.max(-32,Math.min(22,arrasta.g-(e.clientX-arrasta.x)*.12))});
for(const n of['pointerup','pointercancel'])palco.addEventListener(n,()=>{arrasta=null;palco.classList.remove('girando')});
let antes=0;new ResizeObserver(()=>{if(palco.clientWidth!==antes){antes=palco.clientWidth;medir();desenhar(0)}}).observe(palco);
new IntersectionObserver(([e])=>{visivel=e.isIntersecting;acordar()},{threshold:.1}).observe(palco);
tocando=!quieto;medir();ir(0);rotulo();
}
