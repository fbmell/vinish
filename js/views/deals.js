import { h, kr, empty, TYPES, typeDot } from '../ui.js';
import { cheapFirst } from '../lib/price.js';
import { D, wines, deals, sales, weekly, finds } from '../data.js';
import { wineRow, noPrices, findPrice, dealPrice, dwFromRow } from '../comp.js';
import { setQuery } from '../nav.js';
import { status as dwStatus } from '../lib/aging.js';
import { parseQuery, matchWines, regionSet } from '../lib/search.js';

// Fælles filter for alle fire tilbudslister (samme panel som på Vine): søgning, type, pris, land, region, drue, butik,
// drikkevindue og "vis kun". Prisen er den pris, listen viser (tilbudsprisen); land/region/drue/type/butik er facetter, der kun
// viser det, der findes blandt tilbuddene med de andre filtre (med antal vine).
function makeFilter(q, items, onChange) {
  const F = Object.assign({ q: '', t: '', co: '', r: '', g: '', pmin: '', pmax: '', butik: '', dw: '', score: '', oko: '', z: '' }, q);
  let last = '';
  const fsel = (key, ph) => { const s = h('select.input', { onchange: () => { F[key] = s.value; last = key; run(); } }); s._ph = ph; return s; };
  const coSel = fsel('co', 'Alle lande'), rSel = fsel('r', 'Alle regioner'), gSel = fsel('g', 'Alle druer'), sSel = fsel('butik', 'Alle butikker');
  const fill = (s, list, cur) => {
    if (cur && !list.some(x => x[0] === cur)) list = [[cur, (D.country[cur] || D.region[cur] || D.grape[cur] || D.shop[cur] || { name: cur }).name, 0], ...list];
    s.replaceChildren(h('option', { value: '' }, s._ph), ...list.map(([v, t, n]) => h('option', { value: v, selected: cur === v }, `${t} (${n})`)));
  };
  const chipEls = {};
  const text = h('input.input', { type: 'search', placeholder: 'Fx "rødvin under 150 fra Italien"', value: F.q, oninput: () => { F.q = text.value; run(); } });
  const types = h('div.chips', Object.entries(TYPES).map(([k, t]) => { const b = h('button.chip' + (F.t.split(',').includes(k) ? '.sel' : ''), { type: 'button', onclick: () => { const s = new Set(F.t.split(',').filter(Boolean)); s.has(k) ? s.delete(k) : s.add(k); F.t = [...s].join(','); b.classList.toggle('sel'); last = 't'; run(); } }, typeDot(k), t); chipEls[k] = b; return b; }));
  const num = (key, ph) => h('input.input', { type: 'number', min: 0, placeholder: ph, value: F[key], oninput: e => { F[key] = e.target.value; run(); } });
  const chk = (key, label) => h('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px' } }, h('input', { type: 'checkbox', checked: !!F[key], onchange: e => { F[key] = e.target.checked ? '1' : ''; run(); } }), label);
  const dwSel = h('select.input', { onchange: e => { F.dw = e.target.value; run(); } }, [['', 'Alle'], ['klar', 'Klar til at drikke nu'], ['gem', 'Bør gemmes'], ['top', 'På sit højeste']].map(([v, t]) => h('option', { value: v, selected: F.dw === v }, t)));
  const aside = h('aside.filters',
    h('div.fgroup', h('h4', 'Søg i tilbuddene'), text),
    h('button.btn.sm.filters-toggle', { type: 'button', onclick: e => { const a = e.target.closest('.filters'); a.classList.toggle('open'); e.target.textContent = a.classList.contains('open') ? 'Skjul filtre' : 'Flere filtre'; } }, 'Flere filtre'),
    h('div.fgroup', h('h4', 'Type'), types),
    h('div.fgroup', h('h4', 'Tilbudspris pr. flaske (kr.)'), h('div.range2', num('pmin', 'fra'), num('pmax', 'til'))),
    h('div.fgroup', h('h4', 'Land'), coSel),
    h('div.fgroup', h('h4', 'Region'), rSel),
    h('div.fgroup', h('h4', 'Drue'), gSel),
    h('div.fgroup', h('h4', 'Butik'), sSel),
    h('div.fgroup', h('h4', 'Drikkevindue'), dwSel),
    h('div.fgroup', h('h4', 'Vis kun'), h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, chk('score', 'Med kritikerscore'), chk('oko', 'Økologisk'), chk('z', 'Kun 75 cl'))),
    h('button.btn.sm', { type: 'button', onclick: () => { location.hash = '#/tilbud'; } }, 'Nulstil filtre'));
  let ok = () => true;
  function run() {
    const P = parseQuery(F.q, D), ft = new Set(F.t.split(',').filter(Boolean));
    const ws = [...new Set(items.map(x => x.w))];
    const txt = new Set(matchWines(ws, Object.assign({}, P, { t: new Set(), co: '', r: '', g: '' }), D, {}));
    const pmin = +F.pmin || P.pmin || 0, pmax = +F.pmax || P.pmax || 0;
    const base = items.filter(x => txt.has(x.w) && (!pmin || x.p >= pmin) && (!pmax || x.p <= pmax) && (!F.score || x.w.sc) && (!F.oko || x.w.o.includes('oko')) && (!F.z || x.w.z === 75)
      && (!F.dw || (st => st && (F.dw === 'klar' ? ['klar', 'top', 'snart'].includes(st.k) : st.k === F.dw))(dwStatus(dwFromRow(x.w)))));
    let fac;
    const facets = () => {
      const t = ft.size ? ft : P.t, co = F.co || P.co, r = F.r || P.r, g = F.g || P.g, rs = r ? regionSet(D, r) : null;
      const pr = { t: t.size ? x => t.has(x.w.c) : null, co: co ? x => x.w.co === co : null, r: rs ? x => rs.has(x.w.r) : null, g: g ? x => x.w.g.includes(g) : null, butik: F.butik ? x => x.s === F.butik : null };
      const without = (...ks) => base.filter(x => Object.entries(pr).every(([k, f]) => ks.includes(k) || !f || f(x)));
      const tally = (L, f) => { const m = {}; for (const x of L) for (const v of [].concat(f(x))) if (v) (m[v] = m[v] || new Set()).add(x.w); return Object.fromEntries(Object.entries(m).map(([k, S]) => [k, S.size])); };
      return { pr, n: { t: tally(without('t'), x => x.w.c), co: tally(without('co', 'r'), x => x.w.co), r: tally(without('r'), x => x.w.r), g: tally(without('g'), x => x.w.g), butik: tally(without('butik'), x => x.s) } };
    };
    fac = facets();
    const rN = id => [...regionSet(D, id)].reduce((a, x) => a + (fac.n.r[x] || 0), 0);
    if (['t', 'co', 'r', 'g', 'butik'].includes(last)) for (let i = 0; i < 4; i++) {
      const dead = ['r', 'g', 'co', 'butik'].find(k => k !== last && F[k] && !(k === 'r' ? rN(F.r) : fac.n[k][F[k]]));
      if (!dead) break; F[dead] = ''; fac = facets();
    }
    last = '';
    fill(coSel, D.countries.filter(c => fac.n.co[c.id]).sort((a, b) => fac.n.co[b.id] - fac.n.co[a.id]).map(c => [c.id, c.name, fac.n.co[c.id]]), F.co);
    fill(rSel, D.regions.map(r => [r.id, r.name, rN(r.id)]).filter(x => x[2]).sort((a, b) => a[1].localeCompare(b[1], 'da')), F.r);
    fill(gSel, D.grapes.filter(g => fac.n.g[g.id]).sort((a, b) => a.name.localeCompare(b.name, 'da')).map(g => [g.id, g.name, fac.n.g[g.id]]), F.g);
    fill(sSel, Object.keys(fac.n.butik).map(s => [s, (D.shop[s] || {}).name || s, fac.n.butik[s]]).sort((a, b) => a[1].localeCompare(b[1], 'da')), F.butik);
    for (const [k, b] of Object.entries(chipEls)) { const on = ft.has(k); b.disabled = !on && !fac.n.t[k]; }
    const keep = new Set(base);
    ok = (w, p, s) => { const x = { w, p, s }; return txt.has(w) && (!pmin || p >= pmin) && (!pmax || p <= pmax) && (!F.score || w.sc) && (!F.oko || w.o.includes('oko')) && (!F.z || w.z === 75)
      && (!F.dw || (st => st && (F.dw === 'klar' ? ['klar', 'top', 'snart'].includes(st.k) : st.k === F.dw))(dwStatus(dwFromRow(w)))) && Object.values(fac.pr).every(f => !f || f(x)); };
    const qq = {}; for (const [k, v] of Object.entries(F)) if (v) qq[k] = v; if (q.vis) qq.vis = q.vis; setQuery(qq);
    onChange();
  }
  return { aside, run, ok: (w, p, s) => ok(w, p, s) };
}

