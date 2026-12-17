// Blindsmagning: kryds farve, dufte og struktur af – Vinish foreslår druer og regioner.
// Dufte: hvor ofte butikkerne selv nævner hver duft for vine af en drue/region og type (data/blind.json, fra assemble) + vidensbasens
// typiske dufte. Struktur (syre, tannin, krop): druernes værdier i vidensbasen. Regning: naiv Bayes – for hver drue lægges
// log(P(duft | drue) / P(duft)) sammen for de valgte dufte, plus strukturens afstand og hvor almindelig druen er; regioner vægtes efter,
// hvor druerne dyrkes, regionernes egne dufte og klimaet (frisk syre og grønne noter peger mod køligt, tørret frugt og høj alkohol mod varmt).
import { h, typeDot, toast, kr } from '../ui.js';
import { D, load, wines, wineDetail, wineName } from '../data.js';
import { FAMILIES, canonAroma } from '../lib/aromas.js';
import { fold } from '../lib/norm.js';
import * as store from '../store.js';

const S = { color: '', style: 'still', A: new Set(), acid: 0, tannin: 0, body: 0, alc: 0, q: '' }; // bevares, mens siden er åben
const COLORS = [['w', 'Hvid'], ['p', 'Rosé'], ['o', 'Orange'], ['r', 'Rød']];
const STYLES = [['still', 'Stille'], ['s', 'Mousserende'], ['d', 'Sød / dessert'], ['f', 'Hedvin']];
const LVL = { acid: ['Lav', '', 'Mellem', '', 'Høj'], tannin: ['Blød', '', 'Mellem', '', 'Kraftig'], body: ['Let', '', 'Mellem', '', 'Fyldig'], alc: ['Lav', '', 'Mellem', '', 'Høj'] };
const COOL = new Set(['græs', 'grønt æble', 'citron', 'lime', 'stikkelsbær', 'solbærblad', 'grøn peberfrugt', 'mineral', 'citrongræs', 'hvide blomster']);
const WARM = new Set(['tørret frugt', 'rosin', 'figen', 'sveske', 'mørke bær', 'chokolade', 'karamel', 'tropisk frugt', 'ananas', 'mango', 'passionsfrugt', 'banan', 'melon', 'blomme', 'brombær', 'lakrids']);

