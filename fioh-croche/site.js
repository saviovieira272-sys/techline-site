// FIOH! Crochê: a rolagem puxa o fio. Tudo no filme é função de t, então voltar desmancha.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,lin=(a,b,x)=>lim((x-a)/(b-a)),suave=(a,b,x)=>{x=lin(a,b,x);return x*x*(3-2*x)};
const PI2=Math.PI*2,parado=matchMedia('(prefers-reduced-motion: reduce)').matches,toque=matchMedia('(pointer: coarse)').matches;
const foto=n=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='i/'+n+'.webp'});

/* ---------- conversa no Direct ---------- */
let tAviso;function aviso(t){const e=$('#aviso');e.textContent=t;e.classList.add('on');clearTimeout(tAviso);tAviso=setTimeout(()=>e.classList.remove('on'),4500)}
async function direct(msg,kids){let ok=true;try{await navigator.clipboard.writeText(msg)}catch{const a=Object.assign(document.createElement('textarea'),{value:msg});a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{ok=false}a.remove()}
 aviso(ok?'Mensagem copiada. É só colar na conversa.':'Abrindo a conversa no Instagram.');
 setTimeout(()=>{const u='https://ig.me/m/'+(kids?'fiohcrochedospequenos':'fiohcroche');const j=toque?null:open(u,'_blank');if(j)j.opener=null;else location.href=u},900)}
function guarda(l){try{const k='leads-fioh',v=JSON.parse(localStorage.getItem(k)||'[]');v.unshift({id:Date.now(),quando:new Date().toISOString(),etapa:0,origem:'Site',...l});localStorage.setItem(k,JSON.stringify(v))}catch{}}
$$('[data-direct]').forEach(b=>b.addEventListener('click',()=>direct(b.dataset.direct,'kids'in b.dataset)));

/* ---------- filme ---------- */
const cv=$('#tela'),c=cv.getContext('2d'),filme=$('.filme'),atos=$$('.ato'),contas=$$('.conta');
let W=0,H=0,D=1,alto=false,F={},t=0,visivel=true,sujo=true;
const FIM=7.1;
// mundos: cor de fundo e centro de luz
const MUNDO=[['#f8dfde','#efc9ca'],['#f8e7b0','#ecd287'],['#e6dcee','#d0c1de']];
const FIO=[['#8c1146','#d62f75','#f07aa8'],['#7c2420','#c6493f','#e88a7b'],['#0c4b34','#1f8a62','#6cc4a0']];
function mede(){const p=cv.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w)return;if(toque&&w===W&&Math.abs(h-H)<160&&H)return;
 W=w;H=h;alto=W/H<1;const max=toque?2.0e6:3.4e6;D=Math.min(devicePixelRatio||1,2,Math.sqrt(max/(W*H)));cv.width=Math.round(W*D);cv.height=Math.round(H*D);sujo=true}
function papel(m){const g=c.createRadialGradient(W*.3,H*.12,0,W*.45,H*.4,Math.max(W,H)*.95);g.addColorStop(0,MUNDO[m][0]);g.addColorStop(1,MUNDO[m][1]);c.fillStyle=g;c.fillRect(0,0,W,H)}
// fio de malha: tubo com sombra, base, corpo, brilho e a costura do meio
function fio(pts,l,cor,sombra=true){const tr=()=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}const u=pts[pts.length-1];c.lineTo(u[0],u[1])};
 c.lineCap='round';c.lineJoin='round';
 if(sombra){c.save();c.translate(l*.28,l*.5);c.globalAlpha=.10;c.strokeStyle=cor[0];for(const k of[1.7,1.3,.95]){c.lineWidth=l*k;tr();c.stroke()}c.restore()}
 c.strokeStyle=cor[0];c.lineWidth=l;tr();c.stroke();
 c.strokeStyle=cor[1];c.lineWidth=l*.8;c.save();c.translate(-l*.04,-l*.06);tr();c.stroke();
 c.globalAlpha=.5;c.strokeStyle=cor[2];c.lineWidth=l*.24;c.translate(-l*.08,-l*.13);tr();c.stroke();
 c.globalAlpha=.34;c.strokeStyle=cor[0];c.lineWidth=l*.07;c.translate(l*.14,l*.22);tr();c.stroke();
 c.globalAlpha=.16;c.lineWidth=l*.72;c.setLineDash([l*.05,l*.11]);c.lineCap='butt';c.translate(-l*.02,-l*.03);tr();c.stroke();c.setLineDash([]);c.restore()}
