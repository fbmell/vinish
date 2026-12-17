// Dagens blindgæt (#/dagens): én vin om dagen – den samme for alle. Gæt druen på seks forsøg; for hvert forkert gæt kommer et nyt
// spor (flere dufte, struktur, land, årgang og pris, region). Bagefter et bonusgæt på regionen (tre forsøg). Resultatet kan deles som
// emoji-felter. Vinen trækkes fra blindsmagningens øvelser (data/blind.json: én drue, kendt region, butikkens egne dufte).
import { h, kr, typeDot, toast, TYPES } from '../ui.js';
import { D, load, wines, wineDetail, wineName } from '../data.js';
import { fold } from '../lib/norm.js';
import { price } from '../lib/price.js';

const START = '2026-12-16'; // nr. 1 (lanceret 16/12 2026)
const KEY = 'vinish.daily';
const G_TRIES = 6, R_TRIES = 3;
const localDay = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dayOf = n => { const d = new Date(START + 'T12:00:00'); d.setDate(d.getDate() + n - 1); return localDay(d); };
const dayNo = day => Math.round((new Date(day + 'T12:00:00') - new Date(START + 'T12:00:00')) / 864e5) + 1;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const loadS = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
const saveS = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } };

// Dagens vin: druerne (mindst 8 øvelsesvine) i en blandet rækkefølge pr. runde, så den samme drue ikke kommer igen, før alle har været der
export async function pickToday(day) {
  await wines();
  const B = await load('blind.json', { ex: [] });
  const ids = (B.ex || []).filter(id => { const w = D.wine[id]; return w && ['r', 'w', 's', 'p'].includes(w.c) && w.g[0] && D.grape[w.g[0]] && D.region[w.r]; }).sort();
  const by = {}; for (const id of ids) (by[D.wine[id].g[0]] = by[D.wine[id].g[0]] || []).push(id);
  const gs = Object.keys(by).filter(g => by[g].length >= 8).sort();
  if (!gs.length) return null;
  const n = Math.max(1, dayNo(day)), cyc = Math.floor((n - 1) / gs.length), r = rng(9173 + cyc * 7919);
  const perm = gs.slice(); for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const L = by[perm[(n - 1) % gs.length]], r2 = rng(n * 2654435761);
  const start = Math.floor(r2() * L.length);
  for (let k = 0; k < Math.min(L.length, 8); k++) { const id = L[(start + k) % L.length]; const d = await wineDetail(id); if (d && d.taste && d.taste.length >= 4) return { id, d }; }
  return null;
}