export async function render(el, args, q = {}) {
  el.dataset.title = 'Blindsmagning';
  const B = await load('blind.json', { g: {}, r: {}, t: {}, gr: {} });
  const nW = Object.values(B.t || {}).reduce((a, e) => a + e.n, 0);
  el.append(h('h1', 'Blindsmagning'),
    h('p.lede', `Kryds af, hvad du ser, dufter og smager – Vinish foreslår de druer og regioner, der passer bedst. Forslagene bygger på de dufte, butikkerne selv nævner for ${Math.round(nW).toLocaleString('da-DK')} vine, og på druernes syre, tannin og krop.`));
  const left = h('div.bl-in'), right = h('aside.bl-out'), bar = h('div.bl-bar', { hidden: true });
  const tool = h('div.bl', left, right), practice = h('div.bl-practice', { hidden: true });
  const tabs = h('div.tabs', h('a', { href: '#/dagens' }, '🍷 Dagens gæt'), h('button.on', { type: 'button', onclick: e => { tab(e, false); } }, 'Vinish gætter'), h('button', { type: 'button', onclick: e => { tab(e, true); } }, 'Øv dig'));
  const tab = (e, pr) => { tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); tool.hidden = pr; practice.hidden = !pr; bar.hidden = true; if (pr && !practice.childNodes.length) practiceRound(practice, B); };
  el.append(tabs, tool, practice, bar);
  if (q.tab === 'oev') tab({ target: tabs.querySelectorAll('button')[1] }, true);
  const redraw = () => { drawInputs(); drawResults(); };
  let io = null, resVisible = false; // bjælken nederst (mobil) skjules, når forslagene selv er synlige
  window.addEventListener('hashchange', () => { if (io) io.disconnect(); }, { once: true });
  function drawInputs() {
    const seg = (opts, cur, set) => h('div.seg', opts.map(([v, t]) => h('button' + (cur === v ? '.on' : ''), { type: 'button', onclick: () => { set(cur === v && v !== 'still' ? '' : v); redraw(); } }, v.length === 1 && COLORS.some(c => c[0] === v) ? [typeDot(v), ' ', t] : t)));
    const lvl = (k, label) => h('div.bl-row', h('span.bl-lbl', label), h('div.seg.bl-lvl', [1, 2, 3, 4, 5].map(i => h('button' + (S[k] === i ? '.on' : ''), { type: 'button', title: LVL[k][i - 1] || '', onclick: () => { S[k] = S[k] === i ? 0 : i; redraw(); } }, LVL[k][i - 1] || '·'))));
    const q = fold(S.q);
    const search = h('input.input', { type: 'search', placeholder: 'Find en duft, fx "peber"', value: S.q, oninput: e => { S.q = e.target.value; const pos = e.target.selectionStart; drawInputs(); const i = left.querySelector('.bl-search input'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
    left.replaceChildren(
      h('div.card', h('h3', '1. Farve og stil'), seg(COLORS, S.color, v => { S.color = v; }), h('div', { style: { marginTop: '8px' } }, seg(STYLES, S.style, v => { S.style = v || 'still'; }))),
      h('div.card', h('div.bl-h', h('h3', '2. Duft og smag'), S.A.size ? h('button.btn.sm.ghost', { type: 'button', onclick: () => { S.A.clear(); redraw(); } }, `Ryd (${S.A.size})`) : null),
        h('div.bl-search', search),
        FAMILIES.map(([fam, terms]) => { const T = terms.filter(t => !q || fold(t).includes(q) || fold(fam).includes(q)); if (!T.length) return null;
          return h('div.bl-fam', h('h4', fam), h('div.chips', T.map(t => h('button.chip.tog2' + (S.A.has(t) ? '.on' : ''), { type: 'button', onclick: () => { S.A.has(t) ? S.A.delete(t) : S.A.add(t); redraw(); } }, t)))); })),
      h('div.card', h('h3', '3. Struktur'), h('p.small.muted', { style: { marginTop: 0 } }, 'Spring over, hvad du er i tvivl om.'), lvl('acid', 'Syre'), S.color !== 'w' ? lvl('tannin', 'Tannin') : null, lvl('body', 'Krop'), lvl('alc', 'Alkohol')));
  }
  function drawResults() {
    const R = guess(B, S);
    const empty = !S.color && !S.A.size && !S.acid && !S.tannin && !S.body;
    if (empty) { right.replaceChildren(h('div.card.bl-res', h('h3', 'Forslag'), h('p.muted', 'Vælg farve og kryds nogle dufte af – så kommer forslagene her.'))); bar.hidden = true; return; }
    const pct = x => Math.max(1, Math.round(x * 100)) + ' %';
    const g0 = R.grapes[0], r0 = R.regions[0];
    right.replaceChildren(h('div.card.bl-res#bl-res',
      h('h3', 'Mest sandsynlige druer'),
      R.grapes.slice(0, 6).map((x, i) => h('div.bl-item' + (i ? '' : '.top'),
        h('div.bl-top', h('a', { href: '#/drue/' + x.g.id }, typeDot(x.g.color), ' ', x.g.name), h('b.num', pct(x.p))),
        h('div.bl-meter', h('i', { style: { width: Math.max(2, x.p * 100) + '%' } })),
        x.why.length || x.miss.length ? h('div.tiny.muted', x.why.length ? 'Passer: ' + x.why.join(', ') : '', x.why.length && x.miss.length ? ' · ' : '', x.miss.length ? 'typisk også: ' + x.miss.join(', ') : '') : null,
        x.st.length ? h('div.tiny.muted', x.st.join(' · ')) : null)),
      h('h3', { style: { marginTop: '18px' } }, 'Mest sandsynlige regioner'),
      R.regions.slice(0, 6).map((x, i) => h('div.bl-item' + (i ? '' : '.top'),
        h('div.bl-top', h('a', { href: '#/region/' + x.r.id }, x.r.name), h('span.small.muted', (D.country[x.r.co] || {}).name || ''), h('b.num', pct(x.p))),
        h('div.bl-meter.reg', h('i', { style: { width: Math.max(2, x.p * 100) + '%' } })),
        x.via.length ? h('div.tiny.muted', 'Druer herfra: ' + x.via.join(', ')) : null)),
      R.climate ? h('p.small.muted', { style: { marginTop: '12px' } }, R.climate) : null,
      h('div.bl-act',
        g0 ? h('a.btn.sm', { href: `#/vine?g=${g0.g.id}${r0 ? '&r=' + r0.r.id : ''}${R.type && R.type !== 'o' ? '&t=' + R.type : ''}` }, 'Find vine, der passer') : null,
        h('button.btn.sm', { type: 'button', onclick: () => saveNote(R) }, 'Gem som smagsnote'),
        h('button.btn.sm.ghost', { type: 'button', onclick: () => { Object.assign(S, { color: '', style: 'still', acid: 0, tannin: 0, body: 0, alc: 0, q: '' }); S.A.clear(); redraw(); window.scrollTo(0, 0); } }, 'Start forfra')),
      h('p.tiny.muted', { style: { marginTop: '12px', marginBottom: 0 } }, 'Et bud, ikke en dom: stil og producent betyder meget, og butikkernes duftord er ikke en smagning. Jo flere dufte og strukturtræk, jo skarpere forslag.')));
    bar.hidden = !g0 || resVisible;
    if (!io && 'IntersectionObserver' in window) { io = new IntersectionObserver(es => { resVisible = es.some(e => e.isIntersecting); bar.hidden = resVisible || !bar.childNodes.length; }); }
    if (io) { io.disconnect(); io.observe(right); }
    if (g0) bar.replaceChildren(h('button', { type: 'button', onclick: () => document.querySelector('#bl-res').scrollIntoView({ behavior: 'smooth' }) }, h('span', 'Bedste bud: '), h('b', g0.g.name), ' ' + pct(g0.p), r0 ? ' · ' + r0.r.name : '', h('span.arr', '↓')));
  }
  function saveNote(R) {
    const g0 = R.grapes[0], r0 = R.regions[0];
    store.addNote({ ref: null, look: [COLORS.find(c => c[0] === S.color)?.[1], S.style !== 'still' ? STYLES.find(s => s[0] === S.style)?.[1] : null].filter(Boolean).join(', '), nose: [...S.A],
      palate: { acid: S.acid || null, tannin: S.tannin || null, body: S.body || null }, text: 'Blindsmagning – Vinish gættede ' + (g0 ? g0.g.name + ` (${Math.round(g0.p * 100)} %)` : '?') + (r0 ? ' fra ' + r0.r.name : '') + '.' });
    toast('Gemt under Min kælder → Smagsnoter');
  }
  redraw();
}

// Selve gættet – ren funktion af data og valg (testes i tools/test_blind.mjs)
export function guess(B, S) {
  const style = S.style && S.style !== 'still' ? S.style : '';
  const type = style || S.color || '';
  const bg = (B.t || {})[type] || mergeT(B.t, S.color ? [S.color] : ['r', 'w']);
  const p0 = a => ((bg.a || {})[a] || 0.3) / Math.max(bg.n || 1, 1);
  const A = [...S.A];
  const colOk = g => !S.color || S.color === 'p' ? true : S.color === 'o' ? g.color === 'w' : g.color === S.color; // rosé: alle druer, orange: hvide druer
  const prof = g => { const keys = type ? [g.id + '|' + type] : ['r', 'w', 'p', 's'].map(t => g.id + '|' + t); const ps = keys.map(k => (B.g || {})[k]).filter(Boolean); return ps.length ? mergeT(Object.fromEntries(ps.map((p, i) => [i, p])), Object.keys(ps)) : null; };
  const kbA = g => (g.aromas || []).map(canonAroma).filter(Boolean);
  const count = g => { let n = 0; for (const t of (type ? [type] : ['r', 'w', 'p', 's'])) for (const v of Object.values((B.gr || {})[g.id + '|' + t] || {})) n += v; return n; };
  const cand = D.grapes.filter(g => colOk(g) && (style ? !!prof(g) || count(g) > 0 : true));
  const res = cand.map(g => {
    const P = prof(g) || { n: 0, a: {} }; const kb = new Set(kbA(g));
    const n = P.n + 6; const why = [];
    let ll = 0;
    for (const a of A) {
      const c = (P.a[a] || 0) + (kb.has(a) ? Math.max(3, P.n * 0.25) : 0); const q = p0(a);
      const p = (c + 4 * q) / (n + 4); const r = Math.log(Math.min(p, 0.97) / Math.min(q, 0.97));
      ll += r; if (r > 0.5) why.push([a, r]);
    }
    let st = 0; const stTxt = [];
    for (const [k, lbl] of [['acid', 'syre'], ['tannin', 'tannin'], ['body', 'krop']]) {
      if (!S[k] || g[k] == null || (k === 'tannin' && g.color === 'w')) continue;
      const d = S[k] - g[k]; st -= d * d / 2; stTxt.push(`${lbl} ${g[k]}/5${Math.abs(d) <= 1 ? ' ✓' : ''}`);
    }
    const prior = 0.35 * Math.log(count(g) + 3);
    const top = Object.entries(P.a).sort((x, y) => y[1] - x[1]).map(x => x[0]).concat([...kb]).filter((x, i, arr) => arr.indexOf(x) === i && !S.A.has(x)).slice(0, 3);
    return { g, s: ll + st + prior, why: why.sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => x[0]), miss: top, st: stTxt };
  }).sort((a, b) => b.s - a.s);
  // naiv Bayes tæller beslægtede dufte flere gange og bliver for sikker – derfor dæmpes forskellene (temperatur 2,5)
  const m = res.length ? res[0].s : 0; let Z = 0; res.forEach(x => { x.e = Math.exp((x.s - m) / 2.5); Z += x.e; }); res.forEach(x => { x.p = x.e / Z; });
  // klima: frisk syre, lav alkohol og grønne/citrusnoter → køligt; tørret/mørk frugt, høj alkohol og lav syre → varmt
  let cool = 0; for (const a of A) { if (COOL.has(a)) cool += 0.35; if (WARM.has(a)) cool -= 0.3; }
  if (S.acid) cool += (S.acid - 3) * 0.35; if (S.alc) cool -= (S.alc - 3) * 0.4;
  cool = Math.max(-1.5, Math.min(1.5, cool));
  const regCool = r => { const c = fold(r.climate || ''); if (/varm|middelhav|ørken|orken|subtrop|tørt varmt|pannonisk/.test(c)) return /kølig|kolig/.test(c) ? 0 : -1; if (/kølig|kolig|koldt|alpin|maritim|atlantisk/.test(c)) return 1; return 0; };
  const reg = {};
  for (const x of res.slice(0, 12)) {
    for (const t of (type ? [type] : ['r', 'w', 'p'])) {
      const M = (B.gr || {})[x.g.id + '|' + t]; if (!M) continue; const tot = Object.entries(M).filter(([k]) => k !== '_').reduce((a, [, v]) => a + v, 0); if (!tot) continue;
      for (const [rid, v] of Object.entries(M)) { if (rid === '_' || !D.region[rid]) continue; const e = reg[rid] = reg[rid] || { s: 0, via: new Map() }; const w = x.p * (v + 0.5) / (tot + 3); e.s += w; e.via.set(x.g.name, (e.via.get(x.g.name) || 0) + w); }
    }
    for (const rid of (x.g.regions || [])) if (D.region[rid]) { const e = reg[rid] = reg[rid] || { s: 0, via: new Map() }; e.s += x.p * 0.05; e.via.set(x.g.name, (e.via.get(x.g.name) || 0) + x.p * 0.05); }
  }
  const regions = Object.entries(reg).map(([rid, e]) => {
    const r = D.region[rid]; let f = 1;
    const P = (B.r || {})[rid + '|' + (type || S.color || 'r')];
    const why = [];
    if (P && A.length) { let ll = 0; for (const a of A) { const q = p0(a), p = ((P.a[a] || 0) + 4 * q) / (P.n + 4), lr = Math.log(Math.min(p, 0.97) / Math.min(q, 0.97)); ll += lr; if (lr > 0.5) why.push([a, lr]); } f *= Math.exp(0.35 * Math.max(-4, Math.min(4, ll))); }
    f *= Math.exp(0.45 * cool * regCool(r));
    return { r, s: e.s * f, via: [...e.via].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]), why: why.sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]), clim: cool * regCool(r) };
  }).sort((a, b) => b.s - a.s);
  const RZ = regions.reduce((a, x) => a + x.s, 0) || 1; regions.forEach(x => { x.p = x.s / RZ; });
  const climate = Math.abs(cool) >= 0.5 ? (cool > 0 ? 'Frisk syre og kølige noter peger mod et køligt klima eller en kølig årgang.' : 'Moden, mørk eller tørret frugt og varme peger mod et varmt klima.') : null;
  return { type, grapes: res, regions, climate };
}
function mergeT(T, keys) { const out = { n: 0, a: {} }; for (const k of keys) { const e = (T || {})[k]; if (!e) continue; out.n += e.n; for (const [a, v] of Object.entries(e.a)) out.a[a] = (out.a[a] || 0) + v; } return out; }

