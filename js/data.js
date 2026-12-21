// Data: indlæser JSON-filerne under data/ én gang og holder dem i hukommelsen.
import { fold } from './lib/norm.js';
import * as store from './store.js';
import { applyQty, setQty } from './lib/price.js';
// Versionen er meta.json's build-stempel (meta hentes altid frisk), så alle datafiler efter en opdatering hentes i samme udgave –
// ellers kunne en gammel wines.json fra browserens cache pege på vin-id'er, som de nye skår ikke kender.
let V = '?v=' + (window.VINISH_V || '1');
let metaP = null;
function freshMeta() { return metaP || (metaP = fetch('data/meta.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(m => { if (m && (m.build || m.updated)) V = '?v=' + encodeURIComponent(m.build || m.updated); return m; })); }
const cache = new Map();
export function load(path, fallback) {
  if (!cache.has(path)) cache.set(path, freshMeta().then(() => fetch('data/' + path + V)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { if (fallback !== undefined) return fallback; throw e; }));
  return cache.get(path);
}
export const D = { grapes: [], grape: {}, regions: [], region: {}, countries: [], country: {}, foods: [], lessons: [], shops: [], shop: {}, meta: null, wines: [], wine: {}, producers: [], deals: [], ready: false };

export async function init() {
  const m = await freshMeta();
  const [g, r, c, f, l, s] = await Promise.all([load('kb/grapes.json'), load('kb/regions.json'), load('kb/countries.json'), load('kb/foods.json'), load('kb/learn.json'), load('shops.json', { shops: [] })]);
  D.grapes = g.grapes; D.grapes.forEach(x => D.grape[x.id] = x);
  D.regions = r.regions; D.regions.forEach(x => D.region[x.id] = x);
  D.countries = c.countries; D.countries.forEach(x => D.country[x.id] = x);
  D.foods = f.foods; D.lessons = l.lessons;
  D.shops = s.shops || []; D.shops.forEach(x => D.shop[x.id] = x); D.excluded = s.excluded || [];
  D.meta = m;
  D.ready = true;
}
// Et vinindeks (wines.json, sold.json, home.json: én liste pr. kolonne) → vin-objekter
// (from, to: kun disse rækker)
function rowsOf(j, producers, from = 0, to = j.n) {
  const C = {}; j.cols.forEach((c, i) => { C[c] = j.data[i]; });
  const out = new Array(to - from);
  for (let i = from; i < to; i++) {
    const w = { id: C.id[i], fid: C.fs[i] + C.fn[i], n: C.n[i], pr: producers[C.pr[i]] || '', y: C.y[i] || null, z: C.z[i], c: C.c[i], co: C.co[i], r: C.r[i], g: C.g[i] || [], p: C.p[i], ps: C.ps[i], s: C.s[i] || 0, sc: C.sc[i], dw: C.dw[i], o: C.o[i] || [], dl: C.dl[i] || 0 };
    for (const k of ['pm', 'pq', 'p6', 'q6', 'sm', 'sa', 'sn', 'mp', 'gp']) { const v = C[k][i]; w[k] = v === 0 && k !== 'mp' ? null : v; }
    if (!w.sa) w.mp = null; // merpoint kun for vine med internationale kritikere
    // butikker med vinen på lager: [butik, kassepris], billigste først (fladt i filen: indeks, pris, indeks, pris …)
    { const a = C.sh[i] || []; w.sh = []; for (let k = 0; k + 1 < a.length; k += 2) w.sh.push([j.shopIdx[a[k]], a[k + 1]]); }
    if (C.sx[i]) { const a = C.sx[i]; w.sx = []; for (let k = 0; k + 2 < a.length; k += 3) w.sx.push([j.shopIdx[a[k]], a[k + 1], a[k + 2]]); }
    applyQty(w, D.meta && D.meta.reg);
    w.kn = fold(w.pr + ' ' + w.n + ' ' + (w.y || '')); // navnet alene (til relevans)
    w.k = fold(w.pr + ' ' + w.n + ' ' + (w.y || '') + ' ' + ((D.region[w.r] || {}).name || '') + ' ' + ((D.country[w.co] || {}).name || '') + ' ' + w.g.map(g => (D.grape[g] || {}).name || '').join(' ')); // søgetekst: navn, producent, årgang, region, land, druer
    out[i - from] = w;
  }
  return out;
}
// Vinene på lager (data/wines.json). Hentes først, når en side har brug for dem. Har brugeren gemt en vin, der er udsolgt, hentes de
// udsolgte også, før siden tegnes – ellers ville den mangle i kælderen, vinpasset og forslagene.
let winesP = null, soldP = null;
export function wines() {
  if (!winesP) winesP = load('wines.json', null).then(async j => {
    if (!j || !j.data) { winesP = null; return D.wines; }
    D.producers = j.producers || [];
    D.wines = rowsOf(j, D.producers);
    D.wines.forEach(w => D.wine[w.id] = w);
    if ([...store.refIds()].some(id => !D.wine[id])) await addSold();
    return D.wines;
  });
  return winesP;
}
function addSold() {
  if (!soldP) soldP = load('sold.json', null).then(j => {
    if (!j || !j.data) { soldP = null; return; }
    const L = rowsOf(j, D.producers); L.forEach(w => { D.wine[w.id] = w; }); D.wines.push(...L);
    // brugerens gemte vine, som har fået nyt id: hent flyttetabellen (kun når det er nødvendigt) og skriv dem om
    if ([...store.refIds()].some(id => !D.wine[id])) moved().then(mv => { if (store.migrate(mv)) console.info('Vinish: opdaterede id for gemte vine'); });
  });
  return soldP;
}
// Alle vine, også de udsolgte (vinsiden, producenten, venners profiler, søgning uden "På lager")
export const allWines = () => wines().then(addSold).then(() => D.wines);
// Forsidens egne vine (data/home.json): { finds, deals, list, img } – uden at vente på hele indekset
export async function home() {
  const j = await load('home.json', null); if (!j || !j.data) return null;
  const list = rowsOf(j, j.producers).map(w => D.wine[w.id] || (D.wine[w.id] = w));
  return { finds: j.finds, deals: j.deals, list, img: j.img || {} };
}
// Én vin ud fra dens id – uden at vente på hele indekset: data/id/<xx>.json er samme indeks (også udsolgte), skåret efter id'ets to
// første tegn. Findes filen ikke (uden net), bruges hele indekset. null = vinen findes ikke (mere) – måske under et nyt id (moved).
const idPos = (j, id) => j && j.data ? j.data[j.cols.indexOf('id')].indexOf(id) : -1;
const idFile = id => load('id/' + encodeURIComponent(id.slice(0, 2)) + '.json', null);
export async function findWine(id) {
  if (!id) return null;
  if (!D.wine[id]) {
    const j = await idFile(id), i = idPos(j, id);
    if (i >= 0) { const w = rowsOf(j, j.producers, i, i + 1)[0]; if (!D.wine[id]) D.wine[id] = w; }
    else if (!j) await allWines();
  }
  return D.wine[id] || null;
}
// Siden åbnes direkte på en vin: hent dens filer, mens resten af siden starter (kaldes før init)
export async function warmWine(id) {
  const j = await idFile(id), i = idPos(j, id); if (i < 0) return;
  const s = j.data[j.cols.indexOf('fs')][i]; load('w/' + s + '.json', {}); load('h/' + s + '.json', {});
}
// Prisvalget (1, 6 eller 12 flasker): alle vine regnes om, og appen tegner siden igen
export function chooseQty(n) { setQty(n); for (const w of Object.values(D.wine)) applyQty(w, D.meta && D.meta.reg); window.dispatchEvent(new Event('vinish:antal')); }
// Gamle vin-id → nyt id (data/moved.json, skrives af assemble)
export const moved = () => load('moved.json', { map: {} }).then(j => (j && j.map) || {});
export const shard = fid => fid.slice(0, 2);
// Gem alle vinsider (detaljer og prishistorik) til brug uden net: filerne hentes, så service workeren gemmer dem
export async function saveAllOffline(progress) {
  await allWines(); await freshMeta();
  const S = [...new Set(D.wines.map(w => shard(w.fid)))].sort(); await load('home.json', null); await load('img.json', null); const files = [...S.map(x => 'w/' + x + '.json'), ...S.map(x => 'h/' + x + '.json')];
  let done = 0, bytes = 0, fail = 0; const q = files.slice();
  const worker = async () => { while (q.length) { const f = q.shift(); try { const r = await fetch('data/' + f + V); if (!r.ok) throw 0; bytes += (await r.arrayBuffer()).byteLength; } catch (e) { fail++; } done++; progress && progress(done, files.length, bytes); } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  try { localStorage.setItem('vinish.offline', JSON.stringify({ build: (D.meta && D.meta.build) || '', date: new Date().toISOString().slice(0, 10), files: files.length - fail })); } catch (e) { }
  return { files: files.length, fail, bytes };
}
export async function wineDetail(id) {
  const w = D.wine[id]; if (!w) return null;
  const s = await load('w/' + shard(w.fid) + '.json', {});
  return s[id] || null;
}
export async function wineHistory(id) {
  const w = D.wine[id]; if (!w) return null;
  const s = await load('h/' + shard(w.fid) + '.json', {});
  return s[id] || null;
}
// Prishistorikken er for kort til at tale om en normalpris de første 21 dage (samme grænse som DEAL_SPAN i scrape/assemble.mjs)
export const youngHistory = () => { const d = D.meta && D.meta.days && D.meta.days[0]; return !d || (new Date(D.meta.updated) - new Date(d)) / 864e5 < 21; };
export const dealTitle = () => youngHistory() ? 'Største prisfald lige nu' : 'Virkelig gode tilbud lige nu';
export async function deals() { const d = await load('deals.json', { deals: [] }); return d.deals || []; }
export async function sales() { const d = await load('deals.json', { sales: [] }); return d.sales || []; }
export async function finds() { const d = await load('deals.json', { finds: [] }); return d.finds || []; }
export async function weekly() { const d = await load('deals.json', { weekly: [] }); return d.weekly || []; }
export const family = fid => D.wines.filter(w => w.fid === fid).sort((a, b) => (b.y || 0) - (a.y || 0) || a.z - b.z);
// producenten foran navnet – medmindre navnet allerede begynder med den ("Opus One" hos Opus One, "Chateau Croque Michotte Øko")
const startsWithPr = w => { const a = fold(w.pr), b = fold(w.n); return !!a && (b === a || b.startsWith(a + ' ')); };
export const prefixPr = w => !!w.pr && !startsWithPr(w);
export const wineName = w => (prefixPr(w) ? w.pr + ' ' : '') + w.n + (w.y ? ' ' + w.y : ' NV') + (w.z && w.z !== 75 ? ` (${String(w.z).replace('.', ',')} cl)` : '');
export const regionName = id => (D.region[id] || {}).name || '';
export const countryName = id => (D.country[id] || {}).name || id || '';
export const hasWines = () => D.wines.length > 0;
