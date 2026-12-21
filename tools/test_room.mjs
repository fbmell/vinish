// Test af "Smag sammen" (js/room.js, js/views/room.js): tre telefoner i samme rum mod en falsk Supabase, der efterligner tools/sync.sql.
// Brug: node tools/test_room.mjs   (server på 127.0.0.1:8765 fra repoets rod). SHOTS=<mappe> gemmer skærmbilleder.
import { chromium } from 'playwright'; import crypto from 'node:crypto';
const BASE = 'http://127.0.0.1:8765/', bad = [], errs = []; let checks = 0, calls = 0, down = false;
const ok = (c, m) => { checks++; if (!c) bad.push(m); };
const DB = new Map(), H = c => crypto.createHash('sha256').update(c).digest('hex');
function rpc(fn, a) {
  calls++; if (!a.p_code || a.p_code.length < 20 || a.p_code.length > 64) return [400, { message: 'ugyldig kode' }];
  const h = H(a.p_code), r = DB.get(h);
  if (fn === 'vin_pull') return [200, r ? { rev: r.rev, data: r.data } : { rev: 0, data: null }];
  if (fn === 'vin_forget') { DB.delete(h); return [200, { ok: true }]; }
  if (!r) { if (a.p_rev !== 0) return [200, { ok: false, rev: 0, data: null }]; DB.set(h, { rev: 1, data: a.p_data }); return [200, { ok: true, rev: 1 }]; }
  if (r.rev !== a.p_rev) return [200, { ok: false, rev: r.rev, data: r.data }];
  r.rev++; r.data = a.p_data; return [200, { ok: true, rev: r.rev }];
}
const b = await chromium.launch();
async function phone(name) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.nm = name; p.setDefaultTimeout(8000);
  p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load|ERR_FAILED/.test(m.text()) && errs.push(name + ': ' + m.text())); p.on('dialog', d => d.accept());
  await c.route('**/*', async r => { const u = r.request().url();
    if (/\/js\/sync-config\.js/.test(u)) return r.fulfill({ contentType: 'application/javascript', body: "export const SYNC_URL = 'https://fake.supabase.test'; export const SYNC_KEY = 'sb_publishable_test';" });
    if (u.startsWith('https://fake.supabase.test/rest/v1/rpc/')) { if (down) return r.abort(); await new Promise(o => setTimeout(o, 20 + Math.random() * 60)); const [st, body] = rpc(u.split('/').pop(), JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: st, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) }).catch(() => { }); }
    return u.startsWith('http://127.0.0.1') || u.includes('cdn.jsdelivr.net') ? r.continue() : r.abort(); });
  await p.goto(BASE); await p.waitForSelector('main h1, main h2'); return p;
}
process.on('uncaughtException', e => { console.log(bad.concat(errs).join('\n')); console.log('STOP', e.message.slice(0, 400), (e.stack.match(/test_room\.mjs:\d+:\d+/) || [])[0]); process.exit(1); });
const wait = ms => new Promise(o => setTimeout(o, ms));
const txt = p => p.locator('.rum').innerText();
const see = async (p, re, m, ms = 9000) => { const t0 = Date.now(); let t = ''; while (Date.now() - t0 < ms) { t = await txt(p).catch(() => ''); if (re.test(t)) break; await wait(100); } ok(re.test(t), `${p.nm}: ${m} – så: ${t.replace(/\s+/g, ' ').slice(0, 160)}`); const j = t.match(/.{0,30}\b(null|undefined|NaN|Infinity|\[object Object\])\b.{0,30}/); ok(!j, `${p.nm}: ${j && j[0]}`); return t; };
const go = p => p.locator('.rum .sip-go').click(), shot = (p, n) => process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) : null;
const data = p => p.evaluate(() => JSON.parse(localStorage.getItem('vinish.v1') || '{}')), row = () => [...DB.values()][0];
const answer = async (p, face, bubs, mouth) => { await go(p); await p.locator('.rum .sip-face').nth(face).click(); await go(p); for (const i of bubs) await p.locator('.rum .sip-bub').nth(i).click(); await go(p); for (const [q, o] of mouth) await p.locator('.rum .sip-q').nth(q).locator('.sip-opt').nth(o).click(); await go(p); };

const [A, B, C] = [await phone('Anna'), await phone('Bo'), await phone('Carla')];
const vin = await A.evaluate(async () => { const { wines, D } = await import('/js/data.js'); const ws = await wines(); return ws.find(w => (w.s & 1) && w.g[0] === 'nebbiolo' && w.r === 'barolo').id; });

