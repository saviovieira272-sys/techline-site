// Duda.Cell: a rolagem move a máquina de corte. Tudo no filme é função de t, então voltar desfaz.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,lin=(a,b,x)=>lim((x-a)/(b-a)),suave=(a,b,x)=>{x=lin(a,b,x);return x*x*(3-2*x)};
const PI=Math.PI,parado=matchMedia('(prefers-reduced-motion: reduce)').matches,toque=matchMedia('(pointer: coarse)').matches;
const foto=n=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='i/'+n+'.webp'});
const tela=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

/* ---------- WhatsApp e aviso ---------- */
const Z='https://wa.me/5548999686131?text=',zap=t=>Z+encodeURIComponent(t);
$$('[data-zap]').forEach(a=>{a.href=zap(a.dataset.zap);a.target='_blank';a.rel='noopener'});
let tA;const aviso=t=>{const e=$('#aviso');e.textContent=t;e.classList.add('on');clearTimeout(tA);tA=setTimeout(()=>e.classList.remove('on'),4500)};
function guarda(l){try{const k='leads-duda',v=JSON.parse(localStorage.getItem(k)||'[]');v.unshift({id:Date.now(),quando:new Date().toISOString(),etapa:0,origem:'Site',...l});localStorage.setItem(k,JSON.stringify(v))}catch{}}
const manda=(t,pedido)=>{guarda({nome:'Cliente do site',assunto:pedido});const a=document.createElement('a');a.href=zap(t);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()};

/* ---------- a peça, em medidas da foto do celular (800 x 1620) ---------- */
const VX=[49,752],VY=[35,1585],CX=400.5,CY=810,AW=902,AH=1606; // vidro das costas, centro e área impressa
const rr=(p,x0,y0,x1,y1,r)=>{p.moveTo(x0+r,y0);p.arcTo(x1,y0,x1,y1,r);p.arcTo(x1,y1,x0,y1,r);p.arcTo(x0,y1,x0,y0,r);p.arcTo(x0,y0,x1,y0,r);p.closePath()};
const FURO={a:[['c',160,146,75],['c',160,308,75],['c',160,470,75],['c',290,228,25]],b:[['r',74,58,403,404,84]],c:[['c',400,337,246]]};
const PECA={},LINHA={};
for(const k in FURO){const p=new Path2D();rr(p,VX[0],VY[0],VX[1],VY[1],82);const f=new Path2D();
 for(const [q,...n] of FURO[k]) if(q==='c'){p.moveTo(n[0]+n[2],n[1]);p.arc(...n,0,PI*2);f.moveTo(n[0]+n[2],n[1]);f.arc(...n,0,PI*2)}else{rr(p,...n);rr(f,...n)}
 PECA[k]=p;LINHA[k]=caminho(k)}
function arcoPts(o,cx,cy,r,a,b,n){for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;o.push([cx+Math.cos(u)*r,cy+Math.sin(u)*r])}}
function reto(x0,y0,x1,y1,r){const o=[[(x0+x1)/2,y1]];arcoPts(o,x1-r,y1-r,r,PI/2,0,14);arcoPts(o,x1-r,y0+r,r,0,-PI/2,14);arcoPts(o,x0+r,y0+r,r,-PI/2,-PI,14);arcoPts(o,x0+r,y1-r,r,PI,PI/2,14);o.push(o[0]);return o}
function caminho(k){ // ordem de corte: contorno e depois os furos; o carro anda sem cortar entre um e outro
 const S=[{p:reto(VX[0],VY[0],VX[1],VY[1],82),w:.66}],F=FURO[k];
 for(const [q,...n] of F){let o=[];if(q==='c')arcoPts(o,...n,PI/2,PI/2-PI*2,44);else o=reto(...n);S.push({p:o,w:.26/F.length})}
 const T=[];let a=0;const vao=.08/F.length;S.forEach((s,i)=>{if(i){const u=S[i-1].p.at(-1);T.push({p:[u,s.p[0]],a,b:a+=vao,corta:false})}T.push({p:s.p,a,b:a+=s.w,corta:true})});
 for(const s of T){s.c=[0];for(let i=1;i<s.p.length;i++)s.c.push(s.c[i-1]+Math.hypot(s.p[i][0]-s.p[i-1][0],s.p[i][1]-s.p[i-1][1]))}
 return T}
function ponta(s,u){const L=s.c.at(-1)*u;let i=1;while(i<s.c.length-1&&s.c[i]<L)i++;const f=(L-s.c[i-1])/(s.c[i]-s.c[i-1]||1);return{i,x:mix(s.p[i-1][0],s.p[i][0],f),y:mix(s.p[i-1][1],s.p[i][1],f)}}

