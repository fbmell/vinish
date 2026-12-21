import { h, kr, ICONS, structBars, typeDot, plural } from '../ui.js';
import { pricey, getQty } from '../lib/price.js';
import { D, wines, deals, finds, wineName, dealTitle } from '../data.js';
import { wineRow, noPrices, dwFromRow, wishNewsCard, pickFinds, findPrice, dealPrice, dealRank } from '../comp.js';
import { status as dwStatus } from '../lib/aging.js';
import * as store from '../store.js';
import { themeCards } from './theme.js';
import { seeds, similarTo } from '../lib/taste.js';
import { playedToday } from './daily.js';
import { installCard } from '../install.js';
import * as PAL from '../lib/palate.js';
import { SEASON_COL } from './season.js';

// "Smag igen om en time" (js/views/sip.js): fra en time til 12 timer efter smagningen spørger forsiden, hvordan glas nr. 2 smager
// Eftersmag: kort de første 21 dage efter en sæson (forår, sommer, efterår, vinter), indtil den er set eller afvist
function seasonCard() {
  const s = PAL.dueSeason(store.get(), D); if (!s) return null;
  const [acc, bg, bg2] = SEASON_COL[s.id];
  const card = h('section.section', h('div.card.ssncard', { style: { '--acc': acc, '--sbg': bg, '--sbg2': bg2 } },
    h('div', h('h3', 'Din ', h('b.acc', 'Eftersmag'), ' er klar'), h('p.small', `${s.label}: din sæsontype, dine topvine, hvor du var – og billeder, du kan dele.`)),
    h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, h('a.btn.pri', { href: '#/eftersmag/' + s.key, onclick: () => { window.__ssnFrom = 1; } }, 'Se din Eftersmag'),
      h('button.btn', { type: 'button', onclick: () => { store.palFeedback('saeson:' + s.key, 'set'); card.remove(); } }, 'Ikke nu'))));
  return card;
}
function glass2Card() {
  const now = Date.now();
  const n = store.get().notes.find(x => x.kind === 'sip' && x.g2due && !x.g2 && now >= x.g2due && now - x.g2due < 12 * 3600e3 && (D.wine[x.ref] || x.free));
  if (!n) return null;
  const card = h('section.section', h('div.card.g2card', h('div', h('h3', { style: { margin: 0 } }, 'Glas nr. 2'), h('p.muted.small', { style: { margin: '2px 0 0' } }, `Hvordan smager ${n.free ? n.name : wineName(D.wine[n.ref])} nu, hvor den har haft luft?`)),
    h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, h('a.btn.pri', { href: `#/smag/${n.free ? 'fri' : n.ref}?glas=2&n=${n.uid}`, onclick: () => { window.__sipFrom = n.free ? 'fri' : n.ref; } }, 'Smag igen'),
      h('button.btn', { type: 'button', onclick: () => { store.updateNote(n.uid, { g2: { skip: 1 } }); card.remove(); } }, 'Ikke i dag'))));
  return card;
}

