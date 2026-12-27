// CEV Tech: a rolagem monta o PC. Tudo no filme é função de t, então voltar desmonta.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,suave=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)};
const parado=matchMedia('(prefers-reduced-motion: reduce)').matches,toque=matchMedia('(pointer: coarse)').matches,raiz=document.documentElement;
const ZAP='5521974755921';
function zap(m){const u='https://wa.me/'+ZAP+'?text='+encodeURIComponent(m),j=open(u,'_blank');if(j)j.opener=null;else location.href=u}
function guarda(l){try{const k='leads-cev',v=JSON.parse(localStorage.getItem(k)||'[]');v.unshift({id:Date.now(),quando:new Date().toISOString(),etapa:0,origem:'Site',...l});localStorage.setItem(k,JSON.stringify(v))}catch{}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-zap]');if(a){e.preventDefault();zap(a.dataset.zap)}});

/* ---------- cor da luz: vale para o site inteiro ---------- */
const LUZ=[['Ciano e violeta','#18b4ff','#8a3dff'],['Vermelho','#ff2438','#ff5a1f'],['Verde','#1dff7a','#12c8a0'],['Rosa','#ff3fa4','#a02bff'],['Âmbar','#ffa21a','#ff4d1a'],['Branco','#dfeaff','#ffffff']];
let luz=0;const rgb=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));let C1=rgb(LUZ[0][1]),C2=rgb(LUZ[0][2]);const A1=[...C1],A2=[...C2];
function poeLuz(i){luz=i;const[,a,b]=LUZ[i];raiz.style.setProperty('--c1',a);raiz.style.setProperty('--c2',b);C1=rgb(a);C2=rgb(b);const r=$$('#cores input')[i];if(r)r.checked=true;suja()}
LUZ.forEach(([n,a,b],i)=>{const l=document.createElement('label');l.innerHTML=`<input type="radio" name="luz" ${i?'':'checked'} aria-label="${n}"><span style="--a:${a};--b:${b}" title="${n}"></span>`;$('input',l).onchange=()=>poeLuz(i);$('#cores').append(l)});
$('#corTopo').onclick=()=>{poeLuz((luz+1)%LUZ.length);aviso('Luz: '+LUZ[luz][0].toLowerCase())};
let tA;function aviso(t){const e=$('#aviso');e.textContent=t;e.classList.add('on');clearTimeout(tA);tA=setTimeout(()=>e.classList.remove('on'),2200)}