/* ---------- estampas ---------- */
const EST=[['onda','Onda'],['tigre','Tigre'],['mosaico','Mosaico'],['flores','Flores'],['espaco','Astronauta'],['grafite','Grafite'],['listra','Listras'],['lisa','Vermelho liso']];
const I={},pronto={};
const carrega=n=>pronto[n]||(pronto[n]=foto(n).then(i=>I[n]=i));
function desenho(o){const c=tela(AW,AH),g=c.getContext('2d');
 if(o.foto){const k=Math.max(AW/o.foto.width,AH/o.foto.height)*o.z,w=o.foto.width*k,h=o.foto.height*k;o.px=lim(o.px,-(w-AW)/2,(w-AW)/2);o.py=lim(o.py,-(h-AH)/2,(h-AH)/2);g.drawImage(o.foto,(AW-w)/2+o.px,(AH-h)/2+o.py,w,h)}
 else if(o.arte==='listra'){g.fillStyle='#fff4d8';g.fillRect(0,0,AW,AH);['#dc1f26','#1c0b05','#ffc42e'].forEach((q,i)=>{g.fillStyle=q;for(let x=-AH;x<AW+AH;x+=360){g.beginPath();const a=x+i*96;g.moveTo(a,0);g.lineTo(a+66,0);g.lineTo(a+66-AH*.62,AH);g.lineTo(a-AH*.62,AH);g.fill()}})}
 else if(o.arte==='lisa'||!I['arte-'+o.arte]){g.fillStyle='#d81f27';g.fillRect(0,0,AW,AH)}
 else{const i=I['arte-'+o.arte],k=Math.max(AW/i.width,AH/i.height);g.drawImage(i,(AW-i.width*k)/2,(AH-i.height*k)/2,i.width*k,i.height*k)}
 if(o.nome){let s=210;g.font=`900 ${s}px Anybody`;const w=g.measureText(o.nome).width;s=Math.min(210,s*560/w);g.font=`900 ${s}px Anybody`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';const y=AH-190;g.lineWidth=s*.2;g.strokeStyle='#1c0b05';g.strokeText(o.nome,AW/2,y);g.fillStyle='#fff';g.fillText(o.nome,AW/2,y)}
 return c}

/* ---------- celular com película ---------- */
const bolhas=(()=>{const c=tela(400,810),g=c.getContext('2d');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 g.fillStyle='rgba(255,255,255,.2)';g.fillRect(0,0,400,810);
 for(let i=0;i<95;i++){const x=R()*400,y=R()*810,r=3+R()*R()*24,e=.6+R()*.8;g.save();g.translate(x,y);g.rotate(R()*3);g.scale(1,e);const q=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);q.addColorStop(0,'rgba(255,255,255,.62)');q.addColorStop(.6,'rgba(255,255,255,.2)');q.addColorStop(.86,'rgba(40,20,10,.26)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,PI*2);g.fill();g.restore()}return c})();
function aparelho(g,k,arte,op={}){ // origem no centro da peça
 g.save();g.translate(-CX,-CY);
 if(op.sombra!==0){g.save();g.shadowColor='rgba(94,48,0,.5)';g.shadowBlur=60*op.d;g.shadowOffsetX=26*op.d;g.shadowOffsetY=36*op.d;g.fillStyle='#b8b2a8';g.beginPath();g.roundRect(34,22,732,1578,96);g.fill();g.restore()}
 g.drawImage(I['fone-'+k],0,0);
 if(arte){g.save();g.clip(PECA[k],'evenodd');g.globalCompositeOperation='multiply';g.drawImage(arte,CX-AW/2,CY-AH/2);g.globalCompositeOperation='source-over';
  if(op.limpo<1){const y=mix(-40,1660,op.limpo);g.beginPath();g.rect(0,y,800,1700);g.clip();g.drawImage(bolhas,0,0,800,1620)}
  else brilho(g,op.luz||0);g.restore();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.stroke(PECA[k])}
 g.restore()}
function brilho(g,u){const x=mix(-500,900,.42+u*.3),q=g.createLinearGradient(x,0,x+560,420);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.42,'rgba(255,255,255,.17)');q.addColorStop(.6,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,800,1620)}

/* ---------- filme ---------- */
const topo=$('.topo'),cv=$('#tela'),c=cv.getContext('2d'),filme=$('.filme'),atos=$$('.ato'),conta=$('.conta');
const FIM=7;let W=0,H=0,D=1,alto=false,t=0,visivel=true,sujo=true,entra=parado?1:0,t0=0,rato=0,ok=false;
const M={cam:'a',meio:null,esq:null,dir:null};
const YB=555,CMX=1100,FK=.4434,FL=1300,BASE=1585,V0=62,VTOT=730; // medidas da máquina
function mede(){const p=cv.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w)return;if(toque&&w===W&&Math.abs(h-H)<160&&H)return;W=w;H=h;alto=W/H<.95;D=Math.min(devicePixelRatio||1,2,Math.sqrt((toque?1.9e6:3.2e6)/(W*H)));cv.width=Math.round(W*D);cv.height=Math.round(H*D);sujo=true}
function fundo(){const g=c.createRadialGradient(W*.3,H*.05,0,W*.45,H*.45,Math.max(W,H)*.95);g.addColorStop(0,'#ffd35c');g.addColorStop(.55,'#ffc42e');g.addColorStop(1,'#f3ae17');c.fillStyle=g;c.fillRect(0,0,W,H)}
const LT={};for(const k in LETRAS)LT[k]=LETRAS[k].map(l=>({h:l.h,p:new Path2D(l.d)}));
const vao=60,alturaPainel=q=>LT[q][0].h+LT[q][1].h+vao*3;
function cartaz(q,R){ // folha vermelha com o nome da loja, origem no topo
 c.fillStyle='#dc1f26';c.fillRect(-FL/2,0,FL,R);const g=c.createLinearGradient(-FL/2,0,FL/2,0);g.addColorStop(0,'#ffffff22');g.addColorStop(.35,'#ffffff00');g.addColorStop(.8,'#00000000');g.addColorStop(1,'#00000026');c.fillStyle=g;c.fillRect(-FL/2,0,FL,R);
 c.fillStyle='#ffc42e';c.save();c.translate(-600,vao);c.fill(LT[q][0].p);c.translate(0,LT[q][0].h+vao);c.fill(LT[q][1].p);c.restore()}
function sombraFolha(x,y,w,h,f=1){c.save();c.shadowColor=`rgba(110,58,0,${.42*f})`;c.shadowBlur=34*D*f;c.shadowOffsetX=10*D*f;c.shadowOffsetY=16*D*f;c.fillStyle='#fffdf7';c.fillRect(x,y,w,h);c.restore()}
const doc=(im,x,y)=>c.drawImage(im,x-200,y-356,400,712);
// folha branca com três estampas; origem na borda de baixo (que sai primeiro), y negativo para cima
function folhaArtes(p,furada){const h=836;if(!furada)sombraFolha(-FL/2,-h,FL,h);c.save();c.beginPath();c.rect(-FL/2,-h,FL,h);
 const cy=-(V0+(BASE-CY)*FK);if(furada){const q=new Path2D(),m=new DOMMatrix([FK,0,0,FK,-CX*FK,cy-CY*FK]);q.addPath(PECA[M.cam],m);const cl=new Path2D();cl.rect(-FL/2,-h,FL,h);const so=new Path2D();rr(so,VX[0],VY[0],VX[1],VY[1],82);cl.addPath(so,m);c.save();c.shadowColor='rgba(110,58,0,.4)';c.shadowBlur=34*D;c.shadowOffsetX=10*D;c.shadowOffsetY=16*D;c.fillStyle='#fffdf7';c.fill(cl,'evenodd');c.restore();c.clip(cl,'evenodd')}else c.clip();
 c.fillStyle='#fffdf7';c.fillRect(-FL/2,-h,FL,h);doc(M.esq,-430,cy);doc(M.meio,0,cy);doc(M.dir,430,cy);
 ['#00a0d8','#e0127c','#ffd400','#1c0b05'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(-FL/2+16+i*26,-24,22,12)});
 const g=c.createLinearGradient(-FL/2,0,FL/2,0);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.3,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.12)');g.addColorStop(.62,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(60,20,0,.12)');c.fillStyle=g;c.fillRect(-FL/2,-h,FL,h);c.restore();
 // linha do corte
 if(!furada&&p>0){c.save();c.translate(0,cy);c.scale(FK,FK);c.translate(-CX,-CY);c.lineJoin='round';const tr=()=>{c.beginPath();for(const s of LINHA[M.cam]){if(!s.corta||p<=s.a)continue;const u=lin(s.a,s.b,p),e=ponta(s,u);c.moveTo(...s.p[0]);for(let i=1;i<(u<1?e.i:s.p.length);i++)c.lineTo(...s.p[i]);if(u<1)c.lineTo(e.x,e.y)}};
  tr();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=11;c.stroke();c.strokeStyle='rgba(28,11,5,.85)';c.lineWidth=5;c.translate(-1.5,-1.5);c.stroke();c.restore()}
}
function lamina(p){for(const s of LINHA[M.cam])if(p<=s.b)return{...ponta(s,lin(s.a,s.b,p)),corta:s.corta};const s=LINHA[M.cam].at(-1);return{...ponta(s,1),corta:false}}
const vDe=y=>V0+(BASE-y)*FK;

