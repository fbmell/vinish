import { h, kr, TYPES, typeDot, empty, bottle, stars, toast, fmtDate, ICONS } from '../ui.js';
import { price, getQty } from '../lib/price.js';
import { goodPrice } from '../lib/goodprice.js';
import { imgUrls, sized } from '../lib/img.js';
import { D, allWines, findWine, hasWines, wineDetail, wineHistory, family, wineName, moved, youngHistory } from '../data.js';
import { crumbs, dwBlock, dwFromRow, priceChart, wishBtn, wineRow, boxBtn, qtySeg } from '../comp.js';
import * as store from '../store.js';
import { FACES } from '../lib/faces.js';

export async function render(el, [id]) {
  const w = await findWine(id);
  if (!w) { const mv = await moved(); if (mv[id] && await findWine(mv[id])) { location.replace('#/vin/' + mv[id]); return; } }
  if (!w) { el.append(empty('Vinen findes ikke', 'Den kan være udgået af butikkerne siden sidste opdatering.', h('a.btn', { href: '#/vine' }, 'Til vinene'))); return; }
  el.dataset.title = wineName(w);
  const [d, hist] = await Promise.all([wineDetail(id), wineHistory(id)]);
  const reg = D.region[w.r], co = D.country[w.co];
  el.append(crumbs(['#/vine', 'Vine'], co ? ['#/land/' + co.id, co.name] : null, reg ? ['#/region/' + reg.id, reg.name] : null, w.n));
  // butikkerne sorteres efter kasseprisen (flaskepris ved køb af højst 12, fx 6 stk.) – den pris de fleste køber til
  const offers = (d && d.offers || []).slice().sort((a, b) => (b.st - a.st) || cp(a).p - cp(b).p || a.p - b.p);
  const best = offers.find(o => o.st && !o.ep) || offers.find(o => o.st) || offers[0];
  const bc = best ? cp(best) : null;
  const dw = d && d.dw ? d.dw : dwFromRow(w);
  const r = store.rating(id);
  // Hoved
  el.append(h('div.split.winepage',
    h('div.w-head',
      h('div', { style: { display: 'flex', gap: '18px', alignItems: 'flex-start' } }, winePhoto(w, offers),
        h('div', { style: { minWidth: 0, flex: 1 } }, h('div.muted', { style: { fontWeight: 500 } }, w.pr ? h('a', { href: '#/producent/' + encodeURIComponent(w.pr) }, w.pr) : ''), h('h1', { style: { marginBottom: '8px' } }, w.n + (w.y ? ' ' + w.y : ' (uden årgang)')),
          h('div.chips', h('span.chip', typeDot(w.c), TYPES[w.c] || 'Vin'), co ? h('a.chip', { href: '#/land/' + co.id }, co.name) : null, reg ? h('a.chip', { href: '#/region/' + reg.id }, reg.name) : null,
            w.g.map(g => D.grape[g] ? h('a.chip.wine', { href: '#/drue/' + g }, D.grape[g].name) : null), d && d.cl ? h('span.chip', d.cl) : null, h('span.chip', String(w.z).replace('.', ',') + ' cl'), d && d.a ? h('span.chip', String(d.a).replace('.', ',') + ' %') : null, d && d.rs != null ? h('span.chip', 'Restsukker ' + String(d.rs).replace('.', ',') + ' g/l') : null,
            w.o.filter(f => f !== 'gapp').map(f => h('span.chip.green', { oko: 'Økologisk', bio: 'Biodynamisk', natur: 'Naturvin', vegan: 'Vegansk', alkfri: 'Alkoholfri' }[f] || f))),
          sipCta(id),
          w.o.includes('gapp') && w.g.length ? h('p.tiny.muted', { style: { marginTop: '6px' } }, `Butikkerne nævner ikke druen: ${w.g.map(g => (D.grape[g] || {}).name || g).join(', ')} er appellationens drue${reg ? ' i ' + reg.name : ''} (reglerne tillader stort set kun den).`) : null))),
    // på mobil kommer priskortet lige efter hovedet, på computer står det til højre
    h('div.w-rest',
      h('div.section', h('div.section-h', h('h2', 'Priser i butikkerne'), qtySeg()), offersTable(offers), memberNote(offers), shippingHint(offers)),
      d && d.tn ? h('div.section', h('h2', 'Om vinen'), h('p', d.tn), h('p.tiny.muted', 'Tekst fra ' + ((D.shop[d.tn_s] || {}).name || d.tn_s))) : null,
      h('div.section', h('h2', 'Hvornår skal den drikkes?'), dwBlock(dw, w.y), d && d.fad ? h('p.small.muted', { style: { marginTop: '8px' } }, 'Fadlagring: ' + d.fad) : null),
      h('div.section', h('h2', 'Smag og mad'), tasteFood(w, d)),
      scores(d, w),
      hist ? (c => c ? h('div.section', h('h2', 'Prishistorik'), h('div.card', c), h('p.tiny.muted', 'Laveste flaskepris ved køb af højst 12 fl. (kassepris – ellers prisen for én flaske), på lager, som Vinish har set den ved hver opdatering.')) : h('div.section', h('h2', 'Prishistorik'), h('p.small.muted', `Vinish har kun set prisen én gang (${firstDate(hist)}). Kurven kommer, når priserne er hentet igen ved de ugentlige opdateringer.`)))(priceChart(hist)) : null,
      others(w), reportLink(w)),
    h('aside.card.w-side',
      best ? [h('div.muted.small', best.ep ? 'Pris en primeur (leveres senere)' : (bc.q > 1 ? `Laveste pris pr. flaske ved køb af ${bc.q}` : 'Laveste pris') + (best.st ? '' : ' (udsolgt)')), h('div.pricebig', kr(bc.p) + ' kr.'),
        bc.q > 1 ? h('div.small', `1 flaske: ${kr(best.p)} kr.` + ((best.t || []).filter(([n]) => n !== bc.q).length ? ' · ' + best.t.filter(([n]) => n !== bc.q).map(([n, p]) => `${kr(p)} kr. v/ ${n}`).join(', ') : '')) : best.t && best.t.length ? h('div.small', 'eller ' + best.t.map(([n, p]) => `${kr(p)} kr. v/ ${n} stk.`).join(', ')) : null,
        h('div.small.muted', 'hos ' + ((D.shop[best.s] || {}).name || best.s)),
        w.dl ? h('div.save', { style: { marginTop: '6px' } }, `${youngHistory() ? 'Prisfald' : 'Virkelig godt tilbud'}: −${Math.round(w.dl)} % i forhold til ${youngHistory() ? 'den pris, Vinish har set før' : 'normalprisen'}`) : null,
        gpBox(offers, hist),
        h('a.btn.pri', { href: best.u, target: '_blank', rel: 'noopener', style: { marginTop: '12px', width: '100%', justifyContent: 'center' } }, 'Gå til butikken', h('span', { html: ICONS.ext }))] : h('p.muted', 'Ingen aktuelle priser.'),
      h('div.hr'),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        offers.some(o => o.st && !o.ep) ? boxBtn(id) : null,
        h('button.btn', { type: 'button', onclick: async () => (await import('./cellar.js')).addBottleDialog({ id, name: wineName(w), y: w.y, price: best ? best.p : null, where: best ? (D.shop[best.s] || {}).name : '', dw: dw ? [dw.from, dw.to] : null }) }, h('span', { html: ICONS.cellar }), 'Læg i min kælder'),
        wishBtn(id),
        h('button.btn.sm', { type: 'button', onclick: () => { const on = store.toggleCompare('w:' + id); toast(on ? 'Lagt til sammenligning' : 'Fjernet fra sammenligning'); } }, 'Sammenlign')),
      h('div.hr'), h('div.small.muted', 'Min vurdering'), myRating(id),
      h('div', { style: { marginTop: '8px' } }, h('a.small', { href: '#/kaelder?tab=noter&ny=' + id }, 'Skriv smagsnote →')))));
}
// Min vurdering: stjerner + "Fjern vurdering" (tegnes selv om, så der ikke skal en ny side til)
function myRating(id) {
  const box = h('div.rate-edit');
  const draw = () => { const r = store.rating(id);
    box.replaceChildren(stars(r ? r.stars : 0, n => { store.rate(id, n); toast(n ? `Gemt: ${n} stjerner` : 'Vurderingen er fjernet'); draw(); }),
      ...(r && r.stars ? [h('button.btn.sm.ghost', { type: 'button', onclick: () => { store.rate(id, 0); toast('Vurderingen er fjernet'); draw(); } }, 'Fjern vurdering')] : [])); };
  draw(); return box;
}
// "Jeg drikker den nu": smagningen i fuld skærm (js/views/sip.js) + hvornår man sidst smagte den
function sipCta(id) {
  const last = store.get().notes.find(n => n.kind === 'sip' && n.ref === id);
  return h('div.sip-cta', h('a.btn.pri', { href: '#/smag/' + id, onclick: () => { window.__sipFrom = id; } }, h('span', { html: ICONS.glass }), 'Jeg drikker den nu'),
    last ? h('span.small.muted', `Du smagte den ${fmtDate(last.date)}: ${FACES[last.stars - 1] || ''}${last.hit ? ` · ${last.hit[0]}/${last.hit[1]} dufte` : ''}`) : h('span.small.muted', 'Et lille smagsspil – ét tryk er nok.'),
    h('a.small', { href: '#/rum?vin=' + id, onclick: () => { window.__rumFrom = 1; } }, 'Smag den sammen med andre →'));
}
function tasteFood(w, d) {
  const gs = w.g.map(g => D.grape[g]).filter(Boolean);
  const taste = d && d.taste && d.taste.length ? d.taste : null;
  const food = d && d.food && d.food.length ? d.food : null;
  const gTaste = [...new Set(gs.flatMap(g => g.aromas))].slice(0, 8);
  const gFood = [...new Set(gs.flatMap(g => g.food))].slice(0, 8);
  return h('div.grid.g2',
    h('div.card.flat', h('h3', 'Smager af'), taste ? [h('div.aroma-cloud', taste.map(a => h('span', a))), d.taste_s ? h('p.tiny.muted', { style: { marginTop: '8px' } }, 'Smagsnoter fra ' + ((D.shop[d.taste_s] || {}).name || d.taste_s)) : null] : gTaste.length ? [h('div.aroma-cloud', gTaste.map(a => h('span', a))), h('p.tiny.muted', { style: { marginTop: '8px' } }, 'Typisk for ' + gs.map(g => g.name).join(' og ') + ' (ikke butikkens beskrivelse af netop denne vin).')] : h('p.muted', 'Ukendt.')),
    h('div.card.flat', h('h3', 'Passer til'), food ? h('div.chips', food.map(f => h('span.chip', f))) : gFood.length ? [h('div.chips', gFood.map(f => h('span.chip', f))), h('p.tiny.muted', { style: { marginTop: '8px' } }, 'Ud fra druerne.')] : h('p.muted', 'Ukendt.'),
      d && d.food_txt ? h('p.small', { style: { marginTop: '8px', overflowWrap: 'anywhere' } }, '"' + String(d.food_txt).replace(/,(?=\S)/g, ', ') + '"') : null),
    d && d.st ? structProfile(d.st, d.st_s) : null);
}
// Butikkens smagsprofil (Philipson 1–7, Juul's og VildMedVin 1–5) som streger på en fælles skala
function structProfile(st, src) {
  const ORDER = [['krop', 'Krop'], ['syre', 'Syre'], ['tannin', 'Tannin'], ['sødme', 'Sødme'], ['alkohol', 'Alkohol'], ['røg', 'Røg']];
  const rows = ORDER.filter(([k]) => st[k]).map(([k, lab]) => { const [v, n] = st[k]; const pct = Math.round((v - 1) / Math.max(1, n - 1) * 100);
    return h('div.sp-row', h('span.sp-l', lab), h('span.sp-bar', h('span.sp-fill', { style: { width: Math.max(4, pct) + '%' } })), h('span.sp-v.tiny.muted', v + '/' + n)); });
  if (!rows.length) return null;
  return h('div.card.flat', { style: { gridColumn: '1 / -1' } }, h('h3', 'Smagsprofil'), h('div.sp', rows), h('p.tiny.muted', { style: { marginTop: '8px' } }, 'Butikkens egen vurdering' + (src ? ' (' + ((D.shop[src] || {}).name || src) + ')' : '') + '.'));
}
function scores(d, w) {
  if (!d || !d.scores || !d.scores.length) return null;
  const fmt = x => String(Math.round(x * 10) / 10).replace('.', ',');
  return h('div.section', h('h2', 'Kritikerscorer'), h('p.small.muted', 'Kun de point, butikkerne selv oplyser. Internationale kritikere er fremhævet, og tallet på vinkortet er deres gennemsnit; danske medier og blogs giver typisk højere point og holdes adskilt. Konkurrencer, medaljer og stjerner tæller ikke. Et spænd som 94–95 regnes som midtpunktet.'),
    w && w.sa != null ? h('div.card.flat', { style: { margin: '0 0 12px' } }, h('div', h('b', 'Justeret score ' + fmt(w.sa)), h('span.muted', ` · ${w.sn} international${w.sn === 1 ? '' : 'e'} kritiker${w.sn === 1 ? '' : 'e'} · forventet til prisen ${fmt(w.sa - w.mp)} · `), h('b', { style: { color: w.mp >= 0 ? 'var(--ok, #2e7d4f)' : 'var(--muted)' } }, (w.mp > 0 ? '+' : '') + fmt(w.mp) + ' merpoint')), h('p.tiny.muted', { style: { margin: '6px 0 0' } }, 'Justeret score = (antal × gennemsnit + 2 × forventet score til prisen) / (antal + 2). Én høj anmeldelse trækkes mere mod det forventede end seks. Forventet score kommer fra en regression af score mod stykprisen for alle vine af samme type med internationale kritikere.')) : null,
    scoreTable(d));
}
// mange kritikere (op til 20+): de første 8, resten bag "Vis alle"
function scoreTable(d) {
  const row = s => h('tr', h('td', s.intl ? h('b', s.c) : s.c, s.gm ? h('div.tiny.muted', 'Giver næsten alle vine meget høje point – tæller ikke med') : s.intl ? null : h('span.tiny.muted', ' (dansk/andet)')), h('td.r', h('b', (s.lo ? s.lo + '–' : '') + s.v + (s.of && s.of !== 100 ? '/' + s.of : '')), s.lo ? h('div.tiny.muted', 'en primeur') : null), h('td.muted', d.y || 'NV'), h('td.muted.small', (D.shop[s.s] || {}).name || s.s));
  const N = 8, body = h('tbody', d.scores.slice(0, N).map(row));
  const more = d.scores.length > N ? h('button.btn.sm', { type: 'button', style: { margin: '10px 12px' }, onclick: e => { body.append(...d.scores.slice(N).map(row)); e.currentTarget.remove(); } }, `Vis alle ${d.scores.length} kritikere`) : null;
  return h('div.card', { style: { padding: 0 } }, h('table.tbl.scores', h('thead', h('tr', h('th', 'Kritiker'), h('th.r', 'Point'), h('th', 'Årgang'), h('th', 'Kilde'))), body), more);
}
function offersTable(offers) {
  if (!offers.length) return h('p.muted', 'Ingen butikker har vinen lige nu.');
  return h('div.card.scroll-x', { style: { padding: 0 } }, h('table.tbl.offers', h('thead', h('tr', h('th', 'Butik'), h('th.r', 'Pris pr. fl.'), h('th', 'Mængdepris'), h('th', 'Lager'), h('th', 'Fragt'), h('th', ''))),
    h('tbody', offers.map(o => { const s = D.shop[o.s] || { name: o.s };
      return h('tr', h('td', h('b', s.name), o.nm ? h('div.tiny.muted', o.nm) : null), h('td.r.num', h('b', kr(cp(o).p) + ' kr.'), cp(o).q > 1 ? h('div.tiny.muted', `v/ ${cp(o).q} fl. · 1 fl. ${kr(o.p)} kr.`) : null, o.mbr ? h('div.tiny.member', { title: ((D.shop[o.s] || {}).member || {}).note || 'Kræver medlemskab' }, `Medlemspris* · alm. ${kr(o.reg)} kr.`) : null, o.mb ? h('div.tiny.member', { title: ((D.shop[o.s] || {}).member || {}).note || 'Kræver medlemskab' }, `Medlemspris ${kr(o.mb)} kr.*`) : null, o.pn && o.pn > o.p ? h('div.tiny.muted', h('s', kr(o.pn) + ' kr.'), ' førpris') : null, o.te ? h('div.tiny.muted', 'tilbud til ' + o.te.split('-').reverse().slice(0, 2).join('/')) : null),
        h('td.small.mq' + ((o.t || []).length || o.mk ? '' : '.none'), { 'data-l': 'Mængdepris: ' }, (o.t || []).map(([n, p]) => `${kr(p)} kr. v/ ${n}`).join(', ') || (o.mk ? `sælges i kasser à ${o.mk}` : '–')), h('td', o.ep ? h('span.chip', { title: 'En primeur: vinen købes nu og leveres senere' }, 'En primeur') : o.st ? h('span.chip.green', 'På lager') : h('span.chip', 'Udsolgt')),
        h('td.small.muted.fee', { 'data-l': 'Fragt: ' }, fee(s)), h('td.buy', h('a.btn.sm', { href: o.u, target: '_blank', rel: 'noopener' }, 'Køb', h('span', { html: ICONS.ext })))); }))));
}
// prisen hos én butik: laveste flaskepris ved højst det valgte antal flasker (1, 6 eller 12)
const cp = o => { let p = o.p, q = 1; for (const [n, v] of o.t || []) if (n <= getQty() && v < p - 0.001) { p = v; q = n; } return { p, q }; };
const fee = s => s.fee == null ? (s.free_from ? `gratis fra ${kr(s.free_from)} kr. (ellers ukendt)` : '') : (s.fee ? kr(s.fee) + ' kr.' : 'gratis') + (s.free_from ? `, gratis fra ${kr(s.free_from)} kr.` : '');
function memberNote(offers) {
  const o = offers.find(x => x.mb || x.mbr); if (!o) return null; const s = D.shop[o.s] || {};
  return h('p.small.muted', { style: { marginTop: '6px' } }, `* ${s.name || o.s}: ${(s.member || {}).note || 'medlemspris – kræver medlemskab.'} ${o.mbr ? 'Vinish sammenligner på medlemsprisen.' : 'Vinish sammenligner på den almindelige pris.'}`);
}
function shippingHint(offers) {
  const o = offers.find(x => x.st); if (!o) return null; const s = D.shop[o.s]; if (!s || !s.free_from) return null;
  const n = Math.ceil(s.free_from / ((o.t && o.t.length ? o.t[o.t.length - 1][1] : o.p) || 1));
  return h('p.small.muted', { style: { marginTop: '8px' } }, `Tip: hos ${s.name} er fragten gratis fra ${kr(s.free_from)} kr. – svarende til ca. ${n} flasker af denne vin.`);
}
// Andre årgange (også de udsolgte, med tidligere priser) og lignende vine kræver hele vinindekset. Er det ikke hentet endnu, fordi siden er
// åbnet direkte, kommer de, når man nærmer sig dem – så de ikke tager forbindelsen fra det øverste af siden.
function others(w) {
  const box = h('div'), draw = () => box.replaceChildren(...[vintageList(w), similar(w)].filter(Boolean)), full = () => allWines().then(draw).catch(() => { });
  if (hasWines()) { draw(); full(); }
  else if (!('IntersectionObserver' in window)) full();
  else { box.append(h('p.small.muted', { style: { marginTop: '26px' } }, 'Henter andre årgange og lignende vine …')); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); allWines().then(L => L.length ? draw() : box.replaceChildren()).catch(() => box.replaceChildren()); } }, { rootMargin: '900px' }); io.observe(box); }
  return box;
}
function vintageList(w) {
  const fam = family(w.fid).filter(x => x.id !== w.id);
  if (!fam.length) return null;
  const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); fam.forEach(x => box.append(wineRow(x)));
  return h('div.section', h('h2', 'Andre årgange og størrelser'), box);
}
function similar(w) {
  // samme flaskestørrelse (en magnum til samme pris er ikke samme prisleje som en 75 cl)
  const sameSize = x => Math.abs((x.z || 75) / (w.z || 75) - 1) < 0.25;
  const L = D.wines.filter(x => x.fid !== w.fid && x.c === w.c && x.s & 1 && sameSize(x) && (x.r && x.r === w.r || (x.g.length && w.g.length && x.g[0] === w.g[0] && x.co === w.co)) && price(x) > price(w) * 0.6 && price(x) < price(w) * 1.5)
    .sort((a, b) => Math.abs(price(a) - price(w)) - Math.abs(price(b) - price(w))).slice(0, 6);
  if (!L.length) return null;
  const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); L.forEach(x => box.append(wineRow(x)));
  return h('div.section', h('h2', 'Lignende vine i samme prisleje'), box);
}
// Fejl i en vin: en sag på GitHub med vinens navn og adresse udfyldt (brugeren trykker selv send)
function reportLink(w) {
  const u = 'https://github.com/fbmell/vinish/issues/new?' + new URLSearchParams({ title: 'Fejl: ' + wineName(w), body: `https://vinish.dk/#/vin/${w.id}\n\nHvad er galt? (fx forkert pris, to vine blandet sammen, forkert drue)\n` });
  return h('p.small.muted', { style: { marginTop: '26px' } }, 'Er der noget galt med vinen? ', h('a', { href: u, target: '_blank', rel: 'noopener' }, 'Meld en fejl'), ' (kræver en GitHub-konto).');
}
function firstDate(hist) { const ds = Object.values(hist || {}).flatMap(o => Object.keys(o)).sort(); return ds.length ? new Date(ds[0] + 'T12:00:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' }) : 'én gang'; }