/* ---------- filme em WebGL: fotos por etapa, peças soltas e passes de luz ---------- */
const INFO={"placa":{"r":[0.31353048706054687,0.577836531162262,0.46252949261665344,0.826868968963623],"c":[1.3837900161743164,-0.12319151312112808,2.8173038959503174]},"cpu":{"r":[0.4082462909221649,0.45756872272491456,0.65833185338974,0.7281059203147888],"c":[1.1901648044586182,-0.1702500283718109,3.1269149780273438]},"ram":{"r":[0.4728394272327423,0.5272252140045166,0.5909144105911255,0.7966647920608521],"c":[2.0200002193450928,-0.3667857050895691,3.1885714530944824]},"ssd":{"r":[0.37936715507507324,0.47196866846084595,0.576836925983429,0.6187411723136902],"c":[0.7891693711280823,-0.13791793584823608,2.41446852684021]},"cooler":{"r":[0.34525622153282165,0.4771799919605255,0.601364296913147,0.7663914737701416],"c":[1.1898131370544434,-0.5052947402000427,3.1297035217285156]},"gpu":{"r":[0.2694501402378082,0.5239463028907776,0.45806275033950805,0.576784866809845],"c":[1.1633254289627075,-0.8784052729606628,1.909982681274414]},"fansA":{"r":[0.5899750413894653,0.7444655475616455,0.25793908262252807,0.8213138160705566],"c":[3.590423345565796,-0.09440995007753372,2.18930983543396]},"fansB":{"r":[0.23218302154541015,0.6969894347190857,0.16776379668712615,0.8040890870094299],"c":[1.7242070436477661,-1.1768122911453247,1.0865873098373413]},"vidro":{"r":[0.1852529170513153,0.7678132829666138,0.11218119883537292,0.8543995795249939],"c":[3.0825002193450928,-2.1475002765655518,2.1999995708465576]},"cam":{"m":[[0.9009484052658081,0.43392616510391235,-2.9802322387695312e-08,-1.6599515676498413],[-0.09200534224510193,0.19102811813354492,0.9772632122039795,-1.5125746726989746],[0.42406007647514343,-0.8804636597633362,0.21203000843524933,-16.13836097717285],[-0.0,0.0,-0.0,1.0]],"f":1.5277777777777777,"asp":1.3333333333333333}};
const FIM=10,filme=$('.filme'),palco=$('.filme .palco'),atos=$$('.filme .ato'),ficha=$$('.ficha li'),cv=$('#tela');
const gl=parado?null:cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
let W=0,H=0,t=0,alvo=0,sujo=true,vis=true,ligado=0;const suja=()=>{sujo=true};
const X={},PASTA='i/'+(toque||Math.min(innerWidth,innerHeight)<700?'pcm':'pc')+'/';
let P1,P2,q;
const VS=`#version 300 es
in vec2 a;out vec2 p;void main(){p=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D s0,s1,d0,d1,la,lb,lc,ld,le,lf;uniform vec4 V,R;uniform vec2 F;uniform float m,dz,sala,on,tp,TX;uniform vec3 c0,c1_,c2_,c3_,c4_,c5_;
vec3 li(vec3 c){return pow(c,vec3(2.2));}
vec3 passe(sampler2D s,vec2 u,vec3 c){float v=texture(s,u).r,b=textureLod(s,u,4.5).r;float l=pow(v,2.2)*1.9+pow(b,2.2)*.55;return c*l+vec3(smoothstep(.80,1.,v)*.55);}
void main(){vec2 u=V.xy+vec2(p.x,1.-p.y)*V.zw;vec2 e=clamp(u,.002,.998);
vec2 fo=max(-u,u-1.);float lo=0.,fz=smoothstep(-.02,.34,max(fo.x,fo.y));vec3 A=mix(textureLod(s0,e,max(lo,log2(max(1.,V.z*float(textureSize(s0,0).x)/TX)))).rgb,textureLod(s1,e,max(lo,log2(max(1.,V.z*float(textureSize(s1,0).x)/TX)))).rgb,m);
A=mix(A,vec3(.855,.863,.875),fz);if(dz>0.){vec2 d=(u-R.xy)/R.zw;vec2 g=smoothstep(vec2(0.),vec2(.05),d)*smoothstep(vec2(0.),vec2(.05),1.-d);float k=g.x*g.y*dz;if(k>0.)A=mix(A,mix(texture(d0,d).rgb,texture(d1,d).rgb,m),k);}
vec3 c=li(A)*sala*mix(vec3(.5,.55,1.1),vec3(1.),smoothstep(.0,.6,sala));
if(on>0.){vec2 w=clamp(u,0.,1.);vec3 L=passe(la,w,c0)+passe(lb,w,c1_)+passe(lc,w,c2_)+passe(ld,w,c3_)*1.1+passe(le,w,c4_)*.9+li(vec3(texture(lf,w).r))*c5_*.62;L=1.-exp(-L*1.25*on);c=c+L-c*L;}
c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+tp,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;o=vec4(c,1.);}`;
const VP=`#version 300 es
in vec2 a;uniform vec4 Q;out vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);vec2 c=mix(Q.xy,Q.zw,p);gl_Position=vec4(c.x*2.-1.,1.-c.y*2.,0.,1.);}`;
const FP=`#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D s;uniform float al,sb,sala;void main(){if(sb>0.){vec2 q=(p-.5)*1.36+.5;float a=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 k=q+vec2(i,j)*.045;vec2 g=smoothstep(vec2(-.03),vec2(.03),k)*smoothstep(vec2(-.03),vec2(.03),1.-k);a+=textureLod(s,k,sb).a*g.x*g.y;}a/=25.;o=vec4(vec3(.04,.05,.1)*a*al,a*al);}else{vec4 c=texture(s,p);o=vec4(c.rgb*sala*al,c.a*al);}}`;
function prog(v,f){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
function tex(n,cinza){return new Promise(ok=>{const i=new Image();i.decoding='async';i.onload=async()=>{try{await i.decode()}catch{}const x=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n[0]=='p');gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 if(cinza)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,i);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);X[n]=x;suja();ok()};i.onerror=ok;i.src=PASTA+n+'.webp'})}
async function carrega(){await tex('s0');for(const l of[['s1','p_placa'],['d1','p_cpu','d2'],['p_ram','d3','p_ssd','d4'],['p_cooler','d5','s5'],['p_gpu','s6','p_fansA','p_fansB'],['s7','p_vidro','s8']])await Promise.all(l.map(n=>tex(n)));await Promise.all(['lA','lA1','lA2','lB','lC','lD'].map(n=>tex(n,1)))}
// etapa -> foto larga; a primeira já carregada para trás serve de reserva
const LARGA=['s0','s1','s1','s1','s1','s5','s6','s7','s8'];
const pega=k=>{for(let i=k;i>=0;i--)if(X[LARGA[i]])return X[LARGA[i]];return X.s0},perto=k=>{for(let i=Math.min(5,Math.max(1,k));i>0;i--)if(X['d'+i])return X['d'+i];return null};
const PEC=[null,{n:'placa',y:-2.6,d:[3,0,3.4]},{n:'cpu',y:-1.5,d:[-.6,0,2.4]},{n:'ram',y:-1.7,d:[.5,0,2.6]},{n:'ssd',y:-1.5,d:[-2.2,0,-.8]},{n:'cooler',y:-1.45,d:[.9,0,2.9]},{n:'gpu',y:-2.6,d:[-3.4,0,-2.2]},{n:'fansA',y:-2.8,d:[4.5,0,0]},{n:'vidro',y:-.25,d:[0,0,6]}],PB={n:'fansB',y:-2.8,d:[-2,0,-4]};
const cam=(v)=>{const M=INFO.cam.m,r=[0,1,2].map(i=>M[i][0]*v[0]+M[i][1]*v[1]+M[i][2]*v[2]+M[i][3]);return[.5+r[0]/-r[2]*INFO.cam.f,.5-r[1]/-r[2]*INFO.cam.f*INFO.cam.asp,-r[2]]};
function mede(){const w=palco.clientWidth,h=palco.clientHeight;if(!w||(toque&&w==W&&Math.abs(h-H)<160))return;W=w;H=h;const d=Math.min(devicePixelRatio||1,2,Math.sqrt((toque?1.9e6:3.2e6)/(w*h)))*qual;cv.width=w*d;cv.height=h*d;suja()}
let qual=1,Ix=0,Iy=0,mx=0,my=0;
function vista(){ // x0,y0,largura,altura em frações da foto
 const va=W/H,alto=va<1,ia=INFO.cam.asp,z=suave(1.2,1.72,t)*(1-suave(5.28,5.8,t)),fim=suave(8.6,9.4,t),res=1+.035*Math.sin(lim(t,0,1)*1.57);
 const L=alto?[.68,.49,.52,.5,.335]:[Math.max(1.30,.97/ia*va),.49,.515,.69,.5],Z=alto?[.335,.435,.325,.5,.34]:[Math.max(.43,.33/ia*va),.44,.322,.715,.47];
 const w=mix(L[0]*(alto?1:mix(1,.93,fim))/res,Z[0],z),cx=mix(L[1],Z[1],z),cy=mix(L[2],Z[2],z),ax=mix(L[3],Z[3],z),ay=mix(L[4],Z[4],z),h=w*ia/va;
 return[cx-ax*w+Ix*w*.006,cy-ay*h+Iy*h*.006,w,h,z]}