const bez=(a,b,d,e,n=26)=>{const o=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;o.push([v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*d[0]+u*u*u*e[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*d[1]+u*u*u*e[1]])}return o};
function novelo(img,x,y,r,g,al=1){if(!img||r<2)return;c.save();c.globalAlpha=al;
 const s=c.createRadialGradient(x+r*.22,y+r*.34,r*.5,x+r*.22,y+r*.34,r*1.28);s.addColorStop(0,'rgba(60,5,30,.42)');s.addColorStop(.6,'rgba(60,5,30,.18)');s.addColorStop(1,'rgba(60,5,30,0)');c.fillStyle=s;c.beginPath();c.arc(x+r*.22,y+r*.34,r*1.3,0,PI2);c.fill();
 c.translate(x,y);c.rotate(g);c.drawImage(img,-r,-r,r*2,r*2);c.restore()}
function agulha(x,y,k,ang,fase){if(!F.agulha)return;const L=640*k,h=L*78/1120;c.save();c.translate(x,y);c.rotate(ang+Math.sin(fase)*.10);c.translate(-L*.035+Math.cos(fase)*L*.028,-h*.42);
 c.shadowColor='rgba(50,5,25,.38)';c.shadowBlur=16*k*D;c.shadowOffsetX=16*k*D;c.shadowOffsetY=26*k*D;c.drawImage(F.agulha,0,0,L,h);c.restore()}
// lugar da peça na tela: fotos de 1200 x 1260
function lugar(){const k=alto?Math.min(W*1.0/1200,H*.60/1260):Math.min(H*.9/1260,W*.52/1200);return{k,x:(alto?W*.5:W*.685)-600*k,y:(alto?H*.335:H*.53)-630*k}}
const bola=()=>alto?[W*.17,H*.60]:[W*.33,H*.80];
const raio=()=>alto?W*.115:Math.min(H*.15,W*.09);

function abre(u){ // letras da marca com o novelo no lugar do O
 const base=Math.min(W*(alto?.405:.36),H*.74);c.font=`900 ${base}px Gabarito`;c.textBaseline='alphabetic';
 const cap=base*.70,d=cap*(alto?1.12:1.08),g=base*.035,a=c.measureText('FI').width,b=c.measureText('H!').width,tot=a+b+d+g*2,k=Math.min(1,(W-(alto?32:W*.09))/tot),x0=(W-tot*k)/2,cy=alto?H*.36:H*.43;
 const sai=suave(0,.85,u),cx=x0+(a+g+d/2)*k,r=d*k/2;
 c.save();c.font=`900 ${base*k}px Gabarito`;c.fillStyle='#c9195f';c.globalAlpha=1;c.fillText('FI',x0-sai*W*.75,cy+cap*k/2);c.fillText('H!',x0+(a+d+g*2)*k+sai*W*.75,cy+cap*k/2);c.restore();
 return[cx,cy,r]}

const N=8.6,RM=430; // voltas e raio da base redonda
function volta(p){ // contorno da espiral já feita, no sentido do crochê
 const A=p*N*PI2,pi=RM/(N+.55),bo=[],r=f=>Math.min(pi*(f/PI2+1.05),RM+6);
 const ini=Math.max(0,A-PI2);for(let f=ini;f<=A+.001;f+=.045){const rr=r(f),n=rr/(pi*.62);bo.push([f,rr+pi*.10*Math.abs(Math.sin(f*n*.5))-pi*.05])}
 return{A,pi,bo,r}}
// recorta a parte já crochetada fora da tela e só depois dá a sombra, como se a peça estivesse na mesa
const of=document.createElement('canvas'),o2=of.getContext('2d');
function parte(L,img,al,ix,iy,iw,ih,caminho){const k=L.k*D,w=Math.ceil(1200*k),h=Math.ceil(1260*k);if(of.width!==w||of.height!==h){of.width=w;of.height=h}else o2.clearRect(0,0,w,h);
 o2.save();o2.setTransform(k,0,0,k,0,0);if(caminho){o2.beginPath();caminho(o2);o2.closePath();o2.clip()}o2.drawImage(img,ix,iy,iw,ih);o2.restore();return()=>{c.save();c.shadowColor=`rgba(60,8,36,${.46*al})`;c.shadowBlur=44*k;c.shadowOffsetX=16*k;c.shadowOffsetY=30*k;c.drawImage(of,L.x,L.y,w/D,h/D);c.restore()}}