// Hvorfor Vinish selv ville have gættet sådan: de dufte og strukturtræk, der trak mod druen, hvor druen dyrkes, regionernes egne
// dufte og klimaet – og hvor det rigtige svar lå, og hvad der typisk mangler for det.
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1] : a[0] || '';
const pc = x => Math.max(1, Math.round(x * 100)) + ' %';
function explain(R, gTrue, rTrue) {
  const g0 = R.grapes[0], r0 = R.regions[0]; if (!g0) return null;
  const P = [];
  const stOk = g0.st.filter(t => t.endsWith('✓')).map(t => t.split(' ')[0]);
  let gw = `Vinish selv ville have gættet ${g0.g.name} (${pc(g0.p)})`;
  const parts = [];
  if (g0.why.length) parts.push(`duftene ${list(g0.why.slice(0, 3))} nævnes tit for ${g0.g.name}`);
  if (stOk.length) parts.push(`${list(stOk)} passer med druen`);
  gw += parts.length ? ', fordi ' + list(parts) + '.' : ' – ingen af duftene pegede klart et sted hen, så det blev mest druens struktur, og hvor almindelig den er.';
  P.push(gw);
  if (g0.g.id === gTrue.id) P.push('Det var også det rigtige svar.');
  else {
    const i = R.grapes.findIndex(x => x.g.id === gTrue.id), t = R.grapes[i];
    P.push(t ? `${gTrue.name} lå nr. ${i + 1} (${pc(t.p)})` + (t.miss.length ? ` – den dufter typisk af ${list(t.miss)}, som butikken ikke nævner` : '') + (t.why.length ? `, mens ${list(t.why.slice(0, 2))} talte for den` : '') + '.' : `${gTrue.name} var slet ikke med blandt buddene.`);
  }
  if (r0) {
    const rp = [];
    if (r0.via.length) rp.push(`${list(r0.via)} dyrkes dér`);
    if (r0.why.length) rp.push(`butikkerne nævner ofte ${list(r0.why)} for vine derfra`);
    if (r0.clim > 0.4) rp.push(R.climate && /køligt/.test(R.climate) ? 'syren og de friske noter passer til det kølige klima' : 'den modne frugt passer til det varme klima');
    let rw = `Regionen blev ${r0.r.name} (${pc(r0.p)})` + (rp.length ? ', fordi ' + list(rp) : '') + '.';
    if (rTrue && r0.r.id !== rTrue.id) { const j = R.regions.findIndex(x => x.r.id === rTrue.id); rw += j >= 0 ? ` ${rTrue.name} lå nr. ${j + 1} (${pc(R.regions[j].p)}).` : ` ${rTrue.name} var ikke med blandt buddene.`; }
    P.push(rw);
  }
  return h('div.small.muted.bl-why', P.map(t => h('p', { style: { margin: '6px 0 0' } }, t)));
}