function voa(o,k,V,al){const i=INFO[o.n],x=X['p_'+o.n];if(!i||!x||k<=0)return;
 const a=1-Math.pow(1-lim(k/.72),3),b=suave(.58,1,k),D=1-a,Y=o.y*(1-b),c=i.c,p0=cam(c),p=cam([c[0]+o.d[0]*D,c[1]+Y,c[2]+o.d[2]*D]),s=p0[2]/p[2],[x0,x1,y0,y1]=i.r;
 const f=(u,v)=>[(p[0]+(u-p0[0])*s-V[0])/V[2],(p[1]+(v-p0[1])*s-V[1])/V[3]],A=f(x0,1-y1),B=f(x1,1-y0);if(B[0]<-.3||A[0]>1.3||B[1]<-.3||A[1]>1.3)return;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(P2.u.s,0);gl.uniform1f(P2.u.sala,1);
 const u=(1-b)*.05;if(u>.002&&o.n!='vidro'){const dx=u*.5*W/Math.max(W,H),dy=u;gl.uniform1f(P2.u.sb,3.5);gl.uniform1f(P2.u.al,.30*al*suave(0,.5,k));const ex=(B[0]-A[0])*.18,ey=(B[1]-A[1])*.18;gl.uniform4f(P2.u.Q,A[0]+dx-ex,A[1]+dy-ey,B[0]+dx+ex,B[1]+dy+ey);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.uniform1f(P2.u.sb,0);gl.uniform1f(P2.u.al,al);gl.uniform4f(P2.u.Q,A[0],A[1],B[0],B[1]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function liga(u,i,x){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u,i)}
function pinta(ag){if(!X.s0)return;const V=vista(),k=Math.min(8,Math.ceil(t-1e-4-.0)),e=lim(Math.floor(t+.02),0,8),prox=Math.min(8,e+1);
 // a peça prox chega entre prox-.62 e prox; no fim do voo a foto da etapa toma o lugar dela
 const v=lim((t-(prox-.62))/.6),m=e<8?suave(.90,1,v):0,on=ligado,sala=mix(1,.012,suave(8.62,8.95,t));
 gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.useProgram(P1.p);const u=P1.u;
 liga(u.s0,0,pega(e));liga(u.s1,1,pega(prox));const d0=perto(e),d1=perto(prox);liga(u.d0,2,d0||X.s0);liga(u.d1,3,d1||X.s0);
 const luzes=X.lA&&X.lA1&&X.lA2&&X.lB&&X.lC&&X.lD;['lA','lA1','lA2','lB','lC','lD'].forEach((n,i)=>liga(u[['la','lb','lc','ld','le','lf'][i]],4+i,X[n]||X.s0));
 gl.uniform4f(u.V,V[0],V[1],V[2],V[3]);gl.uniform4f(u.R,.20,.10,.44,.44);gl.uniform1f(u.m,m);gl.uniform1f(u.TX,cv.width);gl.uniform1f(u.dz,d0&&e>=1&&e<=5&&prox>=1?(e==5&&m>0?1-m:1)*suave(.12,.4,V[4]+(e>=1&&e<=5?0:-1)):0);gl.uniform1f(u.sala,sala);gl.uniform1f(u.on,luzes?on:0);gl.uniform1f(u.tp,ag%7);
 for(let i=0;i<3;i++){A1[i]+=(C1[i]-A1[i])*.12;A2[i]+=(C2[i]-A2[i])*.12}
 const cor=(f,g)=>{const s=.5+.5*Math.sin(ag*1.15+f);return[0,1,2].map(i=>mix(A1[i],A2[i],s)*g)};
 gl.uniform3fv(u.c0,cor(0,1));gl.uniform3fv(u.c1_,cor(1.3,1));gl.uniform3fv(u.c2_,cor(2.6,1));gl.uniform3fv(u.c3_,cor(3.6,1));gl.uniform3fv(u.c4_,cor(5,1));gl.uniform3fv(u.c5_,cor(1.9,1));
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 if(e<8&&v>0&&m<1){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P2.p);if(prox==7)voa(PB,v,V,1-m);voa(PEC[prox],v,V,1-m)}}
let ant=0,soma=0,nq=0,atoV=-2,noiteV=null;
function texto(){let n=t<.34?0:-1;for(let i=1;i<=8;i++)if(t>i-.52&&t<=i+.40)n=i;if(t>8.40&&t<8.75)n=-1;if(t>=8.95)n=9;
 if(n!=atoV){atoV=n;atos.forEach((e,i)=>{e.classList.toggle('on',i==n);e.classList.toggle('foi',n<0?i<t:i<n)})}
 const e=Math.floor(t+.06);ficha.forEach((l,i)=>l.classList.toggle('ok',i<e));$('.ficha').classList.toggle('fora',t<.45||t>8.7);
 const zo=t>1.4&&t<5.6;palco.classList.toggle('zo',zo);topo.classList.toggle('zo',zo&&vis&&filme.getBoundingClientRect().bottom>90);const nt=t>8.72;if(nt!==noiteV){noiteV=nt;palco.classList.toggle('nt',nt);filme.dataset.tom=nt?'escuro':'claro';tom()}}
function quadroFilme(ag,dt){const r=filme.getBoundingClientRect();vis=r.bottom>0&&r.top<innerHeight;alvo=lim(-r.top/(r.height-H))*FIM;if(!vis){t=alvo;return}
 const a=t;t+=(alvo-t)*(1-Math.exp(-dt*(toque?13:7)));if(Math.abs(alvo-t)<4e-4)t=alvo;Ix+=(mx-Ix)*.05;Iy+=(my-Iy)*.05;
 const al=t>8.78?1:0;if(al!=ligado){ // acende com duas piscadas, como fita de LED
  tl=al?tl+dt:0;ligado=al?(tl>.62?lim((tl-.62)/.5+.55):tl>.42&&tl<.5?.5:tl>.16&&tl<.24?.75:.04):lim(ligado-dt*4);if(al&&tl>1.2)ligado=1;sujo=true}else if(!al)tl=0;
 texto();const mexe=a!=t||sujo||ligado>0||Math.abs(mx-Ix)>.004;if(mexe){sujo=false;pinta(ag);
  if(!document.hidden&&dt<.2){soma+=dt;if(++nq==60){if(soma/60>.026&&qual>.55){qual*=.82;W=0;mede()}soma=nq=0}}}}
let tl=0;

/* ---------- topo muda de cor conforme a seção ---------- */
const topo=$('.topo'),secs=$$('[data-tom]');let ys=0;
function tom(){const s=secs.find(s=>{const r=s.getBoundingClientRect();return r.top<=36&&r.bottom>36});if(s)topo.classList.toggle('esc',s.dataset.tom=='escuro')}
addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-ys)>8){topo.classList.toggle('some',y>ys&&y>innerHeight*.5&&!(y<filme.offsetHeight-innerHeight));ys=y}tom()},{passive:true});
$$('.int').forEach(b=>b.onclick=()=>{const s=b.closest('.cena'),d=s.classList.toggle('dia');$('.foto',s).classList.toggle('noite',!d);b.textContent=d?'Apagar a sala':'Acender a sala';if(!(innerWidth<innerHeight)){s.dataset.tom=d?'claro':'escuro';tom()}});