function quadro(){
 c.setTransform(D,0,0,D,0,0);fundo();
 const q=alto?'alta':'larga',R=alturaPainel(q),TOPO=topo.offsetHeight+2;
 // câmera: na abertura cabe o cartaz inteiro; no corte chega mais perto
 const a0=alto?Math.min(W*.92/FL,(H*.63-TOPO)/(R+166)):Math.min(W*.86/FL,(H-TOPO-Math.max(136,H*.19))/(R+166)),a1=alto?Math.min(W*.6/314,(H*.645-TOPO)/(VTOT+176)):Math.min(W*.80/FL,(H-TOPO-22)/(VTOT+176)),zc=suave(.55,1.25,t),ms=mix(a0,a1,zc);
 const subir=suave(3.05,3.75,t),ybH=TOPO+166*ms,yb=ybH-subir*(YB*ms+H*.5),mx=mix(W/2,alto?W/2:Math.min(W*.8,W*.385+FL/2*ms),zc),FYm=y=>yb+(y-YB)*ms,FXm=x=>mx+(x-CMX)*ms;
 const p=lin(1.25,2.95,t); // progresso do corte
 // onde a folha está
 const L=lamina(p),vb=vDe(L.y);let f;
 if(t<1.25)f=mix(-40,vDe(BASE),suave(.78,1.25,t));else if(p<1)f=vb;else f=vb;
 f=mix(f,V0+VTOT+10,suave(2.93,3.12,t));
 const sheetY=yb+f*ms;
 // peça solta
 const solta=suave(3.12,3.3,t),pk=alto?Math.min(H*.53/1585,W*.66/738):Math.min(H*.86/1585,W*.36/738),px=alto?W/2:W*.70,py=alto?H*.35:H*.52;
 if(t<3.9){
  // máquina: sombra, corpo, folha, varão, carro
  if(subir<1){c.save();c.shadowColor='rgba(110,58,0,.45)';c.shadowBlur=40*D;c.shadowOffsetX=14*D;c.shadowOffsetY=22*D;c.drawImage(I.maquina,FXm(0),FYm(0),2200*ms,610*ms);c.restore()}
  c.save();c.beginPath();c.rect(0,FYm(391),W,H*3);c.clip();
  if(t<1){const cai=suave(.55,1,t),e=1-Math.pow(1-entra,3),y=yb-R*(1-e)*ms+cai*cai*H*1.25;c.save();c.translate(mx,y);c.scale(ms,ms);c.rotate(cai*.06);sombraFolha(-FL/2,cai>0?0:-180,FL,R+(cai>0?0:180));c.save();c.beginPath();c.rect(-FL/2,-180,FL,R+180);c.clip();if(!cai){c.fillStyle='#dc1f26';c.fillRect(-FL/2,-180,FL,181)}cartaz(q,R);c.restore();c.restore()}
  if(t>.7&&f>-60){const fora=suave(3.12,3.68,t);c.save();c.translate(mx,sheetY+(p<1?0:0)+fora*fora*H*1.3);c.scale(ms,ms);c.rotate(fora*-.07);folhaArtes(p,solta>0);c.restore()}
  c.restore();
  if(subir<1){const g=c.createLinearGradient(0,FYm(389),0,FYm(470));g.addColorStop(0,'rgba(20,8,0,.62)');g.addColorStop(1,'rgba(20,8,0,0)');c.fillStyle=g;c.fillRect(FXm(450),FYm(389),1300*ms,81*ms);
   c.drawImage(I.maquina,326,440,1555,78,FXm(326),FYm(440),1555*ms,78*ms);
   const corte=lin(.12,.52,t);let bx;if(t<.7)bx=entra<1?CMX+Math.sin(entra*22)*430*(1-entra)-620*entra:mix(480,1720,suave(0,1,corte));else if(t<1.25)bx=mix(1720,CMX+(LINHA[M.cam][0].p[0][0]-CX)*FK,suave(.75,1.2,t));else bx=CMX+(L.x-CX)*FK;
   if(corte>0&&t<.56){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3*ms;c.beginPath();c.moveTo(FXm(450),yb);c.lineTo(FXm(Math.min(bx,1750)),yb);c.stroke()}
   c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=14*D*ms;c.shadowOffsetX=8*D*ms;c.shadowOffsetY=10*D*ms;c.drawImage(I.carro,FXm(bx-92),FYm(384),194*ms,176*ms);c.restore();
   const vivo=(L.corta&&p>0&&p<1)||(corte>0&&corte<1);if(vivo){const g=c.createRadialGradient(FXm(bx),yb,0,FXm(bx),yb,30*ms);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.3,'rgba(255,236,170,.6)');g.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=g;c.beginPath();c.arc(FXm(bx),yb,30*ms,0,PI*2);c.fill()}}}
 // celular entra, peça pousa, rodo passa, os outros chegam
 if(t>3.1){
  const vem=suave(3.3,3.85,t),trio=suave(5.35,6.05,t),limpo=lin(4.3,5.1,t),k3=mix(1,alto?.80:.80,trio),X=mix(px,alto?W/2:W*.70,trio),lado=(alto?W*.30:W*.165)*trio,gir=rato*.02;
  if(trio>0)for(const [s,cam,ar] of[[-1,OUT[0],M.esq],[1,OUT[1],M.dir]]){c.save();c.translate(X+s*(lado+(1-trio)*W*.9),py+(1-trio)*H*.2+H*.02);c.rotate(s*.13*trio+gir);c.scale(pk*k3*.92,pk*k3*.92);aparelho(c,cam,ar,{d:D*pk,limpo:1,luz:rato});c.restore()}
  if(vem>0){c.save();c.translate(X,py+(1-vem)*H*1.1);c.rotate((1-vem)*.12+gir*trio);c.scale(pk*k3,pk*k3);aparelho(c,M.cam,t>=4.22?M.meio:null,{d:D*pk,limpo,luz:rato});c.restore()}
  if(t<4.22){const s0=FK*ms,cy0=yb+subir*(YB*ms+H*.5)+(V0+VTOT+10-V0-(BASE-CY)*FK)*ms,u=suave(3.12,3.7,t),v=suave(3.9,4.2,t),esc=mix(mix(s0,pk*1.1,u),pk,v),x=mix(mx,px+(1-v)*W*.012,u),y=mix(cy0,py-(1-v)*H*.03,u),al=u*(1-v);
   c.save();c.translate(x,y);c.rotate(-.075*al+gir);c.scale(esc,esc);c.translate(-CX,-CY);c.save();c.shadowColor=`rgba(80,40,0,${.15+.3*al})`;c.shadowBlur=(8+60*al)*D*pk;c.shadowOffsetX=(4+50*al)*D*pk;c.shadowOffsetY=(6+90*al)*D*pk;c.fillStyle='#fff';c.fill(PECA[M.cam],'evenodd');c.restore();c.save();c.clip(PECA[M.cam],'evenodd');c.drawImage(M.meio,CX-AW/2,CY-AH/2);c.globalAlpha=al;brilho(c,u);c.restore();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;c.stroke(PECA[M.cam]);c.restore()}
  // rodo
  const sai=suave(5.1,5.4,t),che=suave(4.12,4.3,t);if(che>0&&sai<1){const yy=mix(-40,1660,limpo),w=940*pk,h=w*405/700;c.save();c.translate(px+sai*W*.5+Math.sin(limpo*9)*6,py+(yy-CY)*pk-(1-che)*H*.7);c.rotate(Math.sin(limpo*7)*.025+sai*.4);c.shadowColor='rgba(60,25,0,.5)';c.shadowBlur=40*D*pk*2;c.shadowOffsetX=18*D*pk*2;c.shadowOffsetY=26*D*pk*2;c.drawImage(I.rodo,-w/2,-h+6,w,h);c.restore()}
 }
 // textos
 const nv=topo.querySelector('nav');if(nv){const f=1-suave(3.2,3.4,t)*(1-suave(5.5,5.9,t));nv.style.opacity=f;nv.style.visibility=f<.02?'hidden':''}
 const J=[[-1,.3],[.95,2.95],[alto?3.74:3.55,4.04],[4.22,5.25],[5.75,9]];atos.forEach((e,i)=>{const o=(i?suave(J[i][0],J[i][0]+.22,t):1)*(1-suave(J[i][1],J[i][1]+.16,t));e.style.opacity=o;e.style.visibility=o<.02?'hidden':'visible'});
 conta.style.setProperty('--p',p);conta.lastElementChild.textContent=Math.round(p*100)+'%'}
