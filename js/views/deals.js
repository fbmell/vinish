import { h, kr, empty, TYPES } from '../ui.js';
import { cheapFirst } from '../lib/price.js';
import { D, wines, deals, sales, weekly, finds } from '../data.js';
import { wineRow, noPrices, findPrice } from '../comp.js';
export async function render(el, args, q = {}) {
  el.dataset.title = 'Tilbud';
  const ws = await wines(); const dl = ws.length ? await deals() : [];
  el.append(h('h1', 'Virkelig gode tilbud lige nu'), h('p.lede', 'Vine, der lige nu er mindst 15 % (og mindst 20 kr.) billigere end butikkens egen normalpris og samtidig mindst 5 % billigere end den laveste normalpris i alle butikkerne. Normalpris = medianen af de priser, Vinish har set de seneste 90 dage. Samme regel som i Flasker – "før-priser" tæller ikke.'));
  if (!ws.length) { el.append(noPrices()); return; }
  const sl = (await sales()).filter(x => D.wine[x.id]);
  if (!dl.length) el.append(empty('Ingen virkelig gode tilbud endnu', D.meta && (D.meta.price_days || 0) < 3 ? 'Vinish skal først have set priserne et par gange, før den kan kende en normalpris. Tilbuddene dukker op efter de næste ugentlige opdateringer. Indtil da kan du se butikkernes egne tilbud herunder.' : 'Kig igen efter næste opdatering.'));
  if (dl.length) {
  const types = [...new Set(dl.map(d => (D.wine[d.id] || {}).c).filter(Boolean))];
  let t = '';
  const list = h('div');
  const seg = h('div.seg', [['', 'Alle'], ...types.map(x => [x, TYPES[x]])].map(([v, txt]) => h('button' + (v === t ? '.on' : ''), { type: 'button', onclick: e => { t = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); draw(); } }, txt)));
  el.append(h('div.toolbar', h('span.muted', dl.length + ' tilbud'), seg), list);
  let lim = 30; // resten bag "Vis alle", så supermarkedernes og butikkernes tilbud nedenfor kan findes
  function draw() {
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    const L = dl.filter(d => D.wine[d.id] && (!t || D.wine[d.id].c === t)).sort((a, b) => cheapFirst(D.wine[a.id], D.wine[b.id]));
    L.slice(0, lim).forEach(d => box.append(wineRow(D.wine[d.id], { price: h('div', h('s', kr(d.normal_best) + ' kr.'), h('b', kr(d.p) + ' kr.'), h('div.tiny.save', `−${Math.round(d.pct)} % · ${(D.shop[d.s] || {}).name || d.s}`), d.until ? h('div.tiny.muted', 'til ' + d.until) : null) })));
    if (L.length > lim) box.append(h('div', { style: { textAlign: 'center', padding: '12px' } }, h('button.btn', { type: 'button', onclick: () => { lim = 1e9; draw(); } }, `Vis alle ${L.length}`)));
    list.replaceChildren(box);
  }
  draw();
  }
  const wk = (await weekly()).filter(x => D.wine[x.id]);
  if (wk.length) el.append(superWeek(wk));
  if (sl.length) el.append(shopSales(sl));
  const fd = (await finds()).filter(x => D.wine[x.id] && (D.wine[x.id].s & 1));
  if (fd.length) { el.append(priceGaps(fd)); if (q.vis === 'fund') setTimeout(() => { const x = document.querySelector('#fund'); if (x) x.scrollIntoView({ block: 'start' }); }, 80); }
}

