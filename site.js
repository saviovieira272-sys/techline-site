{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x); };
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches, topo = $('.topo');

/* ---------- 1. Cenas: a rolagem escolhe o quadro ----------
   Cada arquivo em f/ é uma folha com 4 quadros (2 x 2): l = tela deitada, p = tela em pé.
   mapa: recebe o avanço da cena (0 a 1) e devolve o ponto do filme (0 a 1). */
const ida = p => lim(p / .86);
const CENAS = [
  { id: 'inicio', pre: '', n: 48, mapa: ida },
  { id: 'celular', n: 32, mapa: p => p < .5 ? p / .5 : p < .74 ? 1 : 1 - lim((p - .74) / .24) },   // abre, espera, fecha
  { id: 'videogame', n: 28, mapa: p => p < .62 ? p / .62 : p < .72 ? 1 : 1 - lim((p - .72) / .26) },
  { id: 'computador', n: 36, mapa: ida },
  { id: 'site', n: 30, mapa: ida },
  { id: 'fim', n: 28, mapa: ida, ultima: true },
];
// onde ficam a tela, a bateria e o conector em cada quadro do celular (medido no 3D)
const PONTOS = {"l":{"tela":[[0.801,0.421],[0.802,0.419],[0.802,0.413],[0.802,0.402],[0.803,0.389],[0.803,0.372],[0.804,0.352],[0.805,0.33],[0.805,0.306],[0.806,0.28],[0.806,0.254],[0.807,0.227],[0.807,0.201],[0.807,0.176],[0.806,0.153],[0.806,0.134],[0.805,0.12],[0.805,0.111],[0.804,0.108],[0.802,0.112],[0.801,0.122],[0.8,0.132],[0.799,0.142],[0.798,0.152],[0.797,0.161],[0.796,0.17],[0.795,0.178],[0.794,0.184],[0.793,0.19],[0.793,0.194],[0.793,0.197],[0.793,0.198]],"bateria":[[0.78,0.597],[0.781,0.598],[0.781,0.599],[0.781,0.6],[0.782,0.602],[0.783,0.604],[0.785,0.604],[0.786,0.601],[0.789,0.597],[0.791,0.59],[0.794,0.582],[0.797,0.572],[0.8,0.561],[0.803,0.549],[0.806,0.536],[0.809,0.523],[0.812,0.51],[0.815,0.497],[0.817,0.486],[0.819,0.476],[0.821,0.468],[0.822,0.462],[0.823,0.46],[0.824,0.461],[0.824,0.466],[0.824,0.471],[0.824,0.476],[0.824,0.48],[0.824,0.483],[0.824,0.486],[0.824,0.487],[0.824,0.488]],"conector":[[0.766,0.763],[0.767,0.763],[0.767,0.764],[0.768,0.765],[0.77,0.767],[0.772,0.769],[0.774,0.771],[0.776,0.773],[0.779,0.776],[0.782,0.78],[0.785,0.783],[0.788,0.787],[0.791,0.791],[0.794,0.794],[0.798,0.797],[0.801,0.8],[0.805,0.802],[0.808,0.803],[0.812,0.803],[0.815,0.803],[0.819,0.802],[0.822,0.801],[0.825,0.799],[0.828,0.797],[0.83,0.794],[0.832,0.792],[0.834,0.789],[0.836,0.787],[0.837,0.786],[0.838,0.785],[0.838,0.785],[0.839,0.785]]},"p":{"tela":[[0.719,0.581],[0.719,0.58],[0.719,0.576],[0.719,0.57],[0.72,0.562],[0.72,0.552],[0.72,0.541],[0.721,0.528],[0.721,0.515],[0.721,0.501],[0.721,0.487],[0.721,0.474],[0.721,0.461],[0.72,0.448],[0.719,0.438],[0.718,0.429],[0.717,0.422],[0.715,0.418],[0.713,0.417],[0.71,0.42],[0.708,0.425],[0.705,0.43],[0.703,0.435],[0.701,0.44],[0.699,0.444],[0.698,0.448],[0.696,0.451],[0.695,0.454],[0.694,0.456],[0.693,0.458],[0.693,0.459],[0.692,0.459]],"bateria":[[0.678,0.691],[0.678,0.691],[0.679,0.692],[0.679,0.693],[0.679,0.694],[0.68,0.696],[0.682,0.696],[0.684,0.695],[0.687,0.692],[0.69,0.689],[0.693,0.685],[0.697,0.681],[0.701,0.675],[0.706,0.67],[0.71,0.664],[0.714,0.659],[0.718,0.653],[0.722,0.648],[0.725,0.643],[0.728,0.64],[0.731,0.637],[0.733,0.635],[0.734,0.635],[0.735,0.636],[0.735,0.639],[0.735,0.642],[0.734,0.644],[0.734,0.646],[0.734,0.648],[0.734,0.649],[0.734,0.65],[0.734,0.65]],"conector":[[0.651,0.795],[0.652,0.795],[0.652,0.796],[0.654,0.796],[0.656,0.798],[0.658,0.799],[0.66,0.801],[0.663,0.803],[0.666,0.805],[0.67,0.808],[0.673,0.81],[0.676,0.813],[0.68,0.816],[0.684,0.818],[0.688,0.821],[0.692,0.824],[0.696,0.826],[0.7,0.828],[0.705,0.831],[0.709,0.833],[0.713,0.835],[0.717,0.837],[0.721,0.838],[0.725,0.84],[0.729,0.841],[0.732,0.842],[0.735,0.843],[0.737,0.844],[0.739,0.845],[0.74,0.845],[0.741,0.846],[0.741,0.846]]}};
for (const c of CENAS) {
  c.el = $('#' + c.id); c.palco = c.el.querySelector('.palco'); c.tela = c.el.querySelector('canvas'); c.ctx = c.tela.getContext('2d'); c.pos = 0; c.visto = -1; c.folhas = []; c.orient = '';
  c.falas = [...c.el.querySelectorAll('[data-de],[data-ate]')]; c.pontos = [...c.el.querySelectorAll('.ponto')]; c.pre ??= c.id;
}
function carrega(c) {
  c.pedido = true; const minhas = c.folhas = [], total = Math.ceil(c.n / 4), fila = [];
  for (const passo of [4, 2, 1]) for (let k = 0; k < total; k += passo) if (!fila.includes(k)) fila.push(k);
  const proxima = () => { const k = fila.shift(); if (k == null || minhas !== c.folhas) return; const im = new Image(); im.src = `/f/${c.orient}${c.pre}${k}.webp`; im.decode().then(() => { minhas[k] = im; c.visto = -1; }, () => c.palco.classList.remove('espera')).finally(proxima); };
  for (let i = 0; i < 4; i++) proxima();
}
function caixa(c, w, h) {   // onde o quadro cai na tela
  const W = c.tela.width, H = c.tela.height, cobre = Math.max(W / w, H / h), e = c.id == 'inicio' && c.orient == 'l' ? Math.max(W / w, Math.min(cobre, W / w * 1.08)) : cobre;
  return [(W - w * e) * (c.orient == 'l' && c.id != 'inicio' && !c.ultima ? .56 : .5), (H - h * e) * (c.orient == 'p' && c.id != 'inicio' && !c.ultima ? .3 : .5), w * e, h * e];
}
function desenha(c, q) {
  let k = q >> 2, n = q & 3; for (let d = 0; d < 12; d++) { if (c.folhas[k - d]) { if (d) n = 3; k -= d; break; } if (c.folhas[k + d]) { if (d) n = 0; k += d; break; } } const im = c.folhas[k]; if (!im) return false;
  const w = im.width / 2, h = im.height / 2, [x, y, L, A] = caixa(c, w, h), g = c.ctx, W = c.tela.width, H = c.tela.height;
  if (y > 1) { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
  g.drawImage(im, (n & 1) * w + .5, (n >> 1) * h + .5, w - 1, h - 1, x, y, L, A);
  if (y > 1) for (const [de, ate] of [[y - 1, y + A * .12], [H - y + 1, H - y - A * .12]]) { const d = g.createLinearGradient(0, de, 0, ate); d.addColorStop(0, '#fff'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, Math.min(de, ate), W, Math.abs(ate - de)); }
  c.tela.hidden = false; c.palco.classList.remove('espera'); return true;
}
function etiquetas(c, q, abertas) {
  const d = c.tela.width / c.palco.clientWidth, lado = PONTOS[c.orient], [x, y, L, A] = caixa(c, c.orient == 'l' ? 1440 : 720, c.orient == 'l' ? 810 : 1280);
  for (const p of c.pontos) { const [a, b] = lado[p.dataset.p][q], px = (x + a * L) / d, py = (y + b * A) / d; p.style.transform = `translate(${Math.min(px - 14, c.palco.clientWidth - p.offsetWidth - 12)}px,${py - 23}px)`; p.classList.toggle('on', abertas); }
}
function mede() { for (const c of CENAS) { const d = Math.min(devicePixelRatio || 1, 2), w = c.palco.clientWidth, h = c.palco.clientHeight; c.tela.width = Math.round(w * d); c.tela.height = Math.round(h * d); c.visto = -1; const o = h >= w ? 'p' : 'l'; if (o != c.orient) { c.orient = o; c.tela.hidden = true; c.folhas = []; if (c.pedido) carrega(c); } } }

let antes = 0;
function laco(agora) {
  requestAnimationFrame(laco); const dt = Math.min(.05, (agora - antes) / 1000), V = innerHeight; antes = agora;
  for (const c of CENAS) {
    const r = c.el.getBoundingClientRect(); if (r.top > V * 2.5 || r.bottom < -V) { if (c.pedido && (r.top > V * 3.5 || r.bottom < -V * 2)) { c.pedido = false; c.folhas = []; } continue; }   // longe da tela: solta a memória
    if (!c.pedido) carrega(c); if (r.top > V || r.bottom < 0) continue;
    // a cena entra com o canto cortado da logo e endireita ao encaixar
    if (c.id != 'inicio') c.palco.style.setProperty('--c', (suave(r.top / (V * .7)) * Math.min(innerWidth, V) * .42).toFixed(1) + 'px');
    const util = r.height - V * (c.ultima ? 1 : 2), adianta = c.id == 'inicio' ? 0 : V * .35, alvo = lim((adianta - r.top) / (util + adianta));
    c.pos += (alvo - c.pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(alvo - c.pos) < .0015) c.pos = alvo;
    const q = Math.round(lim(c.mapa(c.pos)) * (c.n - 1)); if (q != c.visto && desenha(c, q)) c.visto = q;
    for (const f of c.falas) { const fora = c.pos < (f.dataset.de || -1) || c.pos >= (f.dataset.ate || 2); f.classList.toggle('fora', fora); f.toggleAttribute('aria-hidden', fora); }
    if (c.pontos.length) etiquetas(c, q, c.pos > .46 && c.pos < .77);
  }
}
if (!parado) { for (const c of CENAS) if (c.id != 'inicio') c.palco.classList.add('espera');   // a foto parada é o fim da cena: só aparece se o filme falhar
  mede(); new ResizeObserver(mede).observe(CENAS[0].palco); requestAnimationFrame(laco); }

/* ---------- 2. Topo: a logo se completa conforme a pessoa avança ---------- */
const secoes = $$('[data-tom]'), partes = [0, 3, 1, 2, 4, 5].map(i => topo.querySelectorAll('path')[i]);
function pintaTopo() {
  const meio = 34; let atual = secoes[0]; for (const s of secoes) if (s.getBoundingClientRect().top <= meio) atual = s;
  const tom = atual.dataset.tom; topo.classList.toggle('azul', tom == 'azul'); topo.classList.toggle('escuro', tom == 'escuro'); topo.classList.toggle('liso', atual.id == 'orcamento' || atual.id == 'loja' || atual.id == 'site');
  const i = secoes.indexOf(atual); partes.forEach((p, k) => p.classList.toggle('on', k <= i || i == secoes.length - 1));
}
addEventListener('scroll', pintaTopo, { passive: true }); addEventListener('resize', pintaTopo); pintaTopo();

/* ---------- 3. Orçamento: o problema mostra o que pode ser e vira a mensagem do WhatsApp ----------
   Cada linha: problema, o que pode ser, o que fazer enquanto isso. */
const AP = {
  Celular: ['um celular', [
    ['Tela quebrada', 'Só o vidro, ou o vidro junto com a imagem.', 'Faça uma cópia das fotos enquanto o toque responde e cubra a tela com fita transparente.'],
    ['Bateria não dura', 'Bateria gasta pelo uso ou um aplicativo consumindo demais.', 'Veja nos ajustes o que mais gasta. Se a tampa estufou, pare de usar e não carregue.'],
    ['Não carrega', 'Sujeira no conector, cabo com defeito ou conector gasto.', 'Teste outro cabo e outro carregador. Não enfie agulha nem clipe no conector.'],
    ['Não liga', 'Bateria sem carga nenhuma, tela apagada ou defeito na placa.', 'Deixe 30 minutos no carregador. Se molhou, não ligue e não carregue.']]],
  Computador: ['um computador', [
    ['Está lento', 'Disco antigo, pouca memória ou programas demais abrindo sozinhos.', 'Reinicie, feche o que não usa e guarde uma cópia dos arquivos importantes.'],
    ['Esquenta ou faz barulho', 'Poeira no cooler ou pasta térmica seca.', 'Use sobre uma mesa, com as saídas de ar livres.'],
    ['Não liga', 'Fonte, bateria ou memória com mau contato.', 'Teste outra tomada e tire o que estiver ligado nas portas USB.'],
    ['Quero um upgrade', 'SSD e memória costumam dar a maior diferença.', 'Anote o modelo. No notebook, ele costuma estar na etiqueta de baixo.']]],
  Videogame: ['um videogame', [
    ['Desliga sozinho', 'Calor demais por causa da poeira, ou problema na fonte.', 'Deixe espaço em volta e espere esfriar antes de ligar de novo.'],
    ['Esquenta ou faz barulho', 'Poeira no cooler ou pasta térmica seca.', 'Tire de dentro de móveis fechados.'],
    ['Não liga', 'Cabo, fonte ou placa.', 'Teste outra tomada e outro cabo de força.'],
    ['Quero uma limpeza', 'A limpeza por dentro tira a poeira que prende o calor.', 'Se puder, salve seus jogos na nuvem antes de trazer.']]],
  Site: ['um site', [
    ['Ainda não tenho site', 'Dá para começar com uma página: quem você é, o que faz e como falar com você.', 'Separe a logo, algumas fotos e o horário de atendimento.'],
    ['Quero refazer o meu', 'Site antigo costuma ser lento e difícil de ler no celular.', 'Mande o endereço do site atual junto com o pedido.']]],
};
const mo = $('#mo'), marcado = n => $(`input[name=${n}]:checked`).value;
function opcoes(nome, lista, qual) { $('#' + nome).replaceChildren(...lista.map((t, i) => { const l = document.createElement('label'), a = document.createElement('input'), b = document.createElement('b'); a.type = 'radio'; a.name = nome; a.id = `${nome}-${i}`; a.value = t; a.checked = qual ? t == qual : !i; b.textContent = t; l.append(a, b); return l; })); }
function escreve() {
  const ap = marcado('ap'), pr = marcado('pr'), m = mo.value.trim(), site = ap == 'Site', [, pode, faca] = AP[ap][1].find(l => l[0] == pr);
  $('#pode').textContent = pode; $('#faca').textContent = faca; $('#saida h3').textContent = site || /^Quero/.test(pr) ? 'Bom saber' : 'O que pode ser'; $('#nota').textContent = site || /^Quero/.test(pr) ? '' : 'É uma pista. Só olhando o aparelho dá para ter certeza.';
  $('#lp').textContent = site ? 'Em que pé está?' : 'O que acontece?'; $('#lm').textContent = site ? 'Qual é o seu negócio?' : 'Qual é o modelo?'; mo.placeholder = site ? 'Padaria, loja, clínica' : 'Se souber';
  const t = site ? `Olá, Techline! ${pr == 'Quero refazer o meu' ? 'Quero refazer o meu site.' : 'Quero fazer um site. Ainda não tenho nenhum.'}${m ? ` É para: ${m}.` : ''} Pode me passar um orçamento?` : `Olá, Techline! Tenho ${AP[ap][0]}${m ? ` (${m})` : ''} para ver. ${/^Quero/.test(pr) ? pr : 'O que acontece: ' + pr[0].toLowerCase() + pr.slice(1)}. Pode me passar um orçamento?`;
  $('#msg').textContent = t; $('#envia').href = 'https://wa.me/5537998400037?text=' + encodeURIComponent(t);
}
const nomes = ap => AP[ap][1].map(l => l[0]);
function escolhe(ap, pr) { opcoes('ap', Object.keys(AP), ap); opcoes('pr', nomes(ap), pr); escreve(); }
escolhe('Celular');
$('#form').addEventListener('input', e => { if (e.target.name == 'ap') opcoes('pr', nomes(e.target.value)); escreve(); });
$('#form').addEventListener('submit', e => e.preventDefault());

/* ---------- 4. Links internos ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); if (a.dataset.ap) escolhe(a.dataset.ap, a.dataset.pr);
  const s = $(a.hash); scrollTo({ top: s.id == 'inicio' ? 0 : s.getBoundingClientRect().top + scrollY + 1, behavior: 'instant' }); if (s.id == 'orcamento') $('input[name=ap]:checked').focus({ preventScroll: true });
});
}