/* ---------- 2 em 1 ---------- */
const solta=$('.solta'),sf=$('.foto',solta),[sDia,sBase]=$$('.foto>img',solta),sN=$('.foto>i',solta),tab=$('.tablet'),visor=$('.vis'),stx=$('.tx',solta);let ps=-1,pv=0,tomS='escuro';
function hora(){const d=new Date();$('.vis b').textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});$('.vis span').textContent=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}hora();setInterval(hora,20000);
function quadroSolta(dt){const r=solta.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const a=lim(-r.top/(r.height-innerHeight));pv+=(a-pv)*(parado?1:1-Math.exp(-dt*9));if(Math.abs(pv-ps)<2e-4)return;ps=pv;const p=pv,al=innerWidth<innerHeight;
 const d=suave(.10,.30,p),s=suave(.34,.84,p),on=p>.32?1:0,b=lim(s*3.2);sN.style.opacity=1-d;sDia.style.opacity=lim(d*2.5);sf.style.background=`rgb(${mix(5,203,d)|0},${mix(8,209,d)|0},${mix(16,216,d)|0})`;sBase.style.opacity=on;tab.style.opacity=on;visor.style.opacity=suave(.46,.62,p);
 tab.style.transform=al?`translate(0,${-7*s-9*Math.sin(b*1.57)*(1-s*.4)}%) scale(${mix(1,.92,s)}) rotate(${-6*suave(.5,.9,p)}deg)`:`translate(${4*s}%,${-26*Math.sin(b*1.57)-9*s}%) scale(${mix(1,1.09,s)}) rotate(${-7*suave(.45,.9,p)}deg)`;tab.style.filter=on&&s>.02?`drop-shadow(0 ${40*s}px ${46*s}px #10122b${Math.round(90*Math.min(1,s*2)).toString(16).padStart(2,'0')})`:'none';
 const cor=Math.round(mix(243,16,suave(.4,.6,d)));stx.style.setProperty('--tx',`rgb(${cor},${cor+1},${Math.min(255,cor+20)})`);const tm=d>.5?'claro':'escuro';if(tm!=tomS||solta.dataset.tom!=tm){tomS=solta.dataset.tom=tm;tom()}}

