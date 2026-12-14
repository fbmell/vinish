// Brugerdata i localStorage (nøgle vinish.v1). Ingen server – eksport/import som JSON-fil.
const KEY = 'vinish.v1';
const blank = () => ({ v: 1, cellar: [], ratings: {}, notes: [], wish: [], likes: { grapes: {}, regions: {}, types: {} }, lessons: { done: [] }, quiz: { best: 0, played: 0 }, compare: [], box: {}, boxOff: [], wishP: {} });
let S = null;
const listeners = new Set();
export function get() {
  if (!S) { try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = blank(); } }
  return S;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert('Kunne ikke gemme i browseren: ' + e.message); } listeners.forEach(f => f(S)); }
export const onChange = f => listeners.add(f);
export const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Kælder
export function addBottle(b) { get().cellar.push(Object.assign({ uid: uid('c'), qty: 1, added: today() }, b)); save(); }
export function updateBottle(id, patch) { const b = get().cellar.find(x => x.uid === id); if (b) Object.assign(b, patch); save(); }
export function removeBottle(id) { S.cellar = get().cellar.filter(x => x.uid !== id); save(); }
// Vurderinger (ref = vin-id eller flaske-uid)
export function rate(ref, stars, extra = {}) { const r = get().ratings; if (!stars && !extra.pts) delete r[ref]; else r[ref] = Object.assign(r[ref] || {}, { stars, date: today() }, extra); save(); }
export const rating = ref => get().ratings[ref] || null;
// Ønskeliste
export const inWish = id => get().wish.includes(id);
export function toggleWish(id, price, inStock) { const w = get().wish; const i = w.indexOf(id); const P = get().wishP = get().wishP || {}; if (i >= 0) { w.splice(i, 1); delete P[id]; } else { w.push(id); if (price) P[id] = { p0: price, d0: today(), p: price, d: today(), st: inStock ? 1 : 0 }; } save(); return i < 0; }
// Prisfald på ønskelisten: p0/d0 = pris og dato, da vinen kom på listen; p/d/st = pris, dato og lagerstatus, sidst brugeren så listen.
// wishNews() sammenligner med de aktuelle priser (rører ikke data); wishSeen() gemmer de aktuelle som "set".
export function wishNews(cur) { // cur(id) → { p, st } eller null
  const S = get(); const P = S.wishP = S.wishP || {}; const out = { drops: [], back: [], all: [] }; let init = 0;
  for (const id of S.wish) {
    const c = cur(id); if (!c || !c.p) continue;
    const e = P[id]; if (!e) { P[id] = { p0: c.p, d0: today(), p: c.p, d: today(), st: c.st ? 1 : 0, k: 1 }; init++; continue; }
    // k: 1 = kassepris (fra 14/12); ældre poster gemte prisen for én flaske – de nulstilles stille, så der ikke vises et falsk prisfald
    if (!e.k) { e.p0 = c.p; e.p = c.p; e.k = 1; init++; }
    if (c.st && c.p < e.p - 0.5) out.drops.push({ id, from: e.p, to: c.p, since: e.d });
    else if (c.st && !e.st) out.back.push({ id, p: c.p });
    out.all.push({ id, p0: e.p0, d0: e.d0, p: c.p, st: c.st });
  }
  if (init) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  return out;
}
export function wishSeen(cur) { const S = get(); const P = S.wishP = S.wishP || {}; let ch = 0; for (const id of S.wish) { const c = cur(id); if (!c || !c.p || !P[id]) continue; if (P[id].p !== c.p || P[id].st !== (c.st ? 1 : 0)) { Object.assign(P[id], { p: c.p, d: today(), st: c.st ? 1 : 0 }); ch++; } } if (ch) save(); }
// Smagsnoter
export function addNote(n) { get().notes.unshift(Object.assign({ uid: uid('n'), date: today() }, n)); save(); }
export function removeNote(id) { S.notes = get().notes.filter(x => x.uid !== id); save(); }
// "Det kan jeg lide": +1/-1 pr. drue, region, type
export function like(kind, id, v) { const l = get().likes[kind] = get().likes[kind] || {}; if (!v) delete l[id]; else l[id] = v; save(); }
export const likeOf = (kind, id) => (get().likes[kind] || {})[id] || 0;
// Sammenligning (op til 4 vine eller druer: 'w:<id>' / 'g:<id>')
export function toggleCompare(ref) { const c = get().compare; const i = c.indexOf(ref); if (i >= 0) c.splice(i, 1); else { c.push(ref); if (c.length > 4) c.shift(); } save(); return i < 0; }
// Kassen ("Byg en kasse"): vin-id → antal flasker, og butikker brugeren ikke vil handle i
export const boxQty = id => (get().box || {})[id] || 0;
export function setBox(id, n) { const b = get().box = get().box || {}; n = Math.max(0, Math.min(99, Math.round(n) || 0)); if (n) b[id] = n; else delete b[id]; save(); }
export const boxCount = () => Object.values(get().box || {}).reduce((a, n) => a + n, 0);
export function clearBox() { get().box = {}; save(); }
export function toggleBoxShop(s) { const x = get().boxOff = get().boxOff || []; const i = x.indexOf(s); if (i >= 0) x.splice(i, 1); else x.push(s); save(); }
// Vin-id'er, der er flyttet (bedre matchning → nyt id): skriv brugerens data om. map = data/moved.json → map.
export function refIds() { const s = get(); const ids = new Set(); s.cellar.forEach(b => b.id && ids.add(b.id)); Object.keys(s.ratings).forEach(k => !/^[cn]_/.test(k) && ids.add(k)); s.wish.forEach(x => ids.add(x)); s.notes.forEach(n => n.ref && !/^[cn]_/.test(n.ref) && ids.add(n.ref)); s.compare.forEach(r => r.startsWith('w:') && ids.add(r.slice(2))); Object.keys(s.box || {}).forEach(x => ids.add(x)); return ids; }
export function migrate(map) {
  if (!map) return 0; const s = get(); let ch = 0; const m = id => (id && map[id]) ? (ch++, map[id]) : id;
  s.cellar.forEach(b => { if (b.id) b.id = m(b.id); });
  for (const k of Object.keys(s.ratings)) if (map[k]) { const nk = map[k]; if (!s.ratings[nk]) s.ratings[nk] = s.ratings[k]; delete s.ratings[k]; ch++; }
  s.wish = [...new Set(s.wish.map(m))];
  for (const k of Object.keys(s.wishP || {})) if (map[k]) { if (!s.wishP[map[k]]) s.wishP[map[k]] = s.wishP[k]; delete s.wishP[k]; }
  s.notes.forEach(n => { if (n.ref) n.ref = m(n.ref); });
  s.compare = [...new Set(s.compare.map(r => r.startsWith('w:') ? 'w:' + m(r.slice(2)) : r))];
  for (const k of Object.keys(s.box || {})) if (map[k]) { s.box[map[k]] = (s.box[map[k]] || 0) + s.box[k]; delete s.box[k]; ch++; }
  if (ch) save(); return ch;
}
export function today() { return new Date().toISOString().slice(0, 10); }
export function exportJSON() {
  const blob = new Blob([JSON.stringify(get(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vinish-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function importJSON(text, mode) {
  const d = JSON.parse(text); if (!d || d.v !== 1) throw new Error('Filen er ikke en Vinish-eksport');
  if (mode === 'replace') { S = Object.assign(blank(), d); }
  else {
    const s = get();
    const byUid = (a, b) => { const seen = new Set(a.map(x => x.uid)); return a.concat((b || []).filter(x => !seen.has(x.uid))); };
    s.cellar = byUid(s.cellar, d.cellar); s.notes = byUid(s.notes, d.notes);
    s.ratings = Object.assign({}, d.ratings, s.ratings);
    s.wish = [...new Set([...s.wish, ...(d.wish || [])])]; s.wishP = Object.assign({}, d.wishP, s.wishP);
    for (const k of ['grapes', 'regions', 'types']) s.likes[k] = Object.assign({}, (d.likes || {})[k], s.likes[k]);
    s.lessons.done = [...new Set([...s.lessons.done, ...((d.lessons || {}).done || [])])];
    s.box = Object.assign({}, d.box, s.box);
  }
  save();
}