const countTxt = (n, of) => n === of ? `${of} tilbud` : `${n} af ${of} tilbud`;
export async function render(el, args, q = {}) {
  el.dataset.title = 'Tilbud';
  const ws = await wines(); const dl = ws.length ? await deals() : [];
  el.append(h('h1', 'Virkelig gode tilbud lige nu'), h('p.lede', 'Vine, der lige nu er mindst 20 % (og mindst 25 kr.) billigere end butikkens egen normalpris og samtidig mindst 10 % billigere end den laveste normalpris i alle butikkerne. Priserne er kassepriser (flaskeprisen ved køb af højst 12 fl.), og normalpris = medianen af de kassepriser, Vinish har set de seneste 90 dage. Samme regel som i Flasker – "før-priser" tæller ikke.'));
  if (!ws.length) { el.append(noPrices()); return; }
  const sl = (await sales()).filter(x => D.wine[x.id]);
  const wk = (await weekly()).filter(x => D.wine[x.id]);
  const fd = (await finds()).filter(x => D.wine[x.id] && (D.wine[x.id].s & 1));
  const items = [...dl.filter(d => D.wine[d.id]).map(d => ({ w: D.wine[d.id], p: d.p, s: d.s })), ...wk.map(d => ({ w: D.wine[d.id], p: d.unit || d.p, s: d.s })), ...sl.map(d => ({ w: D.wine[d.id], p: d.p, s: d.s })), ...fd.map(f => ({ w: D.wine[f.id], p: f.p, s: f.s }))];
  const redraws = [];
  const flt = makeFilter(q, items, () => redraws.forEach(f => f()));
  const ctx = { ok: flt.ok, on: f => redraws.push(f) };
  const main = h('div');
  el.append(h('div.wines-layout', flt.aside, main));
  el = main; // alle lister herunder lægges i højre spalte
  if (!dl.length) el.append(empty('Ingen virkelig gode tilbud endnu', D.meta && (D.meta.price_days || 0) < 3 ? 'Vinish skal først have set priserne et par gange, før den kan kende en normalpris. Tilbuddene dukker op efter de næste ugentlige opdateringer. Indtil da kan du se butikkernes egne tilbud herunder.' : 'Kig igen efter næste opdatering.'));
  if (dl.length) {
  const list = h('div'), cnt = h('span.muted');
  el.append(h('div.toolbar', cnt), list);
  let lim = 30; // resten bag "Vis alle", så supermarkedernes og butikkernes tilbud nedenfor kan findes
  function draw() {
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    const L = dl.filter(d => D.wine[d.id] && ctx.ok(D.wine[d.id], d.p, d.s)).sort((a, b) => cheapFirst(D.wine[a.id], D.wine[b.id]));
    cnt.textContent = countTxt(L.length, dl.length);
    L.slice(0, lim).forEach(d => box.append(wineRow(D.wine[d.id], { price: dealPrice(d) })));
    if (L.length > lim) box.append(h('div', { style: { textAlign: 'center', padding: '12px' } }, h('button.btn', { type: 'button', onclick: () => { lim = 1e9; draw(); } }, `Vis alle ${L.length}`)));
    list.replaceChildren(L.length ? box : h('p.muted', 'Ingen tilbud med disse filtre.'));
  }
  ctx.on(draw);
  }
  if (wk.length) el.append(superWeek(wk, ctx));
  if (sl.length) el.append(shopSales(sl, ctx));
  if (fd.length) { el.append(priceGaps(fd, ctx)); if (q.vis === 'fund') setTimeout(() => { const x = document.querySelector('#fund'); if (x) x.scrollIntoView({ block: 'start' }); }, 80); }
  flt.run();
}