function pronta(L,img,fim,corte){if(fim<=0)return;const k=L.k,q=suave(.05,1,fim);c.save();c.globalAlpha=suave(0,.5,fim);c.beginPath();c.rect(L.x,L.y+corte*k,1200*k,(1260-corte)*k);c.clip();c.drawImage(img,L.x,L.y,1200*k,1260*k);c.restore();
 if(corte>0){const d=k*D,w=Math.ceil(1200*d),h=Math.ceil(corte*d);if(of.width!==w||of.height<h){of.width=w;of.height=h}o2.setTransform(1,0,0,1,0,0);o2.clearRect(0,0,of.width,of.height);o2.drawImage(img,0,0,1200,corte,0,0,w,h);const x=(q*1.12-.12)*w,g=o2.createLinearGradient(x,0,x+.12*w,0);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');o2.globalCompositeOperation='destination-in';o2.fillStyle=g;o2.fillRect(0,0,of.width,of.height);o2.globalCompositeOperation='source-over';c.drawImage(of,0,0,w,h,L.x,L.y,1200*k,corte*k)}}
function redonda(L,p,fim){const k=L.k;let ponta=null;
 if(fim<1&&p>0){const v=volta(p),rot=-2.2,pt=(f,r)=>[438+Math.cos(rot-f)*r,752+Math.sin(rot-f)*r],e=pt(v.A,v.r(v.A)-v.pi*.5);
  const poe=parte(L,F.disco,1-fim,-2,312,880,880,p<1&&(x=>{if(v.A<PI2)x.moveTo(438,752);v.bo.forEach(([f,r],i)=>{const q=pt(f,r);i||v.A<PI2?x.lineTo(...q):x.moveTo(...q)})}));
  if(p<1){o2.save();o2.setTransform(k*D,0,0,k*D,0,0);o2.globalCompositeOperation='source-atop';const g=o2.createRadialGradient(...e,0,...e,v.pi*1.6);g.addColorStop(0,'rgba(70,4,36,.5)');g.addColorStop(1,'rgba(70,4,36,0)');o2.fillStyle=g;o2.fillRect(0,0,1200,1260);o2.restore()}
  poe();const na=(f,r)=>{const q=pt(f,r);return[L.x+q[0]*k,L.y+q[1]*k]};
  if(p<1){const b=v.bo.slice(-34).map(([f,r])=>na(f,r-v.pi*.12));if(b.length>2)fio(b,24*k,FIO[0],false)}
  ponta=na(v.A+.03,v.r(v.A)-v.pi*.25)}
 pronta(L,F.redonda,fim,560);return ponta}
function clutch(L,p,fim){const k=L.k,n=13,topo=508,base=1110,alt=(base-topo)/n;let ponta=null;
 if(p>0&&fim<1){const q=Math.min(p*n,n-.0001),i=Math.floor(q),u=p>=1?1:q-i,ida=i%2===0,y=base-(i+1)*alt,x=ida?mix(96,1106,u):mix(1106,96,u),a0=ida?80:1120;
  parte(L,F.clutchC,1-fim,0,0,1200,1260,p<1&&(g=>{g.moveTo(80,1120);g.lineTo(80,ida?y:y+alt);for(let j=0;j<=52;j++){const a=80+20*j,f=ida?a<=x:a>=x;g.lineTo(a,(f?y:y+alt)-3*Math.abs(Math.sin(a/22)))}g.lineTo(1120,1120)}))();
  if(p<1){const pts=[];for(let j=0;j<=10;j++)pts.push([L.x+mix(ida?Math.max(108,x-300):Math.min(1092,x+300),x,j/10)*k,L.y+(y+9+3*Math.sin(j*2.1))*k]);fio(pts,24*k,FIO[1],false);ponta=[L.x+x*k,L.y+(y+8)*k]}}
 pronta(L,F.clutch,fim,508);return ponta}
const zz=x=>{const a=((x-468)/249%1+1)%1;return(Math.abs(a-.5)*2)*-116+58}; // pico em x = 468
function chevron(L,p,fim){const k=L.k,n=11,alt=74,base=1010,ye=(i,x)=>base-i*alt+zz(x);let ponta=null,cor=2;
 if(p>0&&fim<1){const q=Math.min(p*n,n-.0001),i=Math.floor(q),u=p>=1?1:q-i,ida=i%2===0,x=ida?mix(112,1042,u):mix(1042,112,u);cor=i%2?3:2;
  parte(L,F.chevronC,1-fim,0,0,1200,1260,p<1&&(g=>{g.moveTo(108,1080);for(let a=108;a<=1048;a+=14){const f=ida?a<=x:a>=x;g.lineTo(a,Math.max(270,ye(f?i+1:i,a)))}g.lineTo(1050,1080)}))();
  if(p<1){const pts=[];for(let j=0;j<=12;j++){const a=mix(ida?Math.max(120,x-260):Math.min(1034,x+260),x,j/12);pts.push([L.x+a*k,L.y+Math.max(300,ye(i+1,a)+10)*k])}fio(pts,22*k,cor===3?BEGE:FIO[2],false);ponta=pts[pts.length-1]}}
 pronta(L,F.chevron,fim,0);return[ponta,cor===3?BEGE:FIO[2]]}
const BEGE=['#8d6d49','#cdb089','#ecdabb'];
// troca de mundo: a barra de crochê sobe com biquinho
function barra(q){const n=alto?7:13,l=W/n,y=mix(H+l,-l*.6,q);c.beginPath();c.moveTo(0,H+2);c.lineTo(0,y);for(let i=0;i<n;i++)c.arc((i+.5)*l,y,l/2,Math.PI,0);c.lineTo(W,H+2);c.closePath()}
function linha(img,cor,ponta,B,r,giro,seg,fase,k){ // novelo, fio até o ponto e agulha
 if(ponta){const s=[B[0]+r*.55,B[1]+r*.62],d=ponta[0]-s[0],bal=Math.sin(seg*1.1)*H*.006;
  fio(bez(s,[s[0]+d*.42,s[1]+H*(alto?.10:.17)+bal],[ponta[0]-Math.abs(d)*.12,ponta[1]+H*(alto?.12:.26)-bal],ponta),Math.max(24*k,6),cor)}
 novelo(img,B[0],B[1],r,giro);if(ponta)agulha(ponta[0],ponta[1],k,.62,fase)}

function pinta(seg){if(!W||!F.novelo)return;c.setTransform(D,0,0,D,0,0);c.imageSmoothingQuality='high';
 const L=lugar(),k=L.k,B=bola(),R=raio();
 const m1=suave(3.0,3.4,t),m2=suave(4.95,5.35,t);
 if(m1<1){papel(0);
  const u=lin(.05,1.15,t),p=lin(.95,2.45,t),f=lin(2.45,2.85,t);
  let[x,y,r]=u<1?abre(u):[0,0,0];const e=suave(.1,1,u),gir=-e*4.2-p*9;
  const enc=mix(1,.34,p);let bx=mix(x,B[0],e),by=mix(y,B[1],e)-Math.sin(e*Math.PI)*H*.05,br=mix(r,R,e);if(u>=1){bx=B[0];by=B[1];br=R}
  if(p<=0&&u<1){ // fio solto que chama para baixo
   const s=[bx+br*.5,by+br*.7],yb=H+40,sol=1-suave(.5,1,u);if(sol>0)fio(bez(s,[s[0]+W*.06,s[1]+H*.16+Math.sin(seg*.9)*6],[alto?W*.93:s[0]-W*.05,yb-H*(alto?.3:.16)],[alto?W*.88:s[0]+W*.02,yb],22),Math.max(br*.12*mix(1,.8,e),7),FIO[0])}
  const pt=F.disco&&F.redonda?redonda(L,p,f):null;const some=1-suave(2.45,2.7,t);
  if(p>0&&p<1)linha(F.novelo,FIO[0],pt,B,R*enc,gir,seg,p*N*46,k);else if(u<1||p<=0)novelo(F.novelo,bx,by,br,gir);else if(some>0)novelo(F.novelo,B[0]-(1-some)*(B[0]+R),B[1],R*enc,gir-(1-some)*6)}
 if(m1>0&&m2<1&&F.nTerra&&F.clutch&&F.clutchC){c.save();if(m1<1){barra(m1);c.clip()}papel(1);
  const p=lin(3.45,4.45,t),f=lin(4.45,4.8,t),ent=suave(3.15,3.5,t),pt=clutch(L,p,f),bx=mix(-R*1.4,B[0],ent),r=R*mix(1,.3,p),gir=(bx-B[0])/R-p*8,some=1-suave(4.45,4.7,t);
  if(p>0&&p<1)linha(F.nTerra,FIO[1],pt,B,r,gir,seg,p*13*34,k);else if(some>0)novelo(F.nTerra,bx-(1-some)*(B[0]+R),B[1],r,gir-(1-some)*6);c.restore();if(m1<1)beira(m1,1)}
 if(m2>0&&F.nVerde&&F.chevron&&F.chevronC){c.save();if(m2<1){barra(m2);c.clip()}papel(2);
  const p=lin(5.4,6.4,t),f=lin(6.4,6.75,t),ent=suave(5.1,5.45,t),[pt,cor]=chevron(L,p,f),bx=mix(-R*1.4,B[0],ent),r=R*mix(1,.3,p),gir=(bx-B[0])/R-p*8,some=1-suave(6.4,6.65,t);
  if(p>0&&p<1)linha(F.nVerde,cor,pt,B,r,gir,seg,p*11*34,k);else if(some>0)novelo(F.nVerde,bx-(1-some)*(B[0]+R),B[1],r,gir-(1-some)*6);c.restore();if(m2<1)beira(m2,2)}
 }
function beira(q,m){c.save();c.lineWidth=Math.max(3,W*.004);c.strokeStyle=m===1?'rgba(150,100,10,.22)':'rgba(80,50,110,.2)';barra(q);c.stroke();c.restore()}

const JAN=[[-1,.42],[1.0,2.5],[2.62,3.12],[3.5,5.05],[5.45,9]];
function textos(){atos.forEach((a,i)=>{const[x,y]=JAN[i],o=Math.min(i?suave(x,x+.13,t):1,1-suave(y-.12,y,t));a.style.opacity=o;a.style.visibility=o>.01?'visible':'hidden';a.style.transform=`translateY(${(i?1-suave(x,x+.13,t):0)*26-suave(y-.12,y,t)*26}px)`});
 const v=lin(.95,2.45,t),w=lin(3.45,4.45,t);contas[0].textContent='Volta '+Math.max(1,Math.ceil(v*N));contas[1].textContent='Carreira '+Math.max(1,Math.ceil(w*13))}
let ant=0,lento=0,qt=0,yAnt=0;
function quadro(a){const dt=Math.min(.05,(a-ant)/1000);if(ant&&a-ant<200){lento+=a-ant;if(++qt===60){if(lento/60>26&&D>.8){D*=.82;cv.width=Math.round(W*D);cv.height=Math.round(H*D)}qt=lento=0}}ant=a;
 const r=filme.getBoundingClientRect();if(r.bottom>0&&!document.hidden){const alvo=lim(-r.top/(r.height-H))*FIM;t=parado?alvo:t+(alvo-t)*(1-Math.exp(-dt*(toque?14:8)));if(Math.abs(alvo-t)<.0004)t=alvo;pinta(parado?0:a/1000);textos()}
 giraFim();requestAnimationFrame(quadro)}
const nf=$('#nf');function giraFim(){const r=nf.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0&&!parado)nf.style.transform=`rotate(${(innerHeight-r.top)*-.18}deg)`}
addEventListener('scroll',()=>{const y=scrollY,T=$('.topo');if(Math.abs(y-yAnt)>6){T.classList.toggle('some',y>yAnt&&y>filme.offsetHeight-innerHeight*.6);yAnt=y}},{passive:true});
addEventListener('resize',mede);mede();
Promise.all([foto('novelo'),document.fonts.load('900 80px Gabarito','FIOH!')]).then(([n])=>{F.novelo=n;mede();requestAnimationFrame(quadro);
 return Promise.all(['disco','redonda','agulha'].map(async n=>F[n]=await foto(n)))}).then(()=>Promise.all([['clutchC','clutch-corpo'],['chevronC','chevron-corpo'],['clutch','clutch'],['chevron','chevron'],['nTerra','novelo-terracota'],['nVerde','novelo-esmeralda']].map(async([a,b])=>F[a]=await foto(b))));
window.FIOH={ir:x=>{t=x;scrollTo({top:x/FIM*(filme.offsetHeight-H),behavior:'instant'})}};

/* ---------- troca de cor do fio ---------- */
const tmp=document.createElement('canvas');
function tinge(x,luz,cor,w,h){tmp.width=w;tmp.height=h;const g=tmp.getContext('2d');g.drawImage(luz,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle=cor;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(luz,0,0,w,h);x.drawImage(tmp,0,0)}
const CORES=[['Rosa pink','#e2347b','#f3d3da'],['Terracota','#d9503f','#f1ddb0'],['Vinho','#7d1631','#ecd5d3'],['Azul','#2f55b4','#d6e0ee'],['Verde-esmeralda','#12875d','#e2d9ea'],['Amarelo','#f5bb2c','#dfe5ea'],['Lilás','#b28bdb','#f0e6cf'],['Cru','','#d9cfc6'],['Preto','#2b292c','#e6ddd6']];
const ALCAS={Redonda:[['Corrente dourada','cru-corrente'],['Pérolas','cru-perola'],['Couro','cru-couro']],Retangular:[['Corrente dourada','clutch-corrente'],['Pérolas','clutch-perola']]};
const bx=$('#bolsa').getContext('2d'),est={f:'Redonda',c:0,a:0},cache={};const pega=async n=>cache[n]||(cache[n]=await foto(n));
$('#cores').innerHTML=CORES.map(([n,h],i)=>`<label title="${n}"><input type="radio" name="Cor" value="${n}" aria-label="${n}" ${i?'':'checked'}><span style="--c:${h||'#e3d6c6'}"></span></label>`).join('');
function alcas(){$('#alcas').innerHTML=ALCAS[est.f].map(([n],i)=>`<label><input type="radio" name="Alça" value="${n}" ${i===est.a?'checked':''}><span>${n}</span></label>`).join('')}
let vez=0;async function bolsa(){const v=++vez,[n,cor,fundo]=CORES[est.c],b=await pega(ALCAS[est.f][est.a][1]),l=await pega(est.f==='Redonda'?'luz-redonda':'luz-clutch');if(v!==vez||!b||!l)return;
 bx.clearRect(0,0,1200,1260);bx.drawImage(b,0,0);if(cor)tinge(bx,l,cor,1200,1260);$('#nc').textContent=n;$('#monte').style.background=fundo;$('#monte').style.setProperty('--f',fundo);$('#bolsa').setAttribute('aria-label',`Prévia: bolsa ${est.f.toLowerCase()}, cor ${n.toLowerCase()}, alça ${ALCAS[est.f][est.a][0].toLowerCase()}`)}
const fm=$('#fm');fm.addEventListener('change',e=>{const n=e.target.name,v=e.target.value;if(n==='Formato'){const at=ALCAS[est.f][est.a][0];est.f=v;est.a=Math.max(0,ALCAS[v].findIndex(x=>x[0]===at));alcas()}else if(n==='Cor')est.c=CORES.findIndex(x=>x[0]===v);else if(n==='Alça')est.a=ALCAS[est.f].findIndex(x=>x[0]===v);else return;bolsa()});
fm.addEventListener('submit',e=>{e.preventDefault();const nome=fm.Nome.value.trim(),d=`Bolsa ${est.f.toLowerCase()}, fio ${CORES[est.c][0].toLowerCase()}, alça: ${ALCAS[est.f][est.a][0].toLowerCase()}`;guarda({nome,assunto:d});direct(`Oi, Caroline! Aqui é ${nome}. Montei uma bolsa no seu site:\n\n${d}\n\nQual fica o valor e o prazo?`)});
alcas();

const CB=[['Manga','','#eeaa3c'],['Cru','#f1e2c6','#efe0c6'],['Rosa pink','#ea2f7c','#ea2f7c'],['Turquesa','#23a5a5','#23a5a5'],['Azul','#2f55b4','#2f55b4'],['Preto','#2b292c','#2b292c']];let cb=0;
$('#cb').innerHTML=CB.map(([n,,h],i)=>`<label title="${n}"><input type="radio" name="cb" value="${i}" aria-label="${n}" ${i?'':'checked'}><span style="--c:${h}"></span></label>`).join('');
const qx=$('#biq').getContext('2d');async function biq(){const a=await pega('biquini'),l=await pega('luz-biquini');if(!a)return;qx.drawImage(a,0,0,2000,1125);if(CB[cb][1]&&l)tinge(qx,l,CB[cb][1],2000,1125)}
$('#cb').addEventListener('change',e=>{cb=+e.target.value;biq()});
$('#bb').addEventListener('click',()=>{const m=$('#mb').value.trim();guarda({nome:'Lista dos biquínis',assunto:'Biquíni '+CB[cb][0].toLowerCase()+(m?' · '+m:'')});direct(`Oi, Caroline! Quero ser avisada quando a coleção de biquínis de crochê chegar. A cor que eu mais gostei foi ${CB[cb][0].toLowerCase()}.${m?' Meu tamanho: '+m+'.':''}`)});
const perto=(el,fn)=>{const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();fn()}},{rootMargin:'120% 0px'});o.observe(el)};
perto($('#monte'),bolsa);perto($('#biquinis'),biq);