// Butikkernes egne tilbud: prisen er mindst 15 % under butikkens egen førpris, og ingen anden butik har vinen billigere.
// Førpriser er butikkens egne tal og ikke efterprøvet – derfor adskilt fra de "virkelig gode" tilbud ovenfor.
function shopSales(sl) {
  let t = '', shop = '', sort = 'pct';
  const list = h('div');
  const types = [...new Set(sl.map(d => D.wine[d.id].c))].filter(Boolean);
  const shops = [...new Set(sl.map(d => d.s))];
  const seg = h('div.seg', [['', 'Alle'], ...types.map(x => [x, TYPES[x]])].map(([v, txt]) => h('button' + (v === t ? '.on' : ''), { type: 'button', onclick: e => { t = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); draw(); } }, txt)));
  const sel = h('select', { onchange: e => { shop = e.target.value; draw(); } }, h('option', { value: '' }, 'Alle butikker'), shops.map(s => h('option', { value: s }, (D.shop[s] || {}).name || s)));
  const srt = h('select', { onchange: e => { sort = e.target.value; draw(); } }, h('option', { value: 'pct' }, 'Største rabat'), h('option', { value: 'sc' }, 'Højeste kritikerscore'), h('option', { value: 'p' }, 'Laveste pris'));
  function draw() {
    const L = sl.filter(d => (!t || D.wine[d.id].c === t) && (!shop || d.s === shop)).sort((a, b) => sort === 'p' ? a.p - b.p : cheapFirst(D.wine[a.id], D.wine[b.id]) || (sort === 'sc' ? (D.wine[b.id].sc || 0) - (D.wine[a.id].sc || 0) : b.pct - a.pct)).slice(0, 120);
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    L.forEach(d => box.append(wineRow(D.wine[d.id], { price: h('div', h('s', kr(d.before) + ' kr.'), ' ', h('b', kr(d.p) + ' kr.'), h('div.tiny.save', `−${Math.round(d.pct)} % · ${(D.shop[d.s] || {}).name || d.s}`), d.te ? h('div.tiny.muted', 'til ' + d.te.split('-').reverse().slice(0, 2).join('/')) : null) })));
    list.replaceChildren(L.length ? box : h('p.muted', 'Ingen tilbud med dette filter.'));
  }
  draw();
  return h('div.section', h('h2', 'Butikkernes egne tilbud'), h('p.small.muted', 'Prisen er mindst 15 % (og 20 kr.) under butikkens egen førpris, og ingen anden butik har vinen billigere på lager.'), h('details.small.muted.explain', h('summary', 'Om førpriserne'), h('p', 'Førpriser er butikkernes egne tal – Vinish har ikke selv set dem – så tag dem med et gran salt. Philipsons model med høj enkeltpris og lav kassepris tæller ikke her.')),
    h('div.toolbar', h('span.muted', sl.length + ' tilbud'), seg, sel, srt), list);
}