// Anna åbner et rum fra vinsiden
await A.goto(BASE + '#/vin/' + vin); await A.locator('a', { hasText: 'Smag den sammen med andre' }).click(); await A.waitForSelector('.rum .sip-input');
ok(await A.locator('.rum .sip-go').isDisabled(), 'rummet kan åbnes uden navn'); await A.locator('.rum .sip-input').fill('Anna'); await shot(A, '1-start'); await go(A);
const t0 = await see(A, /Bordet er dækket/, 'rummet åbnes ikke'), code = (t0.match(/\b([2-9A-Z]{3} [2-9A-Z]{3})\b/) || [])[1] || ''; ok(/^[2-9A-HJKMNP-Z]{3} [2-9A-HJKMNP-Z]{3}$/.test(code), 'ingen kode: ' + code);
await A.waitForSelector('.rum-qr svg', { timeout: 8000 }).catch(() => ok(false, 'QR-koden mangler')); await shot(A, '2-bord');
ok(DB.size === 1 && ![...DB.keys()][0].includes(code.replace(' ', '')), 'koden gemmes i klartekst');

// Bo skriver koden (små bogstaver, uden mellemrum), Carla bruger linket
await B.goto(BASE + '#/venner'); await B.locator('.fr-rum a').click(); await B.locator('.rum-code input').fill(code.replace(' ', '').toLowerCase()); await B.locator('.rum-code button').click();
await see(B, /Anna er ved bordet/, 'ser ikke Anna'); await C.goto(BASE + '#/rum/' + code.replace(' ', '')); await see(C, /Smag med/, 'linket virker ikke');
await B.locator('.rum .sip-input').fill('Bo'); await C.locator('.rum .sip-input').fill('<b>Carla</b> https://x.dk'); await Promise.all([go(B), go(C)]); // på samme tid
await see(B, /Bo \(dig\)/, 'kom ikke til bords'); await see(A, /Bo[\s\S]*bCarlab|bCarlab[\s\S]*Bo/, 'ser ikke begge gæster'); ok(Object.keys(row().data.P).length === 3, 'samtidig deltagelse: en gæst gik tabt');

// alle smager; ingen kan se svarene, før alle er færdige
await answer(A, 4, [0, 1, 2], [[0, 2], [1, 2], [2, 1]]); const w = await see(A, /Venter på de andre/, 'venter ikke'); ok(!/Wauw/.test(w), 'svar vises for tidligt'); await shot(A, '3-venter');
await go(B); await B.locator('.rum .sip-face').nth(1).click(); await go(B); await B.locator('.rum .sip-bub').nth(3).click(); await wait(300);
await B.reload(); await see(B, /Stik næsen i glasset/, 'kladden er væk efter genindlæsning'); ok(await B.locator('.rum .sip-bub.on').count() === 1, 'valgte dufte er væk efter genindlæsning');
await go(B); await B.locator('.rum .sip-q').nth(0).locator('.sip-opt').nth(0).click(); await go(B); await see(B, /bCarlab httpsx\.dk smager stadig|bCarlab.* smager stadig/, 'venter ikke på Carla');
await answer(C, 4, [0, 1], [[0, 2]]); const s = await see(C, /Delte vande/, 'svarene vises ikke'); ok(/Bo mindst/.test(s) && /Skarpeste næse/.test(s) && /Mest på bølgelængde: Anna og bCarlab/.test(s), 'afsløringen er forkert: ' + s.replace(/\s+/g, ' ').slice(0, 300));
await see(A, /Delte vande/, 'svarene når ikke frem'); await see(B, /Delte vande/, 'svarene når ikke frem'); await wait(600); await shot(A, '4-svar'); if (process.env.SHOTS) { await A.locator('.rum .sip-body').evaluate(e => { e.scrollTop = 520; }); await shot(A, '5-svar'); }
for (const p of [A, B, C]) ok(await p.evaluate(() => { const e = document.querySelector('.rum .sip-body'); return e.scrollWidth <= e.clientWidth; }), p.nm + ': vandret overløb');
const dA = await data(A), nA = dA.notes[0]; ok(dA.notes.length === 1 && nA.ref === vin && nA.stars === 5 && nA.med.length === 2 && nA.hit && dA.ratings[vin].stars === 5, 'Annas dagbog: ' + JSON.stringify(nA)); ok((await data(B)).notes[0].stars === 2, 'Bos dagbog har ikke hans egen karakter');

