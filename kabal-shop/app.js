import { P } from './dados.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const FONE = '5533991235740', quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), linha = (a, b, x) => lim((x - a) / (b - a)), suave = (a, b, x) => { x = linha(a, b, x); return x * x * (3 - 2 * x); };
const cria = (tag, props = {}, ...f) => { const e = Object.assign(document.createElement(tag), props); e.append(...f); return e; };
const link = m => `https://wa.me/${FONE}?text=${encodeURIComponent(m)}`;
const zapA = (m, texto, cls = 'bt') => cria('a', { className: cls, href: link(m), target: '_blank', rel: 'noopener', textContent: texto });
const guarda = { le(k) { try { const v = JSON.parse(localStorage.getItem('kabal-' + k)); return Array.isArray(v) ? v.filter(s => P.some(p => p.slug === s)) : []; } catch { return []; } }, poe(k, v) { try { localStorage.setItem('kabal-' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } } };
let avT; const avisa = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), 2600); };
const acha = s => P.find(p => p.slug === s);

/* ---------- topo, gavetas, favoritos e lista ---------- */
const topo = $('.topo'); let antes = scrollY, favs = guarda.le('fav'), lista = guarda.le('lista');
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - antes) < 6) return; const f = $('.filme'); topo.classList.toggle('some', y > antes && y > (f ? f.offsetHeight - 100 : 200) && !topo.matches(':focus-within')); antes = y; }, { passive: true });
$$('dialog').forEach(d => { d.addEventListener('close', () => { document.documentElement.style.overflow = ''; }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fecha]')) d.close(); }); });
const conta = () => { for (const [q, l] of [['fav', favs], ['lista', lista]]) $$(`[data-qt=${q}]`).forEach(b => { b.textContent = l.length; b.hidden = !l.length; }); $$('[data-fav]').forEach(b => b.setAttribute('aria-pressed', favs.includes(b.dataset.fav))); $$('[data-lista]').forEach(b => { b.textContent = lista.includes(b.dataset.lista) ? 'Ver minha lista' : 'Pôr na lista'; }); if ($('#fgrade')) { $$('#fgrade .pc').forEach(c => { c.hidden = !favs.includes(c.dataset.slug); }); $('#fnada').hidden = favs.length > 0; } };
function pinta() {
  const li = $('#li');
  if (!lista.length) return li.replaceChildren(cria('p', { textContent: 'A sua lista está vazia. Junte os modelos que gostou e envie tudo de uma vez no WhatsApp.' }), cria('a', { className: 'bt', href: '/produtos', textContent: 'Ver os produtos' }));
  li.replaceChildren(...lista.map(s => { const p = acha(s), x = cria('button', { type: 'button', ariaLabel: `Tirar ${p.nome} da lista`, onclick: () => { lista = lista.filter(k => k !== s); guarda.poe('lista', lista); conta(); pinta(); $('#lista .fx').focus(); } }); x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'; return cria('div', { className: 'it' }, cria('img', { src: `/i/${s}-m.webp`, alt: '' }), cria('a', { href: '/produto/' + s }, cria('b', { textContent: p.nome })), x); }),
    zapA(`Olá! Montei esta lista no site:\n${lista.map(s => '- ' + acha(s).nome).join('\n')}\nQual o valor de cada um e o que tem disponível?`, 'Enviar no WhatsApp'), cria('p', { className: 'peq', textContent: 'A loja responde com valor, cores e estoque.' }));
}
const abre = id => { if (id === 'lista') pinta(); if (id === 'busca') procura(); $$('dialog[open]').forEach(d => d.close()); $('#' + id).showModal(); document.documentElement.style.overflow = 'hidden'; };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-abre]'), f = e.target.closest('[data-fav]'), l = e.target.closest('[data-lista]');
  if (a) abre(a.dataset.abre);
  if (f) { const s = f.dataset.fav, tem = favs.includes(s); favs = tem ? favs.filter(x => x !== s) : [...favs, s]; guarda.poe('fav', favs); conta(); avisa(tem ? 'Tirado dos favoritos' : 'Guardado nos favoritos'); }
  if (l) { const s = l.dataset.lista; if (lista.includes(s)) abre('lista'); else { lista = [...lista, s]; guarda.poe('lista', lista); conta(); avisa('Está na sua lista'); } }
});
conta();

/* ---------- busca ---------- */
const chao = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), sing = x => x.length > 4 ? x.replace(/s$/, '') : x;
function procura() {
  const bruto = $('#bq').value.trim(), q = chao(bruto).split(/\s+/).filter(Boolean).map(sing);
  const l = q.length ? P.filter(p => { const t = chao(`${p.nome} ${p.cat} ${p.linha} ${p.t} ${p.cat === 'smartwatches' ? 'relogio' : ''}`); return q.every(x => t.includes(x)); }) : P.slice(0, 6);
  $('#bs').textContent = !q.length ? 'Chegaram por último' : l.length ? `${l.length} ${l.length === 1 ? 'resultado' : 'resultados'} para “${bruto}”` : `Não achei “${bruto}” no site. A loja pode ter.`;
  $('#br').replaceChildren(...l.map(p => cria('article', { className: 'pc' }, cria('a', { href: '/produto/' + p.slug }, cria('span', { className: 'im' }, cria('img', { src: `/i/${p.slug}-m.webp`, alt: '', width: 520, height: 694 })), cria('h3', { textContent: p.nome })))));
  if (q.length && !l.length) $('#br').append(zapA(`Olá! Procurei "${bruto}" no site e não achei. Vocês têm?`, 'Perguntar à loja'));
}
let bT; $('#bq').oninput = () => { clearTimeout(bT); bT = setTimeout(procura, 130); }; $('#busca form').onsubmit = e => { e.preventDefault(); procura(); };