// Supermarkedernes ugetilbud: førpris eller mængdetilbud ("3 for 2", "Mix 6 for 269,-"), med periode, når butikken viser den.
// Tilbudsuger: Nemlig mandag–søndag, Bilka og føtex fredag–torsdag.
function superWeek(wk) {
  let t = '', shop = '', sort = 'pct';
  const list = h('div');
  const types = [...new Set(wk.map(d => D.wine[d.id].c))].filter(Boolean);
  const shops = [...new Set(wk.map(d => d.s))];
  const dm = d => d ? d.split('-').reverse().slice(0, 2).map(Number).join('/') : '';
  const seg = h('div.seg', [['', 'Alle'], ...types.map(x => [x, TYPES[x]])].map(([v, txt]) => h('button' + (v === t ? '.on' : ''), { type: 'button', onclick: e => { t = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); draw(); } }, txt)));
  const sel = h('select', { onchange: e => { shop = e.target.value; draw(); } }, h('option', { value: '' }, 'Alle supermarkeder'), shops.map(s => h('option', { value: s }, ((D.shop[s] || {}).name || s) + (D.shop[s] && D.shop[s].offer_week ? ' (' + D.shop[s].offer_week + ')' : ''))));
  const srt = h('select', { onchange: e => { sort = e.target.value; draw(); } }, h('option', { value: 'pct' }, 'Største rabat'), h('option', { value: 'unit' }, 'Laveste pris pr. flaske'), h('option', { value: 'sc' }, 'Højeste kritikerscore'), h('option', { value: 'te' }, 'Udløber først'));
  function draw() {
    const L = wk.filter(d => (!t || D.wine[d.id].c === t) && (!shop || d.s === shop)).sort((a, b) => sort === 'unit' ? a.unit - b.unit : sort === 'sc' ? (D.wine[b.id].sc || 0) - (D.wine[a.id].sc || 0) : sort === 'te' ? String(a.te || '9').localeCompare(String(b.te || '9')) : b.pct - a.pct).slice(0, 150);
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    L.forEach(d => {
      const deal = d.t && d.t[1] < d.p - 0.5 ? `${kr(d.t[1])} kr./fl. v/ ${d.t[0]}` : null;
      box.append(wineRow(D.wine[d.id], { price: h('div',
        d.pn ? [h('s', kr(d.pn) + ' kr.'), ' '] : null, h('b', kr(d.p) + ' kr.'),
        deal ? h('div.tiny', deal) : null,
        d.mk ? h('div.tiny.muted', `sælges i kasser à ${d.mk}`) : null,
        h('div.tiny.save', `−${Math.round(d.pct)} % · ${(D.shop[d.s] || {}).name || d.s}`),
        d.te ? h('div.tiny.muted', (d.tf ? dm(d.tf) + '–' : 'til ') + dm(d.te)) : null) }));
    });
    list.replaceChildren(L.length ? box : h('p.muted', 'Ingen tilbud med dette filter.'));
  }
  draw();
  return h('div.section', h('h2', 'Ugens tilbud i supermarkederne'), h('p.small.muted', 'Nemlig.com, BilkaToGo og føtex.dk: tilbud med førpris eller mængderabat ("3 for 2", "Mix 6 for …") på vine, der er på lager online.'), h('details.small.muted.explain', h('summary', 'Sådan er tilbuddene regnet'), h('p', 'Rabatten er regnet fra førprisen – eller fra stykprisen, når tilbuddet er en mængderabat. Tilbudsuger: Nemlig mandag–søndag, Bilka og føtex fredag–torsdag (weekendtilbud kan stå online til mandag). Førpriserne er supermarkedernes egne og ofte høje – se de andre butikkers priser på vinens side. Butikken kan have andre priser i den fysiske forretning.')),
    h('div.toolbar', h('span.muted', wk.length + ' tilbud'), seg, sel, srt), list);
}

// Prisforskelle: samme vin (årgang og størrelse) er markant billigere i én butik end i den næstbilligste med vinen på lager.
function priceGaps(fd) {
  fd = [...fd].sort((a, b) => (a.p > 1000) - (b.p > 1000)); // vine over 1.000 kr. til sidst
  const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
  let n = 0; const more = h('div', { style: { textAlign: 'center', padding: '12px' } }, h('button.btn', { type: 'button', onclick: () => step() }, 'Vis flere'));
  const step = () => { fd.slice(n, n + 25).forEach(f => box.insertBefore(wineRow(D.wine[f.id], { price: findPrice(f) }), more)); n += 25; more.hidden = n >= fd.length; };
  box.append(more); step();
  return h('section.section#fund', h('div.section-h', h('h2', 'Billigst ét sted'), h('span.muted.small', fd.length + ' vine')),
    h('details.explain', h('summary', 'Sådan er listen lavet'), h('p.small.muted', 'Priserne er flaskepriser ved køb af en kasse (højst 12 fl.), hvis butikken giver mængderabat. Én butik er 20–55 % (og mindst 30 kr.) billigere end den næstbilligste butik, der har samme vin, årgang og størrelse på lager. Større forskelle er udeladt – de skyldes oftest to forskellige varer, der er matchet sammen. Tjek altid varen i butikken.')), box);
}
