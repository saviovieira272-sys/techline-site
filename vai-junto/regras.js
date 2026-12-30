// Regras usadas nos dois lados: na tela do cliente e no servidor (que sempre refaz a conta).
export const reais=c=>'R$ '+(c/100).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const acha=(l,id)=>(l||[]).find(x=>x.id===id);
export const PAGAR={pix:'Pix',cartao:'Cartão na entrega',dinheiro:'Dinheiro'};
export const STATUS={novo:'Recebido',preparo:'Em preparo',saiu:'Saiu para entrega',pronto:'Pronto para retirar',entregue:'Entregue',cancelado:'Cancelado'};

/* item = {p, q, ops:{opcaoId:qtd}, obs} -> preço conferido e nomes; lança erro se algo não vale mais */
export function confere(d,it){
  const p=acha(d.produtos,it.p);if(!p||!p.ativo)throw new Error('Um dos itens acabou de sair do cardápio. Confira sua sacola.');
  const q=Number(it.q);if(!Number.isInteger(q)||q<1||q>50)throw new Error('Quantidade inválida');
  let extra=0,base=p.preco;const ops=[],usadas=new Set();
  for(const gid of p.grupos||[]){const g=acha(d.grupos,gid);if(!g)continue;let n=0,maior=0;
    for(const o of g.opcoes){const k=Number(it.ops?.[o.id]||0);if(!k)continue;if(!Number.isInteger(k)||k<0||k>20||usadas.has(o.id))throw new Error('Opção inválida');if(!o.ativo)throw new Error(`${o.nome} acabou. Confira sua sacola.`);
      n+=k;usadas.add(o.id);const obrig=g.min>0;ops.push({id:o.id,nome:o.nome,q:k,preco:g.regra==='maior'?0:o.preco,adicional:!obrig});
      if(g.regra==='maior')maior=Math.max(maior,o.preco);else if(obrig)base+=o.preco*k;else extra+=o.preco*k}
    if(n<g.min)throw new Error(`Escolha ${g.min===1?'uma opção':g.min+' opções'} em "${g.nome}"`);if(n>g.max)throw new Error(`Em "${g.nome}" cabem até ${g.max}`);base+=maior}
  for(const k in it.ops||{})if(it.ops[k]&&!usadas.has(k))throw new Error('Uma das opções mudou. Confira sua sacola.');
  return{p:p.id,nome:p.nome,q,ops,obs:String(it.obs||'').slice(0,200),unit:base+extra,extra:extra*q,total:(base+extra)*q};
}

/* aberto agora? horário por dia da semana; faixa que passa da meia-noite vale para o dia em que começou */
export function agora(fuso='America/Sao_Paulo',t=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:fuso,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t).map(x=>[x.type,x.value]));return{dia:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),min:+p.hour*60+ +p.minute}}
const emMin=h=>+h.slice(0,2)*60+ +h.slice(3);
export function aberto(d,t){if(d.pausada)return false;if(d.sempre)return true;const{dia,min}=agora(d.fuso,t);const h=x=>(d.horario?.[x]||[]).map(f=>f.map(emMin));
  return h(dia).some(([a,b])=>b>a?min>=a&&min<b:min>=a)||h((dia+6)%7).some(([a,b])=>b<=a&&min<b)}
export function abre(d,t){const{dia,min}=agora(d.fuso,t),n=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];for(let i=0;i<8;i++){const x=(dia+i)%7,f=(d.horario?.[x]||[]).filter(q=>i||emMin(q[0])>min).sort((a,b)=>emMin(a[0])-emMin(b[0]))[0];if(f)return(i===0?'hoje':i===1?'amanhã':n[x])+' às '+f[0]}return''}

