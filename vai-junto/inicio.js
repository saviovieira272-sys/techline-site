import{$,$$,api,MARCA}from'./base.js';import{desenha}from'./pilha.js';import{reais}from'./regras.js';
$$('.marca').forEach(m=>m.replaceChildren(...MARCA().childNodes));
/* abertura: o lanche espera a resposta */
const L=$('#lanche'),B=['base','carne','cheddar','tomate','alface','topo'];let foi=false;const cena=()=>desenha(L,B,foi?['bacon']:[],{pendente:foi?'':'bacon',alt:foi?'Hambúrguer com bacon':'Hambúrguer aberto, com o bacon no ar',maxW:440,folga:innerWidth>900?190:118});cena();addEventListener('resize',cena);
$('#sim').onclick=()=>{foi=!foi;cena();const b=$('#sim'),a=foi?3200:3900,z=foi?3900:3200,t0=performance.now();b.textContent=foi?'Tirar o bacon':'Colocar, + R$ 7,00';const f=t=>{const k=Math.min(1,(t-t0)/380);$('#tot').textContent=reais(Math.round((a+(z-a)*k)/100)*100);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
/* demonstração: uma loja por visita, criada só quando a pessoa chega perto */
const G='vj:demo';let ligou=false;async function liga(){if(ligou)return;ligou=true;let d;try{d=JSON.parse(sessionStorage.getItem(G))}catch{}try{if(d)await api('loja',{loja:d.loja}).catch(()=>{d=null});d??=await api('demonstracao');try{sessionStorage.setItem(G,JSON.stringify(d))}catch{}$('#fc').src='/l/'+d.loja;$('#fd').src='/painel#s='+d.sessao}catch(e){$('#er').textContent=e.message;ligou=false}}
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();liga()}},{rootMargin:'500px'}).observe($('#teste'));
$$('.troca button').forEach(b=>b.onclick=()=>{$('.telas').dataset.v=b.dataset.v;$$('.troca button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
const c=()=>{const[a,b,d]=['#r1','#r2','#r3'].map(s=>+$(s).value);$('#o1').value=a;$('#o2').value=b;$('#o3').value=reais(d*100);$('#da').textContent=reais(Math.round(a*b/10*d*26)*100).replace(',00','');$('#ex').textContent=`${a} pedidos × ${b} em 10 × ${reais(d*100)} × 26 dias, antes do custo do ingrediente.`;const n=Math.ceil(97.99/d);$('#paga').textContent=`O ano inteiro custa o mesmo que ${n} adicionais de ${reais(d*100)}.`};$('#calc').oninput=c;c();

/* compra: leva adiante a origem do anúncio e mostra a barra fixa no celular entre a abertura e o preço */
const vem=new URLSearchParams(location.search),leva=[...vem].filter(([k])=>/^(utm_\w+|src|sck)$/.test(k));if(leva.length)$$('[data-compra]').forEach(a=>{const u=new URL(a.href);leva.forEach(([k,v])=>u.searchParams.set(k,v));a.href=u});
const vis=new Set(['.abre']);
const olho=new IntersectionObserver(e=>{e.forEach(x=>{const k='.'+x.target.classList[0];x.isIntersecting?vis.add(k):vis.delete(k)});$('#fixa').inert=!!vis.size});['.abre','.teste','.preco','.fim'].forEach(q=>olho.observe($(q)));
