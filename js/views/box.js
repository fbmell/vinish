// Byg en kasse: vælg vine og antal – Vinish finder den billigste fordeling på butikkerne inkl. fragt og mængdepriser.
import { h, kr, empty, bottle, toast, ICONS, plural, fmtDate } from '../ui.js';
import { price, casePrice } from '../lib/price.js';
import { D, allWines, wineDetail, wineName } from '../data.js';
import { solve, lineCost } from '../lib/box.js';
import { fold } from '../lib/norm.js';
import { parseQuery, matchWines, relSort } from '../lib/search.js';
import * as store from '../store.js';
import { shareBtn } from './shared.js';

const shopName = s => (D.shop[s] || {}).name || s;
const k2 = v => kr(Math.round(v)) + ' kr.';
const clean = a => a.filter(x => x != null && x !== false);

export async function render(el) {
  el.dataset.title = 'Byg en kasse';
  await allWines();
  el.append(h('h1', 'Byg en kasse'),
    h('p.lede', 'Vælg vine og antal. Vinish finder den billigste måde at købe dem på – med fragt, fri fragt-grænser og mængderabatter regnet med.'));
  const body = h('div');
  el.append(adder(() => draw()), body);
  const det = {};
  let busy = 0;
  async function draw() {
    const my = ++busy;
    const ids = Object.keys(store.get().box || {});
    await Promise.all(ids.filter(id => D.wine[id] && !(id in det)).map(async id => { det[id] = await wineDetail(id); }));
    if (my !== busy) return;
    body.replaceChildren(...clean(view(ids, det, draw)));
  }
  await draw();
}