// næste vin: to trykker samtidig – kun én runde; en vin, Vinish ikke har; én går for sig selv, og svarene vises alligevel
for (const [p, n] of [[A, 'Husets røde'], [B, 'Den fra kælderen']]) { await go(p); await p.locator('.rum .sip-input').first().fill(n); await p.locator('.rum .sip-chip', { hasText: 'Rødvin' }).click(); await p.locator('.rum select').selectOption('sangiovese'); }
await Promise.all([go(A), go(B)]); await see(C, /Vin nr\. 2/, 'skifter ikke til vin nr. 2'); await see(A, /Vin nr\. 2/, 'er ikke på vin nr. 2'); await see(B, /Vin nr\. 2/, 'er ikke på vin nr. 2'); ok(row().data.r === 2 && row().data.H.length === 1, 'to runder startet på én gang: ' + row().data.r);
await answer(A, 2, [0], []); await see(A, /Venter på de andre/, 'runde 2 sendes ikke'); down = true; await go(B); await B.locator('.rum .sip-face').nth(2).click(); await B.locator('.rum .sip-sec').click(); await wait(500); ok(/Ingen forbindelse/.test(await B.locator('.toast').innerText()) && !(await B.locator('.rum .sip-go').isDisabled()), 'uden net: ingen besked, eller knappen sidder fast'); down = false;
await B.locator('.rum .sip-sec').click(); await see(B, /bCarlab.*smager stadig/, 'svaret sendes ikke, da nettet er tilbage'); await go(B); const r2 = await see(B, /Helt enige/, 'Vis svarene nu virker ikke'); ok(/smager stadig og dukker op her/.test(r2) && /Vinene indtil nu/i.test(r2), 'runde 2 mangler efternøler eller aftenens liste');
await see(A, /Helt enige/, 'runde 2 når ikke frem'); await answer(C, 0, [], []); await see(A, /Carlab[\s\S]*mindst/, 'efternøleren dukker ikke op'); ok((await data(A)).notes.length === 2 && (await data(A)).notes[0].free.g === 'sangiovese', 'fri vin gemmes ikke i dagbogen');
await A.goto(BASE + '#/kaelder?tab=noter'); await A.waitForSelector('main .grid.g2 .card'); ok(/sammen med [^\n]*Bo/.test(await A.locator('main').innerText()), 'Smagsnoter viser ikke, hvem man smagte med');

// lukning: kun værten; rækken slettes; de andre beholder det, de ser, og kan ikke genoplive rummet
ok(await B.locator('.rum .sip-sec', { hasText: 'Luk rummet' }).count() === 0, 'en gæst kan lukke rummet'); await A.goto(BASE + '#/rum'); await A.locator('.rum-hit', { hasText: 'Fortsæt' }).click(); await see(A, /mindst/, 'kan ikke komme tilbage'); await A.locator('.rum .sip-sec', { hasText: 'Luk rummet' }).click(); await wait(600);
ok(DB.size === 0, 'rummet slettes ikke'); await wait(2800); ok(/stjerner i snit/.test(await txt(B)), 'svarene forsvinder for gæsten, når rummet lukkes'); await go(B); await B.locator('.rum .sip-input').first().fill('Barolo'); await B.locator('.rum .rum-hit').first().click(); await go(B); await see(B, /Rummet er lukket/, 'et lukket rum forklares ikke'); ok(DB.size === 0, 'rummet blev genoplivet');
await C.goto(BASE + '#/rum/ABC234'); await see(C, /Rummet er lukket/, 'ukendt kode'); await C.goto(BASE + '#/rum/xx'); await see(C, /Rummet er lukket/, 'ugyldig kode');

// glemt rum slettes efter et døgn; et ondsindet rum kan ikke vælte siden
const res = await C.evaluate(async () => { const R = await import('/js/room.js'); const c = await R.create('Glemt', { w: null, G: null }); R.setMine(c, { at: Date.now() - 9e7 }); await R.sweep(); const evil = { r: 'x', w: { ref: '__proto__', n: { a: 1 }, c: 'constructor', g: 'toString', y: 1e9 }, G: { list: ['kirsebær', '<img src=x>', 5, null], real: 'x' }, P: { a: 1, '__proto__x': {}, abcdef1: null, abcdef2: { n: 5, a: { r: 1, face: 99 } }, abcdef3: { n: 'Bo', a: { r: 1, face: 2, picked: 'kirsebær', lv: { syre: 'x', krop: 9 } } }, abcdef4: { n: 'Bo' } }, H: [null, { s: { a: 'x' } }] }; const x = R.read(evil, 'ABC234'); return { left: R.mine(c), n: x.P.map(p => p.n).join(), w: x.w.n, l: x.game.list.join(), a: x.P[2].a && x.P[2].a.face, null_: R.read(null, 'ABC234').P.length }; });
ok(DB.size === 0 && res.left === null, 'et glemt rum slettes ikke'); ok(res.n === 'Gæst,5,Bo,Bo 2' && res.w === 'Vinen' && res.l === 'kirsebær' && res.a === 2 && res.null_ === 0, 'ondsindet rum: ' + JSON.stringify(res));

console.log(`${checks} tjek, ${calls} falske kald`); console.log(bad.length ? bad.join('\n') : 'alle OK'); console.log(errs.length ? errs.join('\n') : 'ingen JS-fejl'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
