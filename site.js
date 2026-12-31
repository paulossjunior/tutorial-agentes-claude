// Copiar comandos, preencher os dados do aluno e guardar o progresso. Tudo fica neste navegador.
{
const K='tutorial-v1',T={'USUARIO-ADM':'adm','IP-DO-SERVIDOR':'ip','SEU-USUARIO':'user','SEU-REPO':'repo','voce@example.com':'mail','multica.example.com':'dom','ID-DO-RUNTIME':'rt','ID-DA-AUTOMACAO':'ap','ID-DO-PROJETO':'proj','ID-DA-TAREFA':'task'};
const all=(s,r=document)=>[...r.querySelectorAll(s)];
let S={v:{},p:{}};
try{const o=JSON.parse(localStorage.getItem(K));if(o)S={v:o.v||{},p:o.p||{},n:o.n}}catch(e){}
// O tutorial tinha dez paradas, e a décima era a que hoje é a décima primeira.
if(S.n!==11){if(S.p.ok10){S.p.ok11=true;delete S.p.ok10}S.n=11}
// O SDD era uma estação só, na linha da equipe. Virou uma linha de cinco.
if(S.p['okav-espec']){for(let i=1;i<6;i++)S.p['okesp'+i]=true;delete S.p['okav-espec']}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const good=x=>/^[\w.@+:-]{1,80}$/.test(x);
const re=new RegExp(Object.keys(T).map(k=>k.replace(/\./g,'\\.')).join('|'),'g');

const mark=p=>{
  const t=p.textContent;p.textContent='';let i=0;
  for(const m of t.matchAll(re)){
    p.append(t.slice(i,m.index));
    const v=document.createElement('var');v.dataset.v=T[m[0]];v.dataset.d=m[0];v.textContent=m[0];p.append(v);i=m.index+m[0].length}
  p.append(t.slice(i))};
const fill=()=>all('var[data-v]').forEach(e=>{const x=S.v[e.dataset.v],ok=x&&good(x);e.textContent=ok?x:e.dataset.d;e.classList.toggle('cheio',!!ok)});

all('.cmd').forEach(f=>{
  const p=f.querySelector('pre'),b=document.createElement('button');
  b.type='button';b.textContent='Copiar';p.tabIndex=0;f.querySelector('figcaption').append(b);mark(p);
  b.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copiado'}
    catch(e){getSelection().selectAllChildren(p);b.textContent='Selecionado'}
    setTimeout(()=>b.textContent='Copiar',1600)});
});
// Os arquivos de modelo chegam depois da página e mudam a altura: volta ao ponto do link, se o aluno ainda não rolou.
let rolou=false;for(const n of['wheel','touchmove','keydown','pointerdown'])addEventListener(n,()=>rolou=true,{once:true,passive:true});
all('.erros code').forEach(mark);
Promise.all(all('pre[data-src]').map(async p=>{
  try{const r=await fetch(p.dataset.src);if(!r.ok)return;p.textContent=(await r.text()).trimEnd();mark(p);fill()}catch(e){}
})).then(()=>{const e=location.hash&&document.getElementById(location.hash.slice(1));if(e&&!rolou)e.scrollIntoView()});
const ligar=e=>{
  e.value=S.v[e.dataset.v]||'';
  e.addEventListener('input',()=>{
    const x=e.value.trim();S.v[e.dataset.v]=x;e.classList.toggle('ruim',!!x&&!good(x));e.setAttribute('aria-invalid',!!x&&!good(x));
    all(`input[data-v="${e.dataset.v}"]`).forEach(o=>{if(o!==e)o.value=e.value});save();fill()});
};