/* ---------- preços ---------- */
[['PC gamer','Ryzen 5 5600G, GTX 1650, 8 GB, 1 TB NVMe','2.900'],['Notebook Dell i5 de 13ª geração','8 GB, SSD de 256 GB, teclado iluminado, com carregador','2.899'],['Dell 2 em 1, vira tablet','Touch, i5 de 8ª geração, 8 GB, SSD de 256 GB','1.699'],['Dell Latitude 7490','Linha corporativa','1.499'],['Xbox One com 2 controles','Fonte nova na caixa, jogos não inclusos','1.000']].forEach(([n,d,p])=>{const l=document.createElement('li');l.innerHTML=`<a href="#"><h3>${n}</h3><span>${d}</span><b class="pr">R$ ${p}</b></a>`;$('a',l).dataset.zap=`Olá, CEV Tech! Tenho interesse: ${n}, R$ ${p}. Ainda está disponível?`;$('#lista').append(l)});

/* ---------- jogo do drift ---------- */
const jc=$('#jogo'),g=jc.getContext('2d'),placar=$('#placar'),capE=$('.c0'),capD=$('.c1'),pg=$('.pega'),bc=$('#conserta'),realP=$('#real');
const J={x:600,y:375,vx:0,vy:0,rastro:[],b:[],t:0,corre:false,fim:false,ok:false,tempos:[0,0]},S={x:0,y:0,seg:false},tecla={},PONTOS=[[190,150],[980,170],[1050,560],[600,620],[170,590],[600,150]];let padOn=false,msgD='Meu controle está com drift no analógico.';
const seg=n=>n.toFixed(1).replace('.',',')+' s';
function novo(){Object.assign(J,{x:600,y:375,vx:0,vy:0,rastro:[],t:0,corre:false,fim:false,b:PONTOS.map(p=>({p,ok:0}))})}novo();
const diz=s=>{if(placar.textContent!=s)placar.textContent=s};
function arrasta(e){const r=pg.getBoundingClientRect(),R=Math.max(44,r.width*.55);let x=(e.clientX-S.ox)/R,y=(e.clientY-S.oy)/R,m=Math.hypot(x,y);if(m>1){x/=m;y/=m}S.x=x;S.y=y}
pg.addEventListener('pointerdown',e=>{S.seg=true;S.ox=e.clientX;S.oy=e.clientY;pg.setPointerCapture(e.pointerId);pg.classList.add('ja');comeca()});pg.addEventListener('pointermove',e=>S.seg&&arrasta(e));['pointerup','pointercancel','lostpointercapture'].forEach(n=>pg.addEventListener(n,()=>{S.seg=false;S.x=S.y=0}));
jc.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){e.preventDefault();tecla[e.key]=1;comeca()}});jc.addEventListener('keyup',e=>{delete tecla[e.key]});jc.addEventListener('blur',()=>{for(const k in tecla)delete tecla[k]});
function comeca(){if(J.fim)novo();if(!J.corre){J.corre=true;diz(J.ok?'Agora ele obedece. Pegue as seis.':'Repare: quando você solta, ele continua andando.')}}
bc.onclick=()=>{if(J.ok&&J.fim){zap('Olá, CEV Tech! '+msgD+' Quanto fica o conserto?');return}if(J.ok){J.ok=false;bc.textContent='Consertar o analógico'}else{J.ok=true;bc.textContent='Estragar de novo'}novo();diz(J.ok?'Consertado. Arraste o analógico e sinta a diferença.':'Com drift outra vez. Arraste o analógico.')};
const pad=()=>[...(navigator.getGamepads?.()||[])].find(Boolean);
$('#testar').onclick=()=>{padOn=true;realP.hidden=false;realP.textContent=pad()?'Controle encontrado. Solte os analógicos e olhe os números.':'Ligue o seu controle por cabo ou Bluetooth e aperte qualquer botão dele.'};
let repo=0,ult=0,calado='';
function quadroJogo(ag,dt){const r=$('#drift').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 let ix=S.x,iy=S.y,rx=0,ry=0;if(tecla.ArrowLeft)ix=-1;if(tecla.ArrowRight)ix=1;if(tecla.ArrowUp)iy=-1;if(tecla.ArrowDown)iy=1;
 const c=padOn&&pad();if(c){const a=c.axes,m=[Math.hypot(a[0]||0,a[1]||0),Math.hypot(a[2]||0,a[3]||0)];rx=a[2]||0;ry=a[3]||0;if(Math.hypot(a[0],a[1])>.02){ix=a[0];iy=a[1];if(m[0]>.35)comeca()}
  const mm=Math.max(...m);if(mm<.6){repo+=dt}else repo=0;if(repo>2&&ag-ult>.5){ult=ag;const f=x=>x.toFixed(2).replace('.',',');const s=`Parado, o seu controle marca ${f(m[0])} na esquerda e ${f(m[1])} na direita. `+(mm>.1?'Tem folga: sinal de analógico gasto.':'Está perto do centro, que é 0,00.');if(s!=calado){realP.textContent=calado=s;msgD=`Testei meu controle no site. Parado, ele marca ${f(m[0])} no analógico esquerdo e ${f(m[1])} no direito.`}}}
 const dx=J.ok||c?0:.43+Math.sin(ag*1.7)*.10+Math.sin(ag*4.3)*.04,dy=J.ok||c?0:-.23+Math.cos(ag*1.3)*.12,sx=lim(ix*.92+dx,-1.15,1.15),sy=lim(iy*.92+dy,-1.15,1.15);
 const k=1-Math.exp(-dt*22);J.cx=(J.cx||0)+(sx-(J.cx||0))*k;J.cy=(J.cy||0)+(sy-(J.cy||0))*k;const mv=(e,x,y)=>e.style.transform=`translate(${x*21}%,${y*21}%) scale(${1-Math.abs(x)*.05},${1-Math.abs(y)*.05})`;mv(capE,J.cx,J.cy);mv(capD,rx,ry);
 if(!J.fim){const ac=J.corre?2300:J.ok?0:420;J.vx+=(sx*ac-J.vx*3.6)*dt;J.vy+=(sy*ac-J.vy*3.6)*dt;J.x+=J.vx*dt;J.y+=J.vy*dt;if(J.x<34||J.x>1166){J.vx*=-.4;J.x=lim(J.x,34,1166)}if(J.y<34||J.y>716){J.vy*=-.4;J.y=lim(J.y,34,716)}
  if(J.corre){J.t+=dt;J.b.forEach(b=>{if(!b.ok&&Math.hypot(b.p[0]-J.x,b.p[1]-J.y)<62)b.ok=ag});const n=J.b.filter(b=>b.ok).length;if(n==6){J.fim=true;J.corre=false;J.tempos[+J.ok]=J.t;const[a,b]=J.tempos;diz(J.ok?`Seis em ${seg(b)}.`+(a?` Com drift, você levou ${seg(a)}.`:'')+' Na bancada, o seu controle volta a ficar assim.':`Seis em ${seg(a)}, brigando com o controle. Conserte e tente de novo.`);if(J.ok)bc.textContent='Pedir o conserto'}else if(n)diz(`${n} de 6 em ${seg(J.t)}`)}}
 J.rastro.push([J.x,J.y]);if(J.rastro.length>46)J.rastro.shift();
 const[a,b]=[LUZ[luz][1],LUZ[luz][2]];g.globalCompositeOperation='source-over';g.fillStyle='#0a0c1c';g.fillRect(0,0,1200,750);g.fillStyle='#ffffff1c';for(let x=30;x<1200;x+=60)for(let y=15;y<750;y+=60)g.fillRect(x-1.5,y-1.5,3,3);
 J.b.forEach((o,i)=>{const[x,y]=o.p;if(o.ok){const u=lim((ag-o.ok)/.6);if(u<1){g.globalAlpha=1-u;g.strokeStyle=a;g.lineWidth=6;g.beginPath();g.arc(x,y,30+u*90,0,7);g.stroke();g.globalAlpha=1}return}const p=1+Math.sin(ag*3+i)*.07;g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(x,y,26*p,0,7);g.stroke();g.fillStyle=b;g.beginPath();g.arc(x,y,13*p,0,7);g.fill()});
 g.globalCompositeOperation='lighter';J.rastro.forEach(([x,y],i)=>{const u=i/J.rastro.length;g.globalAlpha=u*u*.5;g.fillStyle=u>.5?a:b;g.beginPath();g.arc(x,y,5+u*20,0,7);g.fill()});g.globalAlpha=1;const h=g.createRadialGradient(J.x,J.y,4,J.x,J.y,110);h.addColorStop(0,'#fff');h.addColorStop(.2,a);h.addColorStop(1,'#0000');g.fillStyle=h;g.beginPath();g.arc(J.x,J.y,110,0,7);g.fill()}

