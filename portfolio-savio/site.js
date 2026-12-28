{
const $ = s => document.querySelector(s);
const N = TRABALHOS.length, RAIZ = document.documentElement;
const lim = (x,a=0,b=1) => x<a?a:x>b?b:x;
const suave = (a,b,x) => { x = lim((x-a)/(b-a)); return x*x*(3-2*x) };
const mist = (a,b,t) => a+(b-a)*t;
const rgb = h => { const n = parseInt(h.length<5 ? h.slice(1).replace(/./g,'$&$&') : h.slice(1),16); return [n>>16,n>>8&255,n&255] };
const mundo = $('#mundo'), filme = $('.filme'), palco = $('.palco'), abre = $('#abre'), legendas = $('#legendas'), mapa = $('#mapa');
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
const estreito = () => innerWidth <= 820;

/* ---------- textos ---------- */
const legenda = (t,i) => {
  const d = document.createElement('div'); d.className = 'leg';
  const acao = t.assistir ? `<button class="botao" type="button" data-filme="${t.assistir}">${t.botao}</button>`
                          : `<a class="botao" href="${t.link}" target="_blank" rel="noopener">${t.botao||'Abrir o site'}</a>`;
  d.innerHTML = `<h2>${t.nome}</h2><p><small>${t.tipo}. ${t.onde}</small>${t.texto}</p>${acao}`;
  return d;
};
const fim = document.createElement('div'); fim.className = 'leg';
fim.innerHTML = '<h2>A próxima é a sua</h2><p>Esta tela ainda está vazia. Diga o nome do seu negócio e veja como ela começa.</p><a class="botao" href="#seu">Começar</a>';

/* ---------- telas de cada trabalho: x, y, largura, altura, arquivo ---------- */
function pecas(t, est){
  if (t.sua) return est ? [{x:0,y:0,w:390,h:780,sua:1,fone:1}] : [{x:0,y:0,w:1440,h:900,sua:1},{x:1500,y:0,w:450,h:900,sua:1,fone:1}];
  if (!t.pecas) return est ? [{x:0,y:0,w:390,h:780,v:t.id+'-m',alt:t.nome+' no celular',fone:1}]
    : [{x:0,y:0,w:1440,h:900,v:t.id+'-d',alt:t.nome+' no computador'},{x:1500,y:0,w:450,h:900,v:t.id+'-m',alt:t.nome+' no celular',fone:1}];
  const f = p => ({v:p.filme, i:p.arte, alt:p.alt});
  if (t.pecas[1].fone) return est ? [{x:0,y:0,w:390,h:693,...f(t.pecas[0])}]      // no celular, só o vídeo
    : t.pecas.map((p,i) => ({x:i?46+i*530:0,y:0,w:i?450:506,h:900,fone:p.fone,...f(p)}));
  return est ? t.pecas.map((p,i) => ({x:i%2*201,y:(i>>1)*268,w:189,h:252,...f(p)}))
             : t.pecas.map((p,i) => i ? {x:560+(i-1)*580,y:75,w:550,h:733,...f(p)} : {x:0,y:0,w:506,h:900,...f(p)});
}

let grupos = [], filmes = [], COLS = 3;
function monta(){
  const est = estreito(), lista = [...TRABALHOS, {sua:1}];
  const passoX = est ? 470 : 2230, passoY = est ? 900 : 1130;
  mundo.innerHTML = ''; filmes = [];
  grupos = lista.map((t,i) => {
    const lin = i/COLS|0, col = lin%2 ? COLS-1-i%COLS : i%COLS;       // vai e volta, como quem lê a parede andando
    const ps = pecas(t,est), w = Math.max(...ps.map(p=>p.x+p.w)), h = Math.max(...ps.map(p=>p.y+p.h));
    const ox = col*passoX + (passoX-w)/2 + (est?0:(lin%2?260:0)), oy = lin*passoY + (passoY-h)/2 + (est?(col%2?90:0):0);
    const telas = [];
    for (const p of ps){
      const d = document.createElement('div');
      d.className = 'tela' + (p.fone?' fone':'') + (p.sua?' sua':'');
      d.style.cssText = `left:${ox+p.x}px;top:${oy+p.y}px;width:${p.w}px;height:${p.h}px`;
      if (p.sua) d.textContent = 'O seu';
      else {
        const img = new Image(); img.alt = p.alt; img.decoding = 'async'; img.src = `i/${p.v||p.i}.webp`; d.append(img);
        if (p.v){
          const v = document.createElement('video');
          v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden','true');
          v.addEventListener('playing', () => v.classList.add('on'));
          d.append(v); filmes.push({v, src:`v/${p.v}.mp4`, i, fone:p.fone});
        }
      }
      mundo.append(d); telas.push(d);
    }
    return {cx:ox+w/2, cy:oy+h/2, w, h, el:telas, op:1};
  });
}

/* liga só o que está em cena, para poupar internet e bateria */
function liga(t){
  const est = estreito();
  for (const f of filmes){
    const dist = Math.abs(t-(f.i+1));
    const abertura = t < .5 && f.fone && f.i < (est?2:4);
    if ((dist < .95 || abertura) && !f.v.src) f.v.src = f.src;
    const toca = (dist < .62 || abertura) && !document.hidden;
    const chegou = dist < .4 && t > .5;                                  // recomeça do início quando a câmera chega
    if (chegou && !f.dentro && f.v.readyState) f.v.currentTime = 0;
    f.dentro = chegou;
    if (toca && f.v.paused) f.v.play().catch(()=>{});
    if (!toca && !f.v.paused) f.v.pause();
  }
}

/* ---------- câmera ---------- */
let W=0, H=0;
function mede(){
  const w = RAIZ.clientWidth, h = palco.clientHeight;
  if (w === W && Math.abs(h-H) < 160 && H) return;                      // barra do navegador no celular
  const mudou = !W || (W<=820) !== (w<=820);
  W = w; H = h; if (mudou) monta();
}
const alvo = i => {                                                     // enquadramento de cada tela
  const g = grupos[i], est = W<=820, topo = est?72:80;
  const altura = est ? H - topo - Math.max(262, H*.3) : H - topo - Math.max(190, H*.25);
  const s = Math.min(W*(est?.8:.9)/g.w, altura/g.h);
  return {cx:g.cx, cy:g.cy, s, y:topo+altura/2};
};
const cores = ['#ffffff', ...TRABALHOS.map(t=>t.cor), '#ffffff'].map(rgb).concat([[255,255,255]]);
cores[N+1] = rgb('#004ae0');
const tintas = ['#0b0d12', ...TRABALHOS.map(t=>t.tinta), '#ffffff'];
let botoes = [], itens = [], corAtual = '';

function desenha(t, seg){
  const i = Math.min(N, Math.floor(t)), u = suave(.3,.86,t-i);          // .3 parado, depois viaja
  let cx, cy, s, y, x = W/2, k = 0;
  const est = W<=820;
  if (i === 0){                                                         // abertura: a parede deitada
    const b = alvo(0), g = grupos[est?4:1];
    const a = {cx:g.cx + Math.sin(seg*.16)*(est?26:120) + (est?0:300), cy:g.cy + Math.cos(seg*.13)*(est?26:70) + (est?-250:350), s:est?W/900:W/4300, y:H*(est?.3:.33)};
    k = 1-u; cx = mist(a.cx,b.cx,u); cy = mist(a.cy,b.cy,u); s = Math.exp(mist(Math.log(a.s),Math.log(b.s),u)); y = mist(a.y,b.y,u);
  } else {
    const a = alvo(i-1), b = alvo(Math.min(i,N)), v = i>N-0 && i===N+1 ? 0 : u;
    cx = mist(a.cx,b.cx,v); cy = mist(a.cy,b.cy,v); y = mist(a.y,b.y,v);
    s = Math.exp(mist(Math.log(a.s),Math.log(b.s),v)) * (1 - .42*Math.sin(Math.PI*v));   // recua no meio do caminho
  }
  const inclina = k > .001 ? `perspective(${Math.round(W*1.1+500)}px) rotateX(${36*k}deg) rotateZ(${-13*k}deg) ` : '';
  mundo.style.transform = `translate(${x}px,${y}px) ${inclina}scale(${s}) translate(${-cx}px,${-cy}px)`;

  const perto = i ? 1 - suave(.3,.46,t-i) + suave(.72,.86,t-i) : suave(.72,.86,t);  // parada numa tela, as outras saem de cena
  const atualG = i === 0 || t-i > .58 ? Math.min(i,N) : i-1;
  grupos.forEach((g,n) => {
    const o = n === atualG ? 1 : 1-perto;
    if (Math.abs(o-g.op) > .004 || (o !== g.op && (o===0||o===1))){ g.op = o; g.el.forEach(e => { e.style.opacity = o; e.style.visibility = o ? '' : 'hidden' }) }
  });

  const q = suave(.42,.74,t-i), A = cores[i], B = cores[Math.min(i+1,N+1)];
  const cor = `rgb(${A.map((c,j)=>Math.round(mist(c,B[j],q)))})`, tinta = tintas[Math.min(q>.5?i+1:i, N+1)];
  if (cor+tinta !== corAtual){ corAtual = cor+tinta; palco.style.setProperty('--parede',cor); palco.style.setProperty('--tinta',tinta); }
  const noFilme = filme.getBoundingClientRect().bottom > 60;
  RAIZ.style.setProperty('--tinta', noFilme ? tinta : '#0b0d12');
  $('header').style.visibility = noFilme ? '' : 'hidden';

  const oa = 1 - suave(.18,.4,t);
  abre.style.opacity = oa; abre.style.visibility = oa ? 'visible' : 'hidden'; abre.style.transform = `translateY(${(1-oa)*-40}px)`;
  itens.forEach((el,n) => {
    const o = suave(-.2,-.06,t-n-1) * (n===N ? 1 : 1-suave(.3,.44,t-n-1));
    el.style.opacity = o; el.style.visibility = o>.01 ? 'visible' : 'hidden';
  });
  const atual = Math.round(t)-1;
  botoes.forEach((b,n) => b.setAttribute('aria-current', n===atual));
}

function vai(n){ const alt = (filme.offsetHeight-H)/(N+1); scrollTo({top: filme.offsetTop + n*alt + (n?alt*.08:0), behavior: parado?'auto':'smooth'}) }

if (parado){
  RAIZ.classList.add('lista');
  legendas.replaceWith(...TRABALHOS.map(t => {
    const d = document.createElement('div'); d.className = 'item'; d.style.cssText = `--parede:${t.cor};--tinta:${t.tinta}`;
    d.innerHTML = '<div class="pecas">' + pecas(t,false).slice(0,3).map(p=>`<img src="i/${p.v||p.i}.webp" alt="${p.alt}">`).join('') + '</div>';
    d.append(legenda(t)); return d;
  }));
  mundo.remove();
} else {
  itens = [...TRABALHOS.map(legenda), fim]; legendas.append(...itens);
  filme.style.height = `calc(100svh + ${(N+1)*105}vh)`;
  mapa.style.gridTemplateColumns = `repeat(${COLS},30px)`;
  botoes = TRABALHOS.map((t,i) => {
    const b = document.createElement('button'), lin = i/COLS|0;
    b.type = 'button'; b.title = t.nome; b.setAttribute('aria-label',t.nome);
    b.style.gridArea = `${lin+1}/${(lin%2?COLS-1-i%COLS:i%COLS)+1}`;
    b.onclick = () => vai(i+1); mapa.append(b); return b;
  });
  mede();
  addEventListener('resize', mede);
  const le = () => lim((scrollY-filme.offsetTop)/(filme.offsetHeight-H))*(N+1);
  let t = le(), antes = 0, conta = 0;
  desenha(t,0); liga(t);
  const passo = agora => {
    const dt = Math.min(.05,(agora-antes)/1000); antes = agora;
    if (filme.getBoundingClientRect().bottom > -50){
      const alvoT = le(); t += (alvoT-t)*(1-Math.exp(-dt*9)); if (Math.abs(alvoT-t)<.0004) t = alvoT;
      desenha(t, agora/1000); if (++conta%8===0) liga(t);
    } else { filmes.forEach(f => f.v.paused || f.v.pause()); $('header').style.visibility='hidden'; }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

/* ---------- filme com som ---------- */
const cine = $('#cine'), som = $('#filmeSom');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-filme]'); if (!b) return;
  if (!som.src) som.src = b.dataset.filme;
  cine.showModal(); som.play().catch(()=>{});
});
$('#fechar').onclick = () => cine.close();
cine.addEventListener('click', e => { if (e.target === cine) cine.close() });
cine.addEventListener('close', () => som.pause());