/* ---------- filtros ---------- */
if ($('.filtros')) {
  const bs = $$('.filtros button'), aplica = (u, grava) => {
    let n = 0; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.uso === u));
    $$('.vit .pc').forEach(c => { const ok = !u || c.dataset.usos.split('|').includes(u); c.hidden = !ok; n += ok; });
    $('.qtd').textContent = `${n} ${n === 1 ? 'opção' : 'opções'}`; if (grava) history.replaceState(null, '', u ? '?uso=' + encodeURIComponent(u) : location.pathname);
  };
  bs.forEach(b => { b.onclick = () => aplica(b.dataset.uso, true); });
  const u = new URLSearchParams(location.search).get('uso'); if (bs.some(b => b.dataset.uso === u)) aplica(u);
}

/* ---------- relógio ---------- */
const filme = $('.filme');
let quadroRelogio = () => {};
if (filme) {
  const palco = $('.palco'), mundos = $$('.mundo'), telas = $$('.tela'), vidro = $('.vidro'), CORES = ['hora', 'laranja', 'claro', 'pulso'];
  let rx = 0, ry = 0, ax = 0, ay = 0, andou = 0, yA = scrollY, atual = -1, segA = -1;
  const passo = () => innerHeight * .985, irPara = i => scrollTo({ top: filme.offsetTop + (i ? i + .12 : 0) * passo(), behavior: quieto ? 'auto' : 'smooth' });
  if (!quieto && matchMedia('(hover:hover)').matches) palco.addEventListener('pointermove', e => { ay = (e.clientX / innerWidth - .5) * 13; ax = -(e.clientY / innerHeight - .5) * 9; });
  $('#prox').onclick = () => { if (atual < 3) irPara(atual + 1); else $('.cats').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); };
  $('#volta').onclick = () => irPara(0);
  $$('[name=pulseira]').forEach(r => { r.onchange = () => { $('.m-hora .corr').src = `/i/p-${r.value}.webp`; }; });
  addEventListener('load', () => ['laranja', 'areia', 'malha'].forEach(k => { new Image().src = `/i/p-${k}.webp`; }));
  const rota = $('#rota'), ponto = $('#ponto'), comp = rota.getTotalLength(), dois = n => String(n).padStart(2, '0');
  quadroRelogio = () => {
    const y = scrollY, H = palco.offsetHeight, t = lim((y - filme.offsetTop) / passo(), 0, 3.500);
    andou += Math.abs(y - yA); yA = y;
    const dentro = y < filme.offsetTop + filme.offsetHeight, qs = mundos.map((_, i) => !i ? 1 : quieto ? +(t > i - .3) : suave(i - .62, i - .02, t)), i = qs.reduce((a, q, k) => q > .5 ? k : a, 0);
    let cor = 'fora';
    if (y < filme.offsetTop + filme.offsetHeight - 36) cor = CORES[qs.reduce((a, q, k) => (1 - q) * H < 36 ? k : a, 0)];
    if (topo.dataset.cor !== cor) topo.dataset.cor = cor;
    if (!dentro) return;
    rx += (ax - rx) * .08; ry += (ay - ry) * .08; palco.style.setProperty('--rx', rx.toFixed(2) + 'deg'); palco.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    const v = vidro.getBoundingClientRect();
    qs.forEach((q, k) => { const l = (1 - q) * H; mundos[k].style.clipPath = q === 1 ? 'none' : `inset(${l.toFixed(1)}px 0 0)`; telas[k].style.clipPath = q === 1 ? 'none' : `inset(${lim((l - v.top) / v.height * 100, 0, 100).toFixed(2)}% 0 0)`; mundos[k].style.visibility = telas[k].style.visibility = q === 0 || (qs[k + 1] === 1) ? 'hidden' : 'visible'; });
    if (i !== atual) { atual = i; palco.dataset.i = i; mundos.forEach((m, k) => { m.inert = k !== i; }); telas.forEach((m, k) => { m.inert = k !== i; }); }
    const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, seg = Math.floor(s);
    if (!quieto || seg !== segA) $('.anel .an').style.strokeDasharray = `${s} 60`;
    if (seg !== segA) { segA = seg; $('#hh').textContent = dois(d.getHours()); $('#mm').textContent = dois(d.getMinutes()); $('#dia').textContent = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' }).replace('-feira', ''); }
    $('#passos').textContent = Math.floor(andou / 55).toLocaleString('pt-BR');
    const r = linha(1.850, 2.500, t), pt = rota.getPointAtLength(comp * r); rota.style.strokeDasharray = `${r} 2`; ponto.setAttribute('cx', pt.x); ponto.setAttribute('cy', pt.y);
    const sg = Math.round(r * 1712); $('#km').textContent = (r * 5).toFixed(2).replace('.', ','); $('#tmp').textContent = `${dois(sg / 60 | 0)}:${dois(sg % 60)}`; $('#est').textContent = r === 0 ? 'Pronto para sair' : r < 1 ? 'Correndo' : 'Chegou';
    if (qs[3] > 0) ecg(performance.now());
  };

  /* conversa que indica um produto */
  const conv = $('#conv'), ops = $('#ops'); let presente = false, vez = 0;
  const fala = (t, eu) => { conv.append(cria('p', { textContent: t, className: eu ? 'eu' : '' })); conv.scrollTop = 1e5; };
  const FIM = s => () => {
    const p = acha(s); conv.replaceChildren(cria('p', { textContent: presente ? 'Para presente, eu iria neste:' : 'Eu iria neste:' }), cria('div', { className: 'ind' }, cria('img', { src: `/i/${s}-m.webp`, alt: '' }), cria('span', {}, cria('b', { textContent: p.nome }), cria('br'), p.linha)));
    ops.replaceChildren(cria('a', { href: '/produto/' + s, textContent: 'Ver' }), zapA(`Olá! O relógio do site me indicou o ${p.nome}${presente ? ' para dar de presente' : ''}. Qual o valor e tem disponível?`, 'Perguntar valor', ''), cria('button', { type: 'button', className: 'larga fr', textContent: 'Recomeçar', onclick: () => { conv.replaceChildren(); inicio(); ops.firstChild.focus({ preventScroll: true }); } }));
    ops.firstChild.focus({ preventScroll: true });
  };
  const pergunta = (t, o) => { fala(t); ops.replaceChildren(...o.map(([r, f], k) => cria('button', { type: 'button', textContent: r, className: o.length % 2 && k === o.length - 1 ? 'larga' : '', onclick: () => { const m = ++vez; ops.replaceChildren(); fala(r, true); setTimeout(() => { if (m === vez) { f(); if (ops.firstChild) ops.firstChild.focus({ preventScroll: true }); conv.scrollTop = 1e5; } }, quieto ? 0 : 420); } }))); };
  const uso = pr => () => { presente = pr; pergunta(pr ? 'Do que a pessoa mais gosta?' : 'O que pesa mais para você?', [['Treino', () => pergunta('Robusto ou discreto?', [['Robusto', FIM('zeblaze-stratos-2-ultra')], ['Discreto', FIM('xiaomi-smart-band-10')]])], ['Dia a dia', () => pergunta('Que formato?', [['Redondo', FIM('amazfit-gtr')], ['Quadrado', FIM('amazfit-bip-6')]])], ['Música', () => pergunta('Só para você ou para todos?', [['Fone', FIM('soundcore-a30i')], ['Caixa de som', FIM('tronsmart-trip')]])]]); };
  const inicio = () => pergunta('Oi! É para você ou para presente?', [['Para mim', uso(false)], ['Presente', uso(true)]]);
  inicio();

  /* pulso */
  const cv = $('#ecg'), cx = cv.getContext('2d'); let toques = [], bpm = 0, batidas = [], pontos = [];
  $('#bate').addEventListener('click', () => {
    const a = performance.now(); if (toques.length && a - toques.at(-1) > 2500) toques = []; toques.push(a); toques = toques.slice(-9); batidas.push(a);
    if (toques.length > 3) { bpm = Math.round(60000 / ((a - toques[0]) / (toques.length - 1))); $('#bpm').textContent = bpm > 220 ? '00' : bpm; $('#bpm').classList.toggle('z', bpm > 220); }
    $('#bdica').textContent = toques.length < 4 ? `Mais ${4 - toques.length} ${toques.length === 3 ? 'toque' : 'toques'}` : bpm > 220 ? 'Um pouco mais devagar' : 'Continue no ritmo';
  });
  const onda = d => d < 0 || d > 420 ? 0 : d < 60 ? -.12 * Math.sin(d / 60 * Math.PI) : d < 110 ? (d - 60) / 50 : d < 160 ? 1 - (d - 110) / 50 * 1.350 : d < 200 ? -.35 + (d - 160) / 40 * .35 : d > 270 ? .18 * Math.sin((d - 270) / 150 * Math.PI) : 0;
  function ecg(a) {
    const w = cv.clientWidth * 2, h = cv.clientHeight * 2; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    batidas = batidas.filter(b => a - b < 4000); const fant = toques.length && a - toques.at(-1) < 2600 ? [] : Array.from({ length: 5 }, (_, k) => a - a % 900 - k * 900);
    cx.clearRect(0, 0, w, h); cx.lineWidth = w * .013; cx.lineJoin = cx.lineCap = 'round'; const g = cx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(244,81,30,0)'); g.addColorStop(.4, '#f4511e'); g.addColorStop(1, '#ff8a5c'); cx.strokeStyle = g; cx.beginPath();
    for (let x = 0; x <= w * .93; x += 3) { const q = a - (w * .93 - x) / w * 2800; let v = 0; for (const b of batidas) v += onda(q - b); for (const b of fant) v += onda(q - b) * .45; cx.lineTo(x, h * .62 - v * h * .5); } cx.stroke();
  }
}

