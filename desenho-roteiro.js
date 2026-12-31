// Mapa do roteiro, em 3D: a câmera acompanha uma linha por vez, e o trem para em cada estação. Sem bibliotecas.
// Usa os dois desenhos SVG da página, o largo e o alto. Sem JavaScript, eles continuam lá, parados.
// Os textos de cada estação vêm das listas mais abaixo na própria página: mude lá.
{
const SVG='http://www.w3.org/2000/svg',quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,VIAGEM=1.7;
// Nome da linha, o que ela tem, as estações em ordem e o que o trem leva ao sair de cada uma. Os guias não têm ordem, então ali ele vai vazio.
const LINHAS=[
['Automatize com Multica','11 paradas',['okprep','ok1','ok2','ok3','ok4','ok5','ok6','ok7','ok8','ok9','ok10','ok11','fim'],['o preparo','a máquina virtual','os programas','a conta do agente','o quadro de tarefas','o Claude Code','o projeto de teste','a conexão','o agente','o primeiro pull request','a correção','o agente no horário']],
['Guias do Multica','abra quando precisar',['custos','aprovacao','projeto','issue','corrigir','pausar','webhook','atualizar','problemas'],[]],
['Equipe de Agentes','do pedido ao ar',['okav-base','okav-equipe','okav-tool','okav-srv','okav-otim1','okav-otim2','okav-otim3','okav-mcp','okav-padroes','okav-praticas'],['os conceitos','os nove papéis','a equipe montada','o servidor da equipe','as medidas','a causa do problema','o prompt melhor','as ferramentas','o padrão']],
['Leve para o servidor','4 etapas',['oksrv1','oksrv2','oksrv3','oksrv4'],['a máquina alugada','a instalação','a equipe']],
['Especifique com SDD','5 partes',['okesp1','okesp2','okesp3','okesp4','okesp5'],['a ideia','o acordo com a equipe','a função especificada','a ferramenta escolhida']],
['Domine os agentes','9 partes',['okdom1','okdom2','okdom3','okdom4','okdom5','okdom6','okdom7','okdom8','okdom9'],['a medida','a fila que continua','o modelo certo','a nota do agente','as travas','o contexto enxuto','o teste automático','a resposta com fonte']],
['Experimente o Pi','5 partes, à parte',['okpi1','okpi2','okpi3','okpi4','okpi5'],['o seu comando','os exemplos','o pacote instalado','o seu pacote']]];
const FERRAMENTAS=['crewai','langchain','multica'];
const novo=(tag,classe,pai,html)=>{const e=document.createElement(tag);if(classe)e.className=classe;if(html!=null)e.innerHTML=html;if(pai)pai.append(e);return e};
const botao=(classe,pai,txt,f)=>{const b=novo('button',classe,pai,txt);b.type='button';b.addEventListener('click',f);return b};
// O texto da estação: [quando, título, o que você tem no fim, endereço, caixa de concluído].
const texto=id=>{const c=document.getElementById(id);
  if(id==='fim')return['Conquista','Seu agente funciona','Você escreve uma issue, e o agente entrega um pull request. Agora, troque de linha: use os guias, monte uma equipe ou leve tudo para um servidor.','#caminhos'];
  if(c){const a=c.parentElement.querySelector('a');return[id==='okav-tool'?'Escolha uma':'Ao terminar',a.textContent,c.parentElement.querySelector('p').textContent,a.getAttribute('href'),c]}
  const l=document.querySelector(`#guias a[href="guias.html#${id}"]`),r=l.closest('tr');return[r.cells[0].textContent,l.textContent,r.cells[2].textContent+'.',l.getAttribute('href')]};

const quadro=document.querySelector('.quadro'),largo=quadro.querySelector('.largo'),alto=quadro.querySelector('.alto3');
const cena=novo('div','cena linha3d mapa3d roteiro3d',quadro),rotas=novo('div','cena-rotas',cena,'<span id="rotas">Escolha a linha:</span>'),topo=novo('div','cena-topo',cena),lado=novo('div','cena-lado',topo),legenda=novo('div','cena-legenda',lado),carta=novo('div','carta',topo),palco=novo('div','cena-palco',cena),mundo=novo('div','mundo',palco);
rotas.setAttribute('role','group');rotas.setAttribute('aria-labelledby','rotas');

// Separa cada desenho em dois andares: o chão, com as áreas e as linhas, e as estações. Depois, acha cada estação no trilho.
const montar=svg=>{
  const [,,w,h]=svg.getAttribute('viewBox').split(' ').map(Number),cima=svg.cloneNode(false);
  svg.removeAttribute('role');svg.removeAttribute('aria-label');svg.setAttribute('aria-hidden','true');
  for(const e of[...svg.children])if(!/^(zona|tinta|via)-/.test(e.getAttribute('class')))cima.append(e);
  svg.classList.add('andar');cima.classList.add('andar','cima');mundo.append(svg,cima);
  const v=[...svg.querySelectorAll('[class^=via-]')].map(e=>e.getAttribute('d')),deitado=w>h*.6;
  // A ordem dos trilhos muda de um desenho para o outro. A linha da equipe passa por uma das três ferramentas:
  // junta a chegada, o ramo e a saída em um trilho só.
  const [guias,servidor,chega,sai]=deitado?[v[2],v[1],v[3],v[7]]:[v[1],v[6],v[2],v[5]];
  const ramos=deitado?[4,5,6].map(i=>chega.replace(/L465 790$/,'L440 790')+v[i].replace(/^M440 790/,'')+sai.replace(/^M700 790/,''))
    :[v[4],v[3],null].map(r=>{const saida=sai.replace(/^M98 1490/,'');if(!r)return chega+saida;
      return chega.replace(/L316 1372.*/,'L316 1266')+r.replace(/^M316 1266/,'')+(r.endsWith('L208 1396')?'L122 1396Q98 1396 98 1420L98 1490':'')+saida});
  const trilho=(d,ids,ramo)=>{const e=document.createElementNS(SVG,'path');e.setAttribute('d',d);e.setAttribute('class','percorrida');svg.append(e);
    const n=e.getTotalLength(),P=[];for(let i=0;i<=1600;i++)P.push(e.getPointAtLength(n*i/1600));let de=0;
    const paradas=ids.map(id=>{
      const a=id==='fim'?cima.querySelector('.baldeia'):id==='okav-tool'?cima.querySelector(`a[href="equipe-${FERRAMENTAS[ramo]}.html"]`):cima.querySelector(`a[data-e="${id}"],a[href="guias.html#${id}"]`);
      const c=id==='fim'?a:a.querySelector('.pil,circle'),x=+c.getAttribute('cx')||+c.getAttribute('x')+c.getAttribute('width')/2,y=+c.getAttribute('cy')||+c.getAttribute('y')+c.getAttribute('height')/2;
      let m=1e9;for(let i=de;i<=1600;i++){const q=Math.hypot(P[i].x-x,P[i].y-y);if(q<m){m=q;de=i}}
      return{e:a,x,y,m,n:n*de/1600}});
    return{e,n,paradas}};
  const trilhos=[[trilho(v[0],LINHAS[0][2])],[trilho(guias,LINHAS[1][2])],ramos.map((d,i)=>trilho(d,LINHAS[2][2],i)),[trilho(servidor,LINHAS[3][2])],...v.slice(-3).map((d,i)=>[trilho(d,LINHAS[4+i][2])])]; // as três últimas linhas são os três últimos trilhos dos dois desenhos
  return{w,h,andares:[svg,cima],trilhos}};
const D=[montar(largo),montar(alto)];

const vagao=novo('div','vagao',mundo);for(let i=0;i<6;i++)novo('i','lateral',vagao).style.transform=`translateZ(${i*1.6}px)`;novo('div','teto',vagao,'<s></s><s></s><s></s>').style.transform='translateZ(10px)';
const carga=novo('div','carga',mundo);

let pe=0,linha=0,ramo=0,atual=0,pos=0,de=0,t=VIAGEM,tocando=!quieto,visivel=false,ligado=false,ultimo=0,escala=1,altura=500,incl=26,giro=-3,alvo=-3,angulo=0,tudo=false,arrasta=null,cam=null;
const trilho=()=>D[pe].trilhos[linha][linha===2?ramo:0];
function medir(){
  const W=palco.clientWidth;pe=W<760?1:0;const d=D[pe],w=pe?Math.min(470,W-(tudo?16:34)):W-(tudo?24:Math.max(50,W*.08));
  escala=w/d.w;incl=pe?18:26;if(!arrasta)alvo=giro=pe?-2:-3;palco.classList.toggle('estreito',!!pe);
  altura=tudo?d.h*escala+70:pe?470:500;palco.style.height=Math.round(altura)+'px';mundo.style.width=w+'px';mundo.style.height=d.h*escala+'px';
  D.forEach((x,i)=>x.andares.forEach(a=>a.style.setProperty('display',i===pe?'block':'none','important')));
  const c=(pe?54:66)*escala,l=(pe?23:26)*escala;vagao.style.width=c+'px';vagao.style.height=l+'px';vagao.style.margin=`${-l/2}px 0 0 ${-c/2}px`;
  cam=null;desenhar(1)}
function desenhar(dt){
  const d=D[pe],tr=trilho(),p=tr.paradas,i=Math.min(p.length-1,Math.floor(pos)),u=pos-i,n=u?p[i].n+(p[i+1].n-p[i].n)*u:p[i].n;
  const q=tr.e.getPointAtLength(n),a=tr.e.getPointAtLength(Math.max(0,n-4)),b=tr.e.getPointAtLength(Math.min(tr.n,n+4)),x=q.x*escala,y=q.y*escala;
  let g=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;g+=Math.round((angulo-g)/360)*360;angulo+=(g-angulo)*Math.min(1,dt*10);
  vagao.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,9px) rotateZ(${angulo.toFixed(1)}deg)`;
  const txt=pos===atual?'':LINHAS[linha][3][Math.min(i,LINHAS[linha][3].length-1)]||'';if(txt)carga.textContent=txt;
  const meia=carga.offsetWidth/2+6,cx=Math.max(meia,Math.min(d.w*escala-meia,x));
  carga.classList.toggle('some',!txt);carga.style.transform=`translate3d(${cx.toFixed(1)}px,${(y-42*Math.max(.8,escala)).toFixed(1)}px,20px) translate(-50%,-50%)`;
  for(const l of d.trilhos)for(const o of l)o.e.style.strokeDasharray=o===tr?`0 ${p[0].n} ${Math.max(0,n-p[0].n)} 99999`:'0 99999';
  p.forEach((o,k)=>o.e.classList.toggle('parou',k===atual&&Math.abs(pos-atual)<.05));
  // A câmera mostra a linha escolhida. Se ela não cabe na tela, segue o trem.
  const ys=p.map(o=>o.y),cima=(Math.min(...ys)-110)*escala,baixo=(Math.max(...ys)+90)*escala,meio=altura/2-(pe?30:20);
  const cy=tudo?d.h*escala/2-22:baixo-cima<=meio*2?(cima+baixo)/2:Math.max(cima+meio,Math.min(baixo-meio,y)),cf=tudo?cy:Math.min(cy,d.h*escala-meio+30);
  cam=cam==null||quieto?cf:cam+(cf-cam)*Math.min(1,dt*3.2);
  const ox=d.w*escala/2;mundo.style.transformOrigin=`${ox}px ${cam}px`;
  mundo.style.transform=`translate(${-ox}px,${-cam}px) rotateX(${tudo?0:incl}deg) rotateZ(${tudo?0:giro}deg)`}
function andar(agora){
  if(!visivel){ligado=false;return}
  const dt=Math.min(1,(agora-ultimo)/1000);ultimo=agora;
  if(tocando||t<VIAGEM){t+=dt;if(tocando&&t>VIAGEM+demora())seguir();
    const u=Math.min(1,t/VIAGEM);pos=u===1?atual:de+(atual-de)*u*u*(3-2*u)}
  giro+=(alvo+(quieto||arrasta?0:Math.sin(agora/3800)*1)-giro)*Math.min(1,dt*5);desenhar(dt);
  if(!quieto||arrasta||tocando||t<VIAGEM)requestAnimationFrame(andar);else ligado=false}
const acordar=()=>{if(!ligado&&visivel){ligado=true;ultimo=performance.now();requestAnimationFrame(andar)}};
const demora=()=>Math.min(6,2+carta.textContent.length/55);
// Na volta ao começo, a linha da equipe passa pela próxima ferramenta.
function seguir(){const q=LINHAS[linha][2].length;if(atual+1===q){limpar();ramo=(ramo+1)%3}ir((atual+1)%q)}
const limpar=()=>trilho().paradas.forEach(o=>o.e.classList.remove('parou'));
function ir(n){
  const perto=Math.abs(n-pos)<=1&&n!==pos&&!quieto;atual=n;de=perto?pos:n;pos=de;t=perto?0:VIAGEM;
  const q=LINHAS[linha][2],[quando,titulo,fim,link,caixa]=texto(q[n]);
  legenda.innerHTML='<b></b><a></a>';legenda.firstChild.textContent=titulo;legenda.lastChild.textContent=link[0]==='#'?'Escolher o próximo caminho':'Abrir esta página';legenda.lastChild.href=link;
  carta.innerHTML='<div class="carta-cab"><span class="tipo"></span><span class="conta"></span></div><div class="corpo"></div>';
  carta.querySelector('.tipo').textContent=quando;carta.querySelector('.conta').textContent=linha===1?`${q.length} guias, sem ordem`:linha?`${n+1} de ${q.length}`:n===0?'Antes de começar':n===12?'Fim da linha':`Parada ${n} de 11`;carta.querySelector('.corpo').textContent=fim;
  // A mesma caixa da lista de baixo: marcar aqui marca lá.
  if(caixa){const l=novo('label','obs',carta,'<input type="checkbox"> Já concluí'),c=l.firstChild;c.checked=caixa.checked;c.addEventListener('change',()=>{caixa.checked=c.checked;caixa.dispatchEvent(new Event('change',{bubbles:true}))})}
  desenhar(perto?0:1);acordar()}
const pular=n=>{const q=LINHAS[linha][2].length;ir((n+q)%q);tocando=false;rotulo()};
function trocar(l,n=0){limpar();linha=l;[...rotas.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',i===l));ir(n)}

LINHAS.forEach(([nome,tem],i)=>botao('',rotas,`<b>${nome}</b> <small>${tem}</small>`,()=>{trocar(i);tocando=!quieto;rotulo();acordar()}));
const barra=novo('div','cena-barra',lado);
botao('botao',barra,'Anterior',()=>pular(atual-1));
const toca=botao('botao',barra,'',()=>{tocando=!tocando;rotulo();acordar()});
botao('botao',barra,'Próximo',()=>pular(atual+1));
function rotulo(){toca.textContent=tocando?'Pausar':'Animar'}
const olhar=botao('olhar',palco,'Ver o mapa inteiro',()=>{tudo=!tudo;olhar.textContent=tudo?'Ver em 3D':'Ver o mapa inteiro';medir()});olhar.addEventListener('pointerdown',e=>e.stopPropagation());

// Quem anda pelo teclado chega a estações fora da tela: a câmera vai até a linha delas.
palco.addEventListener('focusin',e=>{palco.scrollTop=palco.scrollLeft=0;if(tudo||!e.target.matches?.('.e')||!e.target.matches(':focus-visible'))return;
  for(let l=0;l<LINHAS.length;l++)for(const o of D[pe].trilhos[l]){const n=o.paradas.findIndex(x=>x.e===e.target);if(n>=0){if(l===2&&n===2)ramo=D[pe].trilhos[2].indexOf(o);if(l!==linha||n!==atual){trocar(l,n);tocando=false;rotulo()}return}}});
palco.addEventListener('scroll',()=>{palco.scrollTop=palco.scrollLeft=0});
palco.addEventListener('dragstart',e=>e.preventDefault());
palco.addEventListener('pointerdown',e=>{if(!tudo)arrasta={x:e.clientX,g:alvo,id:e.pointerId}});
palco.addEventListener('pointermove',e=>{if(!arrasta)return;const dx=e.clientX-arrasta.x;
  if(!arrasta.anda&&Math.abs(dx)>4){arrasta.anda=true;palco.setPointerCapture(arrasta.id);palco.classList.add('girando');acordar()}
  if(arrasta.anda)alvo=Math.max(-20,Math.min(14,arrasta.g-dx*.08))});
for(const n of['pointerup','pointercancel','pointerleave'])palco.addEventListener(n,()=>{arrasta=null;palco.classList.remove('girando')});
// Marcou na lista de baixo? O quadro acompanha.
document.querySelector('.roteiro').addEventListener('change',()=>{const c=document.getElementById(LINHAS[linha][2][atual]),m=carta.querySelector('input');if(c&&m)m.checked=c.checked});
let antes=0;new ResizeObserver(()=>{if(palco.clientWidth!==antes){antes=palco.clientWidth;medir()}}).observe(palco);
new IntersectionObserver(([e])=>{visivel=e.isIntersecting;acordar()},{threshold:.1}).observe(palco);
// Começa na próxima estação de quem já tem progresso marcado.
const proxima=document.querySelector(`.linha a[href="${document.getElementById('seguir').getAttribute('href')}"]`)?.closest('li').querySelector('input').id;
let l0=LINHAS.findIndex(l=>l[2].includes(proxima));if(l0<0)l0=0;
linha=l0;medir();trocar(l0,Math.max(0,LINHAS[l0][2].indexOf(proxima)));rotulo();
}