// "God pris nu?" – samme regel som mærket i listerne (js/lib/goodprice.js), her med forklaring
function gpBox(offers, hist) {
  const today = (D.meta && D.meta.updated) || new Date().toISOString().slice(0, 10);
  const G = goodPrice(offers, hist, today); if (G.now == null) return null;
  const since = G.hist ? fmtDate(G.hist.from) : null;
  const lines = [];
  if (G.vsShops && G.k === 1 && G.why.some(x => x.includes('gennemsnittet'))) { /* står allerede i dommen */ }
  else if (G.vsShops) lines.push(G.vsShops.pct > 0 ? `${G.vsShops.pct} % under gennemsnittet af de andre butikker (${kr(G.vsShops.avg)} kr.)` : G.vsShops.pct < 0 ? `Billigste butik, men kun lidt under de andre` : 'Samme pris i butikkerne');
  else lines.push('Kun én butik har vinen på lager, så der er ikke noget at sammenligne med lige nu');
  if (G.hist && G.hist.span >= 21 && G.hist.n >= 3) lines.push(`Laveste pris set siden ${since}: ${kr(G.hist.lo)} kr. · typisk ${kr(G.hist.med)} kr.`);
  else if (since) lines.push(`Vinish har fulgt prisen siden ${since} – om et par uger kan den også sige, om prisen plejer at være lavere`);
  const [cls, head] = G.k === 1 ? ['good', 'God pris nu: ja'] : G.k === -1 ? ['bad', 'God pris nu: plejer at være billigere'] : ['', 'God pris nu: almindelig pris'];
  return h('div.gpbox.' + (cls || 'plain'), h('b', head), G.k ? h('div', G.why.join(', ').replace(/^./, c => c.toUpperCase()) + '.') : null, h('div.tiny.muted', { style: { marginTop: '4px' } }, lines.join('. ') + '.'));
}

function winePhoto(w, offers) {
  const urls = imgUrls(offers).map(u => sized(u, 480));
  const fallback = bottle(w.c, 'bottle-big');
  if (!urls.length) return fallback;
  let k = 0;
  const img = h('img.wine-photo', { src: urls[0], alt: 'Flasken', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
  const box = h('div.wine-photo-box', img);
  const next = () => { if (++k < urls.length) img.src = urls[k]; else box.replaceWith(fallback); };
  img.addEventListener('error', next);
  // meget små eller brede billeder (logoer, bannere) er ikke en flaske
  img.addEventListener('load', () => { if (img.naturalWidth < 60 || img.naturalWidth > img.naturalHeight * 1.6) next(); });
  return box;
}