// Butikkernes egne tilbud: prisen er mindst 15 % under butikkens egen førpris, og ingen anden butik har vinen billigere.
// Førpriser er butikkens egne tal og ikke efterprøvet – derfor adskilt fra de "virkelig gode" tilbud ovenfor.
function shopSales(sl, ctx) {
  let sort = 'pct'; const cnt = h('span.muted');
  const list = h('div');
  const srt = h('select', { onchange: e => { sort = e.target.value; draw(); } }, h('option', { value: 'pct' }, 'Største rabat'), h('option', { value: 'sc' }, 'Højeste kritikerscore'), h('option', { value: 'p' }, 'Laveste pris'));
  function draw() {
    const L0 = sl.filter(d => ctx.ok(D.wine[d.id], d.p, d.s)); cnt.textContent = countTxt(L0.length, sl.length);
    const L = L0.sort((a, b) => sort === 'p' ? a.p - b.p : cheapFirst(D.wine[a.id], D.wine[b.id]) || (sort === 'sc' ? (D.wine[b.id].sc || 0) - (D.wine[a.id].sc || 0) : b.pct - a.pct)).slice(0, 120);
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    L.forEach(d => box.append(wineRow(D.wine[d.id], { price: h('div', h('s', kr(d.before) + ' kr.'), ' ', h('b', kr(d.p) + ' kr.'), h('div.tiny.save', `−${Math.round(d.pct)} % · ${(D.shop[d.s] || {}).name || d.s}`), d.te ? h('div.tiny.muted', 'til ' + d.te.split('-').reverse().slice(0, 2).join('/')) : null) })));
    list.replaceChildren(L.length ? box : h('p.muted', 'Ingen tilbud med disse filtre.'));
  }
  ctx.on(draw);
  return h('div.section', h('h2', 'Butikkernes egne tilbud'), h('p.small.muted', 'Prisen er mindst 15 % (og 20 kr.) under butikkens egen førpris, og ingen anden butik har vinen billigere på lager.'), h('details.small.muted.explain', h('summary', 'Om førpriserne'), h('p', 'Førpriser er butikkernes egne tal – Vinish har ikke selv set dem – så tag dem med et gran salt. Philipsons model med høj enkeltpris og lav kassepris tæller ikke her.')),
    h('div.toolbar', cnt, srt), list);
}

