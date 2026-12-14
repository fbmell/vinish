import { h, kr, TYPES, typeDot, empty, plural } from '../ui.js';
import { price, cheapFirst, PRICEY } from '../lib/price.js';
import { D, wines } from '../data.js';
import { wineRow, noPrices, dwFromRow } from '../comp.js';
import { setQuery } from '../nav.js';
import { fold } from '../lib/norm.js';
import { status as dwStatus } from '../lib/aging.js';
import { parseQuery, matchWines, relSort } from '../lib/search.js';

const SORTS = [['rel', 'Relevans'], ['pris', 'Pris ↑ (kassepris)'], ['pris-', 'Pris ↓'], ['pris1', 'Pris for én flaske ↑'], ['score', 'Kritikerscore (højeste)'], ['justeret', 'Kritikerscore (justeret)'], ['merpoint', 'Mest point for pengene'], ['rabat', 'Rabat'], ['aar', 'Årgang (ældst)'], ['shops', 'Flest butikker']];
export async function render(el, args, q) {
  el.dataset.title = 'Vine';
  const ws = await wines();
  el.append(h('h1', 'Vine'));
  if (!ws.length) { el.append(noPrices(), h('div', { style: { marginTop: '20px' } }, empty('Ingen vine endnu', 'Vinene dukker op her, så snart den første prisindhentning er kørt.'))); return; }
  const F = Object.assign({ q: '', t: '', co: '', r: '', g: '', pmin: '', pmax: '', lager: '1', tilbud: '', score: '', oko: '', dw: '', sort: q.q ? 'rel' : 'shops', z: '' }, q);
  if (F.lager === '0') F.lager = '';
  const res = h('div'); const count = h('span.muted'); const understood = h('div.understood');
  const sel = (key, opts, ph) => { const s = h('select.input', { onchange: () => { F[key] = s.value; draw(); } }, h('option', { value: '' }, ph), opts.map(([v, t]) => h('option', { value: v, selected: F[key] === v }, t))); return s; };
  const cnt = (f) => { const m = {}; ws.forEach(w => [].concat(f(w)).forEach(k => k && (m[k] = (m[k] || 0) + 1))); return m; };
  const cc = cnt(w => w.co), rc = cnt(w => w.r), gc = cnt(w => w.g);
  const text = h('input.input', { type: 'search', placeholder: 'Fx "rødvin under 150 fra Italien"', value: F.q, oninput: () => { F.q = text.value; if (F.q && F.sort === 'shops') F.sort = 'rel'; draw(); } });
  const types = h('div.chips', Object.entries(TYPES).map(([k, t]) => { const b = h('button.chip' + (F.t.split(',').includes(k) ? '.sel' : ''), { type: 'button', onclick: () => { const s = new Set(F.t.split(',').filter(Boolean)); s.has(k) ? s.delete(k) : s.add(k); F.t = [...s].join(','); b.classList.toggle('sel'); draw(); } }, typeDot(k), t); return b; }));
  const num = (key, ph) => h('input.input', { type: 'number', min: 0, placeholder: ph, value: F[key], oninput: e => { F[key] = e.target.value; draw(); } });
  const chk = (key, label) => h('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px' } }, h('input', { type: 'checkbox', checked: !!F[key], onchange: e => { F[key] = e.target.checked ? '1' : ''; draw(); } }), label);
  const sortSel = h('select.input', { style: { width: 'auto' }, onchange: () => { F.sort = sortSel.value; draw(); } }, SORTS.map(([v, t]) => h('option', { value: v, selected: F.sort === v }, t)));
  el.append(h('div.wines-layout',
    h('aside.filters',
      h('div.fgroup', h('h4', 'Søg'), text, navigator.mediaDevices ? h('a.small.scanlink', { href: '#/scan' }, '📷 Scan en stregkode') : null),
      h('button.btn.sm.filters-toggle', { type: 'button', onclick: e => { const a = e.target.closest('.filters'); a.classList.toggle('open'); e.target.textContent = a.classList.contains('open') ? 'Skjul filtre' : 'Flere filtre'; } }, 'Flere filtre'),
      h('div.fgroup', h('h4', 'Type'), types),
      h('div.fgroup', h('h4', 'Pris pr. flaske ved kassekøb (kr.)'), h('div.range2', num('pmin', 'fra'), num('pmax', 'til'))),
      h('div.fgroup', h('h4', 'Land'), sel('co', D.countries.filter(c => cc[c.id]).sort((a, b) => cc[b.id] - cc[a.id]).map(c => [c.id, `${c.name} (${cc[c.id]})`]), 'Alle lande')),
      h('div.fgroup', h('h4', 'Region'), sel('r', D.regions.filter(r => rc[r.id]).sort((a, b) => a.name.localeCompare(b.name, 'da')).map(r => [r.id, `${r.name} (${rc[r.id]})`]), 'Alle regioner')),
      h('div.fgroup', h('h4', 'Drue'), sel('g', D.grapes.filter(g => gc[g.id]).sort((a, b) => a.name.localeCompare(b.name, 'da')).map(g => [g.id, `${g.name} (${gc[g.id]})`]), 'Alle druer')),
      h('div.fgroup', h('h4', 'Drikkevindue'), sel('dw', [['klar', 'Klar til at drikke nu'], ['gem', 'Bør gemmes'], ['top', 'På sit højeste']], 'Alle')),
      h('div.fgroup', h('h4', 'Vis kun'), h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, chk('lager', 'På lager'), chk('tilbud', 'Virkelig gode tilbud'), chk('score', 'Med kritikerscore'), chk('oko', 'Økologisk'), chk('z', 'Kun 75 cl'))),
      h('button.btn.sm', { type: 'button', onclick: () => { location.hash = '#/vine'; } }, 'Nulstil filtre')),
    h('div', h('div.toolbar', count, h('label.small.muted', 'Sortér ', sortSel)), understood, res)));
  function draw() {
    const qq = {};
    for (const [k, v] of Object.entries(F)) { if (k === 'lager') { if (v !== '1') qq.lager = '0'; } else if (v && !(k === 'sort' && v === (F.q ? 'rel' : 'shops'))) qq[k] = v; }
    setQuery(qq);
    // søgningen læses som almindelige ord: type, land, region, drue, pris, mad, årgang og stavefejl ("rødvin under 150 fra Italien")
    const P = parseQuery(F.q, D);
    const ft = new Set(F.t.split(',').filter(Boolean));
    let L = matchWines(ws, P, D, { t: ft, co: F.co, r: F.r, g: F.g, pmin: +F.pmin || null, pmax: +F.pmax || null }).filter(w => (F.lager !== '1' || (w.s & 1)) && (!F.tilbud || w.dl) && (!F.score || w.sc) && (!F.oko || w.o.includes('oko')) && (!F.z || w.z === 75)
      && (!F.dw || (s => s && (F.dw === 'klar' ? ['klar', 'top', 'snart'].includes(s.k) : s.k === F.dw))(dwStatus(dwFromRow(w)))));
    // priser er kassepriser (flaskepris ved køb af fx 6); vine over 1.000 kr. kommer efter de andre undtagen ved pris ↓ og søgning "over 1000 kr."
    const cf = (P.pmin && P.pmin >= PRICEY) || +F.pmin >= PRICEY ? () => 0 : cheapFirst;
    const S = { rel: relSort(P), pris: (a, b) => price(a) - price(b), 'pris-': (a, b) => price(b) - price(a), pris1: (a, b) => a.p - b.p, score: (a, b) => cf(a, b) || (b.sc || 0) - (a.sc || 0) || price(a) - price(b), justeret: (a, b) => cf(a, b) || (b.sa || 0) - (a.sa || 0) || price(a) - price(b), merpoint: (a, b) => cf(a, b) || (b.mp ?? -99) - (a.mp ?? -99), rabat: (a, b) => b.dl - a.dl, aar: (a, b) => (a.y || 9999) - (b.y || 9999), shops: (a, b) => cf(a, b) || b.ps - a.ps || price(a) - price(b) }[F.sort === 'pris6' ? 'pris' : F.sort] || ((a, b) => cf(a, b) || b.ps - a.ps);
    understood.replaceChildren(...(F.q.trim() && (P.chips.length > P.words.length || P.fixed.length) ? [h('span.muted', 'Søgningen forstås som: '), P.chips.map(c => h('span.chip', c)), P.fixed.length ? h('span.small.muted', ' · stavet ' + P.fixed.map(([a, b]) => `"${b}" (ikke "${a}")`).join(', ')) : null].flat().filter(Boolean) : []));
    L.sort(S);
    count.textContent = plural(L.length, 'vin', 'vine');
    res.replaceChildren(L.length ? pageList(L, { mp: F.sort === 'merpoint' || F.sort === 'justeret' }) : empty('Ingen vine', 'Prøv at løsne filtrene.'));
  }
  draw();
}
function pageList(L, opts = {}) {
  const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); let n = 0;
  const more = h('div', { style: { textAlign: 'center', padding: '12px' } }, h('button.btn', { type: 'button', onclick: () => step() }, 'Vis 50 mere'));
  const step = () => { L.slice(n, n + 50).forEach(w => box.insertBefore(wineRow(w, opts), more)); n += 50; more.hidden = n >= L.length; };
  box.append(more); step();
  // uendelig scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && n < L.length) step(); }), { rootMargin: '600px' }); io.observe(more);
  return box;
}
