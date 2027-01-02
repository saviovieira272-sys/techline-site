// Cartão da Zero Um Imports: cada compra estampa uma faixa do "01" na camiseta; completo, a etiqueta vira com o prêmio.
const camiseta=(()=>{
const e=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),TOPO=33.1,PE=71.3,INC=3.4; // estampa na foto, em % da altura
const im=(a,c='',x='')=>`<img class="${c}" src="i/${a}.webp" alt="" ${x}>`;
return(el,{dono,premio,meta,pontos,novo=0})=>{
const p=Math.min(pontos,meta),h=(PE-TOPO)/meta,vao=Math.min(.55,h*.09);
if(+el.dataset.meta!==meta||!el.firstChild){el.dataset.meta=meta;el.className='cam';
 let s='';for(let i=0;i<meta;i++){const b=i?PE-h*i-vao:PE+6,a=i===meta-1?TOPO-6:PE-h*(i+1)+vao;s+=im('on','tinta',`style="--a:${a+INC}%;--b:${a-INC}%;--c:${b-INC}%;--d:${b+INC}%"`)}
 el.innerHTML=im('fundo')+`<p class="marca">Zero Um<br>Imports</p><p class="dono"></p><div class="peca">${im('off')+s+im('on','toda')}</div>${im('fundo','pino')}${im('rodo','rodo')}<div class="luz"></div><svg class="fio" viewBox="0 0 100 125" aria-hidden="true"><path d="M80 66C77.500 78 82.500 86 79.800 94.500M80 66C83 77 78.500 86 79.800 94.500" fill="none" stroke="#15130e" stroke-width=".55"/></svg><div class="etq"><div class="gira"><div class="lado frente"></div><div class="lado verso"></div></div></div>`;el.setAttribute('role','img')}
const $=q=>el.querySelector(q),liga=(x,c)=>{x.classList.remove(c);void x.offsetWidth;x.classList.add(c)};
el.setAttribute('aria-label',`Camiseta com ${p} de ${meta} partes do 01 estampadas. Prêmio: ${premio}`);
$('.dono').innerHTML=`<b>${e(dono)}</b>${p} de ${meta}`;
const maior=Math.max(...premio.split(/\s+/).map(w=>w.length)),t=Math.min(5.2,44/maior,premio.length>22?4.3:9,premio.length>34?3.7:9,premio.length>46?3.2:9);
el.style.setProperty('--t',t+'cqw');const [f,v]=el.querySelectorAll('.lado');f.innerHTML=`<small>Seu prêmio</small><b>${e(premio)}</b>`;v.innerHTML=`<small>Liberado</small><b>${e(premio)}</b>`;
el.querySelectorAll('.tinta').forEach((x,i)=>{x.classList.toggle('tem',i<p);x.classList.remove('passa');if(novo&&i===p-1)liga(x,'passa')});
el.classList.remove('fecha');el.classList.toggle('cheia',p>=meta);$('.rodo').classList.remove('vai');$('.peca').classList.remove('mexe');
if(novo&&p){const r=$('.rodo');r.style.setProperty('--y',PE-h*(p-.5)+'%');r.style.setProperty('--h',Math.max(15,h*1.75)+'%');liga(r,'vai');liga($('.peca'),'mexe');if(p>=meta)el.classList.add('fecha')}
}})();