let OUT=['c','b'];const outras=()=>{OUT=['a','b','c'].filter(k=>k!==M.cam).reverse()};
let ant=performance.now(),lento=0,nq=0;
const alvo=()=>lim((scrollY-filme.offsetTop)/(filme.offsetHeight-innerHeight))*FIM;
const PARA=[0,2.4,3.6,4.7,6.6];
function passo(g){const dt=Math.min(.05,(g-ant)/1000);ant=g;requestAnimationFrame(passo);if(!ok||!visivel||document.hidden)return;
 if(entra<1&&g>t0){entra=Math.min(1,entra+dt/1.7);if(alvo()>.2)entra=1;sujo=true}
 let a=alvo();if(parado)a=PARA.reduce((m,x)=>Math.abs(x-a)<Math.abs(m-a)?x:m);const b=parado?a:t+(a-t)*(1-Math.exp(-dt*(toque?14:9)));t=Math.abs(a-b)<.0006?a:b;
 if(Math.abs(t-passo.u)>1e-6||sujo){sujo=false;passo.u=t;const q=performance.now();quadro();lento+=performance.now()-q;if(++nq===50){if(lento/nq>20&&D>.8){D*=.82;cv.width=Math.round(W*D);cv.height=Math.round(H*D);sujo=true}lento=nq=0}}}