/* ---------- limpeza ---------- */
const po=$('#po'),pc=po.getContext('2d',{willReadFrequently:true}),vo=$('#voa'),vc=vo.getContext('2d'),ptx=$('#ptx'),gira=$('.gira');let sujeira=null,gr=[],ultP=null,limpo=false,cont=0;
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();sujeira=new Image();sujeira.onload=()=>pc.drawImage(sujeira,0,0,1599,896);sujeira.src='i/fan-sujo.webp'}},{rootMargin:'900px'}).observe($('#limpeza'));
function esfrega(x,y,R=92){pc.globalCompositeOperation='destination-out';const p=ultP||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-p[0],y-p[1])/26));for(let i=1;i<=n;i++){const a=mix(p[0],x,i/n),b=mix(p[1],y,i/n),q=pc.createRadialGradient(a,b,R*.35,a,b,R);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');pc.fillStyle=q;pc.beginPath();pc.arc(a,b,R,0,7);pc.fill()}
 const vx=x-p[0],vy=y-p[1];if(!parado&&Math.hypot(x-800,y-450)<470)for(let i=0;i<4&&gr.length<240;i++)gr.push({x:x+(Math.random()-.5)*90,y:y+(Math.random()-.5)*90,vx:vx*5+(Math.random()-.5)*160,vy:vy*5-60-Math.random()*120,v:1,r:1.5+Math.random()*4});ultP=[x,y];if(++cont%9==0)confere()}
