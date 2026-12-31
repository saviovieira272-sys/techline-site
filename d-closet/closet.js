// cartão da D Closet: cada compra pendura uma peça na arara; completo, o letreiro acende
const FILA=['vestido','regata','curto','saia','blusa','robe','camisola','calca'];
function closet(el,p,meta,novo){
 if(+el.dataset.meta!==meta||!el.firstChild){el.dataset.meta=meta;el.className='closet';el.innerHTML='<img class="fu" src="i/capa-cartao-off.webp" alt="" width="900" height="1080"><img class="fu ac" src="i/capa-cartao-on.webp" alt="" width="900" height="1080">'+Array.from({length:meta},(_,i)=>`<span class="pend" style="left:${(9+82*(i+.5)/meta).toFixed(2)}%;z-index:${i+1}"><img class="vz" src="i/c-vazio.webp" alt=""><img class="rp" src="i/c-${FILA[i%FILA.length]}.webp" alt=""></span>`).join('')}
 el.setAttribute('role','img');el.setAttribute('aria-label',`${p} de ${meta} peças no closet${p>=meta?', letreiro aceso':''}`);
 [...el.querySelectorAll(".pend")].forEach((x,i)=>{x.classList.toggle('tem',i<p);x.classList.remove('cai');if(novo&&i===p-1){void x.offsetWidth;x.classList.add('cai')}});
 const c=p>=meta;if(!c)el.classList.remove('cheio','pisca');else{el.classList.add('cheio');if(novo){el.classList.remove('pisca');void el.offsetWidth;el.classList.add('pisca')}}
}