/* ---------- teste do cancelamento de ruído ---------- */
const ru = $('.ruido'); let quadroRuido = () => {};
if (ru) {
  const bs = $('#som'), ch = $('#anc'), cv = $('#ondas'), cx = cv.getContext('2d'), foto = $('.ru-f'); let ac, sai, gR, gM, fR, toca = false, seq, forca = 1, vis = false;
  const monta = () => {
    ac = new (window.AudioContext || window.webkitAudioContext)(); sai = ac.createGain(); sai.gain.value = 0; sai.connect(ac.destination);
    const n = ac.sampleRate * 6, b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let u = 0; for (let i = 0; i < n; i++) { u = (u + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = (u * 3.200 + (Math.random() * 2 - 1) * .05) * (.75 + .25 * Math.sin(i / n * Math.PI * 6 + c)); } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } }
    const r = ac.createBufferSource(); r.buffer = b; r.loop = true; r.loopEnd = (n - 4000) / ac.sampleRate; fR = ac.createBiquadFilter(); fR.type = 'lowpass'; gR = ac.createGain(); r.connect(fR).connect(gR).connect(sai); r.start();
    [[92, .05], [138.500, .025]].forEach(([f, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; g.gain.value = v; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .23; lg.gain.value = f * .06; l.connect(lg).connect(o.frequency); o.connect(g).connect(fR); o.start(); l.start(); });
    gM = ac.createGain(); const eco = ac.createDelay(1), re = ac.createGain(); eco.delayTime.value = .36; re.gain.value = .32; gM.connect(sai); gM.connect(eco); eco.connect(re).connect(eco); re.connect(sai); ajusta(0);
  };
  const ajusta = (d = .6) => { if (!ac) return; const t = ac.currentTime; gR.gain.setTargetAtTime(ch.checked ? .018 : .62, t, d / 3); fR.frequency.setTargetAtTime(ch.checked ? 260 : 5200, t, d / 3); gM.gain.setTargetAtTime(ch.checked ? .5 : .26, t, d / 3); };
  const NOTAS = [220, 277.180, 329.630, 415.300, 329.630, 277.180, 246.940, 329.630, 184.997, 277.180, 329.630, 440, 329.630, 277.180, 164.814, 246.940]; let k = 0;
  const nota = () => { const t = ac.currentTime + .02, f = NOTAS[k++ % 16]; [[1, .3], [2, .07], [.5, k % 8 === 1 ? .35 : 0]].forEach(([m, v]) => { if (!v) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + 1.500); o.connect(g).connect(gM); o.start(t); o.stop(t + 1.600); }); };
  const para = () => { toca = false; clearInterval(seq); if (ac) { sai.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => { if (!toca) ac.suspend(); }, 500); } bs.textContent = 'Ouvir o teste'; bs.setAttribute('aria-pressed', 'false'); };
  bs.onclick = () => { if (toca) return para(); if (!ac) monta(); ac.resume(); toca = true; sai.gain.setTargetAtTime(.8, ac.currentTime, .1); nota(); seq = setInterval(nota, 340); bs.textContent = 'Parar'; bs.setAttribute('aria-pressed', 'true'); };
  ch.onchange = () => { ajusta(); ru.dataset.anc = ch.checked ? 'on' : 'off'; if (quieto) quadroRuido(0, true); };
  addEventListener('visibilitychange', () => { if (document.hidden && toca) para(); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (!vis && toca) para(); if (quieto) quadroRuido(0, true); }).observe(ru);
  quadroRuido = (a, ja) => {
    if (!vis || quieto && !ja) return; const w = cv.offsetWidth, h = cv.offsetHeight, dp = Math.min(devicePixelRatio, 1.500); if (cv.width !== Math.round(w * dp) || cv.height !== Math.round(h * dp)) { cv.width = Math.round(w * dp); cv.height = Math.round(h * dp); }
    forca = quieto ? +!ch.checked : forca + ((ch.checked ? 0 : 1) - forca) * .06; cx.setTransform(dp, 0, 0, dp, 0, 0); cx.clearRect(0, 0, w, h);
    const im = $('img', foto), W = foto.offsetWidth, Hh = foto.offsetHeight, e = Math.max(W / 884, Hh / 1179), ox = foto.offsetLeft + (W - 884 * e) * .5 + 414 * e, oy = foto.offsetTop + (Hh - 1179 * e) * (innerWidth > 900 ? .42 : .5) + 702 * e, t = a / 1000;
    // da borda da foto até o ouvido, o barulho vai se achatando quando o cancelamento liga
    cx.lineWidth = 1.600; const x1 = w + 10;
    for (let l = 0; l < 11; l++) { const s = l - 5; cx.beginPath(); for (let x = ox + 16; x <= x1; x += 5) { const u = (x - ox) / (x1 - ox), am = Math.min(1, u * 3) * h * .045 * (1 + .6 * u), z = Math.sin(x * .031 + t * 5 + l * 1.700) * .5 + Math.sin(x * .073 + t * 8.300 + l * 2.900) * .3 + Math.sin(x * .013 + t * 2.100 - l) * .5; cx.lineTo(x, oy + s * u * h * .075 + z * am * (forca * .96 + .04)); } cx.strokeStyle = l % 3 === 1 ? `rgba(244,81,30,${.35 + .6 * forca})` : `rgba(255,255,255,${.12 + .4 * forca})`; cx.stroke(); }
  };
}