/* ---------- a sua tela ---------- */
$('#gostei').innerHTML = TRABALHOS.map((t,i) => `<label style="--c:${t.cor};--t:${t.tinta}"><input type="radio" name="gostei" id="g${i}" value="${i}"><span>${t.nome}</span></label>`).join('');
const nome = $('#negocio'), faz = $('#faz');
function pedido(){
  const n = nome.value.trim(), f = faz.value.trim(), g = $('[name=gostei]:checked'), t = g && TRABALHOS[g.value];
  $('#previaNome').textContent = n || 'Seu negócio';
  $('#previa span').textContent = f || 'Escreva o nome e veja mudar';
  $('#previa').style.cssText = t ? `--fundo:${t.cor};--letra:${t.tinta}` : '';
  let m = 'Olá, Sávio! Vi o seu portfólio.';
  if (n) m += ` Meu negócio é ${n}.`;
  if (f) m += ` Trabalho com ${f}.`;
  if (t) m += ` O trabalho de que mais gostei foi ${t.nome}.`;
  m += ' Quero conversar sobre um projeto.';
  $('#msg').textContent = m;
  $('#enviar').href = 'https://wa.me/5537998400037?text=' + encodeURIComponent(m);
}
$('#pedido').addEventListener('input', pedido);
$('#pedido').addEventListener('submit', e => { e.preventDefault(); $('#enviar').click() });
pedido();
}
