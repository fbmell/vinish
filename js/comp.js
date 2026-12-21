// Delte komponenter: vinrækker, drikkevindue, druekort, prisgraf.
import { BOX } from './features.js';
import { h, svgEl, kr, bottle, typeDot, structBars, TYPES, plural, ICONS, toast } from './ui.js';
import { D, wineName, countryName, regionName, load, chooseQty } from './data.js';
import { sized } from './lib/img.js';
import { status as dwStatus } from './lib/aging.js';
import * as store from './store.js';
import { price, casePrice, pricey, basePrice, QTYS, getQty } from './lib/price.js';

const NOW = new Date().getFullYear();
export const DW_SRC = { b: 'butik', k: 'kritiker', e: 'estimat' };
export function dwFromRow(w) { return w.dw ? { from: w.dw[0], to: w.dw[1], src: DW_SRC[w.dw[2]] || 'estimat' } : null; }
export function dwChip(dw) {
  if (!dw) return null; const s = dwStatus(dw); if (!s) return null;
  const cls = { gem: 'blue', klar: 'green', top: 'green', snart: 'amber', over: 'wine' }[s.k];
  return h('span.chip.' + cls, { title: `Drikkevindue ${dw.from}–${dw.to}${dw.src === 'estimat' ? ' (estimat)' : ''}` }, s.txt + (dw.src === 'estimat' ? ' *' : ''));
}
export function wineRow(w, opts = {}) {
  // typeprik og tekst holdes sammen (ellers stod prikken alene på en linje på mobil)
  const meta = [h('span.mt.small.muted', typeDot(w.c), [TYPES[w.c], countryName(w.co), regionName(w.r) !== countryName(w.co) ? regionName(w.r) : ''].filter(Boolean).join(' · '))];
  const chips = [];
  if (w.dl && !opts.price) chips.push(h('span.chip.green', '−' + Math.round(w.dl) + ' %'));
  else if (w.s & 2 && !opts.price) chips.push(h('span.chip.green', { title: 'Butikkens eget tilbud eller ugetilbud lige nu' }, 'Tilbud'));
  if (w.o.includes('mbr') && !opts.shop) chips.push(h('span.chip.blue', { title: 'Den laveste pris er Vininvestorens medlemspris (kræver medlemskab af vinklubben, 99 kr./md.).' }, 'Medlemspris'));
  if (w.gp === 1 && !w.dl && !opts.price) chips.push(h('span.chip.green', { title: 'God pris nu: markant under de andre butikker eller den laveste pris, Vinish har set. Se forklaringen på vinens side.' }, 'God pris'));
  else if (w.gp === -1) chips.push(h('span.chip.amber', { title: 'Vinen har været markant billigere de seneste uger.' }, 'Plejer at være billigere'));
  if (w.sc) chips.push(h('span.chip.gold', { title: `Højeste internationale kritikerscore, som butikkerne oplyser${w.sa ? ` · justeret ${String(w.sa).replace('.', ',')} (${w.sn} ${w.sn === 1 ? 'kritiker' : 'kritikere'})` : ''}` }, (Number.isInteger(w.sc) ? w.sc : String(w.sc).replace('.', ',')) + ' p'));
  if (opts.mp && w.mp != null) chips.push(h('span.chip.green', { title: 'Merpoint: justeret score minus den score, man kan forvente til prisen' }, (w.mp > 0 ? '+' : '') + String(w.mp).replace('.', ',') + ' merpoint'));
  if (!(w.s & 1)) chips.push(h('span.chip', 'Udsolgt'));
  if (opts.dw !== false) { const c = dwChip(dwFromRow(w)); if (c) chips.push(c); }
  if (w.o.includes('oko')) chips.push(h('span.chip.green', 'Øko'));
  if (opts.note) chips.push(h('span.tiny.rownote', opts.note));
  return h('a.wrow' + (pricey(w) ? '.pricey' : ''), { href: '#/vin/' + w.id },
    rowThumb(w),
    h('div.hd', h('div.nm', w.n + (w.y ? ' ' + w.y : ''), opts.heart === false ? null : heartBtn(w.id)), h('div.pr', w.pr + (w.z && w.z !== 75 ? ` · ${String(w.z).replace('.', ',')} cl` : ''))),
    h('div.meta', meta, chips),
    // hovedprisen er kasseprisen (flaskepris ved køb af fx 6), enkeltprisen står med småt
    h('div.price', opts.price ?? (opts.shop && w.sh && w.sh.find(s => s[0] === opts.shop) ? shopPriceBlock(w, opts.shop) : null) ?? [h('b', w.p ? kr(price(w)) + ' kr.' : '–'), casePrice(w) ? h('div.tiny.save', { title: `Flaskepris ved køb af ${w.pq} flasker. Én flaske koster ${kr(w.p)} kr.` }, `v/ ${w.pq} fl. · 1 fl. ${kr(w.p)} kr.`) : null], h('div.tiny.muted', w.ps ? plural(w.ps, 'butik', 'butikker') : '')));
}
// prisen hos én bestemt butik (butiksfilteret på Vine) – og den billigste, hvis en anden butik er billigere
function shopPriceBlock(w, s) {
  const x = w.sh.find(o => o[0] === s), best = w.sh[0];
  return [h('b', kr(x[1]) + ' kr.'), h('div.tiny.muted', 'hos ' + ((D.shop[s] || {}).name || s)), best && best[0] !== s && best[1] < x[1] - 0.5 ? h('div.tiny.save', `billigst ${kr(best[1])} kr. hos ${(D.shop[best[0]] || {}).name || best[0]}`) : null];
}
// Prisvalget: hvor mange flasker køber du? Gælder alle priser på hele siden og huskes på enheden
export function qtySeg() {
  const n = getQty();
  return h('div.qty', { title: 'Mange butikker giver rabat ved 6 eller 12 flasker. Valget gælder alle priser på Vinish.' }, h('span.small.muted', 'Pris ved køb af'), h('span.seg', { role: 'group', 'aria-label': 'Pris ved køb af antal flasker' }, QTYS.map(k => h('button' + (k === n ? '.on' : ''), { type: 'button', 'aria-pressed': k === n ? 'true' : 'false', onclick: () => { if (k !== getQty()) chooseQty(k); } }, k === 1 ? '1 flaske' : String(k)))));
}
// Små billeder i vinlisterne: data/img.json hentes først, når siden er vist (loadRowImages fra app.js); indtil da – og når en vin
// ikke har billede, eller billedet ikke kan hentes – vises den farvede silhuet. Billedet hentes fra butikken (no-referrer, lazy).
let IMG = null, imgReq = null; const waiting = new Set();
export function loadRowImages() {
  if (!imgReq) imgReq = load('img.json', null).then(j => { if (!j || !j.w) return; IMG = j; for (const el of waiting) fillThumb(el); waiting.clear(); }).catch(() => { });
  return imgReq;
}
const imgFor = id => { const x = IMG && IMG.w[id]; return x ? IMG.p[x[0]] + x[1] : null; };
function thumbImg(u, c) {
  const img = h('img.rowimg', { src: sized(u, 120), alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
  const back = () => { if (img.parentNode) img.replaceWith(bottle(c)); };
  img.addEventListener('error', back);
  img.addEventListener('load', () => { if (img.naturalWidth < 20 || img.naturalWidth > img.naturalHeight * 1.6) back(); });
  return img;
}
function rowThumb(w) {
  if (IMG) { const u = imgFor(w.id); return u ? thumbImg(u, w.c) : bottle(w.c); }
  const b = bottle(w.c); b.dataset.wid = w.id; b.dataset.c = w.c; waiting.add(b); return b;
}
function fillThumb(el) { const u = imgFor(el.dataset.wid); if (u && el.parentNode) el.replaceWith(thumbImg(u, el.dataset.c)); }
export function wineList(list, max = 50, opts = {}) {
  const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
  let shown = 0;
  const more = h('button.btn', { type: 'button', style: { margin: '14px auto', display: 'flex' }, onclick: () => page() }, 'Vis flere');
  const page = () => { list.slice(shown, shown + max).forEach(w => box.insertBefore(wineRow(w, opts), moreWrap)); shown += max; moreWrap.hidden = shown >= list.length; };
  const moreWrap = h('div', more); box.appendChild(moreWrap); page();
  return box;
}
// Drikkevindue som tidslinje
export function dwBar(dw, vintage) {
  if (!dw) return null;
  const a = Math.min(dw.from, NOW, vintage || dw.from) - 1, b = Math.max(dw.to, NOW) + 2;
  const x = v => ((v - a) / (b - a) * 100) + '%';
  const w = (u, v) => ((v - u) / (b - a) * 100) + '%';
  const ticks = []; const step = b - a > 30 ? 10 : b - a > 14 ? 5 : 2;
  for (let t = Math.ceil(a / step) * step; t <= b; t += step) ticks.push(h('span.tick', { style: { left: x(t) } }, t));
  return h('div.dwbar', h('div.axis'), h('div.win', { style: { left: x(dw.from), width: w(dw.from, dw.to + 1) } }),
    dw.peak ? h('div.peak', { style: { left: x(dw.peak[0]), width: w(dw.peak[0], dw.peak[1] + 1) }, title: 'Toppunkt' }) : null,
    h('div.now', { style: { left: x(NOW + (new Date().getMonth() / 12)) } }), ticks);
}
export function dwBlock(dw, vintage) {
  if (!dw) return h('p.muted', 'Intet drikkevindue.');
  const s = dwStatus(dw);
  return h('div', h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' } },
    h('span.dwstat.' + s.k, s.txt), h('span.muted', `${dw.from}–${dw.to}`), dw.peak ? h('span.muted.small', `top ${dw.peak[0]}–${dw.peak[1]}`) : null,
    dw.src === 'estimat' ? h('span.badge-est', 'Estimat') : dw.src === 'kritiker' ? h('span.badge-src', 'Fra kritikeren' + (dw.c ? ' (' + dw.c + ')' : '') + (dw.s && D.shop[dw.s] ? ', via ' + D.shop[dw.s].name : '')) : h('span.badge-src', 'Fra butikken' + (dw.s && D.shop[dw.s] ? ' (' + D.shop[dw.s].name + ')' : ''))),
    dwBar(dw, vintage),
    dw.why && dw.why.length ? h('details.small.muted', h('summary', 'Sådan er estimatet regnet'), h('ul', dw.why.map(x => h('li', x)))) : dw.txt ? h('p.small.muted', dw.src === 'butik' ? '"' + dw.txt + '"' : dw.txt) : null);
}
export function grapeCard(g, extra) {
  return h('a.card.grape-card', { href: '#/drue/' + g.id },
    h('div.c', typeDot(g.color), h('h3', { style: { margin: 0 } }, g.name)),
    h('p', g.text), structBars(g), extra || null);
}
// Prishistorik som linjegraf (én linje pr. butik)
export function priceChart(hist) {
  const shops = Object.keys(hist || {}); if (!shops.length) return null;
  const pts = shops.flatMap(s => Object.entries(hist[s]).map(([d, p]) => ({ s, d: new Date(d + 'T12:00:00'), p })));
  if (new Set(pts.map(p => +p.d)).size < 2) return null; // kun én dato: intet at tegne endnu
  const W = 640, H = 170, m = { l: 40, r: 10, t: 10, b: 22 };
  const xs = pts.map(p => +p.d), ys = pts.map(p => p.p);
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 864e5), y0 = Math.min(...ys) * 0.95, y1 = Math.max(...ys) * 1.05;
  const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b);
  const pal = ['var(--wine)', 'var(--gold)', 'var(--blue)', 'var(--green)', 'var(--amber)', 'var(--t-p)'];
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'spark' });
  [y0, (y0 + y1) / 2, y1].forEach(v => { svg.appendChild(svgEl('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: 'ax' })); svg.appendChild(svgEl('text', { x: m.l - 6, y: Y(v) + 4, 'text-anchor': 'end' }, Math.round(v))); });
  svg.appendChild(svgEl('text', { x: m.l, y: H - 4 }, new Date(x0).toLocaleDateString('da-DK', { day: 'numeric', month: 'short' })));
  svg.appendChild(svgEl('text', { x: W - m.r, y: H - 4, 'text-anchor': 'end' }, new Date(x1).toLocaleDateString('da-DK', { day: 'numeric', month: 'short' })));
  shops.forEach((s, i) => {
    const ps = pts.filter(p => p.s === s).sort((a, b) => a.d - b.d);
    let d = ''; ps.forEach((p, j) => { d += (j ? 'H' + X(+p.d) + 'V' + Y(p.p) : 'M' + X(+p.d) + ',' + Y(p.p)); }); // trinkurve
    svg.appendChild(svgEl('path', { d, class: 'ln', stroke: pal[i % pal.length] }));
    ps.forEach(p => svg.appendChild(svgEl('circle', { cx: X(+p.d), cy: Y(p.p), r: 2.5, fill: pal[i % pal.length] }, svgEl('title', {}, `${(D.shop[s] || {}).name || s}: ${kr(p.p)} kr. (${p.d.toLocaleDateString('da-DK')})`))));
  });
  return h('div', svg, h('div.legend', shops.map((s, i) => h('span', h('i.dot', { style: { background: pal[i % pal.length] } }), (D.shop[s] || {}).name || s))));
}
// Ugens fund: en butik er markant billigere end den næstbilligste. Udvalg til forsiden: højst 2 pr. butik og 1 pr. producent;
// med kun to butikker og over 40 % springes over (risiko for to forskellige varer). Point og flere butikker trækker op.
export function pickFinds(F, n = 6) {
  const sc = f => { const w = D.wine[f.id]; return f.pct / 100 * (1 + 0.12 * Math.min(f.n - 1, 3)) + (w && w.sc ? (w.sc - 88) * 0.012 : 0); };
  // ikke vine over 1.000 kr. (sjældent relevante) – de står stadig under "Billigst ét sted" på Tilbud
  const L = F.filter(f => D.wine[f.id] && (D.wine[f.id].s & 1) && f.p <= 1000 && !(f.n === 2 && f.pct > 40)).sort((a, b) => sc(b) - sc(a));
  const out = [], perShop = {}, prods = new Set();
  for (const f of L) { const w = D.wine[f.id]; if ((perShop[f.s] || 0) >= 2 || prods.has(w.pr)) continue; out.push(f); perShop[f.s] = (perShop[f.s] || 0) + 1; prods.add(w.pr); if (out.length >= n) break; }
  return out;
}
// "Virkelig gode tilbud": kassepris mod laveste normalpris (begge på kassepris; q = antal flasker, p1 = én flaske)
// "Bedst først": rabatten, men en kendt vin (kritikerpoint, flere butikker) går foran en ukendt med lidt større rabat
export const dealRank = d => { const w = D.wine[d.id] || {}; return Math.min(d.pct, 45) + (w.sc ? (w.sc - 86) * 2 : 0) + Math.min((w.ps || 1) - 1, 4) * 3; };
export const dealPrice = (d, at = ' · ') => h('div', h('s', kr(d.normal_best) + ' kr.'), h('b', kr(d.p) + ' kr.'), d.q ? h('div.tiny.muted', `v/ ${d.q} fl. · 1 fl. ${kr(d.p1)} kr.`) : null, h('div.tiny.save', `−${Math.round(d.pct)} %${at}${(D.shop[d.s] || {}).name || d.s}`), d.until ? h('div.tiny.muted', 'til ' + d.until) : null);
export const findPrice = f => h('div', h('s', kr(f.next) + ' kr.'), h('b', kr(f.p) + ' kr.'), h('div.tiny.save', `−${Math.round(f.pct)} % hos ${(D.shop[f.s] || {}).name || f.s}${f.q ? ` v/ ${f.q} fl.` : ''}`), h('div.tiny.muted', `næstbilligst: ${(D.shop[f.ns] || {}).name || f.ns}`));
// Aktuel pris for ønskelistens prisfald: laveste kassepris på lager (pm, ellers p), og om vinen er på lager
export const curPrice = id => { const w = D.wine[id]; return w ? { p: basePrice(w), st: !!(w.s & 1) } : null; }; // altid kasseprisen, så et skift i prisvalget ikke ligner et prisfald
// Kort på forsiden: hvad er blevet billigere (eller kommet på lager igen) siden sidst
export function wishNewsCard() {
  const N = store.wishNews(curPrice);
  if (!N.drops.length && !N.back.length) return null;
  const n = N.drops.length;
  const rows = [...N.drops.sort((a, b) => (b.from - b.to) / b.from - (a.from - a.to) / a.from).map(x => [x.id, h('span', h('s.muted', kr(x.from) + ' kr.'), ' ', h('b', kr(x.to) + ' kr.'), h('span.save', ' −' + Math.round((1 - x.to / x.from) * 100) + ' %'))]),
    ...N.back.map(x => [x.id, h('span', h('span.chip.green', 'På lager igen'), ' ', h('b', kr(x.p) + ' kr.'))])].slice(0, 4);
  return h('section.section', h('div.card.wishnews',
    h('div.section-h', { style: { marginBottom: '8px' } }, h('h2', { style: { margin: 0 } }, '♥ Nyt på din ønskeliste'), h('a', { href: '#/kaelder?tab=oenskeliste' }, 'Se ønskelisten →')),
    h('p.small.muted', { style: { marginTop: 0 } }, [n ? `${n === 1 ? 'Én vin' : n + ' vine'} er blevet billigere` : null, N.back.length ? `${N.back.length === 1 ? 'én' : N.back.length} er på lager igen` : null].filter(Boolean).join(', og ') + ' siden du sidst så listen.'),
    rows.map(([id, price]) => { const w = D.wine[id]; return h('a.wn-row', { href: '#/vin/' + id }, bottle(w.c), h('span.nm', wineName(w)), price); })));
}
// Lille hjerte i vinrækken: læg på/tag af ønskelisten uden at åbne vinen (prisvagten: forsiden viser prisfald siden sidst)
export function heartBtn(id) {
  const b = h('button.rowheart', { type: 'button' });
  const draw = () => { const on = store.inWish(id); b.innerHTML = on ? ICONS.heartf : ICONS.heart; b.classList.toggle('on', on); b.title = on ? 'På ønskelisten – klik for at fjerne' : 'Følg prisen (ønskeliste)'; b.setAttribute('aria-label', b.title); };
  b.onclick = e => { e.preventDefault(); e.stopPropagation(); const w = D.wine[id]; const on = store.toggleWish(id, w && basePrice(w), w && (w.s & 1)); draw(); toast(on ? '♥ Lagt på ønskelisten – du får besked her, når prisen falder' : 'Fjernet fra ønskelisten'); };
  draw(); return b;
}
export function wishBtn(id) {
  const b = h('button.btn.sm', { type: 'button' });
  const draw = () => { const on = store.inWish(id); b.innerHTML = (on ? '♥ På ønskelisten' : '♡ Ønskeliste'); b.classList.toggle('on', on); };
  b.onclick = () => { const w = D.wine[id]; store.toggleWish(id, w && basePrice(w), w && (w.s & 1)); draw(); }; draw(); return b;
}
// "Læg i kassen" – bliver til − n + når vinen er i kassen
export function boxBtn(id, opts = {}) {
  if (!BOX) return null;
  const wrap = h('span.boxbtn');
  const draw = () => {
    const n = store.boxQty(id);
    const set = v => { store.setBox(id, v); draw(); };
    wrap.replaceChildren(...(n ? [h('span.stepper', h('button', { type: 'button', 'aria-label': 'Én færre', onclick: () => set(n - 1) }, '−'), h('b', n + ' fl.'), h('button', { type: 'button', 'aria-label': 'Én mere', onclick: () => set(n + 1) }, '+')), h('a.small', { href: '#/kasse' }, 'Se kassen →')]
      : [h('button.btn' + (opts.sm ? '.sm' : ''), { type: 'button', onclick: () => { set(1); toast('Lagt i kassen'); } }, h('span', { html: ICONS.box }), 'Læg i kassen')]));
  };
  draw(); return wrap;
}
export function likeBtns(kind, id) {
  const wrap = h('span.seg');
  const mk = (v, t, title) => h('button', { type: 'button', title, onclick: () => { store.like(kind, id, store.likeOf(kind, id) === v ? 0 : v); draw(); } }, t);
  const up = mk(1, '👍 Kan lide', 'Det kan jeg lide'), dn = mk(-1, '👎', 'Ikke min stil');
  const draw = () => { const v = store.likeOf(kind, id); up.classList.toggle('on', v === 1); dn.classList.toggle('on', v === -1); };
  wrap.append(up, dn); draw(); return wrap;
}
export function crumbs(...items) { return h('div.crumbs', items.filter(it => it != null && it !== '').map((it, i) => [i ? h('span', '›') : null, Array.isArray(it) ? h('a', { href: it[0] }, it[1]) : it])); }
export function noPrices() {
  return h('div.note', D.meta && D.meta.updated ? `Priserne er opdateret ${new Date(D.meta.updated + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' })}.` :
    'Priserne er på vej: den første indhentning fra butikkerne er ikke kørt endnu. Druer, regioner, kort, læring og din kælder virker allerede.');
}