/* ---------- movimento ligado à rolagem até o rodapé ---------- */
const hr = $$('.hr'), lojaF = $('.al-f'), rodL = $('.rod-l .logo'), bola = rodL && $('circle', rodL);
// a bola da marca quica nas letras até pousar no K
const POUSO = [[1330, -40], [1140, 7], [965, 156], [718, 156], [634, 29], [460, 156], [300, -8], [92, 102]];
function rola() {
  const H = innerHeight;
  hr.forEach(e => { const r = e.getBoundingClientRect(); if (r.top > H + 80 || r.bottom < -80) return; const p = quieto ? 1 : suave(H * 1.020, H * .56, r.top); e.style.setProperty('--p', p.toFixed(3)); const n = $('em', e); n.textContent = Math.round(n.dataset.ate * p); });
  if (lojaF && !quieto) { const r = lojaF.getBoundingClientRect(); if (r.top < H && r.bottom > 0) lojaF.style.setProperty('--py', (-10.700 * linha(H, -r.height, r.top)).toFixed(2) + '%'); }
  if (bola && !quieto) { const max = document.documentElement.scrollHeight - H, r = rodL.getBoundingClientRect(), ini = scrollY + r.top - H * .98, f = linha(ini, Math.max(ini + 80, max - 6), scrollY) * (POUSO.length - 1), k = Math.min(POUSO.length - 2, Math.floor(f)), u = f - k, a = POUSO[k], b = POUSO[k + 1]; bola.setAttribute('cx', a[0] + (b[0] - a[0]) * u); bola.setAttribute('cy', a[1] + (b[1] - a[1]) * u - 4 * 105 * u * (1 - u)); }
}
let ySujo = true; addEventListener('scroll', () => { ySujo = true; }, { passive: true }); addEventListener('resize', () => { ySujo = true; });
new ResizeObserver(() => { ySujo = true; }).observe(document.body);
(function laco(a = 0) { quadroRelogio(); quadroRuido(a); if (ySujo) { ySujo = false; rola(); } requestAnimationFrame(laco); })();