/* ---------- turma e jogo ---------- */
const TU=[['raposa','Raposinha Henri',[.0488,.2558,.2611],'Eu sou o Henri, a raposinha.'],['unicornio','Unicórnio Zoe',[.275,.19,.2321],'Eu sou a Zoe. Este chifre é de ponto baixo.'],['triceratops','Baby Triceratops',[.4907,.2221,.2208],'Eu sou o Baby Triceratops. Meu rugido ainda é baixinho.'],['polvo','Polvinho Pablo',[.6934,.3515,.2477],'Eu sou o polvinho Pablo. Abraço em dose de oito.']];
const tu=$('#turma');[3,1,0,2].forEach(i=>{const[n,nome,[x,y,w],f]=TU[i],b=document.createElement('button');b.type='button';b.setAttribute('aria-label',nome);b.style.cssText=`left:${x*100}%;top:${y*1337/1240*100}%;width:${w*100}%`;b.innerHTML=`<img src="i/${n}.webp" alt="" loading="lazy" draggable="false">`;b.onclick=()=>{b.classList.remove('pula');void b.offsetWidth;b.classList.add('pula');$('#fala').innerHTML='';$('#fala').append(f+' ',Object.assign(document.createElement('button'),{type:'button',className:'lk',textContent:'Levar para casa',onclick:()=>direct(`Oi! Quero o amigurumi ${nome}. Como faço para encomendar?`,true)}))};tu.append(b)});
const NM={azul:'azul',lilas:'lilás',verde:'verde',laranja:'laranja',amarelo:'amarelo',rosa:'rosa'},tab=$('#tab'),pl=$('#placar');let ab=[],pares=0,trava=false;
function jogo(){ab=[];pares=0;trava=false;const m=[...Object.keys(NM),...Object.keys(NM)];for(let i=m.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[m[i],m[j]]=[m[j],m[i]]}
 tab.replaceChildren(...m.map((n,i)=>{const b=document.createElement('button');b.type='button';b.dataset.n=n;b.setAttribute('aria-label',`Rodela ${i+1}, virada para baixo`);b.innerHTML=`<img src="i/disco-verso.webp" alt=""><img src="i/disco-${n}.webp" alt="">`;b.onclick=()=>vira(b,i);return b}));pl.textContent='0 de 6 pares'}
function vira(b,i){if(trava||b.classList.contains('v'))return;b.classList.add('v');b.setAttribute('aria-label',`Rodela ${i+1}, ${NM[b.dataset.n]}`);ab.push(b);if(ab.length<2)return;const[x,y]=ab;ab=[];
 if(x.dataset.n===y.dataset.n){pares++;setTimeout(()=>{x.classList.add('ok');y.classList.add('ok')},380);pl.textContent=pares<6?`${pares} de 6 pares`:'Todos os pares! Você venceu.';if(pares===6){const r=document.createElement('button');r.className='lk';r.type='button';r.textContent='Jogar de novo';r.onclick=jogo;pl.append(' ',r)}}
 else{trava=true;setTimeout(()=>{[x,y].forEach(e=>{e.classList.remove('v');e.setAttribute('aria-label','Rodela virada para baixo')});trava=false},900)}}
jogo();
})();
