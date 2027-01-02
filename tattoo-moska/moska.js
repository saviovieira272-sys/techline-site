// Cartão da Tattoo Moska. cartaoMoska({nome, premio, meta, pontos, novo, qr}) devolve o HTML do cartão.
// Cada sessão tatua um desenho: o decalque violeta vira gravura em ouro. O último é sempre a mosca; completo, o prêmio é tatuado também.
// Silhuetas de base: game-icons.net (Lorc, Delapouite e colaboradores), CC BY 3.0, redesenhadas em gravura.
const cartaoMoska=(()=>{
const e=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const RISCO='M6 20L30 4 6 44 58 2 8 70 84 6 12 92 98 18 30 98 98 46 54 98 98 72 80 99';
const AGULHA='<g class="agu"><path d="M0 0 2.200-9H3.800L5-26 9-27 15-52 27-49 21-24 24-22 8-8 6-9Z" transform="rotate(14)" fill="#f4f1ea" stroke="#0b0a09" stroke-width="1.800"/><path d="M10-28 15-51 27-48.500 21-24Z" transform="rotate(14)" fill="#26221c"/><path d="M13.500-41 14.600-46 25.600-43.500 24.400-38.500Z" transform="rotate(14)" fill="#e3b043"/></g>';
let n=0;
const des=(k,x,y,c,id)=>{const i=`<svg x="0" y="0" width="100" height="100" viewBox="${k%5*216} ${Math.floor(k/5)*216} 216 216">`,f=(s,o='')=>`<g class="${s}" ${o}>${i}<image href="/i/${s}.webp" width="1080" height="864"/></svg></g>`;
return`<g transform="translate(${x} ${y})">${c?f('on',c>1?`mask="url(#${id})"`:''):''}${c!==1?f('off',c>1?'style="--some:1"':''):''}${c>1?`<mask id="${id}" maskUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110"><path class="risco" pathLength="1" d="${RISCO}" fill="none" stroke="#fff" stroke-width="25" stroke-linejoin="round" stroke-linecap="round"/><rect class="resto" x="-5" y="-5" width="110" height="110" fill="#fff"/></mask>${AGULHA}`:''}</g>`};
function premioSvg(t,id){const T=t.toUpperCase(),tam=Math.min(56,322/(T.length*.53)),y=46+tam*.34,
x=(a,s='')=>`<text x="180" y="${y.toFixed(1)}" text-anchor="middle" font-family="Changa" font-size="${tam.toFixed(1)}" stroke-linejoin="round" ${a}>${e(T)}${s}</text>`;
return`<svg class="premio" viewBox="0 0 360 92" role="img" aria-label="Prêmio: ${e(t)}"><defs><pattern id="${id}o" patternUnits="userSpaceOnUse" width="360" height="92"><image href="/i/ouro.webp" width="360" height="92" preserveAspectRatio="none"/></pattern></defs>
<g class="dec">${x('fill="#0b0a09cc" stroke="#0b0a09" stroke-width="9"')}${x('fill="#9b86ff26" stroke="#a594ff" stroke-width="1.700"')}</g>
<g class="tat">${x('fill="#fff" stroke="#ece8e0" stroke-width="14"')}${x('fill="#0b0a09" stroke="#0b0a09" stroke-width="11"')}${x(`fill="url(#${id}o)" stroke="#ffe9a6" stroke-width="1"`)}</g></svg>`}
return({nome,premio,meta,pontos,novo=0,qr=''})=>{
const u='mk'+ ++n,p=Math.min(pontos,meta),col=meta<=5?meta:meta<=12?Math.ceil(meta/2):Math.ceil(meta/3),lin=Math.ceil(meta/col),P=112;let s='',ult='';
for(let i=0;i<meta;i++){const l=Math.floor(i/col),q=l===lin-1?meta-l*col:col,nv=novo&&i>=p-novo&&i<p,d=des(i===meta-1?19:i%19,i%col*P+6+(col-q)*P/2,l*P+6,i<p?nv?2:1:0,u+'_'+i);nv?ult+=d:s+=d}
return`<article class="moska${p>=meta?' cheio':''}${novo?' agora':''}" aria-label="Cartão fidelidade da Tattoo Moska: ${p} de ${meta} sessões"><img class="logo" src="/i/logo.webp" width="860" height="924" alt="Tattoo Moska">
<svg class="flash" viewBox="0 0 ${col*P} ${lin*P}" aria-hidden="true">${s}${ult}</svg>${premioSvg(premio,u)}<div class="pe-m"><span>${e(nome)}</span><span>${p} de ${meta} sessões</span></div>${qr?`<div class="qr">${qr}</div>`:''}</article>`}
})();