// Øv dig: en tilfældig vin fra butikkerne med butikkens egne dufte (én drue, kendt region) – gæt drue og region blandt fire.
// Forkerte svar er de druer og regioner, som gættet selv finder mest sandsynlige, så de ligner.
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PF = { c: '', last: null }; // filter (type) og sidste drue, så den samme ikke kommer to gange i træk
async function practiceRound(box, B) {
  await wines();
  const okType = w => !PF.c || (PF.c === 'x' ? !['r', 'w'].includes(w.c) : w.c === PF.c);
  const ids = (B.ex || []).filter(id => D.wine[id] && okType(D.wine[id])); if (!ids.length) { box.replaceChildren(h('p.muted', 'Ingen øvelser endnu.')); return; }
  const st = store.get(); st.quiz.blind = st.quiz.blind || { n: 0, g: 0, r: 0 };
  // Først en drue, så en vin: butikkerne har mest Pinot Noir og Chardonnay (Bourgogne), så druerne trækkes med vægt √antal (mindst tre vine)
  const byG = {}; for (const id of ids) (byG[D.wine[id].g[0]] = byG[D.wine[id].g[0]] || []).push(id);
  const gs = Object.entries(byG).filter(([, L]) => L.length >= 3); const tot = gs.reduce((a, [, L]) => a + Math.sqrt(L.length), 0);
  const pickId = () => { let x = Math.random() * tot; for (const [g, L] of gs) { x -= Math.sqrt(L.length); if (x <= 0 && g !== PF.last) return L[Math.floor(Math.random() * L.length)]; } return ids[Math.floor(Math.random() * ids.length)]; };
  let w = null, d = null;
  for (let k = 0; k < 6 && !(d && d.taste); k++) { w = D.wine[gs.length ? pickId() : ids[Math.floor(Math.random() * ids.length)]]; d = await wineDetail(w.id); }
  PF.last = w && w.g[0];
  if (!d || !d.taste) { box.replaceChildren(h('p.muted', 'Kunne ikke hente en vin – prøv igen.')); return; }
  const A = [...new Set(d.taste.map(canonAroma).filter(Boolean))];
  const sc = k => { const v = d.st && d.st[k]; return Array.isArray(v) && v[1] ? Math.max(1, Math.min(5, Math.round(v[0] / v[1] * 5))) : 0; };
  const color = w.c === 's' ? 'w' : w.c;
  const S = { color: ['r', 'w', 'p', 'o'].includes(color) ? color : '', style: w.c === 's' ? 's' : 'still', A: new Set(A), acid: sc('syre'), tannin: sc('tannin'), body: sc('krop'), alc: 0 };
  const R = guess(B, S);
  const gTrue = D.grape[w.g[0]], rTrue = D.region[w.r];
  const gOpts = shuffle([gTrue, ...R.grapes.map(x => x.g).filter(g => g.id !== gTrue.id).slice(0, 3)]);
  const rOpts = shuffle([rTrue, ...R.regions.map(x => x.r).filter(r => r.id !== rTrue.id && r.id !== rTrue.parent && r.parent !== rTrue.id).slice(0, 3)]);
  while (rOpts.length < 4) { const x = D.regions[Math.floor(Math.random() * D.regions.length)]; if (!rOpts.includes(x)) rOpts.push(x); }
  let gAns = null, rAns = null;
  const TN = { r: 'Rødvin', w: 'Hvidvin', p: 'Rosé', s: 'Mousserende', o: 'Orangevin' };
  const draw = () => {
    const opt = (list, ans, right, set, name) => h('div.bl-opts', list.map(x => h('button.btn' + (ans ? (x === right ? '.ok' : x === ans ? '.no' : '') : ''), { type: 'button', disabled: !!ans, onclick: () => { set(x); draw(); } }, name(x))));
    const done = gAns && rAns;
    const chips = h('div.chips.bl-pf', [['', 'Alle'], ['r', 'Rødvin'], ['w', 'Hvidvin'], ['x', 'Bobler og rosé']].map(([c, t]) => h('button.chip.tog2' + (PF.c === c ? '.on' : ''), { type: 'button', onclick: () => { PF.c = c; practiceRound(box, B); } }, t)));
    box.replaceChildren(chips, h('div.card.bl-quiz',
      h('div.bl-h', h('h3', 'Hvilken vin er det?'), h('span.small.muted', `${st.quiz.blind.n} vine · ${st.quiz.blind.g} druer og ${st.quiz.blind.r} regioner rigtige`)),
      h('div.chips', h('span.chip', typeDot(w.c), TN[w.c] || 'Vin'), w.y ? h('span.chip', 'Årgang ' + w.y) : null),
      h('p.small.muted', { style: { margin: '12px 0 6px' } }, 'Butikkens duftnoter:'),
      h('div.chips', d.taste.slice(0, 10).map(t => h('span.chip.gold', t.toLowerCase()))),
      d.st ? h('div.bl-st', Object.entries(d.st).map(([k, v]) => Array.isArray(v) ? h('div.bl-row', h('span.bl-lbl', k[0].toUpperCase() + k.slice(1)), h('div.bar', { title: v[0] + '/' + v[1] }, Array.from({ length: v[1] }, (_, i) => h('i' + (i < v[0] ? '.on' : ''))))) : null)) : null,
      h('h4', { style: { marginTop: '16px' } }, '1. Hvilken drue?'),
      opt(gOpts, gAns, gTrue, x => { gAns = x; }, x => x.name),
      gAns ? [h('h4', { style: { marginTop: '14px' } }, '2. Hvilken region?'), opt(rOpts, rAns, rTrue, x => { rAns = x; st.quiz.blind.n++; if (gAns === gTrue) st.quiz.blind.g++; if (x === rTrue) st.quiz.blind.r++; store.save(); }, x => x.name + ((D.country[x.co] || {}).name ? ' (' + D.country[x.co].name + ')' : ''))] : null,
      done ? h('div.bl-reveal', h('div', h('b', gAns === gTrue && rAns === rTrue ? 'Helt rigtigt! ' : gAns === gTrue || rAns === rTrue ? 'Halvt rigtigt. ' : 'Ikke denne gang. '), 'Det var ', h('a', { href: '#/vin/' + w.id }, wineName(w)), ` – ${kr(w.p)} kr.`),
        explain(R, gTrue, rTrue),
        h('div.bl-act', h('button.btn.pri.sm', { type: 'button', onclick: () => practiceRound(box, B) }, 'Næste vin'), h('a.btn.sm', { href: '#/drue/' + gTrue.id }, 'Om ' + gTrue.name))) : null));
  };
  draw();
}