export async function render(el) {
  const ws = await wines();
  const dl = ws.length ? await deals() : [];
  const S = store.get();
  const day = Math.floor(Date.now() / 864e5);
  const g = D.grapes.filter(x => x.parents || x.children)[day % D.grapes.filter(x => x.parents || x.children).length];
  const nShops = D.meta ? D.meta.shops : D.shops.length;
  el.append(h('section.hero',
    h('div', { html: ICONS.glass, class: 'glass' }),
    h('h1', 'Bliv klogere på vin – og køb bedre.'),
    h('p', 'Vinish samler vinene fra danske netbutikker med priser, tilbud og fragt – og forklarer druerne, regionerne, smagen, maden og hvornår vinen er klar til at drikke.'),
    h('div.stats',
      ws.length ? h('div.stat', h('b', kr(ws.length)), h('span', 'vine')) : null,
      ws.length ? h('div.stat', h('b', nShops), h('span', 'butikker')) : null,
      h('div.stat', h('b', D.grapes.length), h('span', 'druer')),
      h('div.stat', h('b', D.regions.length), h('span', 'regioner')),
      h('div.stat', h('b', D.countries.length), h('span', 'lande'))),
    h('div.cta', h('a.btn.light', { href: '#/vine' }, 'Find vin'), h('a.btn.light', { href: '#/tilbud' }, 'Gode tilbud'), h('a.btn.light', { href: '#/kort' }, 'Udforsk kortet'), h('a.btn.light', { href: '#/mad' }, 'Mad og vin'))));
  // Dagens blindgæt
  if (ws.length) { const pd = playedToday(); el.append(h('section.section', h('a.card.daily-home', { href: '#/dagens' }, h('span.de', '🍷'), h('div', h('h3', { style: { margin: 0 } }, 'Dagens blindgæt'), h('p.muted.small', { style: { margin: '2px 0 0' } }, pd ? 'Du har spillet i dag – se dit resultat og del det.' : 'Én vin om dagen – den samme for alle. Kan du gætte druen ud fra duftnoterne?')), h('span.btn.sm' + (pd ? '' : '.pri'), { style: { marginLeft: 'auto' } }, pd ? 'Se resultat' : 'Spil')))); }
  if (!ws.length) el.append(noPrices());
  else { const wn = wishNewsCard(); if (wn) el.append(wn); }
  { const g2 = glass2Card(); if (g2) el.append(g2); }
  { const sc = seasonCard(); if (sc) el.append(sc); }
  el.append(installCard());
  // sæsonens temaer (jul og nytår i december)
  { const tc = ws.length ? themeCards(true) : null; if (tc) el.append(h('section.section', h('div.section-h', h('h2', 'Lige nu'), h('a', { href: '#/tema' }, 'Alle temaer →')), tc)); }
  // Ugens fund: markant billigere i én butik end i de andre
  if (ws.length) {
    const F = pickFinds((await finds()).filter(f => !f.q || f.q <= getQty()));
    if (F.length) { const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); F.forEach(f => box.append(wineRow(D.wine[f.id], { price: findPrice(f) })));
      el.append(h('section.section', h('div.section-h', h('h2', 'Ugens fund'), h('a', { href: '#/tilbud?vis=fund' }, 'Alle prisforskelle →')), h('p.small.muted', { style: { marginTop: '-6px' } }, 'Vine, der lige nu er markant billigere i én butik end i den næstbilligste – samme vin, årgang og størrelse.'), box)); }
  }
  // Til dig: vine der ligner dem, brugeren har valgt (mindst to)
  if (ws.length) { const sd = seeds(S, D.wine); if (sd.length >= 2) { const L = similarTo(sd, ws, 5, { maxPrice: 1000 }); if (L.length) { const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); L.forEach(x => box.append(wineRow(x.w, { note: 'Ligner ' + x.from.n }))); el.append(h('section.section', h('div.section-h', h('h2', 'Til dig'), h('a', { href: '#/forslag' }, 'Din smagsprofil →')), box)); } } }
  // Tilbud
  if (dl.length) {
    const sec = h('section.section', h('div.section-h', h('h2', dealTitle()), h('a', { href: '#/tilbud' }, 'Alle tilbud →')));
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    dl.filter(d => D.wine[d.id] && (!d.q || d.q <= getQty()) && !pricey(D.wine[d.id])).sort((a, b) => dealRank(b) - dealRank(a)).slice(0, 6).forEach(d => { const w = D.wine[d.id]; if (w) box.append(wineRow(w, { price: dealPrice(d, ' hos ') })); });
    sec.append(box); el.append(sec);
  }
  // Kælderen
  if (S.cellar.length) {
    const ready = S.cellar.filter(b => { const dw = b.dw ? { from: b.dw[0], to: b.dw[1] } : (b.id && D.wine[b.id] ? dwFromRow(D.wine[b.id]) : null); const s = dwStatus(dw); return s && ['klar', 'top', 'snart', 'over'].includes(s.k); });
    el.append(h('section.section', h('div.section-h', h('h2', 'Din kælder'), h('a', { href: '#/kaelder' }, 'Åbn kælderen →')),
      h('div.grid.g3', h('div.card.kpi', h('b', S.cellar.reduce((a, b) => a + (+b.qty || 0), 0)), h('span', 'flasker')),
        h('div.card.kpi', h('b', ready.length), h('span', 'vine klar til at drikke')), h('div.card.kpi', h('b', S.wish.length), h('span', 'på ønskelisten')))));
  }
  // Dagens drue + udforsk
  const explore = [['#/blind', 'Blindsmagning', 'Kryds dufte, smag og struktur af – Vinish foreslår drue og region.'], ['#/druer', 'Druer og slægtskab', `${D.grapes.length} druer: smag, struktur, forældre og hvilke druer der ligner hinanden.`], ['#/kort', 'Kort over vinverdenen', `${D.countries.length} lande og ${D.regions.length} regioner – klik dig rundt.`], ['#/mad', 'Mad og vin', 'Vælg retten – få druer, stilarter og vine der passer.'], ['#/laer', 'Læringsforløb', `${D.lessons.length} korte forløb fra smagning til etiketter og lagring.`], ['#/quiz', 'Smagsquiz', 'Test dig selv – spørgsmålene laves ud fra vidensbasen.'], ['#/forslag', 'Det kan jeg lide', 'Markér druer og regioner, du kan lide – og få forslag til hvad du skal smage.']];
  el.append(h('section.section', h('div.split',
    h('div', h('div.section-h', h('h2', 'Udforsk')), h('div.grid.g2', explore.map(([href, t, p]) => h('a.card', { href }, h('h3', t), h('p.muted', { style: { margin: 0 } }, p))))),
    h('div', h('div.section-h', h('h2', 'Dagens drue')),
      h('a.card', { href: '#/drue/' + g.id }, h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, typeDot(g.color), h('h3', { style: { margin: 0 } }, g.name)),
        h('p.muted', { style: { marginTop: '8px' } }, g.text), structBars(g),
        h('div.chips', { style: { marginTop: '12px' } }, g.aromas.slice(0, 5).map(a => h('span.chip.gold', a))),
        g.parents ? h('p.small.muted', { style: { marginTop: '12px', marginBottom: 0 } }, 'Forældre: ' + g.parents.map(p => p.name).join(' × ')) : null)))));
  // Mest point for pengene (champagne-projektets "merpoint": justeret score minus forventet score til prisen)
  if (ws.length) {
    const mp = ws.filter(w => w.s & 1 && w.mp != null && w.sn >= 2 && !pricey(w)).sort((a, b) => b.mp - a.mp).slice(0, 8);
    if (mp.length) { const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); mp.forEach(w => box.append(wineRow(w, { mp: true }))); el.append(h('section.section', h('div.section-h', h('h2', 'Mest point for pengene'), h('a', { href: '#/bedste-koeb' }, 'Pris × kvalitet →')), h('p.small.muted', { style: { marginTop: '-6px' } }, 'Vine med mindst to internationale kritikere, hvis justerede score ligger længst over det, man kan forvente til prisen.'), box)); }
  }
  // Nye/populære vine
  if (ws.length) {
    const top = ws.filter(w => w.s & 1 && w.ps > 1 && !pricey(w)).sort((a, b) => b.ps - a.ps || (b.sc || 0) - (a.sc || 0)).slice(0, 8);
    if (top.length) { const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }); top.forEach(w => box.append(wineRow(w))); el.append(h('section.section', h('div.section-h', h('h2', 'Solgt i flest butikker'), h('a', { href: '#/vine?sort=shops' }, 'Se alle →')), box)); }
  }
}
