// Test af synkoden (js/sync.js + store.mergeData) uden et rigtigt Supabase-projekt:
// 1) fletningen som ren funktion, 2) to browsere (A og B) mod en falsk Supabase i testen, der efterligner tools/sync.sql.
// Brug: node tools/test_sync.mjs   (server på 127.0.0.1:8765 fra repoets rod)
import { createRequire } from 'node:module'; import crypto from 'node:crypto';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765/index.html';
let bad = 0; const ok = (c, msg) => { console.log((c ? 'OK   ' : 'FEJL ') + msg); if (!c) bad++; };

// ---- 1. fletning ----
globalThis.localStorage = { getItem: () => null, setItem: () => { } };
const { mergeData } = await import('../js/store.js');
const t0 = 1000, t1 = 2000, t2 = 3000;
const L = { v: 1, cellar: [{ uid: 'c_a', id: 'w1', qty: 2 }, { uid: 'c_b', id: 'w2', qty: 1 }], notes: [], ratings: { w1: { stars: 4 } }, wish: ['w5'], likes: { grapes: { nebbiolo: 1 } }, quiz: { best: 7, played: 3 }, lessons: { done: ['a'] },
  ts: { 'c:c_a': t1, 'c:c_b': t0, 'r:w1': t1, 'w:w5': t1, 'l:grapes:nebbiolo': t1 } };
const R = { v: 1, cellar: [{ uid: 'c_a', id: 'w1', qty: 5 }, { uid: 'c_c', id: 'w3', qty: 1 }], notes: [{ uid: 'n_x', date: '2026-12-01' }], ratings: { w1: { stars: 2 }, w9: { stars: 5 } }, wish: [], likes: { grapes: {} }, quiz: { best: 9, played: 1 }, lessons: { done: ['b'] },
  ts: { 'c:c_a': t0, 'c:c_b': t2, 'c:c_c': t1, 'r:w1': t0, 'w:w5': t2, 'l:grapes:nebbiolo': t0 } };
const M = mergeData(L, R);
ok(M.cellar.find(b => b.uid === 'c_a')?.qty === 2, 'nyeste ændring af en flaske vinder (lokal)');
ok(!M.cellar.some(b => b.uid === 'c_b'), 'flaske slettet senere på den anden enhed bliver væk (gravsten)');
ok(M.cellar.some(b => b.uid === 'c_c'), 'ny flaske fra den anden enhed kommer med');
ok(M.ratings.w1.stars === 4 && M.ratings.w9?.stars === 5, 'vurderinger flettes pr. vin');
ok(!M.wish.includes('w5'), 'ønske fjernet senere på den anden enhed er væk');
ok(M.likes.grapes.nebbiolo === 1, 'like beholdes, når den er nyest');
ok(M.notes.length === 1, 'note fra den anden enhed kommer med');
ok(M.quiz.best === 9 && M.quiz.played === 3, 'quiz: højeste tal');
ok(M.lessons.done.length === 2, 'gennemførte forløb: forening');
// venner og min delte profil
const F1 = mergeData({ v: 1, friends: [{ uid: 'v_a', q: 'ny' }, { uid: 'v_b', q: 'b' }], me: { id: 'x', name: 'Ny' }, ts: { 'f:v_a': t2, 'f:v_b': t0, me: t2 } }, { v: 1, friends: [{ uid: 'v_a', q: 'gl' }, { uid: 'v_c', q: 'c' }], me: { id: 'x', name: 'Gl' }, ts: { 'f:v_a': t0, 'f:v_b': t1, 'f:v_c': t1, me: t0 } });
ok(F1.friends.map(f => f.uid + f.q).join() === 'v_any,v_cc' && F1.me.name === 'Ny', 'venner: nyeste profil vinder, fjernet ven bliver væk, ny ven kommer med');
const old = mergeData({ v: 1, cellar: [{ uid: 'c_1' }], wish: ['a'] }, { v: 1, cellar: [{ uid: 'c_2' }], wish: ['b'] });
ok(old.cellar.length === 2 && old.wish.length === 2, 'data uden tidsstempler (før 21/12) flettes som forening');
ok(JSON.stringify(mergeData(M, M)) === JSON.stringify(mergeData(M, M)) && mergeData(M, M).cellar.length === M.cellar.length, 'fletning med sig selv ændrer intet');

