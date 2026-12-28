(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ZAP='558197769573',zap=t=>'https://wa.me/'+ZAP+'?text='+encodeURIComponent(t);
$$('[data-zap]').forEach(a=>{a.href=zap(a.dataset.zap);a.target='_blank';a.rel='noopener'});
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,lin=(a,b,x)=>lim((x-a)/(b-a)),sua=(a,b,x)=>{x=lin(a,b,x);return x*x*(3-2*x)};
const JS=document.documentElement.classList.contains('js');
const guarda=(nome,assunto)=>{try{const k='leads-keke',L=JSON.parse(localStorage.getItem(k)||'[]');L.unshift({id:Date.now(),quando:new Date().toISOString(),etapa:0,nome,assunto,origem:'Site'});localStorage.setItem(k,JSON.stringify(L))}catch{}};

/* ---------- filme: o microscopio ---------- */
const filme=$('.filme'),tela=$('#tela'),x=tela.getContext('2d'),FIM=9.6;
const atos=$$('.ato').map(e=>({e,a:+e.dataset.de,b:+e.dataset.ate}));
const IM={},px=(devicePixelRatio||1)*innerWidth;
const carrega=(n,s)=>new Promise(ok=>{const i=new Image();i.onload=()=>{
  const f=(w)=>{const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*i.height/i.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c};
  const m=f(180),b=document.createElement('canvas');b.width=30;b.height=Math.round(30*i.height/i.width);b.getContext('2d').imageSmoothingQuality='high';b.getContext('2d').drawImage(m,0,0,b.width,b.height);
  const b2=document.createElement('canvas');b2.width=300;b2.height=Math.round(300*i.height/i.width);const g=b2.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(b,0,0,b2.width,b2.height);
  IM[n]={i,b:b2,m};sujo=true;ok()};i.onerror=ok;i.src='i/'+(s||n)+'.webp'});
let sujo=true,W=0,H=0,D=1,em=false,CX,CY,R,anel,aro;
const c0=.5,CPU=[868/1048,412/1048],MEIO=[.5,.506];
/* estacoes: imagem, aumento, e a passagem para a proxima [inicio, fim, fator, foco] */
const E=[['1x-morto',1],['aberto',2.2],['7x',7],['20x-ruim',20],['45x-ruim',45],['20x-bom',20],['7x',7],['aberto',2.2],['1x-morto',1]];
const P=[[1.85,2.3,1.5,[.5,.5]],[2.88,3.4,6,CPU],[3.95,4.4,1.44,MEIO],[4.88,5.4,3.4,MEIO],[7.3,7.55,-3.4,MEIO],[7.55,7.8,-1.44,MEIO],[7.8,8.1,-6,CPU],[8.1,8.35,-1.5,[.5,.5]]];

function medida(){
  const w=innerWidth,h=tela.clientHeight||innerHeight;if(W&&w==W&&Math.abs(h-H)<4)return;W=w;H=h;
  em=w<=820||h>w;D=Math.min(devicePixelRatio||1,2,Math.sqrt((em?2.0e6:3.4e6)/(w*h)));
  tela.width=Math.round(w*D);tela.height=Math.round(h*D);
  if(em){R=Math.min(w*.445,h*.255);CX=w/2;CY=R*1.13+72}else{R=Math.min(h*.388,w*.245);CX=w-Math.max(R*1.16+w*.035,w*.27);CY=h*.54}
  filme.style.setProperty('--larg',Math.round(CX-R*1.3)+'px');filme.style.setProperty('--desce',Math.round(CY+R*1.3)+'px')
  faz_anel();sujo=true}
const ang=m=>Math.log(m)/Math.log(45)*4.1; /* giro do anel */
function faz_anel(){
  const S=Math.ceil(R*2.36*D),mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.scale(D,D);g.translate(R*1.18,R*1.18);return[c,g]};
  let c,g;[aro,g]=mk();
  const gr=g.createConicGradient?g.createConicGradient(-1.2,0,0):null;
  if(gr){[[0,'#5b5d61'],[.08,'#232427'],[.25,'#101113'],[.42,'#37383b'],[.5,'#18191b'],[.68,'#0d0e0f'],[.82,'#2c2d30'],[.94,'#77797e'],[1,'#5b5d61']].forEach(a=>gr.addColorStop(...a))}
  g.fillStyle=gr||'#232427';g.beginPath();g.arc(0,0,R*1.155,0,7);g.arc(0,0,R,0,7,true);g.fill();
  g.lineWidth=1.2;g.strokeStyle='#ffffff30';g.beginPath();g.arc(0,0,R*1.152,0,7);g.stroke();g.strokeStyle='#000';g.lineWidth=R*.012;g.beginPath();g.arc(0,0,R*1.012,0,7);g.stroke();
  [anel,g]=mk();
  for(let k=0;k<180;k++){g.save();g.rotate(k/180*Math.PI*2);g.fillStyle=k%2?'#00000066':'#ffffff0e';g.fillRect(R*1.122,-R*.0085,R*.03,R*.017);g.restore()}
  for(let m=1;m<=45;m+=m<10?1:5){if(m>10&&m%5)m-=m%5;g.save();g.rotate(-ang(m));g.fillStyle='#d9d8d2';const G=[1,7,20,45].includes(m);if(!G)g.fillRect(-R*1.112,-R*.003,R*.028,R*.006);g.restore()}
  g.font=`800 ${R*.078}px Dis,"Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  [1,7,20,45].forEach(m=>{g.save();g.rotate(-ang(m));g.translate(-R*1.068,0);g.rotate(em?Math.PI/2:0);g.fillStyle='#ffd83a';g.fillText(m+'x',0,R*.004);g.restore()})}
if(document.fonts)document.fonts.load('800 20px Dis').then(()=>{if(R&&JS){faz_anel();sujo=true}});

/* desenha a amostra dentro do circulo: foco = ponto da imagem que tende ao centro */
function amostra(n,esc,foco,q,nit,alfa,ox,oy){
  const o=IM[n];if(!o||alfa<=0)return;const L=R*2.1*esc,fx=mix(.5,foco[0],q),fy=mix(.5,foco[1],q);
  let X=CX-L*fx+ox,Y=CY-L*fy+oy;X=lim(X,CX+R-L,CX-R);Y=lim(Y,CY+R-L,CY-R);
  x.globalAlpha=alfa;x.drawImage(o.i,X,Y,L,L);if(nit<1){x.globalAlpha=alfa*(1-nit);x.drawImage(o.b,X,Y,L,L)}x.globalAlpha=1;return[X,Y,L]}
/* a solda refeita aparece ponto por ponto */
const PONTOS=[];for(let l=-1;l<7;l++)for(let k=-1;k<7;k++)PONTOS.push([(91+k*164.6)/1048,(130+l*165.7)/1048,(l+1)*8+(l%2?7-k-1:k+1)]);
function refaz(p,q){if(p<=0||!IM['45x-bom'])return;const[X,Y,L]=q,o=IM['45x-bom'].i,s=o.width,c=165.5/1048*1.02;
  if(p>=1){x.drawImage(o,X,Y,L,L);return}
  for(const[u,v,n]of PONTOS){const f=lin(0,1,(p*76-n)/8);if(f<=0)continue;const a=lim(u-c/2),b=lim(v-c/2),w=Math.min(1,u+c/2)-a,h=Math.min(1,v+c/2)-b;if(w<=0||h<=0)continue;
    x.globalAlpha=lin(.25,.8,f);x.drawImage(o,a*s,b*s,w*s,h*s,X+a*L,Y+b*L,w*L,h*L);
    if(f<1){const r=L*.07,e=Math.sin(f*Math.PI),g=x.createRadialGradient(X+u*L,Y+v*L,0,X+u*L,Y+v*L,r*1.5);g.addColorStop(0,`rgba(255,246,210,${e})`);g.addColorStop(.35,`rgba(255,190,50,${e*.75})`);g.addColorStop(1,'rgba(255,130,0,0)');x.globalAlpha=1;x.globalCompositeOperation='lighter';x.fillStyle=g;x.beginPath();x.arc(X+u*L,Y+v*L,r*1.5,0,7);x.fill();x.globalCompositeOperation='source-over'}}
  x.globalAlpha=1}

/* enquadramento proprio de cada parada: aumento e ponto no centro */
const V={3:[1.55,[.8,.8]]},vis=k=>V[k]||[1,[.5,.5]];
let mx=0,my=0,ax=0,ay=0;
function desenha(t){
  x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;x.fillStyle='#0b0b0c';x.fillRect(0,0,W,H);
  const h=IM.heroi,ir=sua(.34,1,t);let hx=CX,hy=CY;
  if(h&&t<1.6){ /* mergulho na placa sob a lente */
    const z=1+Math.pow(sua(0,1,t),1.6)*2.4,s=Math.max(W/h.i.width,(em?H*.82:H)/h.i.height),w=h.i.width*s,a=h.i.height*s,fx=.548,fy=.82;
    let X0=em?W*.5-w*.63:Math.min(0,Math.max(W-w,(W-w)*mix(.3,.75,lin(1.4,1.7,W/H)))),Y0=em?-H*.01:(H-a)/2;X0=lim(X0,W-w,0);
    const px0=X0+w*fx,py0=Y0+a*fy;hx=mix(px0,CX,sua(0,1,t));hy=mix(py0,CY,sua(0,1,t));
    x.globalAlpha=1-ir*.86;x.drawImage(h.i,hx-w*fx*z,hy-a*fy*z,w*z,a*z);if(ir>0){x.globalAlpha=ir*(1-ir*.86);x.drawImage(h.b,hx-w*fx*z,hy-a*fy*z,w*z,a*z)}x.globalAlpha=1;
    const g=em?x.createLinearGradient(0,H*.38,0,H*.78):x.createLinearGradient(0,0,W*.66,0);g.addColorStop(0,em?'#0b0b0c00':'#0b0b0ce0');g.addColorStop(1,em?'#0b0b0c':'#0b0b0c00');x.fillStyle=g;x.fillRect(0,0,W,H);
    if(em){const q=x.createLinearGradient(0,0,0,120);q.addColorStop(0,'#0b0b0cb0');q.addColorStop(1,'#0b0b0c00');x.fillStyle=q;x.fillRect(0,0,W,120)}
    x.fillStyle=`rgba(11,11,12,${sua(1,1.6,t)})`;x.fillRect(0,0,W,H)}
  if(ir<=0)return;
  const k=mix(.03,1,Math.pow(ir,1.7));
  x.save();x.translate(hx,hy);x.scale(k,k);x.translate(-CX,-CY);
  /* brilho em volta */
  const luz=sua(8.5,8.75,t),G=x.createRadialGradient(CX,CY,R,CX,CY,R*1.9);G.addColorStop(0,luz?`rgba(255,196,50,${.26*luz})`:'rgba(190,205,220,.09)');G.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=G;x.fillRect(CX-R*2,CY-R*2,R*4,R*4);
  x.save();x.beginPath();x.arc(CX,CY,R*1.005,0,7);x.clip();x.fillStyle='#050505';x.fillRect(CX-R,CY-R,R*2,R*2);
  let j=0;while(j<P.length&&t>P[j][1])j++;const p=P[j],e=j<P.length?lin(p[0],p[1],t):0,ox=ax*R*.03,oy=ay*R*.03;let mg=E[j][1],q;
  const resp=1+.05*lin(j?P[j-1][1]:.6,p?p[0]:9.6,t)*(j<4?1:0);
  if(e<=0){q=amostra(E[j][0],resp*vis(j)[0],vis(j)[1],1,sua(.75,1.02,t),1,ox,oy);if(E[j][0]=='45x-ruim')refaz(lin(5.95,7.15,t),q)}
  else{const B=Math.sin(e*Math.PI),nit=1-lim(B*1.35),cr=sua(.36,.64,e),f=Math.abs(p[2]),s=e*e*(3-2*e);mg=Math.exp(mix(Math.log(E[j][1]),Math.log(E[j+1][1]),s));
    const A=E[j][0]=='45x-ruim'?'45x-bom':E[j][0];
    const a=vis(j),b=vis(j+1);if(p[2]>0){amostra(A,a[0]*1.05*Math.pow(f,s),V[j]?a[1]:p[3],V[j]?1:s,nit,1,ox,oy);amostra(E[j+1][0],b[0]*mix(1.12,1,s),b[1],1,nit,cr,ox,oy)}
    else{amostra(A,mix(1,1.05,1-s),[.5,.5],0,nit,1,ox,oy);amostra(E[j+1][0],Math.pow(f,1-s),p[3],1-s,nit,cr,ox,oy)}}
  /* o celular acende */
  if(t>8.42&&j==8){const v=t<8.5?.55:t<8.56?.08:t<8.63?.8:t<8.67?.4:1;amostra('1x-vivo',resp,[.5,.5],0,1,v,ox,oy)}
  const v=x.createRadialGradient(CX,CY,R*.72,CX,CY,R*1.01);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.75,'rgba(0,0,0,.32)');v.addColorStop(1,'rgba(0,0,0,.92)');x.fillStyle=v;x.fillRect(CX-R*1.1,CY-R*1.1,R*2.2,R*2.2);x.restore();
  /* anel de aumento */
  x.drawImage(aro,CX-R*1.18,CY-R*1.18,R*2.36,R*2.36);x.save();x.translate(CX,CY);x.rotate(ang(mg)-(em?Math.PI/2:0));x.drawImage(anel,-R*1.18,-R*1.18,R*2.36,R*2.36);x.restore();
  x.save();x.translate(CX,CY);x.rotate(em?-Math.PI/2:0);x.fillStyle='#ffd83a';x.beginPath();x.moveTo(-R*1.165,0);x.lineTo(-R*1.225,-R*.032);x.lineTo(-R*1.225,R*.032);x.fill();x.restore();
  x.restore()}

let t=0,alvo=0,ult=0;
const posic=()=>lim(scrollY/(filme.offsetHeight-innerHeight),0,1.2)*FIM;
function textos(){for(const o of atos){const v=Math.min(o.a<0?1:sua(o.a,o.a+.14,t),1-sua(o.b-.14,o.b,t));if(v!==o.v){o.v=v;o.e.style.opacity=v;o.e.style.visibility=v>.01?'visible':'hidden';o.e.style.transform=v<1?`translateY(${(t<(o.a+o.b)/2?1:-1)*(1-v)*26}px)`:'none'}}}
function quadro(a){requestAnimationFrame(quadro);const dt=Math.min(.05,(a-ult)/1000);ult=a;alvo=posic();
  if(scrollY<filme.offsetHeight){const v=t;t+=(alvo-t)*(1-Math.exp(-dt*9));if(Math.abs(alvo-t)<.0008)t=alvo;const u=ax,w=ay;ax+=(mx-ax)*(1-Math.exp(-dt*5));ay+=(my-ay)*(1-Math.exp(-dt*5));
    if(sujo||v!==t||Math.abs(u-ax)+Math.abs(w-ay)>.0004){sujo=false;desenha(t);textos()}}
  lente(dt)}
if(JS){
  medida();addEventListener('resize',()=>{const h=innerHeight;if(innerWidth!=W||Math.abs(h-H)>160)medida()});
  if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=-(e.clientX/innerWidth*2-1);my=-(e.clientY/innerHeight*2-1)},{passive:true});
  const s=px<900&&R*2*D<800?'-m':'';
  carrega('heroi').then(()=>Promise.all(['1x-morto','aberto','7x','20x-ruim'].map(n=>carrega(n,n+s)))).then(()=>['45x-ruim','45x-bom','20x-bom','1x-vivo'].forEach(n=>carrega(n,n+s)));
  window.KEKE={ir(v){scrollTo({top:v/FIM*(filme.offsetHeight-innerHeight),behavior:'instant'});t=v;sujo=true}}}

/* ---------- topo ---------- */
const topo=$('.topo');let ys=0;addEventListener('scroll',()=>{const y=scrollY,f=JS?filme.offsetHeight-innerHeight:300;topo.classList.toggle('fundo',y>f);topo.classList.toggle('some',y>f&&y>ys);ys=y;cenas()},{passive:true});

/* ---------- dez aparelhos ---------- */
const mesa=$('#mesa'),n9=$('#n9'),XS=[129,476,820,1165,1511],YS=[54,548],OR=[0,7,4,2,5,9,1,8,3];let col=null;
function monta(){const v=innerWidth<=820||innerHeight>innerWidth;if(col===v)return;col=v;mesa.replaceChildren(...OR.map(k=>{const i=document.createElement('i'),W0=1863,H0=1048;let a=XS[k%5],b=YS[k/5|0],w=226,h=448,TW=W0,TH=H0;
  if(v){/* imagem girada 90 graus no sentido horario */[a,b,w,h]=[H0-b-h,a,h,w];[TW,TH]=[H0,W0]}
  i.style.cssText=`left:${a/TW*100}%;top:${b/TH*100}%;width:${w/TW*100}%;height:${h/TH*100}%;background-size:${TW/w*100}% ${TH/h*100}%;background-position:${a/(TW-w)*100}% ${b/(TH-h)*100}%`;return i}));cenas()}
const andou=e=>lim(-e.getBoundingClientRect().top/Math.max(1,e.offsetHeight-innerHeight));
const dez=$('.dez'),lab=$('.lab'),luz=$('#luz');
function cenas(){
  const a=dez.getBoundingClientRect();if(a.top<innerHeight&&a.bottom>0){const n=JS?Math.min(9,Math.floor(lin(.04,.72,andou(dez))*9.999)):9;[...mesa.children].forEach((c,i)=>c.classList.toggle('on',i<n));n9.textContent=n}
  const b=lab.getBoundingClientRect();if(b.top<innerHeight&&b.bottom>0){const p=JS?andou(lab):1;luz.style.opacity=p<.12?0:p<.16?.55:p<.2?.06:p<.27?.7:p<.31?.22:p<.38?.85:p<.41?.5:1}}
monta();addEventListener('resize',monta);cenas();

/* ---------- lente sobre o aparelho ---------- */
const DEF=[
['Não liga',[.828,.393],'7x','Pode ser bateria, conector ou solda fria no processador. A gente mede a placa antes de trocar qualquer peça.','meu aparelho não liga'],
['Fica sem sinal',[.85,.585],'rf','Aparelho que só mostra “Buscando” costuma ter defeito na parte de rádio da placa. É serviço de microssoldagem.','meu aparelho fica sem sinal'],
['Linha ou trinca na tela',[.3,.62],'linha','Trocamos a frontal do jeito certo: com True Tone e sem mensagem de peça na tela.','a tela do meu aparelho está com linha ou trincada'],
['Face ID parou',[.3,.137],'face','O conjunto de sensores fica no topo da tela e é delicado. Fazemos o reparo do Face ID.','o Face ID do meu aparelho parou'],
['Bateria não dura',[.65,.5],'bateria','Se ela estufou, pare de usar e traga logo. Trabalhamos com baterias de ótima qualidade.','a bateria do meu aparelho não dura'],
['Não carrega',[.705,.87],'conector','Às vezes é sujeira, às vezes é o conector. Sempre que dá, mantemos a placa original do aparelho.','meu aparelho não carrega'],
['Vidro traseiro quebrado',[.7,.13],'vidro','Trocamos a tampa traseira. Já passaram por aqui iPhone 12 Pro, 13 e 15 Pro, entre outros.','o vidro traseiro do meu aparelho quebrou'],
['Preciso salvar os arquivos',[.838,.465],'45x-bom','Passamos o conjunto da placa para outra que funciona e buscamos as suas fotos, conversas e documentos.','preciso recuperar os arquivos do meu aparelho']];
const lupa=$('#lupa'),len=$('.lente'),fun=$('.lente div'),mac=$('.lente img'),lista=$('#lista'),Z=2.5,ZM={bateria:1.32,vidro:1.12,conector:1.25,linha:1.1};
let lx=DEF[0][1][0],ly=DEF[0][1][1],tx=lx,ty=ly,at=-1,arr=false,LS=0,mo=0;
fun.style.backgroundImage='url(i/aberto.webp)';
const bot=DEF.map((d,i)=>{const b=document.createElement('button');b.type='button';b.textContent=d[0];b.onclick=()=>{escolhe(i);[tx,ty]=d[1];if(!JS){lx=tx;ly=ty}lista.scrollTo({left:b.offsetLeft-(lista.clientWidth-b.offsetWidth)/2,behavior:JS?'smooth':'auto'})};lista.append(b);return b});
function escolhe(i){if(i==at)return;at=i;const d=DEF[i];bot.forEach((b,k)=>b.setAttribute('aria-pressed',k==i));$('#ctx').textContent=d[3];const a=$('#czap');a.href=zap(`Oi, Keké! Vi o site e ${d[4]}. Pode me ajudar?`);a.target='_blank';a.rel='noopener';mo=0;mac.style.opacity=0;mac.src='i/'+d[2]+'.webp';mac.style.transform=`scale(${ZM[d[2]]||1.04})`}
function lente(dt){const r=lupa.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const S=r.width,w=S*.48;if(S!=LS){LS=S;fun.style.backgroundSize=S*Z+'px '+S*Z+'px'}
  const k=JS?1-Math.exp(-dt*(arr?22:6)):1;lx+=(tx-lx)*k;ly+=(ty-ly)*k;
  len.style.transform=`translate(${lim(lx,.22,.8)*S-w/2}px,${lim(ly,.2,.8)*S-w/2}px)`;fun.style.backgroundPosition=`${w/2-lx*S*Z}px ${w/2-ly*S*Z}px`;
  let q=-1,dm=.075;DEF.forEach((d,i)=>{const e=Math.hypot(d[1][0]-lx,d[1][1]-ly);if(e<dm){dm=e;q=i}});if(arr&&q>=0)escolhe(q);
  const v=q==at&&mac.complete?1:0;mo+=(v-mo)*(JS?1-Math.exp(-dt*7):1);mac.style.opacity=mo<.01?0:mo}
const leva=e=>{const r=lupa.getBoundingClientRect();tx=lim((e.clientX-r.left)/r.width,.1,.9);ty=lim((e.clientY-r.top)/r.height,.1,.9)};
lupa.addEventListener('pointerdown',e=>{arr=true;lupa.setPointerCapture(e.pointerId);leva(e)});lupa.addEventListener('pointermove',e=>arr&&leva(e));['pointerup','pointercancel'].forEach(n=>lupa.addEventListener(n,()=>arr=false));
escolhe(0);requestAnimationFrame(JS?quadro:function f(a){lente(.016);requestAnimationFrame(f)});

/* ---------- etiqueta ---------- */
const fe=$('#fe'),EX={loja:'Sua loja',cidade:'Sua cidade',aparelho:'iPhone ou Android',defeito:'O que não saiu por aí'},pinta=()=>$$('[data-e]').forEach(s=>{const v=fe[s.dataset.e].value.trim();s.textContent=v||EX[s.dataset.e];s.style.opacity=v?1:.38});
fe.addEventListener('input',pinta);pinta();
fe.onsubmit=e=>{e.preventDefault();const v=n=>fe[n].value.trim();guarda(v('loja'),`${v('aparelho')}: ${v('defeito')} (${v('cidade')})`);open(zap(`Oi, Keké! Sou lojista e quero combinar um envio.\n\nLoja: ${v('loja')}\nCidade: ${v('cidade')}\nAparelho: ${v('aparelho')}\nDefeito: ${v('defeito')}`),'_blank','noopener')};
})();