// Supermarkedernes ugetilbud: førpris eller mængdetilbud ("3 for 2", "Mix 6 for 269,-"), med periode, når butikken viser den.
// Tilbudsuger: Nemlig mandag–søndag, Bilka og føtex fredag–torsdag.
function superWeek(wk, ctx) {
  let sort = 'pct'; const cnt = h('span.muted');
  const list = h('div');
  const dm = d => d ? d.split('-').reverse().slice(0, 2).map(Number).join('/') : '';
  const srt = h('select', { onchange: e => { sort = e.target.value; draw(); } }, h('option', { value: 'pct' }, 'Største rabat'), h('option', { value: 'unit' }, 'Laveste pris pr. flaske'), h('option', { value: 'sc' }, 'Højeste kritikerscore'), h('option', { value: 'te' }, 'Udløber først'));
  function draw() {
    const L0 = wk.filter(d => ctx.ok(D.wine[d.id], d.unit || d.p, d.s)); cnt.textContent = countTxt(L0.length, wk.length);
    const L = L0.sort((a, b) => sort === 'unit' ? a.unit - b.unit : sort === 'sc' ? (D.wine[b.id].sc || 0) - (D.wine[a.id].sc || 0) : sort === 'te' ? String(a.te || '9').localeCompare(String(b.te || '9')) : b.pct - a.pct).slice(0, 150);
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
    list.replaceChildren(L.length ? box : h('p.muted', 'Ingen tilbud med disse filtre.'));
  }
  ctx.on(draw);
  return h('div.section', h('h2', 'Ugens tilbud i supermarkederne'), h('p.small.muted', 'Nemlig.com, BilkaToGo og føtex.dk: tilbud med førpris eller mængderabat ("3 for 2", "Mix 6 for …") på vine, der er på lager online.'), h('details.small.muted.explain', h('summary', 'Sådan er tilbuddene regnet'), h('p', 'Rabatten er regnet fra førprisen – eller fra stykprisen, når tilbuddet er en mængderabat. Tilbudsuger: Nemlig mandag–søndag, Bilka og føtex fredag–torsdag (weekendtilbud kan stå online til mandag). Førpriserne er supermarkedernes egne og ofte høje – se de andre butikkers priser på vinens side. Butikken kan have andre priser i den fysiske forretning.')),
    h('div.toolbar', cnt, srt), list);
}

// Prisforskelle: samme vin (årgang og størrelse) er markant billigere i én butik end i den næstbilligste med vinen på lager.
function priceGaps(fd0, ctx) {
  fd0 = [...fd0].sort((a, b) => (a.p > 1000) - (b.p > 1000)); // vine over 1.000 kr. til sidst
  const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } }), cnt = h('span.muted.small');
  let n = 0, fd = fd0; const more = h('div', { style: { textAlign: 'center', padding: '12px' } }, h('button.btn', { type: 'button', onclick: () => step() }, 'Vis flere'));
  const step = () => { fd.slice(n, n + 25).forEach(f => box.insertBefore(wineRow(D.wine[f.id], { price: findPrice(f) }), more)); n += 25; more.hidden = n >= fd.length; };
  const draw = () => { fd = fd0.filter(f => ctx.ok(D.wine[f.id], f.p, f.s)); n = 0; box.replaceChildren(more); cnt.textContent = fd.length === fd0.length ? fd0.length + ' vine' : `${fd.length} af ${fd0.length} vine`; if (fd.length) step(); else { more.hidden = true; box.prepend(h('p.muted', { style: { padding: '12px' } }, 'Ingen vine med disse filtre.')); } };
  ctx.on(draw);
  return h('section.section#fund', h('div.section-h', h('h2', 'Billigst ét sted'), cnt),
    h('details.explain', h('summary', 'Sådan er listen lavet'), h('p.small.muted', 'Priserne er flaskepriser ved køb af en kasse (højst 12 fl.), hvis butikken giver mængderabat. Én butik er 20–55 % (og mindst 30 kr.) billigere end den næstbilligste butik, der har samme vin, årgang og størrelse på lager. Større forskelle er udeladt – de skyldes oftest to forskellige varer, der er matchet sammen. Tjek altid varen i butikken.')), box);
}
