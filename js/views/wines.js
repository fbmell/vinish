import { h, kr, TYPES, typeDot, empty, plural } from '../ui.js';
import { price, cheapFirst, PRICEY } from '../lib/price.js';
import { D, wines, allWines, youngHistory } from '../data.js';
import { wineRow, noPrices, dwFromRow, qtySeg } from '../comp.js';
import { setQuery } from '../nav.js';
import { fold } from '../lib/norm.js';
import { status as dwStatus } from '../lib/aging.js';
import { parseQuery, matchWines, relSort, regionSet } from '../lib/search.js';

const SORTS = [['rel', 'Relevans'], ['pris', 'Pris ↑'], ['pris-', 'Pris ↓'], ['score', 'Kritikerscore (gennemsnit)'], ['justeret', 'Kritikerscore (justeret)'], ['merpoint', 'Mest point for pengene'], ['rabat', 'Rabat'], ['aar', 'Årgang (ældst)'], ['shops', 'Flest butikker']];
export async function render(el, args, q) {
  el.dataset.title = 'Vine';
  let ws = await (q.lager === '0' ? allWines() : wines());
  el.append(h('h1', 'Vine'));
  if (!ws.length) { el.append(noPrices(), h('div', { style: { marginTop: '20px' } }, empty('Ingen vine endnu', 'Vinene dukker op her, så snart den første prisindhentning er kørt.'))); return; }
  const F = Object.assign({ q: '', t: '', co: '', r: '', g: '', butik: '', pmin: '', pmax: '', lager: '1', tilbud: '', score: '', oko: '', dw: '', sort: q.q ? 'rel' : 'shops', z: '' }, q);
  if (F.lager === '0') F.lager = '';
  const res = h('div'); const count = h('span.muted'); const understood = h('div.understood');
  const sel = (key, opts, ph) => { const s = h('select.input', { onchange: () => { F[key] = s.value; last = key; draw(); } }, h('option', { value: '' }, ph), opts.map(([v, t]) => h('option', { value: v, selected: F[key] === v }, t))); return s; };
  // Land, region og drue er "facetter": hver liste viser kun det, der findes blandt vinene, de ANDRE filtre giver (med antal),
  // så fx Danmark kun giver danske regioner og de druer, der dyrkes i Danmark. Listerne fyldes i draw().
  let last = ''; // senest ændrede facet – de andre nulstilles, hvis de ikke længere giver nogen vine
  const fsel = (key, ph) => { const s = h('select.input', { onchange: () => { F[key] = s.value; last = key; draw(); } }); s._ph = ph; return s; };
  const coSel = fsel('co', 'Alle lande'), rSel = fsel('r', 'Alle regioner'), gSel = fsel('g', 'Alle druer'), sSel = fsel('butik', 'Alle butikker');
  if (F.sort === 'pris1') F.sort = 'pris'; // gammelt link
  // pris hos den valgte butik (for det valgte antal flasker), ellers den laveste
  const shopPrice = w => { const x = F.butik && w.sh && w.sh.find(s => s[0] === F.butik); return x ? x[1] : price(w); };
  const fill = (s, items, cur) => { // items: [[id, navn, antal]]
    if (cur && !items.some(x => x[0] === cur)) items = [[cur, (D.country[cur] || D.region[cur] || D.grape[cur] || D.shop[cur] || { name: cur }).name, 0], ...items];
    s.replaceChildren(h('option', { value: '' }, s._ph), ...items.map(([v, t, n]) => h('option', { value: v, selected: cur === v }, `${t} (${n})`)));
  };
  const chipEls = {};
  const text = h('input.input', { type: 'search', placeholder: 'Fx "rødvin under 150 fra Italien"', value: F.q, oninput: () => { F.q = text.value; if (F.q && F.sort === 'shops') F.sort = 'rel'; draw(); } });
  const types = h('div.chips', Object.entries(TYPES).map(([k, t]) => { const b = h('button.chip' + (F.t.split(',').includes(k) ? '.sel' : ''), { type: 'button', onclick: () => { const s = new Set(F.t.split(',').filter(Boolean)); s.has(k) ? s.delete(k) : s.add(k); F.t = [...s].join(','); b.classList.toggle('sel'); last = 't'; draw(); } }, typeDot(k), t); chipEls[k] = b; return b; }));
  const num = (key, ph) => h('input.input', { type: 'number', min: 0, placeholder: ph, value: F[key], oninput: e => { F[key] = e.target.value; draw(); } });
  const chk = (key, label, off) => h('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px' } }, h('input', { type: 'checkbox', checked: !!F[key], onchange: e => { F[key] = e.target.checked ? '1' : ''; draw(); if (off && !F[key]) off(); } }), label);
  const sortSel = h('select.input', { style: { width: 'auto' }, onchange: () => { F.sort = sortSel.value; draw(); } }, SORTS.map(([v, t]) => h('option', { value: v, selected: F.sort === v }, t)));
  el.append(h('div.wines-layout',
    h('aside.filters',
      h('div.fgroup', h('h4', 'Søg'), text, navigator.mediaDevices ? h('a.small.scanlink', { href: '#/scan' }, '📷 Scan en stregkode') : null),
      h('button.btn.sm.filters-toggle', { type: 'button', onclick: e => { const a = e.target.closest('.filters'); a.classList.toggle('open'); e.target.textContent = a.classList.contains('open') ? 'Skjul filtre' : 'Flere filtre'; } }, 'Flere filtre'),
      h('div.fgroup', h('h4', 'Type'), types),
      h('div.fgroup', h('h4', 'Pris pr. flaske (kr.)'), h('div.range2', num('pmin', 'fra'), num('pmax', 'til'))),
      h('div.fgroup', h('h4', 'Land'), coSel),
      h('div.fgroup', h('h4', 'Region'), rSel),
      h('div.fgroup', h('h4', 'Drue'), gSel),
      h('div.fgroup', h('h4', 'Butik'), sSel),
      h('div.fgroup', h('h4', 'Drikkevindue'), sel('dw', [['klar', 'Klar til at drikke nu'], ['gem', 'Bør gemmes'], ['top', 'På sit højeste']], 'Alle')),
      h('div.fgroup', h('h4', 'Vis kun'), h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, chk('lager', 'På lager', () => allWines().then(L => { ws = L; draw(); })), chk('tilbud', youngHistory() ? 'Prisfald' : 'Virkelig gode tilbud'), chk('score', 'Med kritikerscore'), chk('oko', 'Økologisk'), chk('z', 'Kun 75 cl'))),
      h('button.btn.sm', { type: 'button', onclick: () => { location.hash = '#/vine'; } }, 'Nulstil filtre')),
    h('div', qtySeg(), h('div.toolbar', count, h('label.small.muted', 'Sortér ', sortSel)), understood, res)));
  function draw() {
    // søgningen læses som almindelige ord: type, land, region, drue, pris, mad, årgang og stavefejl ("rødvin under 150 fra Italien")
    const P = parseQuery(F.q, D);
    const ft = new Set(F.t.split(',').filter(Boolean));
    // først alt undtagen type/land/region/drue (fra filtrene ELLER fra søgningen, fx "rødvin fra Italien") …
    const base = matchWines(ws, Object.assign({}, P, { t: new Set(), co: '', r: '', g: '' }), D, F.butik ? {} : { pmin: +F.pmin || null, pmax: +F.pmax || null }).filter(w => (!F.butik || ((!+F.pmin || shopPrice(w) >= +F.pmin) && (!+F.pmax || shopPrice(w) <= +F.pmax))) && (F.lager !== '1' || (w.s & 1)) && (!F.tilbud || w.dl) && (!F.score || w.sc) && (!F.oko || w.o.includes('oko')) && (!F.z || w.z === 75)
      && (!F.dw || (s => s && (F.dw === 'klar' ? ['klar', 'top', 'snart'].includes(s.k) : s.k === F.dw))(dwStatus(dwFromRow(w)))));
    // … så facetterne; hver facets liste tælles på vinene, de andre facetter giver
    let fac;
    const facets = () => {
      const t = ft.size ? ft : P.t, co = F.co || P.co, r = F.r || P.r, g = F.g || P.g, rs = r ? regionSet(D, r) : null;
      const pr = { t: t.size ? w => t.has(w.c) : null, co: co ? w => w.co === co : null, r: rs ? w => rs.has(w.r) : null, g: g ? w => w.g.includes(g) : null, butik: F.butik ? w => !!(w.sh && w.sh.some(s => s[0] === F.butik)) : null };
      const without = (...ks) => base.filter(w => Object.entries(pr).every(([kk, f]) => ks.includes(kk) || !f || f(w)));
      const tally = (L, key) => { const m = {}; for (const w of L) for (const v of [].concat(w[key])) if (v) m[v] = (m[v] || 0) + 1; return m; };
      return { L: without(''), n: { t: tally(without('t'), 'c'), co: tally(without('co', 'r'), 'co'), /* land står over region: listen følger ikke regionen, så man kan skifte land (regionen nulstilles) */ r: tally(without('r'), 'r'), g: tally(without('g'), 'g'), butik: (L => { const m = {}; for (const w of L) for (const [s] of w.sh || []) m[s] = (m[s] || 0) + 1; return m; })(without('butik')) } };
    };
    fac = facets();
    // en valgt facet, der ikke længere giver nogen vine sammen med det senest valgte (Bordeaux, når man vælger Danmark), nulstilles
    if (['t', 'co', 'r', 'g', 'butik'].includes(last)) for (let i = 0; i < 4; i++) {
      const rN = id => [...regionSet(D, id)].reduce((a, x) => a + (fac.n.r[x] || 0), 0);
      const dead = ['r', 'g', 'co', 'butik'].find(k => k !== last && F[k] && !(k === 'r' ? rN(F.r) : fac.n[k][F[k]]));
      if (!dead) break; F[dead] = ''; fac = facets();
    }
    let L = fac.L;
    const qq = {};
    for (const [k, v] of Object.entries(F)) { if (k === 'lager') { if (v !== '1') qq.lager = '0'; } else if (v && !(k === 'sort' && v === (F.q ? 'rel' : 'shops'))) qq[k] = v; }
    setQuery(qq);
    // listerne: lande efter antal, regioner og druer alfabetisk; en regions antal tæller dens underregioner med
    fill(coSel, D.countries.filter(c => fac.n.co[c.id]).sort((a, b) => fac.n.co[b.id] - fac.n.co[a.id]).map(c => [c.id, c.name, fac.n.co[c.id]]), F.co);
    const rCount = id => [...regionSet(D, id)].reduce((a, x) => a + (fac.n.r[x] || 0), 0);
    fill(rSel, D.regions.map(r => [r.id, r.name, rCount(r.id)]).filter(x => x[2]).sort((a, b) => a[1].localeCompare(b[1], 'da')), F.r);
    fill(sSel, Object.keys(fac.n.butik).filter(s => D.shop[s]).map(s => [s, D.shop[s].name, fac.n.butik[s]]).sort((a, b) => a[1].localeCompare(b[1], 'da')), F.butik);
    fill(gSel, D.grapes.filter(g => fac.n.g[g.id]).sort((a, b) => a.name.localeCompare(b.name, 'da')).map(g => [g.id, g.name, fac.n.g[g.id]]), F.g);
    for (const [k, b] of Object.entries(chipEls)) { const on = ft.has(k); b.disabled = !on && !fac.n.t[k]; b.title = on || fac.n.t[k] ? `${fac.n.t[k] || 0} vine` : 'Ingen vine med de andre filtre'; }
    last = '';
    // priser er kassepriser (flaskepris ved køb af fx 6); vine over 1.000 kr. kommer efter de andre undtagen ved pris ↓ og søgning "over 1000 kr."
    const cf = (P.pmin && P.pmin >= PRICEY) || +F.pmin >= PRICEY ? () => 0 : cheapFirst;
    const S = { rel: relSort(P), pris: (a, b) => shopPrice(a) - shopPrice(b), 'pris-': (a, b) => shopPrice(b) - shopPrice(a), pris1: (a, b) => a.p - b.p, score: (a, b) => cf(a, b) || (b.sc || 0) - (a.sc || 0) || price(a) - price(b), justeret: (a, b) => cf(a, b) || (b.sa || 0) - (a.sa || 0) || price(a) - price(b), merpoint: (a, b) => cf(a, b) || (b.mp ?? -99) - (a.mp ?? -99), rabat: (a, b) => b.dl - a.dl, aar: (a, b) => (a.y || 9999) - (b.y || 9999), shops: (a, b) => cf(a, b) || b.ps - a.ps || shopPrice(a) - shopPrice(b) }[F.sort === 'pris6' ? 'pris' : F.sort] || ((a, b) => cf(a, b) || b.ps - a.ps);
    understood.replaceChildren(...(F.q.trim() && (P.chips.length > P.words.length || P.fixed.length) ? [h('span.muted', 'Søgningen forstås som: '), P.chips.map(c => h('span.chip', c)), P.fixed.length ? h('span.small.muted', ' · stavet ' + P.fixed.map(([a, b]) => `"${b}" (ikke "${a}")`).join(', ')) : null].flat().filter(Boolean) : []));
    L.sort(S);
    count.textContent = plural(L.length, 'vin', 'vine');
    res.replaceChildren(L.length ? pageList(L, { mp: F.sort === 'merpoint' || F.sort === 'justeret', shop: F.butik || null }) : empty('Ingen vine', 'Prøv at løsne filtrene.', h('p.small', h('a', { href: '#/smag/fri', onclick: () => { window.__sipFrom = 'fri'; } }, 'Drikker du en vin, Vinish ikke har? Smag den alligevel →'))));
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