function confere(){if(limpo)return;const d=pc.getImageData(430,80,740,740).data;let s=0,n=0;for(let y=8;y<740;y+=26)for(let x=8;x<740;x+=26){if(Math.hypot(x-370,y-370)>365)continue;n++;s+=d[(y*740+x)*4+3]<90}const f=s/n;if(f>.8)acaba();else if(f>.12)ptx.textContent=`${Math.round(f*100)}% limpo. Continue, ainda tem poeira nas pás.`}
function acaba(){if(limpo)return;limpo=true;po.style.transition='opacity .7s';po.style.opacity=0;po.style.pointerEvents='none';setTimeout(()=>{gira.hidden=false},500);ptx.textContent='Pronto, voltou a girar livre. Na loja, a limpeza é feita por dentro, com o aparelho aberto.';$('#tudo').textContent='Sujar de novo'}
$('#tudo').onclick=()=>{if(limpo){limpo=false;gira.hidden=true;pc.globalCompositeOperation='source-over';pc.clearRect(0,0,1599,896);pc.drawImage(sujeira,0,0,1599,896);po.style.opacity=1;po.style.pointerEvents='';ptx.textContent='Passe o dedo ou o mouse na ventoinha.';$('#tudo').textContent='Limpar tudo';return}let a=0;const p=()=>{a+=.42;const r=a*10;ultP=null;for(let i=0;i<2;i++)esfrega(800+Math.cos(a+i*3.14)*r*1.5,450+Math.sin(a+i*3.14)*r*1.5,120);if(r*1.5<440)requestAnimationFrame(p);else acaba()};parado?acaba():p()};
const ppo=e=>{const r=po.getBoundingClientRect();return[(e.clientX-r.left)/r.width*1599,(e.clientY-r.top)/r.height*896]};
po.addEventListener('pointerdown',e=>{ultP=null;esfrega(...ppo(e))});po.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'||e.buttons)esfrega(...ppo(e))});po.addEventListener('pointerleave',()=>ultP=null);
let vz=true;function quadroPo(dt){if(!gr.length){if(!vz){vc.clearRect(0,0,1000,560);vz=true}return}vz=false;vc.clearRect(0,0,1000,560);const k=1000/1599;gr=gr.filter(p=>(p.v-=dt*1.1)>0);for(const p of gr){p.vx*=.96;p.vy=p.vy*.96+190*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;vc.globalAlpha=p.v*.8;vc.fillStyle='#8f877c';vc.beginPath();vc.arc(p.x*k,p.y*k,p.r,0,7);vc.fill()}vc.globalAlpha=1}

