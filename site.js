// Copiar comandos, preencher os dados do aluno e guardar o progresso. Tudo fica neste navegador.
{
const K='tutorial-v1',T={'USUARIO-ADM':'adm','IP-DO-SERVIDOR':'ip','SEU-USUARIO':'user','SEU-REPO':'repo','voce@example.com':'mail','multica.example.com':'dom','ID-DO-RUNTIME':'rt','ID-DA-AUTOMACAO':'ap'};
const all=(s,r=document)=>[...r.querySelectorAll(s)];
let S={v:{},p:{}};
try{const o=JSON.parse(localStorage.getItem(K));if(o)S={v:o.v||{},p:o.p||{}}}catch(e){}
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
all('pre[data-src]').forEach(async p=>{
  try{const r=await fetch(p.dataset.src);if(!r.ok)return;p.textContent=(await r.text()).trimEnd();mark(p);fill()}catch(e){}
});
all('input[data-v]').forEach(e=>{
  e.value=S.v[e.dataset.v]||'';
  e.addEventListener('input',()=>{
    const x=e.value.trim();S.v[e.dataset.v]=x;e.classList.toggle('ruim',!!x&&!good(x));e.setAttribute('aria-invalid',!!x&&!good(x));
    all(`input[data-v="${e.dataset.v}"]`).forEach(o=>{if(o!==e)o.value=e.value});save();fill()});
});
fill();

const ch=all('.feita input'),li=all('.trilho li');
const draw=()=>{
  ch.forEach((c,i)=>li[i].classList.toggle('ok',c.checked));
  const n=ch.filter(c=>c.checked).length;
  if(ch.length)document.getElementById('andou').textContent=n===ch.length?'Você chegou ao fim da linha.':`${n} de ${ch.length} paradas concluídas`};
ch.forEach(c=>{c.checked=!!S.p[c.id];c.addEventListener('change',()=>{S.p[c.id]=c.checked;save();draw()})});
draw();
if(li.length){
  const st=all('.parada'),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)li.forEach((l,i)=>l.classList.toggle('aqui',st[i]===e.target))}),{rootMargin:'-15% 0px -75% 0px'});
  st.forEach(s=>io.observe(s))}
all('.stack').forEach(t=>{const h=all('th',t).map(x=>x.textContent);all('tbody tr',t).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||''))});
}
