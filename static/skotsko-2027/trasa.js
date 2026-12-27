'use strict';
const menu=document.querySelector('#menu');
document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
const cz=new Intl.NumberFormat('cs-CZ',{minimumFractionDigits:1,maximumFractionDigits:1});
let active, mini;
const cloneSheet=(sheet,prefix)=>{
  const copy=sheet.cloneNode(true);
  for(const path of copy.querySelectorAll('[id]'))path.id=prefix+path.id;
  for(const use of copy.querySelectorAll('use'))use.setAttribute('href','#'+prefix+use.getAttribute('href').slice(1));
  return copy
};
function smallMap(){
  if(!active)return;
  const {sheet,graph,cursor}=active;
  const g=graph.getBoundingClientRect();
  const marker=cursor.getBoundingClientRect();
  const needed=(marker.top<55||marker.bottom>innerHeight)&&g.bottom>55&&g.top<innerHeight;
  if(!needed){mini?.remove();mini=null;return}
  if(!mini){
    mini=cloneSheet(sheet,'mini-');
    mini.classList.add('mini');mini.inert=true;mini.setAttribute('aria-hidden','true');
    mini.querySelector('img').loading='eager';
    document.body.append(mini);
  }
  mini.querySelector('.cursor').setAttribute('transform',cursor.getAttribute('transform'));
  const above=g.top>Math.min(225,innerHeight*.42);
  mini.style.top=above?'62px':'auto';mini.style.bottom=above?'auto':'10px'
}
window.addEventListener('scroll',smallMap,{passive:true});
window.addEventListener('resize',smallMap);
const parts=[...document.querySelectorAll('[data-n]')];
const emphasize=n=>parts.forEach(e=>e.classList.toggle('on',e.dataset.n===String(n)));
for(const el of parts){
  for(const e of ['pointerenter','focus'])el.addEventListener(e,()=>emphasize(el.dataset.n));
  for(const e of ['pointerleave','blur'])el.addEventListener(e,()=>emphasize(0))
}
for(const pair of document.querySelectorAll('.pair')){
  const sheet=pair.querySelector('.sheet'),cursor=sheet.querySelector('.cursor');
  const prof=pair.querySelector('.prof'),graph=prof.querySelector('.chart');
  const vertices=JSON.parse(prof.querySelector('script').textContent);
  const km=Number(prof.dataset.km),top=Number(prof.dataset.top);
  const ruler=graph.querySelector('.ruler'),out=prof.querySelector('output'),range=prof.querySelector('input');
  const initial=out.textContent,stages=[...graph.querySelectorAll('.strip')];
  let fixed=null;
  function reset(){
    cursor.setAttribute('visibility','hidden');ruler.hidden=true;out.textContent=initial;
    range.value=0;range.removeAttribute('aria-valuetext');fixed=null;
    if(active?.graph===graph){active=null;mini?.remove();mini=null;emphasize(0)}
  }
  function position(n,lock=false){
    n=Math.max(0,Math.min(n,100));
    if(active?.graph!==graph){active?.reset();active={sheet,graph,cursor,reset}}
    if(lock)fixed=n;
    let lo=0,hi=vertices.length-1;
    while(hi-lo>1){let mid=(lo+hi)>>1;if(vertices[mid][0]<=n)lo=mid;else hi=mid}
    const a=vertices[lo],b=vertices[hi],t=(n-a[0])/(b[0]-a[0]);
    const val=k=>a[k]+(b[k]-a[k])*t;
    const h=Math.round(val(3)),kmHere=n*km/100;
    cursor.setAttribute('visibility','visible');cursor.setAttribute('transform','translate('+val(1)+' '+val(2)+')');
    ruler.hidden=false;ruler.style.left=n+'%';ruler.firstElementChild.style.top=(100-100*h/top)+'%';
    range.value=kmHere;out.textContent=cz.format(kmHere)+' km · '+h+' m n. m.';
    range.setAttribute('aria-valuetext',out.textContent);
    if(stages.length)emphasize(stages.filter(a=>parseFloat(a.style.left)<=n).at(-1)?.dataset.n);
    smallMap()
  }
  const pointer=e=>{const box=graph.getBoundingClientRect();return (e.clientX-box.left)*100/box.width};
  if(stages.length){
    graph.addEventListener('click',e=>{
      if(!e.target.closest('a,button')&&e.pointerType!=='touch'&&window.matchMedia('(hover: hover)').matches){
        const x=pointer(e);
        const go=stages.filter(a=>parseFloat(a.style.left)<=x).at(-1);
        if(go){reset();go.click()}
      }
    })
  }
  graph.addEventListener('pointermove',e=>{if(!e.target.closest('a,button'))position(pointer(e),e.pointerType!=='mouse')});
  graph.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))position(pointer(e),true)});
  graph.addEventListener('pointerleave',()=>fixed===null?reset():position(fixed));
  range.addEventListener('input',()=>position(100*Number(range.value)/km,true));
  range.addEventListener('focus',()=>position(100*Number(range.value)/km,true));
  prof.querySelectorAll('[data-x]').forEach(btn=>{
    btn.addEventListener('click',()=>position(Number(btn.dataset.x),true));
    btn.addEventListener('pointerenter',()=>position(Number(btn.dataset.x)));
    btn.addEventListener('pointerleave',()=>fixed===null?reset():position(fixed));
  });
  document.addEventListener('pointerdown',e=>{if(active?.graph===graph&&!prof.contains(e.target))reset()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active?.graph===graph)reset()})
}
const modal=document.querySelector('#large'),pan=modal.querySelector('.pan');
let factor=1;
function scale(next){
  const c=pan.firstElementChild,midX=(pan.scrollLeft+pan.clientWidth/2)/c.offsetWidth,midY=(pan.scrollTop+pan.clientHeight/2)/c.offsetHeight;
  factor=Math.max(1,Math.min(4,next));
  c.style.width=(100*factor)+'%';
  pan.scrollLeft=midX*c.offsetWidth-pan.clientWidth/2;
  pan.scrollTop=midY*c.offsetHeight-pan.clientHeight/2
}
for(const zoom of document.querySelectorAll('.zoom'))zoom.addEventListener('click',()=>{
  active?.reset();const copy=cloneSheet(zoom.parentNode.querySelector('.sheet'),'zoom-');
  copy.querySelector('img').loading='eager';pan.replaceChildren(copy);modal.showModal();
  scale(innerWidth<660?1.8:1);pan.scrollTo({top:0,left:(pan.scrollWidth-pan.clientWidth)/2})
});
modal.querySelector('.less').onclick=()=>scale(factor/1.5);
modal.querySelector('.more').onclick=()=>scale(factor*1.5);
modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('a'))modal.close()});
modal.addEventListener('close',()=>pan.replaceChildren());
for(const box of document.querySelectorAll('.check input')){
  try{const id='skye27.'+box.id;box.checked=localStorage.getItem(id)==='1';box.onchange=()=>{try{localStorage.setItem(id,box.checked?'1':'0')}catch{}}}catch{}
}