/* ---------- acessórios ---------- */
const IT={controle:['Controle',200,185,595,475],headset:['Headset',650,115,995,510],mouse:['Mouse',1100,165,1310,495],fone:['Fone sem fio',290,550,515,765],carregador:['Carregador',715,575,910,775],cabo:['Cabo',1060,545,1385,785]},qi=$('#itens');
for(const k in IT){const[n,a,b,c,d]=IT[k],e=document.createElement('button'),k2=1599/850,oy=(896-850)/2;e.type='button';e.setAttribute('aria-pressed','false');e.style.cssText=`left:${a/15.99}%;top:${(b-oy)/8.5}%;width:${(c-a)/15.99}%;height:${(d-b)/8.5}%`;e.innerHTML=`<img src="i/it-${k}.webp" alt="" loading="lazy"><b>${n}</b>`;e.onclick=()=>{e.setAttribute('aria-pressed',e.getAttribute('aria-pressed')!='true');const s=$$('#itens [aria-pressed=true]').length;$('#encomenda').textContent=s?`Perguntar o preço de ${s} ${s>1?'itens':'item'}`:'Perguntar o preço'};qi.append(e)}
$('#encomenda').onclick=()=>{const s=$$('#itens [aria-pressed=true] b').map(b=>b.textContent.toLowerCase());zap('Olá, CEV Tech! Quero encomendar '+(s.length?s.join(', ').replace(/, ([^,]*)$/,' e $1'):'um acessório')+'. Qual o preço?')};

/* ---------- orçamento ---------- */
const DF={Notebook:['Tela quebrada','Lento','Esquentando','Não liga','Bateria acaba rápido'],PC:['Não liga','Travando','Esquentando','Limpeza','Formatação'],Console:['Não liga','Desliga sozinho','Muito barulho','Não lê o jogo','Limpeza preventiva'],Controle:['Drift no analógico','Botão falhando','Não carrega'],Celular:['Tela quebrada','Molhou','Não carrega','Bateria acaba rápido']};
const f=$('#f');function op(c,n,v,m){const l=document.createElement('label');l.innerHTML=`<input type="radio" name="${n}" value="${v}" ${m?'checked':''}><span>${v}</span>`;c.append(l);return $('input',l)}
function defs(a,d){$('#od').replaceChildren();DF[a].forEach((v,i)=>op($('#od'),'Defeito',v,d?v==d:!i));monta()}
function monta(){const d=Object.fromEntries(new FormData(f)),q=(d.Defeito||'').toLowerCase(),ap={Notebook:'um notebook',PC:'um PC',Console:'um console',Controle:'um controle',Celular:'um celular'}[d.Aparelho]||'';const m=`Olá, CEV Tech!${d.Nome?.trim()?' Aqui é '+d.Nome.trim()+'.':''} Tenho ${ap}${d.Modelo?.trim()?' ('+d.Modelo.trim()+')':''} para conserto.\nO problema: ${q}.\nQuanto fica e quando posso levar?`;$('#msg').textContent=m;return[m,d]}
Object.keys(DF).forEach((a,i)=>op($('#oa'),'Aparelho',a,!i).onchange=()=>defs(a));defs('Notebook');f.addEventListener('input',monta);
f.addEventListener('submit',e=>{e.preventDefault();const[m,d]=monta();guarda({nome:d.Nome.trim(),assunto:[d.Aparelho,d.Modelo?.trim(),d.Defeito].filter(Boolean).join(' · ')});zap(m)});
$$('[data-a]').forEach(b=>b.addEventListener('click',()=>{$$('#oa input').forEach(i=>i.checked=i.value==b.dataset.a);defs(b.dataset.a,b.dataset.d)}));

/* ---------- laço ---------- */
const zoom=$$('.cena .foto');
function quadro(a){const ag=a/1000,dt=Math.min(.05,ag-ant||.016);ant=ag;if(gl)quadroFilme(ag,dt);quadroSolta(dt);quadroJogo(ag,dt);quadroPo(dt);
 if(!parado)for(const z of zoom){const r=z.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const p=lim((innerHeight-r.top)/(innerHeight+r.height));z.style.setProperty('--z',mix(+z.dataset.p+.05,1.0,p).toFixed(4))}
 requestAnimationFrame(quadro)}
if(gl){P1=prog(VS,FS);P2=prog(VP,FP);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 mede();new ResizeObserver(mede).observe(palco);carrega();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.hash||raiz.classList.add('parado')});if(!toque)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true})}
else{raiz.classList.add('parado');palco.classList.add('nt');filme.dataset.tom='escuro';atos[9].classList.add('on');const h=$('h2',atos[9]);h.textContent='CEV Tech';h.setAttribute('aria-level',1)}
tom();requestAnimationFrame(quadro);
window.CEV={ir:x=>{scrollTo({top:filme.offsetTop+x/FIM*(filme.offsetHeight-H),behavior:'instant'});t=x;if(x>8.8){tl=9;ligado=1}suja()},J,S};
})();