export async function render(el, args, q = {}) {
  el.dataset.title = 'Dagens blindgæt';
  const today = localDay(), nToday = Math.max(1, dayNo(today));
  const n = Math.min(nToday, Math.max(1, parseInt(q.nr, 10) || nToday)), day = dayOf(n), isToday = n === nToday;
  const all = loadS(); all.days = all.days || {};
  let st = all.days[day];
  let pick;
  await wines();
  if (st && st.id && D.wine[st.id]) { const d = await wineDetail(st.id); pick = d ? { id: st.id, d } : null; }
  if (!pick) pick = await pickToday(day);
  if (!pick) { el.append(h('h1', 'Dagens blindgæt'), h('p.muted', 'Der er ingen vin klar i dag – prøv igen senere.')); return; }
  if (!st || st.id !== pick.id) st = all.days[day] = { id: pick.id, g: [], r: [] };
  const w = D.wine[pick.id], d = pick.d, gT = D.grape[w.g[0]], rT = D.region[w.r], coT = D.country[w.co];
  el.append(h('h1', 'Blindsmagning'), h('div.tabs', h('a.on', { href: '#/dagens' }, '🍷 Dagens gæt'), h('a', { href: '#/blind' }, 'Vinish gætter'), h('a', { href: '#/blind?tab=oev' }, 'Øv dig')),
    h('div.daily-h', h('h2', { style: { marginBottom: '4px' } }, isToday ? 'Dagens blindgæt' : 'Blindgæt fra en tidligere dag'), h('div.muted', `#${n} · ${new Date(day + 'T12:00').toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' })}`)),
    dayNav(n, nToday, all),
    h('p.lede', 'Én vin om dagen – den samme for alle. Gæt druen ud fra butikkens egne duftnoter. Hvert forkert gæt giver et nyt spor.'));
  const box = h('div'); el.append(box);

  const gDone = () => st.g.includes(gT.id) || st.g.length >= G_TRIES;
  const rDone = () => st.r.includes(rT.id) || st.r.length >= R_TRIES || (st.r.length && st.rSkip);
  const save = () => { all.days[day] = st; if (gDone() && rDone() && !st.fin) { st.fin = 1; if (isToday) stats(all, day, st, gT, rT); else st.late = 1; } saveS(all); };
  const gMark = id => id === gT.id ? '🟩' : (gT.similar || []).slice(0, 6).some(([s]) => s === id) || (D.grape[id] && (gT.children || []).includes(id)) ? '🟨' : D.grape[id] && D.grape[id].color !== gT.color ? '⬛' : '🟥';
  const rMark = id => id === rT.id || D.region[id].parent === rT.id || rT.parent === id ? '🟩' : D.region[id].co === rT.co ? '🟨' : '🟥';

  function clues(k) { // k = antal forkerte gæt indtil nu
    const A = d.taste.map(t => t.toLowerCase());
    const out = [h('div.daily-clue', h('span.dc-l', 'Type'), h('span', typeDot(w.c), ' ', TYPES[w.c])), h('div.daily-clue', h('span.dc-l', 'Duft og smag'), h('div.chips', A.slice(0, k >= 1 ? 8 : 3).map(t => h('span.chip.gold', t))))];
    if (k >= 2) { // struktur: butikkens egen smagsprofil for netop denne vin, hvis den findes – ellers druens typiske profil (aldrig blandet)
      const own = d.st && ['krop', 'syre', 'tannin'].some(x => Array.isArray(d.st[x]) && d.st[x][1]);
      const sv = (key, g) => { if (!own) return g; const v = d.st[key]; return Array.isArray(v) && v[1] ? Math.max(1, Math.min(5, Math.round(v[0] / v[1] * 5))) : null; };
      const rows = [['Krop', sv('krop', gT.body)], ['Syre', sv('syre', gT.acid)], w.c === 'r' ? ['Tannin', sv('tannin', gT.tannin)] : null].filter(x => x && x[1]);
      out.push(h('div.daily-clue', h('span.dc-l', 'Struktur'), h('div', h('div.struct', rows.map(([l, v]) => [h('span.muted', l), h('div.bar', [1, 2, 3, 4, 5].map(i => h('i' + (i <= v ? '.on' : ''))))])), h('div.tiny.muted', { style: { marginTop: '4px' } }, own ? 'Butikkens smagsprofil for netop denne vin – stilen (fx tørrede druer eller fad) kan gøre den anderledes end druen plejer.' : 'Druens typiske profil.')))); }
    if (k >= 3) out.push(h('div.daily-clue', h('span.dc-l', 'Land'), h('b', coT ? coT.name : '?')));
    if (k >= 4) out.push(h('div.daily-clue', h('span.dc-l', 'Årgang og pris'), h('b', (w.y || 'uden årgang') + ' · ' + kr(price(w)) + ' kr.')));
    if (k >= 5) out.push(h('div.daily-clue', h('span.dc-l', 'Region'), h('b', rT.name))); // først når regionen er gættet
    return out;
  }
  // input med forslag (druer eller regioner)
  function guessInput(kind, onPick) {
    const opts = kind === 'g' ? D.grapes.map(g => ({ id: g.id, label: g.name, k: fold([g.name, ...(g.syn || [])].join(' ')) }))
      : D.regions.map(r => ({ id: r.id, label: r.name + ((D.country[r.co] || {}).name && D.country[r.co].name !== r.name ? ' (' + D.country[r.co].name + ')' : ''), k: fold(r.name + ' ' + (r.aliases || []).join(' ') + ' ' + ((D.country[r.co] || {}).name || '')) }));
    const used = new Set(kind === 'g' ? st.g : st.r);
    const inp = h('input.input', { type: 'search', autocomplete: 'off', placeholder: kind === 'g' ? 'Skriv en drue – fx "syrah"' : 'Skriv en region – fx "Rioja"', 'aria-label': kind === 'g' ? 'Gæt druen' : 'Gæt regionen' });
    const list = h('div.daily-sug', { hidden: true });
    let hits = [], sel = 0;
    const run = () => { const q = fold(inp.value.trim()); list.replaceChildren(); hits = []; sel = 0; if (q.length < 2) { list.hidden = true; return; }
      hits = opts.filter(o => !used.has(o.id) && q.split(/\s+/).every(x => o.k.includes(x))).sort((a, b) => (fold(a.label).startsWith(q) ? 0 : 1) - (fold(b.label).startsWith(q) ? 0 : 1) || a.label.length - b.label.length).slice(0, 7);
      hits.forEach((o, i) => list.append(h('button' + (i === 0 ? '.sel' : ''), { type: 'button', onclick: () => onPick(o.id) }, o.label))); list.hidden = !hits.length; };
    inp.addEventListener('input', run);
    inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(hits.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); [...list.children].forEach((b, i) => b.classList.toggle('sel', i === sel)); } if (e.key === 'Enter' && hits[sel]) onPick(hits[sel].id); });
    setTimeout(() => inp.focus({ preventScroll: true }), 50);
    return h('div.daily-in', inp, list);
  }
  // når vinens krop ligger langt fra druens typiske, så sig hvorfor (stilen, ikke druen)
  function styleNote() {
    const v = d.st && d.st.krop; if (!(Array.isArray(v) && v[1]) || !gT.body) return null;
    const wb = Math.round(v[0] / v[1] * 5), diff = wb - gT.body; if (Math.abs(diff) < 2) return null;
    const nm = (w.pr + ' ' + w.n).toLowerCase();
    const why = /amarone|recioto|passito|appassimento|sforzato|sfursat/.test(nm) ? 'druerne tørres i flere måneder før presning (appassimento), så sukker og smag koncentreres – derfor bliver vinen fyldig og kraftig'
      : /ripasso/.test(nm) ? 'vinen gæres en ekstra gang på skallerne fra Amarone (ripasso), som giver mere fylde'
      : /port|porto|madeira|sherry|marsala/.test(nm) || w.c === 'f' ? 'den er forstærket med alkohol'
      : diff > 0 ? 'stilen – modne druer, fad eller lav udbytte – giver mere fylde end druen plejer' : 'stilen er lettere og friskere end druen plejer';
    return h('p.small', { style: { margin: '8px 0 0' } }, h('b', 'Hvorfor så fyldig? '.replace('fyldig', diff > 0 ? 'fyldig' : 'let')), `${gT.name} giver normalt ${['', 'meget lette', 'lette', 'mellemfyldige', 'fyldige', 'meget fyldige'][gT.body]} vine (krop ${gT.body}/5), men denne er ${wb}/5, fordi ${why}.`);
  }
  function draw() {
    const wrongG = st.g.filter(x => x !== gT.id).length;
    const k = gDone() && rDone() ? 5 : Math.min(wrongG, 4);
    const parts = [h('div.card.daily-card', clues(k),
      h('div.daily-tries', st.g.map(id => h('div.daily-try', h('span', gMark(id)), h('span', (D.grape[id] || {}).name || id), h('span.tiny.muted', { '🟩': 'rigtigt', '🟨': 'tæt på – ligner', '⬛': 'forkert farve', '🟥': 'nej' }[gMark(id)]))),
        Array.from({ length: Math.max(0, G_TRIES - st.g.length) }, () => h('div.daily-try.empty'))))];
    if (!gDone()) parts.push(h('div.section', { style: { marginTop: '14px' } }, h('h3', `Hvilken drue? (forsøg ${st.g.length + 1} af ${G_TRIES})`), guessInput('g', id => { st.g.push(id); save(); draw(); })));
    else {
      const ok = st.g.includes(gT.id);
      parts.push(h('div.card.daily-res' + (ok ? '.ok' : ''), h('h3', { style: { margin: 0 } }, ok ? `Rigtigt – ${gT.name}!` : `Druen var ${gT.name}`), h('p.small', { style: { margin: '4px 0 0' } }, gT.text), styleNote()));
      if (!rDone()) parts.push(h('div.section', { style: { marginTop: '14px' } }, h('h3', `Bonus: hvilken region? (forsøg ${st.r.length + 1} af ${R_TRIES})`), h('p.small.muted', { style: { marginTop: 0 } }, wrongG < 3 ? 'Landet er ikke afsløret – 🟨 betyder rigtigt land.' : 'Landet står ovenfor – hvor i landet?'),
        guessInput('r', id => { st.r.push(id); save(); draw(); }), h('button.btn.sm.ghost', { type: 'button', style: { marginTop: '8px' }, onclick: () => { st.rSkip = 1; st.r.push('_'); save(); draw(); } }, 'Spring over')));
      if (st.r.length) parts.push(h('div.daily-tries', st.r.filter(x => x !== '_').map(id => h('div.daily-try', h('span', rMark(id)), h('span', D.region[id].name), h('span.tiny.muted', { '🟩': 'rigtigt', '🟨': 'rigtigt land', '🟥': 'nej' }[rMark(id)])))));
      if (rDone()) parts.push(finish());
    }
    box.replaceChildren(...parts);
  }
  function finish() {
    const grid = st.g.map(gMark).join('') + (st.g.includes(gT.id) ? '' : ' ✗');
    const rg = st.r.filter(x => x !== '_').map(rMark).join('');
    const S = all.stats || {};
    const text = `Vinish · Dagens blindgæt #${n}\n🍇 ${st.g.includes(gT.id) ? st.g.length : 'X'}/${G_TRIES} ${grid}\n🗺️ ${st.r.includes(rT.id) ? st.r.length + '/' + R_TRIES : 'X/' + R_TRIES} ${rg}\nhttps://vinish.dk/#/dagens${isToday ? '' : '?nr=' + n}`;
    const share = async () => { try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Resultatet er kopieret – sæt det ind, hvor du vil', 3000); } catch (e) { prompt('Kopiér:', text); } };
    return h('div.card.daily-fin', h('h3', { style: { marginTop: 0 } }, 'Dagens vin'), h('p', h('a', { href: '#/vin/' + w.id }, h('b', wineName(w))), ` – ${rT.name}, ${coT ? coT.name : ''} · ${kr(price(w))} kr.`),
      h('pre.daily-share', text), h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, h('button.btn.pri', { type: 'button', onclick: share }, 'Del resultatet'), h('a.btn', { href: '#/vin/' + w.id }, 'Se vinen'), h('a.btn', { href: '#/blind' }, 'Øv dig mere')),
      h('div.daily-stats', [['Spillet', S.played || 0], ['Druen rigtig', (S.played ? Math.round((S.won || 0) / S.played * 100) : 0) + ' %'], ['Stime', S.streak || 0], ['Bedste stime', S.best || 0]].map(([l, v]) => h('div', h('b', v), h('span.tiny.muted', l)))),
      h('p.small.muted', { style: { marginBottom: 0 } }, isToday ? 'En ny vin i morgen.' : 'Tidligere dage tæller ikke med i statistikken og stimen.', !isToday ? [' ', h('a', { href: '#/dagens' }, 'Til dagens gæt →')] : null));
  }
  draw();
}
// bladre mellem dagene: forrige/næste og en række med alle tidligere dage (✓ rigtigt, ✗ forkert, · ikke spillet)
function dayNav(n, nToday, all) {
  if (nToday < 2) return null;
  const mark = k => { const d = (all.days || {})[dayOf(k)]; return !d || !d.g || !d.g.length ? '·' : !d.fin ? '…' : d.g.includes((D.wine[d.id] && D.wine[d.id].g[0]) || '') ? '✓' : '✗'; };
  const href = k => k === nToday ? '#/dagens' : '#/dagens?nr=' + k;
  const days = []; for (let k = nToday; k >= Math.max(1, nToday - 29); k--) days.push(h('a.chip' + (k === n ? '.on' : ''), { href: href(k), title: new Date(dayOf(k) + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'long' }) }, `#${k} ${mark(k)}`));
  return h('div.daily-nav', { style: { display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap', margin: '8px 0' } },
    n > 1 ? h('a.btn.sm.ghost', { href: href(n - 1) }, '← Forrige') : null, n < nToday ? h('a.btn.sm.ghost', { href: href(n + 1) }, 'Næste →') : null,
    h('details.small', { style: { flexBasis: '100%' } }, h('summary.muted', 'Tidligere dage'), h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' } }, days)));
}
function stats(all, day, st, gT) {
  const S = all.stats = all.stats || { played: 0, won: 0, streak: 0, best: 0, last: null, dist: {} };
  S.played++; const won = st.g.includes(gT.id); if (won) { S.won++; S.dist[st.g.length] = (S.dist[st.g.length] || 0) + 1; }
  const y = localDay(new Date(new Date(day + 'T12:00').getTime() - 864e5));
  S.streak = won ? (S.last === y ? S.streak + 1 : 1) : 0; if (won) S.last = day; S.best = Math.max(S.best, S.streak);
}
// Til forsiden: er dagens spillet?
export function playedToday() { const s = loadS(); const d = (s.days || {})[localDay()]; return d && d.fin ? d : null; }
