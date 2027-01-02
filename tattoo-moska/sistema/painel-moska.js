/* ---------- painel da Tattoo Moska: só a caveira da logo, que vai sendo tatuada ---------- */
{
  const eh = () => /^tattoo-moska(-\d+)?$/.test(L?.slug || ''), pct = (p, m) => p >= m ? 110 : p <= 0 ? -10 : Math.round(8 + p / m * 84);
  const cav = (p, m, g = '-p', de) => `<span class="cav" aria-hidden="true" style="--k:${pct(p, m)}%${de === undefined ? '' : `;--de:${pct(de, m)}%`}"><img src="/i/p-decalque${g}.webp" alt=""><img class="tinta${de === undefined ? '' : ' risca'}" src="/i/p-caveira${g}.webp" alt=""></span>`;
  const marcas = (p, m, de = p) => Array.from({ length: m }, (_, i) => `<i class="${i < p ? i >= de ? 'ok nv' : 'ok' : ''}"></i>`).join('');
  const caveiras = r => { if (eh() && r) $$('.linha[data-t]', r).forEach(b => { const c = doToken(b.dataset.t); if (!c || $('.cav', b)) return; $('i', b).outerHTML = cav(c.pontos, L.meta); const s = document.createElement('span'); s.className = 'ses'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = marcas(Math.min(c.pontos, L.meta), L.meta); $('span:not(.cav)', b).append(s); }); };
  const a0 = achados, l0 = lista, p0 = painel, b0 = balcao, f0 = ficha, d0 = divulgar; let abriu = 0;
  achados = function () { a0(); caveiras($('#achados')); };
  lista = function () { l0(); caveiras($('#lista')); };
  balcao = function (m) {
    b0(m); if (!eh()) return; const d = document.createElement('div'); d.className = 'placa-m';
    d.innerHTML = `${cav(1, 1, '', abriu++ ? undefined : 0)}<img class="letras" src="/i/letras.webp" alt="Tattoo Moska" width="984" height="412">`; const ler = $('.ler', m); ler.before(d); d.append(ler);
  };
  ficha = function (c, titulo, novo) {
    f0(c, titulo, novo); const k = $('.folha .moska'); if (!eh() || !k) return; const m = L.meta, p = Math.min(c.pontos, m), d = document.createElement('div'); d.className = 'tatu' + (p >= m ? ' cheio' : '');
    d.innerHTML = `${cav(p, m, '', novo ? Math.max(0, p - novo) : undefined)}<div><h2>${e(c.nome)}</h2><b>${p >= m ? 'Caveira completa' : `${p} de ${m}`}</b></div><div class="ses" aria-hidden="true">${marcas(p, m, novo ? Math.max(0, p - novo) : p)}</div><p>${p >= m ? 'Ganhou' : plural(m - p, 'ponto', 'pontos') + ' para'} ${e(L.premio)}</p>`; k.replaceWith(d);
  };
  divulgar = function (m) { d0(m); const s = eh() && $('.folhaA .selo', m); if (s) { const i = new Image(); i.src = '/i/p-caveira.webp'; i.alt = ''; i.className = 'cav-a'; s.replaceWith(i); } };
  painel = async function () {
    await p0(); document.body.classList.toggle('b-moska', eh()); const q = $('.painel .quem'); if (!eh() || !q || $('.cav-q', q)) return;
    q.insertAdjacentHTML('afterbegin', '<img class="cav-q" src="/i/p-caveira.webp" alt="" width="769" height="619"><img class="let-q" src="/i/letras.webp" alt="" width="984" height="412">');
  };
}