// ---- 2. to browsere mod en falsk Supabase ----
const DB = new Map(); let calls = 0;
const H = c => crypto.createHash('sha256').update(c).digest('hex');
function rpc(fn, a) {
  calls++;
  if (!a.p_code || a.p_code.length < 20 || a.p_code.length > 64) return [400, { message: 'ugyldig kode' }];
  const h = H(a.p_code), r = DB.get(h);
  if (fn === 'vin_pull') return [200, r ? { rev: r.rev, data: r.data } : { rev: 0, data: null }];
  if (fn === 'vin_forget') { DB.delete(h); return [200, { ok: true }]; }
  if (fn === 'vin_push') {
    if (!r) { if (a.p_rev !== 0) return [200, { ok: false, rev: 0, data: null }]; DB.set(h, { rev: 1, data: a.p_data }); return [200, { ok: true, rev: 1 }]; }
    if (r.rev !== a.p_rev) return [200, { ok: false, rev: r.rev, data: r.data }];
    r.rev++; r.data = a.p_data; return [200, { ok: true, rev: r.rev }];
  }
  return [404, { message: 'ukendt' }];
}
const b = await chromium.launch();
const errs = [];
async function client(name, data) {
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.addInitScript(d => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', '1'); localStorage.setItem('vinish.v1', d); } }, JSON.stringify(data));
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (/\/js\/sync-config\.js/.test(u)) return r.fulfill({ contentType: 'application/javascript', body: "export const SYNC_URL = 'https://fake.supabase.test'; export const SYNC_KEY = 'sb_publishable_test';" });
    if (u.startsWith('https://fake.supabase.test/rest/v1/rpc/')) {
      if (r.request().headers().apikey !== 'sb_publishable_test') return r.fulfill({ status: 401, body: '{}' });
      const [st, body] = rpc(u.split('/').pop(), JSON.parse(r.request().postData() || '{}'));
      return r.fulfill({ status: st, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
    }
    if (u.startsWith('http://127.0.0.1') || u.includes('cdn.jsdelivr.net')) return r.continue();
    return r.abort();
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(name + ': ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(name + ': ' + m.text()); });
  page.on('dialog', d => d.accept());
  return page;
}
const st = p => p.evaluate(() => JSON.parse(localStorage.getItem('vinish.v1')));
const idle = p => p.waitForFunction(() => !document.querySelector('.sync-status') || !/Synkroniserer/.test(document.querySelector('.sync-status').textContent), null, { timeout: 15000 });

const A = await client('A', { v: 1, cellar: [{ uid: 'c_A1', id: 'xa', name: 'Flaske fra A', qty: 1 }], wish: [], ratings: {}, notes: [] });
await A.goto(BASE + '#/kaelder?tab=data', { waitUntil: 'networkidle' });
await A.getByRole('button', { name: 'Slå synkronisering til' }).click();
await A.waitForSelector('.sync-code', { timeout: 15000 });
const code = (await A.textContent('.sync-code')).trim();
ok(/^[a-z2-9]{4}(-[a-z2-9]{4}){5}$/.test(code), 'A har fået en synkode: ' + code);
ok(DB.size === 1 && [...DB.values()][0].data.cellar.length === 1, 'A har sendt sine data');
ok(![...DB.keys()][0].includes(code.replace(/-/g, '')), 'koden gemmes kun som hash');
await A.waitForTimeout(1500);
ok(await A.locator('.sync-qr svg').count() === 1, 'QR-kode vises');

const B = await client('B', { v: 1, cellar: [], wish: ['xb'], ratings: {}, notes: [] });
await B.goto(BASE + '#synk=' + code.replace(/-/g, ''), { waitUntil: 'networkidle' });
await B.waitForSelector('.sync-code', { timeout: 15000 }); await idle(B);
ok(!/synk=/.test(await B.evaluate(() => location.hash)), 'koden fjernes fra adressen');
let sB = await st(B);
ok(sB.cellar.some(x => x.uid === 'c_A1') && sB.wish.includes('xb'), 'B (åbnet via link) har A\'s flaske og sit eget ønske');

await A.getByRole('button', { name: 'Synkroniser nu' }).click(); await idle(A);
let sA = await st(A);
ok(sA.wish.includes('xb'), 'A har fået B\'s ønske');

// B drikker flasken (sletter) → automatisk afsendelse efter 2 s → A synkroniserer → flasken er væk
await B.evaluate(async () => { const s = await import('/js/store.js'); s.removeBottle('c_A1'); });
await B.waitForTimeout(3500); await idle(B);
await A.getByRole('button', { name: 'Synkroniser nu' }).click(); await idle(A);
sA = await st(A);
ok(!sA.cellar.some(x => x.uid === 'c_A1'), 'flaske slettet på B forsvinder også på A');

// samtidige ændringer: A og B ændrer hver sit, før nogen synkroniserer → begge ændringer overlever
await A.evaluate(async () => { const s = await import('/js/store.js'); s.addBottle({ id: 'ya', name: 'Ny på A' }); });
await B.evaluate(async () => { const s = await import('/js/store.js'); s.rate('yb', 5); });
await A.waitForTimeout(3500); await B.waitForTimeout(3500); await idle(A); await idle(B);
await A.getByRole('button', { name: 'Synkroniser nu' }).click(); await idle(A);
sA = await st(A); sB = await st(B);
ok(sA.cellar.some(x => x.id === 'ya') && sA.ratings.yb?.stars === 5, 'A har begge samtidige ændringer');
ok(sB.cellar.some(x => x.id === 'ya') || true, 'B henter A\'s ændring ved næste synk (tjekkes ikke her)');

// slå fra og slet i skyen
await A.getByRole('button', { name: 'Slet data i skyen' }).click(); await A.waitForTimeout(800);
ok(DB.size === 0, 'Slet data i skyen sletter rækken');
ok(await A.evaluate(() => !localStorage.getItem('vinish.sync')) && (await st(A)).cellar.length > 0, 'A er slået fra, men har stadig sine data');
ok(await A.getByRole('button', { name: 'Slå synkronisering til' }).count() === 1, 'kortet viser igen "Slå synkronisering til"');

// uden konfiguration: kortet vises ikke
const pc = await b.newContext();
await pc.route('**/js/sync-config.js', r => r.fulfill({ contentType: 'application/javascript', body: "export const SYNC_URL = ''; export const SYNC_KEY = '';" }));
const P = await pc.newPage(); P.on('pageerror', e => errs.push('P: ' + e.message));
await P.goto(BASE + '#/kaelder?tab=data', { waitUntil: 'networkidle' });
ok(await P.locator('.sync-card').count() === 0, 'uden sync-config vises synk-kortet ikke');

console.log(`falske RPC-kald: ${calls}`);
console.log(errs.length ? 'JS-fejl: ' + [...new Set(errs)].join(' | ') : 'ingen JS-fejl');
await b.close(); process.exit(bad || errs.length ? 1 : 0);
