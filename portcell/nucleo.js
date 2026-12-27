// Núcleo comum: rolagem amortecida, carrinho, formulário e envio pelo WhatsApp.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,suave=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)};
const parado=matchMedia('(prefers-reduced-motion: reduce)').matches;
const real=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const C=window.CLIENTE||{};
const cenas=[];
// cena: elemento alto com filho fixo; cb recebe 0..1 conforme a rolagem
function cena(el,cb,k=9){el=typeof el=='string'?$(el):el;if(el)cenas.push({el,cb,k,v:null})}
let ant=performance.now();
function quadro(a){const dt=Math.min(.05,(a-ant)/1000);ant=a;
 for(const c of cenas){const r=c.el.getBoundingClientRect(),alt=innerHeight;
  if(c.v!==null&&(r.bottom<-alt||r.top>alt*2))continue;
  const folga=r.height-alt,alvo=folga>alt*.3?lim(-r.top/folga):lim((alt-r.top)/(alt+r.height));
  if(c.v===null||parado)c.v=alvo;else c.v+=(alvo-c.v)*(1-Math.exp(-dt*c.k));
  if(Math.abs(alvo-c.v)<1e-4)c.v=alvo;c.cb(c.v,a/1000,dt)}
 requestAnimationFrame(quadro)}
requestAnimationFrame(quadro);
function aviso(t){let e=$('#aviso');if(!e){e=document.createElement('div');e.id='aviso';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),4200)}
// número: abre com a mensagem pronta. Link curto ou direct: copia a mensagem e abre a conversa.
async function zap(msg){
 if(C.zap){open('https://wa.me/'+C.zap+'?text='+encodeURIComponent(msg),'_blank','noopener');return}
 try{await navigator.clipboard.writeText(msg);aviso('Mensagem copiada. É só colar na conversa.')}catch{aviso('Abrindo a conversa.')}
 setTimeout(()=>open(C.link,'_blank','noopener'),700)}
function guarda(l){const k='leads-'+C.id,v=JSON.parse(localStorage.getItem(k)||'[]');v.unshift({id:Date.now(),quando:new Date().toISOString(),etapa:0,...l});try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function form(sel,titulo,extra){const f=$(sel);if(!f)return;f.addEventListener('submit',e=>{e.preventDefault();
 const l=[],d={};$$('[name]',f).forEach(i=>{if((i.type=='radio'||i.type=='checkbox')&&!i.checked)return;const v=i.value.trim();if(!v)return;const v2=i.type=='date'?v.split('-').reverse().join('/'):v;d[i.name]=d[i.name]?d[i.name]+', '+v2:v2});
 for(const k in d)l.push(k+': '+d[k]);const x=extra?extra():'';
 guarda({nome:d.Nome||'Sem nome',assunto:Object.entries(d).filter(([k])=>k!='Nome').map(([,v])=>v).join(' · ')+(x?' · '+x:''),origem:'Site'});
 zap(titulo+'\n\n'+l.join('\n')+(x?'\n'+x:''))})}
function carrinho(o={}){
 const it=new Map(),b=document.createElement('div');b.className='car';b.innerHTML=`<button class="car-abre" type="button" aria-expanded="false"><span class="car-n">0</span><span>${o.rotulo||'Ver pedido'}</span><b class="car-t"></b></button>
 <div class="car-caixa" role="dialog" aria-label="${o.titulo||'Seu pedido'}" hidden><div class="car-topo"><h2>${o.titulo||'Seu pedido'}</h2><button type="button" class="car-x" aria-label="Fechar">Fechar</button></div><ul></ul>
 <form>${(o.campos||[['Nome','text',1]]).map(([n,t,q])=>Array.isArray(t)?`<label>${n}<select name="${n}">${t.map(v=>`<option>${v}</option>`).join('')}</select></label>`:`<label>${n}<input name="${n}" type="${t}" ${q?'required':''} autocomplete="${n=='Nome'?'name':n.startsWith('Endere')?'street-address':'off'}"></label>`).join('')}<p class="car-nota">${o.nota||''}</p><button class="car-envia">${C.zap||C.link.includes('wa.me')?'Enviar pelo WhatsApp':'Copiar e abrir o direct'}</button></form></div>`;
 document.body.append(b);const cx=$('.car-caixa',b),ab=$('.car-abre',b);
 const total=()=>[...it.values()].reduce((s,i)=>s+(i.p||0)*i.q,0);
 function pinta(){const n=[...it.values()].reduce((s,i)=>s+i.q,0);b.classList.toggle('on',n>0);$('.car-n',b).textContent=n;const sem=[...it.values()].some(i=>!i.p);$('.car-t',b).textContent=total()?real(total())+(sem?' +':''):'';
  $('ul',b).replaceChildren(...[...it.entries()].map(([k,i])=>{const li=document.createElement('li');li.innerHTML='<span></span><div><button type="button" aria-label="Tirar um">−</button><b></b><button type="button" aria-label="Mais um">+</button></div>';
   $('span',li).textContent=i.n+(i.p?' · '+real(i.p):' · consultar');$('b',li).textContent=i.q;const[bm,bp]=$$('button',li);bm.onclick=()=>muda(k,-1);bp.onclick=()=>muda(k,1);return li}));
  if(!n)fecha();o.muda&&o.muda(it)}
 function muda(k,d,dados){const i=it.get(k)||{...dados,q:0};i.q+=d;i.q>0?it.set(k,i):it.delete(k);pinta()}
 const abre=()=>{cx.hidden=false;ab.setAttribute('aria-expanded','true');$('.car-x',b).focus()},fecha=()=>{cx.hidden=true;ab.setAttribute('aria-expanded','false')};
 ab.onclick=()=>cx.hidden?abre():fecha();$('.car-x',b).onclick=fecha;addEventListener('keydown',e=>e.key=='Escape'&&fecha());
 $('form',b).addEventListener('submit',e=>{e.preventDefault();const d=[...new FormData(e.target)].filter(([,v])=>v);
  const li=[...it.values()].map(i=>`${i.q}x ${i.n}${i.p?' ('+real(i.p*i.q)+')':''}`),sem=[...it.values()].some(i=>!i.p),t=total();
  guarda({nome:(d.find(x=>x[0]=='Nome')||[,'Sem nome'])[1],assunto:li.join(' · '),valor:t||undefined,origem:'Pedido pelo site'});
  zap(`${o.saudacao||'Olá! Quero fazer este pedido:'}\n\n${li.join('\n')}${t?'\n\n'+(sem?'Subtotal dos itens com preço: ':'Total: ')+real(t):''}\n\n${d.map(([k,v])=>k+': '+v).join('\n')}`)});
 return{mais:(k,dados)=>{muda(k,1,dados);aviso(dados.n+' no pedido')},muda,itens:it,abre}}
// aparece ao entrar na tela, só onde pedido
const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visto');ob.unobserve(e.target)}}),{threshold:.18});
addEventListener('DOMContentLoaded',()=>{$$('[data-ver]').forEach(e=>ob.observe(e));$$('[data-zap]').forEach(a=>{a.addEventListener('click',e=>{e.preventDefault();zap(a.dataset.zap)})})});
function aberto(h){ // h: {0:[ini,fim],...} em minutos, fuso de São Paulo
 const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),v=t=>p.find(x=>x.type==t).value,d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(v('weekday')),m=+v('hour')*60+ +v('minute');return{sim:!!h[d]&&m>=h[d][0]&&m<h[d][1],dia:d,min:m,hoje:h[d]}}
window.T={$,$$,lim,mix,suave,parado,real,cena,zap,form,carrinho,guarda,aviso,aberto};
})();