/* o que ainda dá para oferecer. Cada pergunta aparece uma vez por pedido, e nunca o que a pessoa já escolheu */
export function ofertas(d,{item,sacola=[],vistas=[]}){
  const l=[];for(const o of d.ofertas||[]){if(!o.ativo||vistas.includes(o.id))continue;
    if(item&&o.tipo==='adicional'){const p=acha(d.produtos,item.p);if(!p||(o.quando!=='*'&&o.quando!==p.cat&&o.quando!==p.id))continue;const g=(p.grupos||[]).map(i=>acha(d.grupos,i)).find(g=>g&&g.opcoes.some(x=>x.id===o.alvo));const op=g&&acha(g.opcoes,o.alvo);if(!op||!op.ativo||item.ops?.[op.id])continue;const n=g.opcoes.reduce((s,x)=>s+(item.ops?.[x.id]||0),0);if(n>=g.max)continue;l.push({...o,nome:op.nome,preco:op.preco,foto:op.foto,camada:op.camada})}
    if(!item&&o.tipo==='produto'){const p=acha(d.produtos,o.alvo);if(!p||!p.ativo||sacola.some(i=>i.p===p.id))continue;if((p.grupos||[]).some(i=>acha(d.grupos,i)?.min>0))continue;if(o.quando!=='*'&&!sacola.some(i=>{const q=acha(d.produtos,i.p);return q&&(q.cat===o.quando||q.id===o.quando)}))continue;l.push({...o,nome:p.nome,preco:p.preco,foto:p.foto,desc:p.desc})}}
  return l.slice(0,2)}

export function mensagem(d,p,link=''){const l=[`*Pedido nº ${p.numero}*, ${d.nome}`,''];
  for(const i of p.itens){l.push(`*${i.q}x ${i.nome}*  ${reais(i.total)}`);for(const o of i.ops)l.push(`   ${o.adicional?'+ ':''}${o.q>1?o.q+'x ':''}${o.nome}`);if(i.obs)l.push(`   Obs.: ${i.obs}`)}
  l.push('');if(p.taxa)l.push(`Entrega: ${reais(p.taxa)}`);l.push(`*Total: ${reais(p.total)}*`,`Pagamento: ${PAGAR[p.pagamento]}${p.troco?`, troco para ${reais(p.troco)}`:''}`,'',`${p.nome}, ${p.telefone}`,p.tipo==='entrega'?`Entregar em: ${p.endereco}, ${p.bairro}`:'Vai retirar no balcão');
  if(link)l.push('',link);return l.join('\n')}

/* lanche montado: cada camada tem largura (w), quanto a foto desce do apoio (pe) e espessura (t), em fração da largura do palco */
export const CAMADAS={base:{w:.9,pe:.0,t:.235,o:0,nome:'Pão de baixo'},frango:{w:.98,pe:-.01,t:.2,o:2,nome:'Frango crocante'},carne:{w:.95,pe:0,t:.19,o:2,nome:'Hambúrguer'},cheddar:{w:.98,pe:.17,t:.022,o:2.5,nome:'Queijo derretido'},bacon:{w:1.1,pe:.05,t:.075,o:3,nome:'Bacon'},ovo:{w:1,pe:.03,t:.065,o:4,nome:'Ovo'},cebola:{w:.94,pe:.02,t:.07,o:5,nome:'Cebola caramelizada'},anel:{w:.9,pe:0,t:.17,o:6,nome:'Anel de cebola'},picles:{w:.86,pe:-.01,t:.06,o:7,nome:'Picles'},tomate:{w:.9,pe:-.005,t:.075,o:8,nome:'Tomate'},alface:{w:1.04,pe:.02,t:.1,o:9,nome:'Alface'},topo:{w:.96,pe:-.05,t:.52,o:20,nome:'Pão de cima'}};
export function pilha(base,extras=[]){const l=[...(base||[])];for(const c of extras){if(!CAMADAS[c])continue;if(c==='carne'||c==='frango'||c==='cheddar'){let i=-1;l.forEach((x,k)=>{if(['base','carne','frango','cheddar'].includes(x))i=k});l.splice(i+1,0,c)}else{let i=l.findIndex(x=>CAMADAS[x].o>CAMADAS[c].o);if(i<0)i=l.length;l.splice(i,0,c)}}
  let s=0;const v={};const r=l.map((c,i)=>{const k=CAMADAS[c],n=v[c]=(v[c]||0)+1,o={c,chave:c+n,y:s-k.pe,w:k.w,z:i};s+=k.t;return o});return{l:r,h:s}}
