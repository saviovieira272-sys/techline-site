const {$,$$,lim,suave,mix,parado,aviso}=T;
const toque=matchMedia('(pointer:coarse)').matches;

/* ---------- topo: o W da marca se desenha conforme a página avança ---------- */
{const topo=$('.topo'),w=$('#w');let a=scrollY;
const f=()=>{const y=scrollY,filme=$('.filme').offsetHeight-innerHeight;w.style.setProperty('--w',1-lim(y/(document.documentElement.scrollHeight-innerHeight)));
 topo.classList.toggle('cheio',y>filme+60);topo.classList.toggle('sai',y>filme*.04+200&&y>a+2);if(y<a-2)topo.classList.remove('sai');a=y};addEventListener('scroll',f,{passive:true});f();
topo.addEventListener('focusin',()=>topo.classList.remove('sai'))}

/* ---------- abertura: um laser grava o copo e depois tira o vidro do celular ---------- */
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R;uniform vec4 O;uniform float T,uC,uP,uV,uAmb,uDx,uDy,uL,uI,uLx,uD;
uniform sampler2D cA,cB,tA,tB,tC;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
float rd(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 pega(sampler2D s,vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(s,u);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float H=O.w;
 float chao=O.y+O.w*.93;
 vec2 q=(p-vec2(O.x-O.z*.6,O.y))/max(R.x,R.y);
 vec3 az=vec3(.043,.361,.753);
 float luz=1.16-.75*dot(q,q);
 vec3 parede=az*luz*mix(1.,.93,smoothstep(-.5*H,0.,p.y-chao));
 vec3 piso=az*luz*(1.1+.12*smoothstep(0.,H*.3,p.y-chao));
 vec3 c=mix(parede,piso,smoothstep(-H*.012,H*.012,p.y-chao));
 vec2 lp=vec2(O.x+uLx*O.z,O.y+uL*O.w);float ld=length(p-lp)/H;
 vec3 cor=vec3(.45,.72,1.);
 // sombras de cada objeto
 for(int k=0;k<2;k++){float dx=k==0?uDx:uDy;vec2 b=vec2(O.x+(.5+dx)*O.z,O.y+O.w*.985);vec2 d=(p-b)/vec2(O.z*.42,H*.028);
  c*=1.-.62*exp(-dot(d,d)*1.1);d=(p-b-vec2(O.z*.42,H*.004))/vec2(O.z*.62,H*.05);c*=1.-.34*exp(-dot(d,d)*1.3);}
 c*=mix(vec3(.05,.085,.17),vec3(1.),uAmb);
 c+=az*cor*uI*(.62*exp(-ld*2.6)+.35*exp(-ld*9.));
 // copo
 vec2 u=(p-O.xy)/O.zw-vec2(uDx,0.);
 if(u.x>-.02&&u.x<1.02&&u.y>-.01&&u.y<1.01){float n=(u.x-.5)*2.;float r=u.y+n*n*mix(-.012,.014,u.y);
  vec4 A=pega(cA,u),B=pega(cB,u);float fr=uC+.0014*sin(p.x*.23+T*30.)*uI;float m=smoothstep(fr+.002,fr-.002,r);
  vec4 o=mix(A,B,m);float quente=m*smoothstep(fr-.055,fr,r)*uI;
  vec3 k=o.rgb*mix(vec3(.17,.2,.29),vec3(1.),uAmb);k+=o.rgb*cor*uI*(2.2*exp(-ld*7.)+.5*exp(-ld*2.5));k+=B.rgb*quente*vec3(.75,1.05,1.6)*1.5;
  c=mix(c,k,o.a);}
 // celular
 u=(p-O.xy)/O.zw-vec2(uDy,0.);
 if(u.x>-.02&&u.x<1.02&&u.y>-1.3&&u.y<1.01){float fr=uP+.0016*sin(p.x*.19+T*24.)*uI;float m=smoothstep(fr+.002,fr-.002,u.y);
  vec4 A=pega(tA,u),B=pega(tB,u);vec4 o=mix(A,B,m);float quente=m*smoothstep(fr-.045,fr,u.y)*uI;
  vec3 k=o.rgb*mix(vec3(.17,.2,.29),vec3(1.),uAmb);k+=o.rgb*cor*uI*(2.2*exp(-ld*7.)+.5*exp(-ld*2.5));k+=B.rgb*quente*vec3(.8,1.,1.5)*1.5;
  c=mix(c,k,o.a);
  float cai=(1.-uV);vec2 v=u+vec2(0.,cai*1.25);vec4 V=pega(tC,v);float so=pega(tC,v-vec2(.012,.012+.03*cai)).a;
  if(uV>.001){c*=1.-.35*so*(1.-V.a)*o.a*step(.01,cai);float br=exp(-pow((u.x*.35+u.y-mix(-.4,1.6,uV))*9.,2.))*step(.02,cai);c=mix(c,V.rgb*mix(.45,1.,uAmb)+V.a*br*.35,V.a);}}
 // feixe, ponto e faíscas
 if(uI>.01){float bx=abs(p.x-mix(lp.x,O.x+O.z*.5,.0))/H;float bm=step(p.y,lp.y);c+=vec3(.35,.62,1.)*uI*bm*(.22*exp(-bx*900.)+.05*exp(-bx*90.));
  c+=uI*(vec3(1.)*exp(-ld*ld*26000.)+cor*1.1*exp(-ld*95.)+cor*.24*exp(-ld*22.));
  float fl=exp(-pow((p.y-lp.y)/H*420.,2.))*exp(-abs(p.x-lp.x)/H*13.);c+=cor*fl*.8*uI;
  for(int i=0;i<16;i++){float f=float(i),vd=.8+h(f)*1.3,l=fract(T*vd+h(f*3.1)),s=floor(T*vd+h(f*3.1));float an=(h(f+s*7.)-.5)*2.6;vec2 ve=vec2(sin(an),-cos(an))*(.05+.17*h(f*2.+s));
   vec2 e=lp/H+ve*l+vec2(0.,.26*l*l);vec2 dd=p/H-e;vec2 dir=normalize(ve+vec2(0.,.52*l));float al=dot(dd,dir);dd-=dir*clamp(al,-.012*(1.-l),0.);
   c+=mix(vec3(1.,.95,.85),vec3(1.,.55,.2),l)*exp(-dot(dd,dd)*900000.)*(1.-l)*1.5*uI;}}
 c+=(rd(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);}`;
const filme=$('.filme'),tela=$('#tela'),atos=$$('.ato').map(e=>[e,...e.dataset.a.split(',').map(Number)]);
const DUR=6.1;let ir=null;window.WC={ir:t=>ir=t};
function semFilme(){document.documentElement.classList.add('parado')}
const gl=!parado&&tela.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
if(!gl)semFilme();else{
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n),un={};['R','O','T','uC','uP','uV','uAmb','uDx','uDy','uL','uI','uLx'].forEach(n=>un[n]=U(n));
 const carrega=(n,i,src)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.uniform1i(U(n),i);
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=1024;c.height=2048;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,1024,2048);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);sujo=true};im.src='i/'+src+'.webp'};
 let sujo=true,q=1,L=0,A=0,t=null,ant=0,soma=0,nq=0,feito=null;
 [['cA','copo-a'],['cB','copo-b'],['tA','tel-quebrado'],['tB','tel-sem'],['tC','tel-novo']].forEach(([n,s],i)=>carrega(n,i,s));
 const mede=()=>{const l=tela.clientWidth,a=tela.clientHeight;const d=Math.min(devicePixelRatio||1,2,Math.sqrt((toque?1.3e6:2.4e6)/(l*a)))*q;L=l;A=a;tela.width=l*d|0;tela.height=a*d|0;gl.viewport(0,0,tela.width,tela.height);sujo=true};
 let ul=innerWidth,ua=innerHeight;addEventListener('resize',()=>{if(innerWidth==ul&&Math.abs(innerHeight-ua)<160)return;ul=innerWidth;ua=innerHeight;mede()});mede();
 tela.addEventListener('webglcontextlost',e=>{e.preventDefault();semFilme()});
 const caixa=()=>{const pe=(L<=820&&A>620)||A>L;let h,x,y;if(pe){h=Math.min(A*.5,L*1.25,Math.max(200,A-415));x=(L-h*.5097)/2;y=Math.max(66,A*.085)}else{h=A*(A<500?.8:.84);const w=h*.5097;x=Math.min(L*.735-w/2,L-w-30);y=A*(A<500?.13:.085)}return[x,y,h*.5097,h]};
 function quadro(ms){requestAnimationFrame(quadro);const r=filme.getBoundingClientRect();if(r.bottom<0||document.hidden){ant=ms;return}
  const dt=Math.min(.05,(ms-ant)/1000);const real=ms-ant;ant=ms;const alvo=ir??lim(-r.top/(r.height-innerHeight))*DUR;t=t===null||ir!==null?alvo:t+(alvo-t)*(1-Math.exp(-dt*(toque?14:9)));if(Math.abs(alvo-t)<2e-4)t=alvo;
  for(const[e,a,b]of atos){const o=suave(a,a+.16,t)*(1-suave(b-.16,b,t));e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.style.setProperty('--y',((1-suave(a,a+.2,t))*34-suave(b-.2,b,t)*34).toFixed(1)+'px')}
  const c=linha(.72,2.12,t),p=linha(3.72,4.72,t),v=suave(4.8,5.3,t),n1=suave(.62,.76,t)*(1-suave(2.06,2.2,t)),n2=suave(3.62,3.76,t)*(1-suave(4.68,4.8,t)),I=Math.max(n1,n2);
  if(I<.005&&t===feito&&!sujo)return;sujo=false;feito=t;
  const amb=1-.93*Math.max(suave(.5,.74,t)*(1-suave(2.1,2.4,t)),suave(3.45,3.74,t)*(1-suave(4.75,5.15,t)));
  const S=ms/1000,cel=t>2.9,y0=cel?.03:.103,y1=cel?.985:.888,s=cel?mix(-.01,1.01,p):mix(y0,y1,c),fase=(S*(cel?1.05:1.25))%2,tri=fase<1?fase:2-fase,lar=cel?[.06,.94]:[mix(.05,.13,s),mix(.95,.87,s)];
  const O=caixa(),k=tela.width/L,x=suave(2.95,3.5,t),lon=(L/O[2])*1.05;
  gl.uniform2f(un.R,tela.width,tela.height);gl.uniform4f(un.O,...O.map(z=>z*k));gl.uniform1f(un.T,S%600);
  gl.uniform1f(un.uC,c<=0?-.05:c>=1?1.1:mix(y0,y1,c));gl.uniform1f(un.uP,p<=0?-.05:p>=1?1.1:s);gl.uniform1f(un.uV,v);gl.uniform1f(un.uAmb,amb);gl.uniform1f(un.uDx,-x*lon);gl.uniform1f(un.uDy,(1-x)*lon);
  gl.uniform1f(un.uL,s);gl.uniform1f(un.uLx,mix(lar[0],lar[1],tri));gl.uniform1f(un.uI,I*(.86+.14*Math.sin(S*61)*Math.sin(S*37)));gl.drawArrays(gl.TRIANGLES,0,3);
  if(real<200){soma+=real;if(++nq==60){if(soma/60>24&&q>.45){q*=.82;mede()}soma=nq=0}}}
 function linha(a,b,x){return lim((x-a)/(b-a))}
 requestAnimationFrame(quadro)}

/* ---------- peças: a luz atravessa a mesa ---------- */
const PC=[['cartao','Cartão de metal','Foto, contato ou logo'],['garrafa','Garrafa térmica','Do treino ao escritório'],['chaveiro','Chaveiro','Nome, desenho ou marca'],['capinha','Capinha','O seu desenho atrás'],['caneta','Caneta e estojo','Nome para presente'],['sacola','Sacola','A marca da sua loja']];
$('#mesa').replaceChildren(...PC.map(([id,n,d])=>{const b=document.createElement('button');b.type='button';b.className='pc';b.innerHTML=`<img src="i/${id}-l.webp" alt="" loading="lazy" width="864" height="1152"><img class="g" src="i/${id}-g.webp" alt="" loading="lazy" width="864" height="1152"><i></i><span>${n}<small>${d}</small></span>`;b.setAttribute('aria-label',`${n}: ${d}. Testar no simulador`);b.onclick=()=>{escolhe(id);$('#grave').scrollIntoView({behavior:parado?'auto':'smooth'})};return b}));
const pcs=$$('.pc'),est=pcs.map(()=>({s:parado?1:0,b:0}));if(parado)pcs.forEach(p=>p.style.setProperty('--s',1));
else{let l=0;const f=ms=>{requestAnimationFrame(f);const dt=Math.min(.05,(ms-l)/1000);l=ms;pcs.forEach((p,i)=>{const r=p.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;const e=est[i],y=lim((innerHeight*.93-r.top)/(innerHeight*.42+r.height*.32));e.s+=(y-e.s)*(1-Math.exp(-dt*7));if(Math.abs(y-e.s)<.0006)e.s=y;const b=suave(0,.03,e.s)*(1-suave(.94,.999,e.s));p.style.setProperty('--s',e.s.toFixed(4));p.style.setProperty('--b',b.toFixed(3))})};requestAnimationFrame(f)}

/* ---------- simulador de gravação ---------- */
const TI={copo:{n:'Copo térmico',src:'copo-l',r:[205,196,659,968],cil:1,e1:[251,613],curva:[-15,20],cx:432},garrafa:{n:'Garrafa',src:'garrafa-l',r:[321,436,544,968],cil:1,e1:[321,544],curva:[0,0]},cartao:{n:'Cartão de metal',src:'cartao-l',r:[199,178,666,976],canto:20},chaveiro:{n:'Chaveiro',src:'chaveiro-l',r:[290,506,575,998],canto:14},capinha:{n:'Capinha',src:'capinha-l',r:[258,424,610,950],canto:40},caneta:{n:'Estojo de caneta',src:'caneta-l',r:[444,176,634,986],canto:28},sacola:{n:'Sacola',src:'sacola-l',r:[180,426,692,868],canto:0}};
const cv=$('#peca'),cx=cv.getContext('2d',{willReadFrequently:true}),fotos={},E={p:'copo',foto:null,dx:0,dy:0};let pronta=null,anima=0,nomeArq='';
const img=s=>fotos[s]||(fotos[s]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s}));
const tela2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
$('#tipos').replaceChildren(...Object.entries(TI).map(([k,v])=>{const b=document.createElement('button');b.type='button';b.textContent=v.n;b.dataset.k=k;b.setAttribute('aria-pressed',k==E.p);b.onclick=()=>escolhe(k);return b}));
function escolhe(k){E.p=k;E.dx=E.dy=0;$$('#tipos button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));grava(true)}
function arte(w,h){ // devolve a cobertura do laser, 0 a 1, por ponto
 const soTexto=E.p=='caneta'||!E.foto,nome=$('#nome').value.trim()||(E.p=='caneta'?'Seu nome':''),out=new Float32Array(w*h);
 if(!soTexto){const c=tela2(w,h),x=c.getContext('2d',{willReadFrequently:true}),f=E.foto,z=Math.max(w/f.width,h/f.height)*$('#zoom').value,fw=f.width*z,fh=f.height*z;const mx=(fw-w)/2,my=(fh-h)/2;E.dx=lim(E.dx,-mx,mx);E.dy=lim(E.dy,-my,my);x.imageSmoothingQuality='high';x.drawImage(f,E.dx-mx,E.dy-my,fw,fh);
  const b=tela2(w,h),y=b.getContext('2d',{willReadFrequently:true}),pq=tela2(Math.ceil(w/7),Math.ceil(h/7));pq.getContext('2d').drawImage(c,0,0,pq.width,pq.height);y.imageSmoothingQuality='high';y.drawImage(pq,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data,s=y.getImageData(0,0,w,h).data,g=new Float32Array(w*h),hi=new Uint32Array(256);
  for(let i=0,j=0;i<g.length;i++,j+=4){const v=.3*d[j]+.59*d[j+1]+.11*d[j+2],m=.3*s[j]+.59*s[j+1]+.11*s[j+2];g[i]=v+(v-m)*.9;hi[lim(v,0,255)|0]++}
  let a=0,p1=0,p2=255;for(;p1<255&&a<g.length*.02;p1++)a+=hi[p1];a=0;for(;p2>0&&a<g.length*.015;p2--)a+=hi[p2];const k=+$('#contraste').value,am=Math.max(40,p2-p1);
  for(let i=0;i<g.length;i++)g[i]=lim(((g[i]-p1)/am-.5)*k+.47);
  const er=g.slice();for(let r=0;r<h;r++)for(let q=0;q<w;q++){const i=r*w+q,n=er[i]>.5?1:0,e=er[i]-n;if(q<w-1)er[i+1]+=e*.4375;if(r<h-1){if(q)er[i+w-1]+=e*.1875;er[i+w]+=e*.3125;if(q<w-1)er[i+w+1]+=e*.0625}
   const bx=Math.min(q,w-1-q),by=Math.min(r,h-1-r),bo=lim(Math.min(bx/12,by/46));out[i]=(n*.42+g[i]*.58)*bo}}
 if(nome){const c=tela2(w,h),x=c.getContext('2d',{willReadFrequently:true}),vert=h/w>3.2,so=soTexto,comp=vert?h*.72:w*.76;x.translate(w/2,vert?h/2:so?h/2:h*.89);if(vert)x.rotate(Math.PI/2);
  let t=vert?w*.42:so?h*.3:h*.085;const fo=()=>x.font=`700 ${t}px Encode`;fo();const m=x.measureText(nome).width;if(m>comp){t*=comp/m;fo()}x.textAlign='center';x.textBaseline='middle';
  if(!so){const L=Math.min(comp,m)/2+t*.7;x.filter='blur(7px)';x.fillStyle='#f00';x.fillRect(-L,-t*.85,2*L,t*1.7);x.filter='none';const d=x.getImageData(0,0,w,h).data;for(let i=0;i<out.length;i++)out[i]*=i>w*h*.89?0:1-d[i*4+3]/255;x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.restore()}
  x.fillStyle='#fff';x.fillText(nome,0,0);const d=x.getImageData(0,0,w,h).data;for(let i=0;i<out.length;i++)out[i]=Math.max(out[i],d[i*4+3]/255*.96)}
 return out}
async function monta(){const t=TI[E.p],base=await img(`i/${t.src}.webp`);await document.fonts.load('700 40px Encode');const [x0,y0,x1,y1]=t.r,w=x1-x0,h=y1-y0,a=arte(w,h),r=tela2(864,1152),x=r.getContext('2d',{willReadFrequently:true});x.drawImage(base,0,0,864,1152);
 const mg=24,D=x.getImageData(x0,y0-mg,w,h+2*mg),d=D.data;let per=null;
 if(t.cil){const f=E.p=='copo'?x.getImageData(x0,140,w,24):x.getImageData(357,312,148,12);per=[];for(let q=0;q<w;q++){const u=Math.min(f.width-1,q*f.width/w|0);let s=[0,0,0];for(let l=0;l<f.height;l++)for(let c=0;c<3;c++)s[c]+=f.data[(l*f.width+u)*4+c]/f.height;per.push(s)}}
 for(let r2=-mg;r2<h+mg;r2++){const v=r2/h,xa=t.cil?mix(x0,t.e1[0],lim(v)):x0,xb=t.cil?mix(x1,t.e1[1],lim(v)):x1,m=(xa+xb)/2-x0,R=(xb-xa)/2;
  for(let q=0;q<w;q++){let ux=q,uy=r2,bo=1,sx=q;if(t.cil){const n=(q-m)/R;if(Math.abs(n)>.965)continue;const c=mix(t.curva[0],t.curva[1],lim(v));uy=r2-c*(Math.sqrt(1-n*n)-.72);ux=w*(.5+Math.asin(n)/2.62);bo=lim((.965-Math.abs(n))*24);sx=lim(Math.round(w/2+n*w/2),0,w-1)}
   else if(t.canto){const k=t.canto,cxx=q<k?k-q:q>w-k?q-w+k:0,cy=r2<k?k-r2:r2>h-k?r2-h+k:0;if(cxx*cxx+cy*cy>k*k)continue}
   ux|=0;uy=Math.round(uy);if(ux<0||ux>=w||uy<0||uy>=h)continue;const co=a[uy*w+ux]*bo;if(co<.01)continue;const i=((r2+mg)*w+q)*4,s=per?per[sx]:null,z=1.08-.24*v,gr=.955+.09*(((uy*13)^(ux>>5)*7)%11)/11;
   for(let c=0;c<3;c++){const aco=s?Math.min(236,s[c]*1.18+8):[212,212,209][c]*z;d[i+c]=d[i+c]*(1-co*.94)+aco*gr*co*.94}}}
 x.putImageData(D,x0,y0-mg);return{r,base,t}}
let vez=0;
async function grava(com){const v=++vez,m=await monta();if(v!=vez)return;pronta=m.r;cancelAnimationFrame(anima);if(!com||parado){cx.drawImage(pronta,0,0);return}
 const[,y0,,y1]=m.t.r,ini=performance.now(),dur=2600;const f=ms=>{const p=lim((ms-ini)/dur),y=mix(y0-20,y1+22,p),[a,,b]=m.t.r;cx.drawImage(m.base,0,0,864,1152);cx.drawImage(pronta,0,0,864,Math.max(1,y),0,0,864,Math.max(1,y));
  if(p<1){const S=ms/1000*2.6%2,tr=S<1?S:2-S,lx=mix(a+12,b-12,tr);cx.save();cx.globalAlpha=.42;cx.fillStyle='#030a18';cx.fillRect(0,0,864,1152);cx.globalAlpha=1;cx.globalCompositeOperation='lighter';
   let g=cx.createRadialGradient(lx,y,0,lx,y,420);g.addColorStop(0,'#8cc4ffcc');g.addColorStop(.12,'#3d8dff66');g.addColorStop(1,'#0b5cc000');cx.fillStyle=g;cx.fillRect(0,0,864,1152);
   g=cx.createLinearGradient(a,0,b,0);g.addColorStop(0,'#5aa8ff00');g.addColorStop(lim(tr,.02,.98),'#eaf5ff');g.addColorStop(1,'#5aa8ff00');cx.fillStyle=g;cx.fillRect(a,y-1.5,b-a,3);cx.fillStyle='#fff';cx.beginPath();cx.arc(lx,y,6,0,7);cx.fill();
   cx.strokeStyle='#ffd9a8';cx.lineWidth=1.6;for(let i=0;i<14;i++){const an=-Math.PI*Math.random(),l=12+Math.random()*70,k=l*.55;cx.globalAlpha=Math.random();cx.beginPath();cx.moveTo(lx+Math.cos(an)*k,y+Math.sin(an)*k);cx.lineTo(lx+Math.cos(an)*l,y+Math.sin(an)*l);cx.stroke()}cx.restore();anima=requestAnimationFrame(f)}};anima=requestAnimationFrame(f)}
let ad=0;const depois=()=>{clearTimeout(ad);ad=setTimeout(()=>grava(false),toque?60:20)};
$('#zoom').oninput=$('#contraste').oninput=depois;$('#nome').oninput=()=>{clearTimeout(ad);ad=setTimeout(()=>grava(false),160)};
$('#foto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);try{const i=await img(u),k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=tela2(i.naturalWidth*k|0,i.naturalHeight*k|0);c.getContext('2d').drawImage(i,0,0,c.width,c.height);E.foto=c;E.minha=true;E.dx=E.dy=0;$('#zoom').value=1;$('#semfoto').textContent='Gravar só o texto';if(innerWidth<=820)$('.vitrine').scrollIntoView({behavior:'smooth'});grava(true)}catch{aviso('Não consegui abrir essa foto. Tente uma em JPG ou PNG.')}finally{URL.revokeObjectURL(u);delete fotos[u]}};
$('#semfoto').onclick=async()=>{if(E.foto){E.antes=E.foto;E.foto=null;$('#semfoto').textContent='Voltar a foto';if(!$('#nome').value)$('#nome').value='Seu nome'}else{E.foto=E.antes;$('#semfoto').textContent='Gravar só o texto';if($('#nome').value=='Seu nome')$('#nome').value=''}grava(true)};
{let a=null;cv.addEventListener('pointerdown',e=>{if(!E.foto)return;a=[e.clientX,e.clientY,E.dx,E.dy];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!a)return;const r=cv.getBoundingClientRect(),k=Math.min(864/r.width,1152/r.height);E.dx=a[2]+(e.clientX-a[0])*k;E.dy=a[3]+(e.clientY-a[1])*k;depois()});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>a=null)}
const resumo=()=>{const n=$('#nome').value.trim(),ft=E.foto&&E.minha&&E.p!='caneta';return TI[E.p].n.toLowerCase()+[ft?' com a minha foto':'',n&&n!='Seu nome'?`${ft?' e':' com'} o texto "${n}"`:''].join('')};
$('#envia').onclick=()=>{T.guarda({nome:'Pedido de gravação',assunto:resumo(),origem:'Simulador do site'});T.zap(`Olá! Testei uma gravação no site da Workcell: ${resumo()}. Quero um orçamento.${E.minha&&E.foto?' Vou mandar a foto aqui na conversa.':''}`)};
$('#salva').onclick=()=>{if(!pronta)return;pronta.toBlob(async b=>{const f=new File([b],'minha-gravacao-workcell.jpg',{type:'image/jpeg'});if(toque&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'Minha gravação na Workcell'})}catch{}return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);aviso('Prévia salva. Agora é só anexar na conversa.')},'image/jpeg',.93)};
{const o=new IntersectionObserver(async es=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();const i=await img('i/cao.webp');if(E.foto||E.minha)return;const c=tela2(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);E.foto=c;grava(true)},{rootMargin:'-20% 0px'});img('i/copo-l.webp').then(i=>{if(!pronta)cx.drawImage(i,0,0,864,1152)});o.observe($('.vitrine'))}

/* ---------- nove pontos ---------- */
{const N=['Tela','Bateria','Câmera','Conector de carga','Placa','Vidro traseiro','Tablet','Notebook','Outro'],xs=[85,162.5,240],ys=[79,154,229],pt=i=>[xs[i%3],ys[i/3|0]],cxn=$('#nove'),tr=$('#traco');let sel=[],arr=false,moveu=false,demo=!parado;if(!demo)cxn.classList.remove('demo');
const bs=N.map((n,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.dataset.i=i;const[x,y]=pt(i);b.style.left=x/3.25+'%';b.style.top=(y+(i/3|0)*0)/3.08+'%';b.innerHTML='<i></i><span></span>';b.lastChild.textContent=n;return b});cxn.append(...bs);
const centro=i=>{const p=$('.painel9 svg').getBoundingClientRect(),r=bs[i].firstChild.getBoundingClientRect(),s=Math.min(p.width/325,p.height/308),ox=p.left+(p.width-325*s)/2,oy=p.top+(p.height-308*s)/2;return[(r.left+r.width/2-ox)/s,(r.top+r.height/2-oy)/s]};
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
const pinta=(solto)=>{bs.forEach((b,i)=>b.setAttribute('aria-pressed',sel.includes(i)));tr.setAttribute('points',[...sel.map(centro),...(solto?[solto]:[])].map(p=>p.map(v=>v.toFixed(1)).join()).join(' '));$('#esc').textContent=sel.length?lista(sel.map(i=>N[i]))+'.':'Nenhum ponto ligado ainda.'};
const poe=i=>{if(!sel.includes(i)){sel.push(i);navigator.vibrate?.(12)}};
const para=()=>{demo=false;cxn.classList.remove('demo');tr.style.opacity=1;tr.style.strokeDasharray=''};
cxn.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;para();arr=true;moveu=false;arr={i:+b.dataset.i,tinha:sel.includes(+b.dataset.i)};b.releasePointerCapture?.(e.pointerId)});
addEventListener('pointermove',e=>{if(!arr)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#nove button');if(b&&+b.dataset.i!=arr.i){const r=b.firstChild.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width){moveu=true;poe(arr.i);poe(+b.dataset.i)}}
 if(moveu){const p=$('.painel9 svg').getBoundingClientRect(),s=Math.min(p.width/325,p.height/308);pinta([(e.clientX-p.left-(p.width-325*s)/2)/s,(e.clientY-p.top-(p.height-308*s)/2)/s])}});
addEventListener('pointerup',()=>{if(arr){arr=false;pinta()}});addEventListener('pointercancel',()=>{arr=false;pinta()});
bs.forEach((b,i)=>b.addEventListener('click',()=>{para();if(moveu){moveu=false;return}sel.includes(i)?sel=sel.filter(x=>x!=i):poe(i);pinta()}));
$('#limpa').onclick=()=>{para();sel=[];pinta()};addEventListener('resize',()=>pinta());
// ao chegar, a marca se desenha uma vez
if(demo)new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();if(!demo)return;tr.setAttribute('points',[0,3,6,4,8,5,2].map(centro).map(p=>p.join()).join(' '));const l=tr.getTotalLength();tr.style.strokeDasharray=l;tr.animate([{strokeDashoffset:l},{strokeDashoffset:0}],{duration:1900,easing:'ease-in-out'}).finished.then(()=>setTimeout(()=>{if(!demo)return;tr.style.opacity=0;setTimeout(()=>{if(demo){para();pinta()}},550)},900))},{threshold:.6}).observe($('.painel9'));
$('#fcons').onsubmit=e=>{e.preventDefault();const ap=e.target.aparelho.value.trim();if(!sel.length&&!ap){aviso('Ligue um ponto ou escreva qual é o aparelho.');return}const d=lista(sel.map(i=>N[i]));T.guarda({nome:'Pedido de conserto',assunto:[ap,d].filter(Boolean).join(' · '),origem:'Nove pontos'});T.zap(`Olá! Vim pelo site da Workcell e preciso de um conserto.${d?`\nO que é: ${d}`:''}${ap?`\nAparelho: ${ap}`:''}\nPodem me passar um orçamento?`)}}

/* ---------- acessórios ---------- */
const AC=[['capas','Capas de silicone','Toque aveludado, em várias cores. Também há capas reforçadas e com MagSafe.'],['fones','Fones de ouvido','Sem fio, com estojo que recarrega, ou com cabo P2.'],['som','Caixas de som','Bluetooth, com luz colorida.'],['carga','Carga e suporte','Suporte que carrega no carro e base dupla para celular e relógio.'],['gamer','Setup gamer','Teclado, mouse e headset com luz RGB.'],['ring','Luz e tripé','Ring light, bastão de selfie e tripés para gravar.']];
$('#fita').replaceChildren(...AC.map(([i,n,d])=>{const f=document.createElement('figure');f.innerHTML=`<img src="i/${i}.webp" alt="" loading="lazy" width="896" height="1200"><figcaption><b>${n}</b>${d}<br><button class="lk" type="button">Perguntar modelos e preços</button></figcaption>`;$('button',f).setAttribute('aria-label','Perguntar modelos e preços: '+n);$('button',f).onclick=()=>T.zap(`Olá! Vim pelo site da Workcell. Quais modelos e preços vocês têm de ${n.toLowerCase()}?`);return f}));