// Dados que os comandos desta página usam e que o aluno ainda não preencheu.
const R={user:'Seu usuário do GitHub',repo:'Nome do repositório de teste',mail:'Seu e-mail',ip:'IP do servidor',adm:'Usuário administrador',rt:'ID do runtime',ap:'ID da automação',proj:'ID do projeto no Multica',task:'Identificador da tarefa de treino'};
const alvo=document.getElementById('faltam');
if(alvo){
  const usa=new Set(all('var[data-v]').map(e=>e.dataset.v)),tem=new Set(all('input[data-v]').map(e=>e.dataset.v));
  const f=Object.keys(R).filter(k=>usa.has(k)&&!tem.has(k)&&!(S.v[k]&&good(S.v[k])));
  if(f.length){
    alvo.innerHTML='<p><b>Os comandos desta página precisam destes dados:</b></p><div class="campos">'+f.map(k=>`<label class="campo">${R[k]}<input data-v="${k}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`).join('')+'</div>';
    alvo.hidden=false}
}
all('input[data-v]').forEach(ligar);
fill();

// Progresso: uma marca por parada, em todas as páginas do tutorial.
const N=11,draw=()=>{
  all('[data-p]').forEach(l=>l.classList.toggle('ok',!!S.p['ok'+l.dataset.p]));
  let n=0,prox=0;for(let i=1;i<=N;i++){if(S.p['ok'+i])n++;else prox=prox||i}
  all('progress').forEach(e=>e.value=n);
  all('.andou').forEach(e=>e.textContent=n===N?'Você concluiu as onze paradas.':`${n} de ${N} paradas concluídas`);
  const c=document.getElementById('comecar');
  if(c&&n){c.textContent=prox?`Continuar na parada ${prox}`:'Encerrar e limpar';c.href=prox?`parada-${String(prox).padStart(2,'0')}.html`:'limpeza.html'}};
all('.feita input,.linha input').forEach(c=>{c.checked=!!S.p[c.id];c.addEventListener('change',()=>{S.p[c.id]=c.checked;save();draw()})});
draw();

// Seção visível no menu lateral das páginas longas.
const li=all('.sec a');
if(li.length){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)li.forEach(a=>a.classList.toggle('aqui',a.hash==='#'+e.target.id))}),{rootMargin:'-10% 0px -80% 0px'});
  all('.bloco').forEach(s=>io.observe(s))}

// Em telas estreitas, os links do topo ficam em uma lista que este botão abre.
const barra=document.querySelector('.barra');
if(barra){
  const nav=barra.querySelector('.in'),lista=document.createElement('div'),b=document.createElement('button');
  lista.className='links';lista.id='links';lista.append(...all('a:not(.casa),#tema',nav));
  b.type='button';b.id='menu';b.setAttribute('aria-controls','links');nav.append(b,lista);barra.classList.add('com-menu');
  const abrir=x=>{barra.classList.toggle('aberto',x);b.setAttribute('aria-expanded',x);b.setAttribute('aria-label',x?'Fechar menu':'Abrir menu');
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${x?'M6 6l12 12M18 6L6 18':'M4 7h16M4 12h16M4 17h16'}"/></svg>`};
  abrir(false);b.addEventListener('click',()=>abrir(!barra.classList.contains('aberto')));
  document.addEventListener('click',e=>{if(!barra.contains(e.target))abrir(false)});
  barra.addEventListener('focusout',e=>{if(e.relatedTarget&&!barra.contains(e.relatedTarget))abrir(false)});
  barra.addEventListener('keydown',e=>{if(e.key==='Escape'&&barra.classList.contains('aberto')){abrir(false);b.focus()}})}

// O número da versão no rodapé. Ao publicar uma versão, mude aqui e no histórico do README.
const VERSAO='1.20.0',pe=document.querySelector('footer .in');
if(pe){const v=document.createElement('p');v.innerHTML=`Versão ${VERSAO}. <a href="https://github.com/paulossjunior/tutorial-agentes-claude#histórico-de-mudanças">Veja o que mudou</a>`;pe.append(v)}

const bt=document.getElementById('tema'),raiz=document.documentElement;
const nome=()=>bt.textContent=raiz.dataset.theme==='dark'?'Tema claro':'Tema escuro';
if(bt){nome();bt.addEventListener('click',()=>{
  raiz.dataset.theme=raiz.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('tema',raiz.dataset.theme)}catch(e){}nome()})}
all('.stack').forEach(t=>{const h=all('th',t).map(x=>x.textContent);all('tbody tr',t).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||''))});
}
