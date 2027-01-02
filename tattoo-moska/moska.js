// Cartão da Tattoo Moska. cartaoMoska({nome, premio, meta, pontos, novo, qr}) devolve o HTML do cartão.
// Só a caveira da logo: começa no decalque roxo e cada sessão tatua mais um pedaço dela.
const cartaoMoska=(()=>{
const e=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const Y0=84,Y1=735,az=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
let n=0;
// beirada do que já foi tatuado: riscos soltos de sombreamento, não uma linha reta
const borda=y=>{let d='';for(let x=940,i=0;x>=30;x-=13,i++)d+=`L${x} ${(y+(i%2?-4-az(i+y)*16:6+az(i+y)*26)).toFixed(1)}`;return d};
const feito=(k,m)=>k<=0?'':k>=m?'M30 50H970V790H30Z':`M30 50H940${borda(Y0+(Y1-Y0)*k/m)}Z`;
const vaivem=(a,b)=>{let d='M110 '+(a-10).toFixed(0);const q=Math.max(5,Math.round((b-a)/11)|1);for(let i=0;i<=q*2;i++)d+=`L${i%2?890:90} ${(a-10+(b-a+34)*i/(q*2)).toFixed(0)}`;return d};
return({nome,premio,meta,pontos,novo=0,qr='',parada=0})=>{
const u='mk'+ ++n,p=Math.min(pontos,meta),de=novo?Math.max(0,p-novo):p,y=k=>Y0+(Y1-Y0)*k/meta,T=String(premio).toUpperCase(),tam=Math.min(140,820/(T.length*.55)),z=novo?vaivem(y(de),y(p)):'';
const passo=(860-(meta-1)*10)/meta,tr=Array.from({length:meta},(_,i)=>`<rect class="${i<p?'ok':''}${i>=de&&i<p?' nv':''}" x="${(70+i*(passo+10)).toFixed(1)}" y="1362" width="${passo.toFixed(1)}" height="12" rx="2"/>`).join('');
return`<article class="moska${p>=meta?' cheio':''}${novo?' agora':''}" aria-label="Cartão fidelidade da Tattoo Moska: ${p} de ${meta} sessões. Prêmio: ${e(premio)}">
<svg viewBox="0 0 1000 1500" aria-hidden="true"><defs><filter id="${u}f" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter>
<linearGradient id="${u}g" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#c98a1e"/><stop offset=".28" stop-color="#ffe596"/><stop offset=".5" stop-color="#d1942a"/><stop offset=".74" stop-color="#fff0b8"/><stop offset="1" stop-color="#b87a17"/></linearGradient>
<linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#080706" stop-opacity="0"/><stop offset=".62" stop-color="#080706" stop-opacity=".93"/><stop offset="1" stop-color="#080706"/></linearGradient>
<mask id="${u}m" maskUnits="userSpaceOnUse" x="30" y="50" width="940" height="740"><g filter="url(#${u}f)" fill="#fff"><path d="${feito(de,meta)}"/>${novo?`<path class="todo" d="${feito(p,meta)}"/><path class="risco" pathLength="1" d="${z}" fill="none" stroke="#fff" stroke-width="24" stroke-linejoin="round"/>`:''}</g></mask></defs>
<radialGradient id="${u}r" cx=".5" cy=".27" r=".62"><stop stop-color="#5f4d2b"/><stop offset=".5" stop-color="#2a2113" stop-opacity=".92"/><stop offset="1" stop-color="#0a0908" stop-opacity=".82"/></radialGradient>
<image href="/i/p-fumaca.webp" width="1000" height="1500" preserveAspectRatio="xMidYMid slice"/><rect width="1000" height="1500" fill="url(#${u}r)"/>
<image href="/i/p-decalque.webp" x="52" y="64" width="860" height="692"/><image href="/i/p-caveira.webp" x="52" y="64" width="860" height="692" mask="url(#${u}m)"/>
<image href="/i/letras.webp" x="50" y="668" width="900" height="376.800"/>
<text class="pr" x="500" y="${(1180+tam*.36).toFixed(0)}" text-anchor="middle" font-family="Changa" font-size="${tam.toFixed(0)}" fill="url(#${u}g)" stroke="#080706" stroke-width="14" paint-order="stroke" stroke-linejoin="round">${e(T)}</text>
<rect y="1235" width="1000" height="265" fill="url(#${u}s)"/><g class="tr">${tr}</g>
${novo||parada?`<g class="maq" style="${novo?`offset-path:path('${z}')`:`transform:translate(${parada}px,${y(p)}px)`}"><image href="/i/maquina.webp" x="-52" y="-690" width="104" height="692" transform="rotate(32)"/></g>`:''}</svg>
<div class="pe-m"><span>${e(nome)}</span><span>${p} de ${meta} sessões</span></div>${qr?`<div class="qr">${qr}</div>`:''}</article>`}
})();