new IntersectionObserver(e=>{visivel=e[0].isIntersecting;sujo=true}).observe(filme);
new ResizeObserver(mede).observe(cv.parentElement);
if(!toque)addEventListener('pointermove',e=>{const r=e.clientX/innerWidth-.5;if(Math.abs(r-rato)>.01&&t>5){rato=r;sujo=true}},{passive:true});
let uy=0;addEventListener('scroll',()=>{const y=scrollY,f=filme.offsetHeight-90,d=y>f;topo.classList.toggle('cheio',d);topo.classList.toggle('fora',d&&y>uy);uy=y},{passive:true});

/* ---------- criador ---------- */
const E={arte:'tigre',foto:null,z:1,px:0,py:0,nome:''},pv=$('#previa'),pg=pv.getContext('2d');let meu=null,pg0=0;
function previa(){cancelAnimationFrame(pg0);pg0=requestAnimationFrame(()=>{meu=desenho(E);const k=$('input[name=cam]:checked').value;pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,1000,1760);if(!I['fone-'+k])return;pg.translate(488,868);aparelho(pg,k,meu,{d:1,limpo:1,luz:0})})}
const ests=$('#estampas');EST.forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',k===E.arte);b.style.background=k==='listra'?'repeating-linear-gradient(118deg,#dc1f26 0 11px,#fff4d8 11px 15px,#1c0b05 15px 26px,#fff4d8 26px 30px,#ffc42e 30px 41px,#fff4d8 41px 45px)':k==='lisa'?'#d81f27':`center/cover url(i/mini-${k}.webp)`;b.onclick=async()=>{E.arte=k;E.foto=null;usa();if(!['listra','lisa'].includes(k))await carrega('arte-'+k);marca(b,n);previa()};ests.append(b)});
const marca=(b,n)=>{$$('button',ests).forEach(o=>o.setAttribute('aria-pressed',o===b));$('#ne').textContent=n};$('#ne').textContent='Tigre';
const usa=()=>{const f=!!E.foto;$('#zoom').hidden=$('#nf').hidden=$('#dica').hidden=!f;pv.classList.toggle('mexe',f)};
$('#foto').onchange=async e=>{const a=e.target.files[0];if(!a)return;try{const b=await createImageBitmap(a,{imageOrientation:'from-image'}),k=Math.min(1,2200/Math.max(b.width,b.height)),c2=tela(Math.round(b.width*k),Math.round(b.height*k));c2.getContext('2d').drawImage(b,0,0,c2.width,c2.height);E.foto=c2;E.z=1;E.px=E.py=0;$('#zz').value=1;marca(null,'minha foto');usa();previa()}catch{aviso('Não consegui abrir essa imagem. Tente uma foto em JPG ou PNG.')}e.target.value=''};
$('#zz').oninput=e=>{E.z=+e.target.value;previa()};$('#nome').oninput=e=>{E.nome=e.target.value.trim();previa()};$$('input[name=cam]').forEach(r=>r.onchange=async()=>{await carrega('fone-'+r.value);previa()});
pv.onpointerdown=e=>{if(!E.foto)return;pv.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY;const k=1000/pv.clientWidth;$('#dica').hidden=true;pv.onpointermove=v=>{E.px+=(v.clientX-x)*k;E.py+=(v.clientY-y)*k;x=v.clientX;y=v.clientY;previa()}};pv.onpointerup=pv.onpointercancel=()=>pv.onpointermove=null;
let rolando=0;const para=()=>{cancelAnimationFrame(rolando);rolando=0};['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,para,{passive:true}));
$('#cortar').onclick=()=>{meu=desenho(E);M.meio=meu;M.cam=$('input[name=cam]:checked').value;outras();sujo=true;const y=x=>filme.offsetTop+x/FIM*(filme.offsetHeight-innerHeight);entra=1;scrollTo({top:y(1.05),behavior:'instant'});t=1.05;para();if(parado){scrollTo({top:y(6.6),behavior:'instant'});return}const i=performance.now(),a=1.05,b=6.5,T=12500;const anda=n=>{const u=lim((n-i)/T);scrollTo({top:y(mix(a,b,u)),behavior:'instant'});rolando=u<1?requestAnimationFrame(anda):0};rolando=requestAnimationFrame(anda)};
const nomeArte=()=>E.foto?'uma foto minha':EST.find(e=>e[0]===E.arte)[1];
$('#fc').onsubmit=e=>{e.preventDefault();const m=$('#modelo').value.trim(),q=`Película personalizada: ${nomeArte()}${E.nome?`, nome "${E.nome}"`:''}${m?`, ${m}`:''}`;manda([`Oi! Criei uma película no site. Estampa: ${nomeArte()}.`,E.nome&&`Nome: ${E.nome}.`,m?`Aparelho: ${m}.`:'Falta eu dizer o modelo do aparelho.',E.foto&&'Vou mandar a foto aqui.','Vocês fazem? Quanto fica?'].filter(Boolean).join(' '),q)};
$('#baixar').onclick=()=>{const c2=tela(1080,1920),g=c2.getContext('2d'),k=$('input[name=cam]:checked').value,f=g.createRadialGradient(300,100,0,500,900,1600);f.addColorStop(0,'#ffd35c');f.addColorStop(1,'#f3ae17');g.fillStyle=f;g.fillRect(0,0,1080,1920);g.save();g.translate(540,850);g.scale(.95,.95);aparelho(g,k,desenho(E),{d:1,limpo:1});g.restore();g.fillStyle='#dc1f26';g.font='900 74px Anybody';g.textAlign='center';g.fillText('Duda.Cell',540,1770);g.fillStyle='#1c0b05';g.font='600 34px Instrument';g.fillText('Prévia da película',540,1826);
 c2.toBlob(async b=>{const a=new File([b],'minha-pelicula-duda-cell.jpg',{type:'image/jpeg'});if(toque&&navigator.canShare?.({files:[a]})){try{await navigator.share({files:[a]});return}catch(e){if(e.name==='AbortError')return}}const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download=a.name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5e3);aviso('Prévia baixada. É só anexar na conversa com a loja.')},'image/jpeg',.9)};

/* ---------- conserto ---------- */
const cel=$('#cel'),ve=$('#velha'),no=$('#nova'),fd=$('#fd'),DEF=[['Tela','na tela'],['Câmera','na câmera',50,14.2],['Bateria','na bateria',49,60],['Som','no som',31,87.6],['Carregador','na entrada do carregador',63,92.8],['Não liga','x']];let def='Tela';
const diz=x=>{$('#passo').textContent=x};
function escolhe(n){def=n;$$('#defeitos button,#pontos button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===n));if(cel.classList.contains('aberto'))diz(n==='Tela'?'A troca de tela ainda leva um brinde.':n==='Não liga'?'Pode ser bateria, placa ou conector. A loja abre e descobre.':`Marcado: ${n.toLowerCase()}. Agora diga qual é o aparelho.`)}
DEF.forEach(([n,,x,y])=>{const f=()=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>escolhe(n);return b};$('#defeitos').append(f());if(x){const b=f();b.style.cssText=`left:${x}%;top:${y}%`;$('#pontos').append(b)}});escolhe('Tela');
function abre(dx=1,dy=0){ve.classList.remove('pega','solta');ve.classList.add('foi');const L=innerWidth*1.1;ve.style.setProperty('--x',dx*L+'px');ve.style.setProperty('--y',dy*300-60+'px');ve.style.setProperty('--g',dx*38+'deg');cel.classList.add('aberto');cel.classList.remove('pronto');fd.hidden=false;$('#tira').textContent='Pôr a tela nova';diz('Toque na peça que está com problema.')}
function fecha(){no.classList.add('vem');cel.classList.remove('aberto');cel.classList.add('pronto');$('#tira').textContent='Ver de novo';diz('Pronto, tela nova no lugar.')}
function volta(){no.classList.remove('vem');cel.classList.remove('pronto','aberto');ve.classList.remove('foi');ve.classList.add('solta');for(const k of['--x','--y','--g','--e'])ve.style.removeProperty(k);$('#tira').textContent='Tirar a tela';diz('Arraste a tela quebrada para fora do celular.')}
$('#tira').onclick=()=>cel.classList.contains('aberto')?fecha():cel.classList.contains('pronto')?volta():abre();
ve.onpointerdown=e=>{e.preventDefault();ve.setPointerCapture(e.pointerId);ve.classList.remove('solta');ve.classList.add('pega');const x=e.clientX,y=e.clientY,w=cel.clientWidth;let dx=0,dy=0;const s=(k,v)=>ve.style.setProperty(k,v);s('--e',1.03);
 ve.onpointermove=v=>{dx=v.clientX-x;dy=v.clientY-y;s('--x',dx+'px');s('--y',dy+'px');s('--g',dx/w*16+'deg')};
 ve.onpointerup=ve.onpointercancel=v=>{ve.onpointermove=ve.onpointerup=ve.onpointercancel=null;ve.classList.remove('pega');if(v.type==='pointerup'&&Math.hypot(dx,dy)>w*.2)abre(dx>=0?1:-1,Math.sign(dy)*.6);else{ve.classList.add('solta');for(const k of['--x','--y','--g','--e'])ve.style.removeProperty(k)}}};
fd.onsubmit=e=>{e.preventDefault();const m=$('#md').value.trim(),d=DEF.find(q=>q[0]===def);manda([`Oi! Vim pelo site. ${d[1]==='x'?'Meu celular não liga.':`Meu celular está com problema ${d[1]}.`}`,m&&`O aparelho é ${m}.`,'Quanto fica o conserto?'].filter(Boolean).join(' '),`Conserto: ${def.toLowerCase()}${m?`, ${m}`:''}`)};

/* ---------- caixa de som: batidas feitas no próprio navegador ---------- */
const BAT={funk:{bpm:130,k:'x..x..x...x.x...',s:'....x.......x..x',h:'..x...x...x...x.',b:[45,0,0,45,0,0,48,0,0,0,43,0,45,0,0,0],cor:300},eletro:{bpm:124,k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...xx',b:[0,0,41,0,0,0,41,0,0,0,44,0,0,0,39,0],cor:190},forro:{bpm:104,k:'x..x..x.x..x..x.',s:'......x.......x.',h:'x.xxx.xxx.xxx.xx',b:[43,0,0,43,0,0,50,0,48,0,0,48,0,0,47,0],cor:28}};
let ac,an,mestre,ruido,bat='funk',liga=false,passoN=0,prox=0,timer,batida=0;const cx=$('#caixa'),nivel=new Uint8Array(64);
function som(){ac=new(window.AudioContext||webkitAudioContext)();mestre=ac.createGain();mestre.gain.value=.55;const cp=ac.createDynamicsCompressor();an=ac.createAnalyser();an.fftSize=128;an.smoothingTimeConstant=.55;mestre.connect(cp).connect(an).connect(ac.destination);ruido=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const env=(v,q,d)=>{const g=ac.createGain();g.gain.setValueAtTime(v,q);g.gain.exponentialRampToValueAtTime(.001,q+d);g.connect(mestre);return g};
const osc=(tp,f0,f1,q,d,v)=>{const o=ac.createOscillator();o.type=tp;o.frequency.setValueAtTime(f0,q);if(f1)o.frequency.exponentialRampToValueAtTime(f1,q+d*.6);o.connect(env(v,q,d));o.start(q);o.stop(q+d+.02)};
const chi=(fr,q,d,v)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=ruido;f.type='highpass';f.frequency.value=fr;s.connect(f).connect(env(v,q,d));s.start(q);s.stop(q+d)};
const nota=n=>440*2**((n-69)/12);
function agenda(){const B=BAT[bat],st=60/B.bpm/4;while(prox<ac.currentTime+.12){const i=passoN%16;if(B.k[i]==='x')osc('sine',150,44,prox,.28,1);if(B.s[i]==='x'){chi(1500,prox,.13,.5);osc('triangle',210,150,prox,.1,.4)}if(B.h[i]==='x')chi(7500,prox,.045,.2);if(B.b[i])osc(bat==='eletro'?'sawtooth':'triangle',nota(B.b[i]),0,prox,st*1.8,.3);if(bat==='forro'&&(i%8===2||i%8===4)||bat==='eletro'&&i%8===6)for(const m of bat==='forro'?[62,67,71]:[56,60,63])osc('sawtooth',nota(m),0,prox,.12,.05);prox+=st;passoN++}}
let hue=0;function pulsa(){if(!liga)return;an.getByteFrequencyData(nivel);const k=lim((nivel[1]+nivel[2])/2/255*1.25-.25);batida=Math.max(k,batida*.88);hue+=parado?0:1.2+batida*3;cx.style.setProperty('--k',parado?.4:batida.toFixed(3));cx.style.setProperty('--h',BAT[bat].cor+Math.sin(hue/60)*30);$$('.on',cx).forEach(i=>i.style.filter=`hue-rotate(${Math.round(hue)}deg) brightness(${(.85+batida*.5).toFixed(2)})`);requestAnimationFrame(pulsa)}
async function toca(q){liga=q;const b=$('#tocar');b.setAttribute('aria-pressed',q);$('.so-leitor',b).textContent=q?'Desligar a caixa de som':'Ligar a caixa de som';cx.style.setProperty('--n',q?1:0);clearInterval(timer);if(q){if(!ac)som();await ac.resume();prox=ac.currentTime+.05;passoN=0;timer=setInterval(agenda,30);requestAnimationFrame(pulsa)}else if(ac)ac.suspend()}
$('#tocar').onclick=()=>toca(!liga);$$('#batidas button').forEach(b=>b.onclick=()=>{bat=b.dataset.b;passoN=0;$$('#batidas button').forEach(o=>o.setAttribute('aria-pressed',o===b));if(!liga)toca(true)});
new IntersectionObserver(e=>{if(!e[0].isIntersecting&&liga)toca(false)}).observe($('#som'));document.addEventListener('visibilitychange',()=>{if(document.hidden&&liga)toca(false)});
$('#gato').onclick=async()=>{const g=$('#gato');g.classList.remove('ouve');void g.offsetWidth;g.classList.add('ouve');if(!ac)som();await ac.resume();[72,76,79,84].forEach((n,i)=>osc('sine',nota(n),0,ac.currentTime+.04+i*.13,.4,.32))};

/* ---------- celulares ---------- */
let marcaQ='';$$('#caixas button').forEach(b=>b.onclick=()=>{const s=b.getAttribute('aria-pressed')!=='true';$$('#caixas button').forEach(o=>o.setAttribute('aria-pressed',s&&o===b));marcaQ=s?b.dataset.m:'';$('#qm').textContent=!marcaQ?'celular novo':marcaQ==='outra marca'?'celular de outra marca':marcaQ+' novo'});
$('#tr').onchange=e=>{$('#us').hidden=e.target.value!=='s'};
$('#ft').onsubmit=e=>{e.preventDefault();const tr=$('#tr').value==='s',u=$('#um').value.trim(),q=$('#qm').textContent;manda(`Oi! Vim pelo site. Quero um ${q}. ${tr?`Quero dar o meu usado na troca${u?`, é um ${u}`:''}. `:''}Quais modelos vocês têm e quanto custam?`,`${q[0].toUpperCase()+q.slice(1)}${tr?', com usado na troca':''}`)};

/* ---------- impressora, cartão e letreiro ---------- */
const imp=$('#imp'),fo=$('#folha');let us=-1;const sai=()=>{const r=imp.getBoundingClientRect(),s=parado?1:lim((innerHeight*.86-r.top)/(innerHeight*.72));if(Math.abs(s-us)>.002){us=s;fo.style.setProperty('--s',s.toFixed(3))}};addEventListener('scroll',sai,{passive:true});addEventListener('resize',sai);sai();
let n=3;const se=$('#selos');for(let i=0;i<10;i++){const b=document.createElement('button');b.type='button';b.style.setProperty('--r',[-6,4,-3,7,-5,5,-7,3,-4,6][i]+'deg');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2" width="11" height="20" rx="2.6"/><circle cx="9.6" cy="5.6" r="1"/><circle cx="9.6" cy="9" r="1"/></svg>';b.setAttribute('aria-label','Ponto '+(i+1));b.onclick=()=>{n=n===i+1?i:i+1;pts()};se.append(b)}
const pts=()=>{[...se.children].forEach((b,i)=>b.classList.toggle('m',i<n));$('#cont').textContent=n+' de 10';$('#cfm').textContent=n===10?'Completou! Hora de entregar o prêmio.':'Exemplo. O prêmio é a loja que escolhe.'};pts();
const fim=$('#fim'),cor=$('#cordao'),luz=q=>{fim.classList.toggle('on',q);cor.setAttribute('aria-pressed',q);$('.so-leitor',cor).textContent=q?'Apagar o letreiro':'Acender o letreiro'};cor.onclick=()=>luz(!fim.classList.contains('on'));
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){luz(true);o.disconnect()}},{threshold:.45}).observe(fim);

/* ---------- começa ---------- */
Promise.all(['maquina','carro','fone-a','arte-tigre'].map(carrega)).then(async()=>{M.meio=M.esq=M.dir=desenho({arte:'tigre'});ok=true;mede();t0=performance.now()+150;previa();
 await Promise.all(['arte-onda','arte-mosaico','rodo','fone-b','fone-c'].map(carrega));M.esq=desenho({arte:'onda'});M.dir=desenho({arte:'mosaico'});sujo=true;
 document.fonts?.load('900 40px Anybody').then(previa)});
requestAnimationFrame(passo);
window.DUDA={ir:x=>{scrollTo({top:filme.offsetTop+x/FIM*(filme.offsetHeight-innerHeight),behavior:'instant'});entra=1;t=x;sujo=true},M};
})();