// Søg og tilføj + ønskelisten
function adder(redraw) {
  const inp = h('input.input', { type: 'search', placeholder: 'Søg og tilføj en vin – fx "barolo" eller "cava"', autocomplete: 'off', 'aria-label': 'Søg vin' });
  const res = h('div.boxres', { hidden: true });
  const run = () => {
    const q = fold(inp.value.trim()); res.replaceChildren();
    if (q.length < 2) { res.hidden = true; return; }
    const P = parseQuery(inp.value, D);
    const L = matchWines(D.wines.filter(w => w.s & 1), P, D).sort(relSort(P)).slice(0, 8);
    if (!L.length) res.append(h('div.small.muted', { style: { padding: '10px 14px' } }, 'Ingen vine på lager matcher.'));
    L.forEach(w => res.append(h('button.boxhit', { type: 'button', onclick: () => { store.setBox(w.id, store.boxQty(w.id) + 1); toast('Lagt i kassen: ' + wineName(w)); inp.value = ''; res.hidden = true; redraw(); } },
      bottle(w.c), h('span.nm', wineName(w)), h('span.small.muted', kr(price(w)) + ' kr.' + (casePrice(w) ? ` v/ ${w.pq} fl.` : '') + (w.ps > 1 ? ' · ' + w.ps + ' butikker' : '')), h('span.add', { html: ICONS.plus }))));
    res.hidden = false;
  };
  let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { res.hidden = true; inp.blur(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.boxadd')) res.hidden = true; });
  const S = store.get();
  const wishNew = () => S.wish.filter(id => D.wine[id] && (D.wine[id].s & 1) && !store.boxQty(id));
  const wbtn = wishNew().length ? h('button.btn.sm', { type: 'button', onclick: () => { const L = wishNew(); L.forEach(id => store.setBox(id, 1)); toast(plural(L.length, 'vin', 'vine') + ' fra ønskelisten lagt i kassen'); wbtn.remove(); redraw(); } }, '♥ Læg ønskelisten i kassen (' + wishNew().length + ')') : null;
  return h('div.boxadd', h('div.boxsearch', { html: ICONS.search }, inp, res), wbtn);
}

function view(ids, det, redraw) {
  if (!ids.length) return [empty('Kassen er tom', 'Søg en vin frem ovenfor, eller tryk "Læg i kassen" på en vins side. Læg gerne flere vine fra forskellige butikker i – det er dér, fordelingen sparer penge.')];
  const S = store.get();
  const off = S.boxOff || [];
  const items = ids.filter(id => D.wine[id]).map(id => ({ id, qty: S.box[id], offers: (det[id] && det[id].offers) || [] }));
  const gone = ids.filter(id => !D.wine[id]);
  const res = solve(items, D.shop, { exclude: off });
  const out = [];

  // Vinene i kassen
  const list = h('div.card.boxlist');
  items.forEach(it => {
    const w = D.wine[it.id];
    const inStock = it.offers.filter(o => o.st && !o.ep);
    const low = inStock.length ? inStock.map(o => lineCost(o, it.qty)).reduce((a, c) => c.unit < a.unit ? c : a) : null;
    list.append(h('div.boxrow', bottle(w.c),
      h('div.bn', h('a.nm', { href: '#/vin/' + w.id }, wineName(w)), h('div.small.muted', low ? `fra ${kr(low.unit)} kr./fl.${low.tier ? ' ved ' + low.tier : ''} · ${plural(inStock.length, 'butik', 'butikker')} på lager` : 'Ikke på lager nogen steder')),
      stepper(it.qty, n => { store.setBox(it.id, n); redraw(); }),
      h('button.iconbtn.rm', { type: 'button', title: 'Fjern fra kassen', 'aria-label': 'Fjern', onclick: () => { store.setBox(it.id, 0); redraw(); } }, '×')));
  });
  gone.forEach(id => list.append(h('div.boxrow', bottle('r'), h('div.bn', h('span.nm.muted', 'Vin der ikke længere findes'), h('div.small.muted', 'Udgået af butikkerne siden sidste opdatering.')), h('span'), h('button.iconbtn.rm', { type: 'button', title: 'Fjern', onclick: () => { store.setBox(id, 0); redraw(); } }, '×'))));
  const nb = items.reduce((a, it) => a + it.qty, 0);
  out.push(h('div.section-h', { style: { marginTop: '22px' } }, h('h2', { style: { margin: 0 } }, 'I kassen'), h('span.muted.small', plural(nb, 'flaske', 'flasker') + ' · ' + plural(items.length, 'vin', 'forskellige vine')),
    h('span', { style: { marginLeft: 'auto', display: 'flex', gap: '8px' } }, shareBtn(() => ({ box: Object.fromEntries(items.map(it => [it.id, it.qty])), title: 'Min kasse fra Vinish' }), 'Del kassen'),
    h('button.btn.sm.ghost', { type: 'button', onclick: () => { if (confirm('Tøm kassen?')) { store.clearBox(); redraw(); } } }, 'Tøm kassen'))), list);

  // Butikker, der kan bruges
  const shopIds = [...new Set(items.flatMap(it => it.offers.filter(o => o.st && !o.ep).map(o => o.s)))].sort((a, b) => shopName(a).localeCompare(shopName(b), 'da'));
  if (shopIds.length > 1 || off.length) out.push(h('details.boxshops', { open: off.length > 0 },
    h('summary', 'Butikker', off.length ? h('span.muted', ` · ${off.length} fravalgt`) : h('span.muted', ' · alle med')),
    h('p.small.muted', 'Tryk på en butik for at lade den ude af regnestykket – fx hvis du ikke vil oprette en konto der.'),
    h('div.chips', shopIds.concat(off.filter(s => !shopIds.includes(s))).map(s => h('button.chip.tog' + (off.includes(s) ? '' : '.on'), { type: 'button', onclick: () => { store.toggleBoxShop(s); redraw(); } }, off.includes(s) ? '✕ ' : '✓ ', shopName(s))))));

  // Resultatet
  if (!res.shops.length) {
    out.push(h('div.note', { style: { marginTop: '18px' } }, off.length ? 'Ingen af vinene er på lager i de butikker, du har valgt.' : 'Ingen af vinene er på lager lige nu.'));
    return out;
  }
  const sum = h('div.card.boxsum',
    h('div.small.muted', 'Billigste kasse'),
    h('div.pricebig', k2(res.total)),
    h('div', `${plural(res.bottles, 'flaske', 'flasker')} fra ${plural(res.shops.length, 'butik', 'butikker')} · varer ${k2(res.items)} + fragt ${res.ship ? k2(res.ship) : '0 kr.'}` + (res.shops.some(x => x.unk) ? ` (+ ukendt fragt hos ${res.shops.filter(x => x.unk).map(x => shopName(x.s)).join(', ')})` : '')),
    savings(res));
  out.push(h('h2', { style: { marginTop: '26px' } }, 'Sådan køber du billigst'), sum);
  if (!res.ok) out.push(h('div.note', { style: { marginTop: '10px' } }, res.shops.filter(x => x.minShort).map(x => `${shopName(x.s)} kræver et mindstekøb på ${k2(D.shop[x.s].min_order)} – læg varer for ${k2(x.minShort)} mere i kurven der, eller fravælg butikken ovenfor.`).join(' ')));
  if (!res.exact) out.push(h('p.small.muted', 'Med så mange vine har Vinish ikke nået at prøve alle fordelinger – dette er den billigste, den har fundet.'));
  const grid = h('div.boxgrid');
  res.shops.forEach(x => grid.append(shopCard(x)));
  out.push(grid);
  if (res.missing.length) out.push(h('div.card', { style: { marginTop: '14px' } }, h('h3', { style: { marginTop: 0 } }, 'Ikke med i kassen'),
    h('p.small.muted', off.length ? 'Disse vine er ikke på lager i de butikker, du har valgt:' : 'Disse vine er ikke på lager i nogen butik lige nu:'),
    h('ul', res.missing.map(it => h('li', h('a', { href: '#/vin/' + it.id }, wineName(D.wine[it.id])))))));
  out.push(h('p.tiny.muted', { style: { marginTop: '14px' } },
    `Priser og lagerstatus fra ${D.meta && D.meta.updated ? fmtDate(D.meta.updated) : 'seneste opdatering'} – tjek altid i butikken, før du bestiller. Fragt er levering til privatadresse som oplyst af butikkerne (se `, h('a', { href: '#/butikker' }, 'Butikker og fragt'),
    '). Mængdepriser regnes pr. vin; rabatter på blandede kasser (fx "Mix 6") er ikke regnet med. Hver vin købes i én butik.'));
  return out;
}

function savings(res) {
  const lines = [];
  const best1 = res.single[0];
  if (res.naive && res.naive.total - res.total >= 1)
    lines.push(h('div.save', `${k2(res.naive.total - res.total)} billigere end at købe hver vin, hvor den er billigst`), h('div.tiny.muted', `(det ville give ${k2(res.naive.total)} med fragt fra ${plural(res.naive.n, 'butik', 'butikker')})`));
  if (best1 && (res.shops.length > 1 || res.shops[0].s !== best1.s) && best1.total - res.total >= 1)
    lines.push(h('div.small', { style: { marginTop: '6px' } }, `Alt fra én butik: billigst hos ${shopName(best1.s)} for ${k2(best1.total)} (${k2(best1.total - res.total)} mere).`));
  else if (res.shops.length === 1 && best1 && res.shops[0].s === best1.s) lines.push(h('div.small', { style: { marginTop: '6px' } }, 'Alt fra én butik er også det billigste.'));
  else if (!best1 && res.shops.length > 1) lines.push(h('div.small.muted', { style: { marginTop: '6px' } }, 'Ingen butik har alle vinene på lager.'));
  return lines.length ? h('div', { style: { marginTop: '10px' } }, lines) : null;
}

function shopCard(x) {
  const sh = D.shop[x.s] || {};
  const rows = x.lines.map(l => {
    const w = D.wine[l.it.id];
    const notes = clean([
      l.tier ? `mængdepris v/ ${l.tier}` : null,
      l.n !== l.it.qty ? `sælges i kasser à ${l.o.mk} – du får ${l.n}` : null]);
    return h('div.bline',
      h('span.q', l.n + ' ×'),
      h('div.bn', h('a', { href: l.o.u, target: '_blank', rel: 'noopener', title: 'Åbn varen i butikken' }, wineName(w), h('span.ext', { html: ICONS.ext })),
        h('div.tiny.muted', kr(l.unit) + ' kr./fl.' + (notes.length ? ' · ' + notes.join(' · ') : '')),
        l.up ? h('div.tiny.tip', l.up.diff <= 0 ? `Tip: ${l.up.n} fl. koster ${k2(l.up.cost)} i alt – ${k2(-l.up.diff)} mindre end ${l.n}` : `Tip: ${l.up.n} fl. koster kun ${k2(l.up.diff)} mere (${k2(l.up.cost)} i alt)`) : null),
      h('b.num', k2(l.cost)));
  });
  const free = sh.free_from != null ? `fri fragt fra ${kr(sh.free_from)} kr.` : sh.min_order ? `mindstekøb ${kr(sh.min_order)} kr.` : '';
  return h('div.card.boxshop',
    h('div.bs-h', h('h3', shopName(x.s)), h('b.num', k2(x.total))),
    rows,
    h('div.bline.foot', h('span'), h('div.small.muted', 'Varer'), h('span.num', k2(x.sub))),
    h('div.bline.foot', h('span'), h('div.small.muted', 'Fragt' + (free ? ' · ' + free : '')), h('span.num', x.unk ? h('span.muted', 'ukendt') : x.ship ? k2(x.ship) : h('span.save', 'Gratis'))),
    x.unk ? h('div.tiny.tip', `${shopName(x.s)} oplyser ikke fragten under ${kr(sh.free_from)} kr. før kassen – den er ikke regnet med.` + (x.toFreeUnk ? ` Køb for ${k2(x.toFreeUnk)} mere, så er den gratis.` : '')) : null,
    x.toFree ? h('div.tiny.tip', `Køb for ${k2(x.toFree)} mere her, så er fragten gratis (sparer ${k2(x.ship)}).`) : null,
    sh.url ? h('a.small', { href: sh.url, target: '_blank', rel: 'noopener', style: { display: 'inline-block', marginTop: '8px' } }, 'Til ' + shopName(x.s) + ' →') : null);
}

export function stepper(n, set) {
  return h('span.stepper',
    h('button', { type: 'button', 'aria-label': 'Én færre', onclick: e => { e.preventDefault(); set(n - 1); } }, '−'),
    h('b', n),
    h('button', { type: 'button', 'aria-label': 'Én mere', onclick: e => { e.preventDefault(); set(n + 1); } }, '+'));
}
