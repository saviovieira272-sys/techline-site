import{pilha,CAMADAS}from'./regras.js';import{h}from'./base.js';
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* desenha o lanche e anima só o que mudou. pendente = camada que ainda está no ar, com o pão aberto */
export function desenha(el,base,extras=[],{pendente='',alt='',maxW=300,folga=48,larg=.8,vao=.3}={}){
  el.classList.add('pilha');const semP=pilha(base,extras),tudo=pendente?pilha(base,[...extras,pendente]):semP;let ip=-1;
  if(pendente){const ant=new Map();semP.l.forEach(x=>ant.set(x.c,(ant.get(x.c)||0)+1));for(let i=tudo.l.length-1;i>=0;i--)if(tudo.l[i].c===pendente){ip=i;break}}
  const alt2=tudo.h+(ip>=0?vao*2-.05:0),P=el.parentElement,H=P.clientHeight-folga,W=Math.min(maxW,P.clientWidth*larg,H/alt2);
  if(!el.firstChild)el.append(h('div',{class:'sombra'}));el.style.setProperty('--w',W+'px');if(alt){el.setAttribute('role','img');el.setAttribute('aria-label',alt)}
  const usados=new Set(),primeira=!el.dataset.ok;
  tudo.l.forEach((k,i)=>{let e=[...el.children].find(x=>x.dataset.k===k.chave);const novo=!e;if(novo){e=h('img',{src:`/f/c-${k.c}.webp`,alt:'',draggable:'false'});e.dataset.k=k.chave;el.append(e)}
    const y=k.y+(ip>=0&&i>=ip?vao*(i>ip?2:1):0);e.style.width=k.w*100+'%';e.style.left=(1-k.w)*50+'%';e.style.setProperty('--y',y);e.style.zIndex=i+1;e.classList.toggle('noar',i===ip);
    if(novo&&!calmo){const d=primeira?i*55:0;e.animate([{transform:'translateY(calc(var(--w)*-.9))',opacity:0},{opacity:1,offset:.5},{transform:'none',opacity:1}],{duration:primeira?420:380,delay:d,easing:'cubic-bezier(.3,.7,.3,1.15)',fill:'backwards'})}usados.add(k.chave)});
  for(const e of[...el.children])if(e.dataset.k&&!usados.has(e.dataset.k)){delete e.dataset.k;e.dataset.fora=1;if(calmo)e.remove();else e.animate([{},{transform:'translateX(120%) rotate(18deg)',opacity:0}],{duration:260,easing:'ease-in'}).finished.then(()=>e.remove())}
  el.dataset.ok=1}
export const camadas=(d,ops)=>{const l=[];for(const g of d.grupos)for(const o of g.opcoes)if(o.camada)for(let i=0;i<Math.min(3,ops?.[o.id]||0);i++)l.push(o.camada);return l};
export{CAMADAS};
