// Test af "Jeg drikker den nu" (js/views/sip.js + js/lib/palate.js) i en headless browser på mobilbredde: hele flowet for en rødvin,
// en hvidvin og en mousserende, lukning midt i (gemmes stadig), glas nr. 2 fra forsiden og "Min smag" i kælderen.
// Kræver lokal server på 8765 (python3 -m http.server 8765 --bind 127.0.0.1). Kør: node tools/test_sip.mjs
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
import { readWines } from './lib_wines.mjs'; const d = readWines(); const c = Object.fromEntries(d.cols.map((k, i) => [k, i]));
const inStock = r => (r[c.s] & 1) && r[c.p] > 80 && r[c.p] < 400;
const first = f => (d.rows.find(r => inStock(r) && f(r)) || [])[0];
const W = { rod: first(r => r[c.c] === 'r' && (r[c.g] || [])[0] === 'nebbiolo'), hvid: first(r => r[c.c] === 'w' && (r[c.g] || [])[0] === 'riesling'), bobler: first(r => r[c.c] === 's' && (r[c.g] || []).length) }; // uden drue og smagsnote springer spillet duftene over (med vilje)
// 9 vurderinger: vine med høj syre får 5 stjerner, bløde vine 2 – så "Min smag" har noget at sige
const grapeRows = (g, n) => d.rows.filter(r => inStock(r) && (r[c.g] || [])[0] === g && !Object.values(W).includes(r[0])).slice(0, n).map(r => r[0]);
const ratings = {};
for (const id of [...grapeRows('sangiovese', 2), ...grapeRows('pinot-noir', 2), ...grapeRows('riesling', 1)]) ratings[id] = { stars: 5, date: '2026-12-01' };
for (const id of [...grapeRows('merlot', 2), ...grapeRows('grenache', 1), ...grapeRows('zinfandel', 1)]) ratings[id] = { stars: 2, date: '2026-12-01' };

const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errs = []; p.on('pageerror', e => errs.push(p.url() + ' ' + e.message));
await p.route('**/*', r => /^http:\/\/127\.0\.0\.1|^https:\/\/cdn\.jsdelivr\.net\//.test(r.request().url()) ? r.continue() : r.abort()); // jsdelivr: D3 til kortet (vinpasset)
const bad = []; let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) bad.push(msg); };
const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('vinish.v1') || '{}'));
const sipText = () => p.evaluate(() => document.querySelector('body > .sip')?.innerText || '');
const noJunk = async (where) => { const t = await sipText(); const m = t.match(/.{0,30}\b(null|undefined|NaN|Infinity|\[object Object\])\b.{0,30}/); ok(!m, where + ': ' + (m && m[0])); };
const go = () => p.click('.sip-go');
const wait = ms => p.waitForTimeout(ms);

await p.goto('http://127.0.0.1:8765/');
await p.evaluate(r => localStorage.setItem('vinish.v1', JSON.stringify({ v: 1, ratings: r })), ratings);
await p.reload(); // ellers overskriver sidens data i hukommelsen de seedede vurderinger ved første gem

for (const [kind, id] of Object.entries(W)) {
  if (!id) { bad.push('fandt ingen ' + kind); continue; }
  await p.goto('http://127.0.0.1:8765/#/vin/' + id); await p.waitForSelector('.sip-cta a');
  await p.click('.sip-cta a'); await p.waitForSelector('.sip-face');
  ok(await p.$eval('.sip-go', e => e.disabled), kind + ': "Videre" er ikke låst før ansigtet');
  await p.locator('.sip-face').nth(4).click(); await noJunk(kind + ' trin 1');
  await go(); await p.waitForSelector('.sip-bub');
  const nb = await p.locator('.sip-bub').count(); ok(nb >= 6 && nb <= 12, `${kind}: ${nb} duftbobler`);
  const words = await p.locator('.sip-bub').allInnerTexts(); ok(new Set(words).size === words.length, kind + ': den samme duft to gange');
  for (const i of [0, 1, 2]) await p.locator('.sip-bub').nth(i).click();
  ok(await p.locator('.sip-bub.on').count() === 3, kind + ': valgte dufte vises ikke som valgt');
  await noJunk(kind + ' trin 2'); await go(); await p.waitForSelector('.sip-res');
  ok(await p.locator('.sip-res').count() >= 3, kind + ': afsløringen mangler dufte'); await noJunk(kind + ' trin 3');
  await go(); await p.waitForSelector('.sip-q');
  const nq = await p.locator('.sip-q').count(); ok(nq === (kind === 'rod' ? 3 : 2), `${kind}: ${nq} strukturspørgsmål (tannin kun for rødvin)`);
  for (let i = 0; i < nq; i++) await p.locator('.sip-q').nth(i).locator('.sip-opt').nth(2).click();
  await noJunk(kind + ' trin 4'); await go(); await p.waitForSelector('.sip-chip');
  await p.locator('.sip-chip', { hasText: 'Ost' }).click(); await p.locator('.sip-chip', { hasText: 'Fest' }).click();
  await noJunk(kind + ' trin 5'); await go(); await p.waitForSelector('.sip-switch');
  await p.locator('.sip-opt', { hasText: 'Ja' }).click(); await p.click('.sip-switch'); await noJunk(kind + ' trin 6');
  await go(); await p.waitForSelector('.sip-tags'); await wait(200);
  const t = await sipText();
  ok(t.includes('Gemt i din vindagbog'), kind + ': slutskærmen mangler');
  ok(await p.locator('.sip-rec').count() >= 1, kind + ': ingen forslag til den næste vin');
  ok(await p.locator('.sip-ins').count() === 1, kind + ': ingen indsigt eller fremskridt');
  await noJunk(kind + ' slutskærm');
  const S = await store(); const n = S.notes[0];
  ok(n && n.kind === 'sip' && n.ref === id && n.stars === 5, kind + ': smagningen er ikke gemt rigtigt');
  ok(n && n.hit && n.hit[1] >= 3 && n.lv && n.food === 'Ost' && n.occ === 'Fest' && n.again === 'Ja' && n.g2due > Date.now(), kind + ': felter mangler i noten ' + JSON.stringify(n));
  ok(S.ratings[id] && S.ratings[id].stars === 5, kind + ': stjernerne er ikke gemt');
  await p.locator('.sip-go').click(); await wait(500);
  ok(await p.evaluate(() => !document.querySelector('body > .sip') && !document.body.classList.contains('sip-open')), kind + ': smagningen lukker ikke');
  ok((await p.evaluate(() => location.hash)) === '#/vin/' + id, kind + ': "Tilbage til vinen" lander forkert');
  ok(/Du smagte den/.test(await p.locator('.sip-cta').innerText()), kind + ': vinsiden viser ikke den seneste smagning');
}

// luk midt i: ansigtet er valgt → smagningen gemmes alligevel; uden ansigt gemmes intet
const id2 = grapeRows('syrah', 1)[0];
await p.goto('http://127.0.0.1:8765/#/smag/' + id2); await p.waitForSelector('.sip-face');
const before = (await store()).notes.length;
await p.click('.sip-x'); await wait(400);
ok((await store()).notes.length === before, 'lukket uden ansigt: der blev gemt noget');
await p.goto('http://127.0.0.1:8765/#/smag/' + id2); await p.waitForSelector('.sip-face');
await p.locator('.sip-face').nth(1).click(); await p.click('.sip-x'); await wait(400);
{ const S = await store(); ok(S.notes.length === before + 1 && S.notes[0].stars === 2 && S.ratings[id2].stars === 2, 'lukket med ansigt: ikke gemt'); }

// glas nr. 2: forsiden spørger, når tiden er gået; vurderingen af vinen ændres ikke
await p.evaluate(rid => { const s = JSON.parse(localStorage.getItem('vinish.v1')); const n = s.notes.find(x => x.ref === rid && x.g2due); n.g2due = Date.now() - 60000; localStorage.setItem('vinish.v1', JSON.stringify(s)); }, W.bobler);
await p.goto('http://127.0.0.1:8765/#/'); await p.reload(); await p.waitForSelector('.g2card', { timeout: 8000 }).catch(() => null);
ok(await p.locator('.g2card').count() === 1, 'glas 2: kortet vises ikke på forsiden');
if (await p.locator('.g2card').count()) {
  await p.locator('.g2card a').click(); await p.waitForSelector('.sip-face');
  ok(await p.$eval('.sip-go', e => e.disabled), 'glas 2: "Gem" er ikke låst før ansigtet');
  await p.locator('.sip-face').nth(2).click(); await p.locator('.sip-opt', { hasText: 'Mere træt' }).click(); await noJunk('glas 2');
  await go(); await wait(500);
  const S = await store(); const n = S.notes.find(x => x.ref === W.bobler && x.g2);
  ok(n && n.g2.stars === 3 && n.g2.ch === 'Mere træt', 'glas 2: ikke gemt');
  ok(S.ratings[W.bobler].stars === 5, 'glas 2: vurderingen af vinen blev ændret');
  ok((await p.evaluate(() => location.hash)) === '#/', 'glas 2: lander ikke på forsiden igen');
  ok(await p.locator('.g2card').count() === 0, 'glas 2: kortet vises stadig');
}

// en vin, Vinish ikke har (#/smag/fri): navn + type er nok; drue giver duftspillet, uden drue springes det over
const freeRun = async (name, grape, wantGame) => {
  await p.goto('http://127.0.0.1:8765/#/kaelder?tab=noter'); await p.waitForSelector('a[href="#/smag/fri"]');
  await p.click('a[href="#/smag/fri"]'); await p.waitForSelector('.sip-input');
  ok(await p.$eval('.sip-go', e => e.disabled), 'fri vin: "Start" er ikke låst uden navn og type');
  await p.fill('input.sip-input[type=text]', name);
  await p.locator('.sip-chip', { hasText: 'Rødvin' }).click();
  if (grape) await p.locator('select.sip-input').first().selectOption(grape);
  await noJunk('fri vin trin 0');
  ok(!(await p.$eval('.sip-go', e => e.disabled)), 'fri vin: "Start" er låst med navn og type');
  await go(); await p.waitForSelector('.sip-face'); await p.locator('.sip-face').nth(3).click();
  const lbl = await p.locator('.sip-go').innerText();
  ok(wantGame ? /duftspillet/.test(lbl) : /smagen/.test(lbl), `fri vin (${grape || 'uden drue'}): forkert næste trin "${lbl}"`);
  await go(); if (wantGame) { await p.waitForSelector('.sip-bub'); await p.locator('.sip-bub').nth(0).click(); await go(); await p.waitForSelector('.sip-res'); await go(); }
  await p.waitForSelector('.sip-q'); await go(); await p.waitForSelector('.sip-chip'); await go(); await p.waitForSelector('.sip-switch');
  await p.locator('.sip-opt', { hasText: 'Måske' }).click(); await p.click('.sip-switch'); await noJunk('fri vin trin 6');
  await go(); await p.waitForSelector('.sip-tags'); await noJunk('fri vin slutskærm');
  ok(await p.locator('.sip-rec').count() >= 1, `fri vin (${grape || 'uden drue'}): ingen forslag`);
  ok((await p.locator('.sip-go').innerText()) === 'Færdig', 'fri vin: knappen hedder ikke "Færdig"');
  const n = (await store()).notes[0];
  ok(n.kind === 'sip' && !n.ref && n.free && n.free.name === name && n.free.c === 'r' && (n.free.g || '') === (grape || '') && n.stars === 4, 'fri vin: noten er forkert ' + JSON.stringify(n));
  await go(); await wait(500);
  ok((await p.evaluate(() => location.hash)) === '#/kaelder?tab=noter', 'fri vin: "Færdig" lander ikke i Smagsnoter');
  ok((await p.locator('main').innerText()).includes(name), 'fri vin: vises ikke i Smagsnoter');
  return n;
};
const freeA = await freeRun('Husets røde fra Trattoria Lucca', 'sangiovese', true);
await freeRun('Rødvin fra Mikkels fødselsdag', null, false);
// forslag fra navnet: en vin, Vinish har, foreslås i trin 0
await p.goto('http://127.0.0.1:8765/#/smag/fri'); await p.waitForSelector('.sip-input');
await p.fill('input.sip-input[type=text]', 'Barolo'); await wait(300);
ok(await p.locator('.sip-rec').count() >= 1, 'fri vin: ingen forslag fra Vinish ved "Barolo"');
if (await p.locator('.sip-rec').count()) { await p.locator('.sip-rec').first().click(); await wait(800); ok(/^#\/smag\/(?!fri)/.test(await p.evaluate(() => location.hash)), 'fri vin: forslaget åbner ikke vinens smagning'); }
// glas 2 for en fri vin
await p.evaluate(uid => { const s = JSON.parse(localStorage.getItem('vinish.v1')); s.notes.find(x => x.uid === uid).g2due = Date.now() - 60000; localStorage.setItem('vinish.v1', JSON.stringify(s)); }, freeA.uid);
await p.goto('http://127.0.0.1:8765/#/'); await p.reload(); await p.waitForSelector('.g2card', { timeout: 8000 }).catch(() => null);
ok((await p.locator('.g2card').innerText().catch(() => '')).includes('Trattoria Lucca'), 'fri vin glas 2: kortet vises ikke');
if (await p.locator('.g2card').count()) { await p.locator('.g2card a').click(); await p.waitForSelector('.sip-face'); await p.locator('.sip-face').nth(4).click(); await go(); await wait(400);
  ok(((await store()).notes.find(x => x.uid === freeA.uid).g2 || {}).stars === 5, 'fri vin glas 2: ikke gemt'); }

// Min smag
await p.goto('http://127.0.0.1:8765/#/kaelder?tab=smag'); await p.waitForSelector('.palate'); await wait(300);
const ni = await p.locator('.palate .sip-ins').count(); ok(ni >= 1, 'Min smag: ingen indsigter');
const pt = await p.locator('.palate').innerText();
ok(/høj syre/.test(pt), 'Min smag: mønsteret med høj syre mangler');
ok(/Dit vinpas/.test(pt), 'Min smag: vinpasset mangler');
ok(!/\b(null|undefined|NaN)\b/.test(pt), 'Min smag: null/undefined/NaN i teksten');
if (await p.locator('.palate .sip-pill.ghost').count()) { const t0 = await p.locator('.palate .sip-ins').first().innerText(); await p.locator('.palate .sip-pill.ghost').first().click(); await wait(300);
  const left = await p.locator('.palate .sip-ins').allInnerTexts(); // højst seks vises: er der flere, rykker den næste op
  ok(!left.includes(t0) && (left.length === ni - 1 || ni === 6), 'Min smag: "Ikke helt" fjerner ikke indsigten'); }
else bad.push('Min smag: ingen "Ikke helt"-knap – teksten var: ' + pt.slice(0, 400).replace(/\n/g, ' | '));
// fase 2: vinpasset (stempler, kort, næste stempel), kortsiden i guld og forslagene i tre spor
{ const pp = await p.evaluate(async () => { const { D } = await import('/js/data.js'); const P = await import('/js/lib/palate.js'); const st = await import('/js/store.js'); const x = P.passport(st.get(), D); return { n: x.stamps.length, C: x.C.size, R: [...x.R] }; });
  ok(pp.n >= 3, 'vinpas: for få stempler ' + pp.n);
  ok(await p.locator('.pstamp').count() === Math.min(24, pp.n), `vinpas: ${await p.locator('.pstamp').count()} stempler vist, ${pp.n} forventet`);
  await p.waitForSelector('.pass-map .map-land', { timeout: 10000 }).catch(() => null); await wait(300);
  ok(await p.locator('.pass-map .map-land.pass').count() >= pp.C, 'vinpas: kortet farver ikke de smagte lande');
  ok(await p.locator('.pass-next').count() >= 1, 'vinpas: intet "Næste stempel"');
  const nx = await p.evaluate(async () => { const { D } = await import('/js/data.js'); const P = await import('/js/lib/palate.js'); const st = await import('/js/store.js'); const pp = P.passport(st.get(), D);
    const top = id => { let r = D.region[id]; while (r && r.parent && D.region[r.parent]) r = D.region[r.parent]; return r && r.id; }; const T = new Set([...pp.R].map(top));
    return P.nextStamps(st.get(), D).filter(x => T.has(x.r.id) || !(x.w.s & 1)).map(x => x.r.name); });
  ok(!nx.length, 'næste stempel: foreslår en region, der allerede er smagt, eller en vin, der ikke er på lager: ' + nx);
  const t2 = await p.locator('.palate').innerText(); ok(!/\b(null|undefined|NaN)\b/.test(t2), 'vinpas: null/undefined/NaN i teksten');
  await p.goto('http://127.0.0.1:8765/#/kort'); await p.waitForSelector('.mapwrap .map-land', { timeout: 10000 }).catch(() => null); await wait(300);
  ok(await p.locator('.map-land.pass').count() >= pp.C, 'kortsiden: de smagte lande er ikke farvet');
  ok(await p.locator('.passtog').count() === 1, 'kortsiden: knappen "Mit vinpas" mangler');
  if (await p.locator('.passtog').count()) { await p.click('.passtog'); ok(await p.locator('.mapwrap.nopass').count() === 1, 'kortsiden: "Mit vinpas" slår ikke vinpasset fra'); await p.click('.passtog'); }
  await p.goto('http://127.0.0.1:8765/#/forslag'); await p.waitForSelector('.track', { timeout: 8000 }).catch(() => null);
  const tr = await p.locator('.track').count(); ok(tr >= 2, 'Forslag: færre end to spor ' + tr);
  const items = await p.locator('.track-i').count(); ok(items >= tr, 'Forslag: tomme spor');
  const rated = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('vinish.v1')).ratings));
  const shown = await p.$$eval('.track-i a[href^="#/vin/"]', as => as.map(a => a.getAttribute('href').slice(6)));
  ok(!shown.some(id => rated.includes(id)), 'Forslag: foreslår en vin, brugeren allerede har vurderet');
  ok(!/\b(null|undefined|NaN)\b/.test(await p.locator('main').innerText()), 'Forslag: null/undefined/NaN i teksten');  }
await p.goto('http://127.0.0.1:8765/#/kaelder?tab=noter'); await wait(600);
ok(/Smagning · Wauw/.test(await p.locator('main').innerText()), 'Smagsnoter: smagningen vises ikke');

// sletning: en smagning tager sine stjerner med (medmindre de er ændret bagefter), og "Fjern" under Vurderinger sletter en vurdering
p.on('dialog', dl => dl.accept());
const delNote = async (ref) => { const n = (await store()).notes.find(x => x.ref === ref && x.kind === 'sip');
  await p.goto('http://127.0.0.1:8765/#/kaelder?tab=noter'); await p.reload(); await p.waitForSelector('.grid.g2 .card');
  await p.locator('.grid.g2 > .card', { hasText: n.name }).first().locator('button', { hasText: 'Slet' }).click(); await wait(300); return n; };
{ const S = await store(), n = S.notes.find(x => x.ref === W.hvid && x.kind === 'sip');
  ok(S.ratings[W.hvid] && S.ratings[W.hvid].sip === n.uid, 'sletning: vurderingen kender ikke sin smagning');
  const before = (await p.evaluate(async () => { const { D } = await import('/js/data.js'); const P = await import('/js/lib/palate.js'); const st = await import('/js/store.js'); return P.rated(st.get(), D).length; }));
  await delNote(W.hvid);
  const S2 = await store(); ok(!S2.ratings[W.hvid], 'sletning: stjernerne blev ikke fjernet med smagningen');
  ok(!S2.notes.some(x => x.uid === n.uid), 'sletning: smagningen blev ikke slettet');
  const after = await p.evaluate(async () => { const { D } = await import('/js/data.js'); const P = await import('/js/lib/palate.js'); const st = await import('/js/store.js'); return P.rated(st.get(), D).length; });
  ok(after === before - 1, `sletning: Min smag tæller stadig vinen (${before} → ${after})`); }
// ændret bagefter: stjernerne bliver
await p.evaluate(id => { const s = JSON.parse(localStorage.getItem('vinish.v1')); s.ratings[id].stars = 3; localStorage.setItem('vinish.v1', JSON.stringify(s)); }, W.rod);
await delNote(W.rod);
{ const r = (await store()).ratings[W.rod]; ok(r && r.stars === 3 && !r.sip, 'sletning: en vurdering, der er ændret bagefter, blev fjernet'); }
// Vurderinger: "Fjern" og et tryk på den samme stjerne
await p.goto('http://127.0.0.1:8765/#/kaelder?tab=vurderinger'); await wait(500);
{ const n0 = Object.keys((await store()).ratings).length, rows = await p.locator('main .wrow').count();
  ok(rows === n0, `Vurderinger: ${rows} rækker, ${n0} vurderinger`);
  await p.locator('main .wrow button', { hasText: 'Fjern' }).first().click(); await wait(300);
  ok(Object.keys((await store()).ratings).length === n0 - 1 && await p.locator('main .wrow').count() === rows - 1, 'Vurderinger: "Fjern" virker ikke'); }
// vinsiden: "Fjern vurdering"
await p.goto('http://127.0.0.1:8765/#/vin/' + W.rod); await p.waitForSelector('.rate-edit');
await p.locator('.rate-edit button', { hasText: 'Fjern vurdering' }).click(); await wait(200);
ok(!(await store()).ratings[W.rod] && await p.locator('.rate-edit button', { hasText: 'Fjern vurdering' }).count() === 0, 'vinsiden: "Fjern vurdering" virker ikke');

// fase 3: Eftersmag – forrige sæson (ud fra dags dato) med 5 vine, gennemgang, delebillede, arkiv og forsidekort
{ const seed = await p.evaluate(async () => { const { D } = await import('/js/data.js'); const P = await import('/js/lib/palate.js');
    const cur = P.seasonOf(new Date()), ps = P.prevSeason(cur), d0 = new Date(ps.from + 'T12:00:00');
    const day = k => { const t = new Date(d0); t.setDate(t.getDate() + k); return t.toISOString().slice(0, 10); };
    const ws = D.wines.filter(w => (w.s & 1) && w.r && D.region[w.r] && w.g[0] && D.grape[w.g[0]]); const pick = [], co = new Set();
    for (const w of ws) { if (co.has(w.co)) continue; co.add(w.co); pick.push(w); if (pick.length === 5) break; }
    const ratings = {}, notes = []; pick.forEach((w, i) => { ratings[w.id] = { stars: [5, 4, 3, 4, 2][i], date: day(5 + i * 12) }; notes.push({ uid: 'n_s' + i, ref: w.id, name: w.n, kind: 'sip', stars: ratings[w.id].stars, date: day(5 + i * 12), nose: ['citron'], hit: [1, 4] }); });
    localStorage.setItem('vinish.v1', JSON.stringify({ v: 1, ratings, notes }));
    const days = Math.floor((new Date() - new Date(cur.from + 'T00:00:00')) / 864e5);
    return { key: ps.key, label: ps.label, due: days <= 21, cur: cur.key }; });
  await p.goto('http://127.0.0.1:8765/#/'); await p.reload(); await wait(1200);
  const card = await p.locator('.ssncard').count();
  ok(seed.due ? card === 1 : card === 0, `sæson: forsidekortet ${card ? 'vises' : 'vises ikke'} (${seed.due ? 'skulle vises' : 'skulle ikke vises'} – ${seed.key})`);
  await p.goto('http://127.0.0.1:8765/#/kaelder?tab=smag'); await p.waitForSelector('.palate'); await wait(300);
  ok(await p.locator(`.ssnlist a[href="#/eftersmag/${seed.key}"]`).count() === 1, 'sæson: arkivet under Min smag mangler sæsonen');
  await p.locator(`.ssnlist a[href="#/eftersmag/${seed.key}"]`).click(); await p.waitForSelector('.ssn .ssn-body', { timeout: 8000 });
  const pg = await p.locator('.ssn-pg').innerText(), n = +pg.split('/')[1];
  ok(n >= 5, 'sæson: for få slides ' + pg);
  const seen = [];
  for (let k = 0; k < n; k++) { await wait(150); const t = await p.locator('body > .sip').innerText(); seen.push(t);
    const m = t.match(/.{0,30}\b(null|undefined|NaN|Infinity|\[object Object\])\b.{0,30}/); ok(!m, `sæson slide ${k + 1}: ${m && m[0]}`);
    // hvert slide kan deles som sit eget billede (headless: hentes som fil)
    if (k < n - 1) { const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(() => { navigator.canShare = undefined; document.querySelector('.ssn-del')?.click(); })]);
      ok(dl && dl.suggestedFilename().startsWith('eftersmag-' + seed.key + '-'), `sæson slide ${k + 1}: "Del" giver intet billede`);
      if (dl && process.env.SSN_SHOTS) await dl.saveAs(process.env.SSN_SHOTS + '/' + String(k + 1).padStart(2, '0') + '-' + dl.suggestedFilename());
      await p.keyboard.press('ArrowRight'); } }
  ok(seen.some(t => /Dine topvine/i.test(t)) && seen.some(t => /Dine topdruer/i.test(t)), 'sæson: toplisterne mangler');
  ok(/^\s*.*eftersmag/is.test(seen[0]), 'sæson: første slide nævner ikke Eftersmag');
  ok(seen[0].toLowerCase().includes(seed.label.toLowerCase()), 'sæson: første slide nævner ikke sæsonen');
  ok(/Din sæsontype/i.test(seen[1]), 'sæson: anden slide er ikke sæsontypen');
  ok(seen.some(t => /citron/.test(t)), 'sæson: signaturduften mangler');
  ok(!seen.some(t => /\b\d+ (flasker|vine)\b/.test(t)), 'sæson: nævner mængde (flasker/vine)');
  await p.waitForSelector('.ssn-share img', { timeout: 8000 }).catch(() => null);
  const img = await p.$eval('.ssn-share img', i => ({ w: i.naturalWidth, h: i.naturalHeight })).catch(() => null);
  if (process.env.SSN_SHOTS) { const u = await p.$eval('.ssn-share img', i => i.src); (await import('node:fs')).writeFileSync(process.env.SSN_SHOTS + '/99-samlet.png', Buffer.from(u.split(',')[1], 'base64')); }
  // det værste tilfælde (5 lange vinnavne, 6 stempler, lange tekster) skal holde sig inden for billedet, og teksten stå i første person
  const hs = await p.evaluate(async key => { const m = await import('/js/views/season.js'); const s = (await import('/js/lib/palate.js')).seasonByKey(key), L = 'Domaine de la Vougeraie Clos de Vougeot Grand Cru Monopole Vieilles Vignes 2019';
    const O = [{ kick: 'Mine topvine', rows: [1, 2, 3, 4, 5].map(n => ({ n, t: L, sub: 'Côte de Nuits, Frankrig', right: '★★★★★' })) }, { kick: 'Min vinrejse', title: 'Frankrig, Tyskland, Italien og 4 til', stamps: Array(6).fill(['Châteauneuf-du-Pape', 'Frankrig']) },
      { kick: 'Sæsonens vin', title: L, stars: 5, rows: [{ kick: 'Bedste køb', t: L, sub: '5 stjerner for 1.049,95 kr.' }], text: 'Mine favoritter kostede 90–1000 kr.' }, { kick: 'Mine topdruer', rows: Array(5).fill({ t: 'Cabernet Sauvignon', sub: '4,2 stjerner i snit', right: '100 %', bar: 100 }), text: '20 % rødvin · 20 % hvidvin · 20 % rosé · 20 % mousserende · 20 % dessertvin' }];
    const out = []; for (const o of O) out.push(+(await m.cardCanvas({ s }, false, o)).dataset.h); return { out, me: m.iFirst('Du gav dine favoritter mest. Nødig færdig med dig.') }; }, seed.key);
  ok(hs.out.every(v => v > 100 && v <= 1030), 'sæson: et delebillede løber ud over kanten: ' + hs.out);
  ok(hs.me === 'Jeg gav mine favoritter mest. Nødig færdig med mig.', 'sæson: første person: ' + hs.me);
  ok(img && img.w === 1080 && img.h === 1350, 'sæson: delebilledet mangler eller har forkert størrelse ' + JSON.stringify(img));
  ok(((await store()).pal || {})['saeson:' + seed.key] === 'set', 'sæson: markeres ikke som set');
  await p.locator('.ssn-nav button', { hasText: 'Færdig' }).click(); await wait(500);
  ok(await p.locator('body > .sip').count() === 0, 'sæson: "Færdig" lukker ikke');
  await p.goto('http://127.0.0.1:8765/#/'); await wait(800); ok(await p.locator('.ssncard').count() === 0, 'sæson: forsidekortet bliver efter at være set');
  await p.goto('http://127.0.0.1:8765/#/saeson/' + seed.key); ok(await p.waitForSelector('.ssn .ssn-body', { timeout: 8000 }).catch(() => null), 'sæson: den gamle adresse #/saeson virker ikke');
  // en sæson uden nok vine sender videre til Min smag
  await p.goto('http://127.0.0.1:8765/#/eftersmag/' + seed.cur); await wait(1200);
  ok((await p.evaluate(() => location.hash)).startsWith('#/kaelder'), 'sæson: en tom sæson sender ikke videre');
  const P2 = await p.evaluate(async () => { const P = await import('/js/lib/palate.js'); return ['2026-12-21', '2027-02-28', '2027-03-01', '2026-11-30'].map(d => P.seasonOf(d).key).join(','); });
  ok(P2 === '2026-vinter,2026-vinter,2027-foraar,2026-efteraar', 'sæson: forkerte sæsongrænser ' + P2); }

console.log(`${checks} tjek`); console.log(bad.join('\n') || 'alle OK'); console.log(errs.join('\n') || 'ingen JS-fejl');
await b.close();
process.exit(bad.length || errs.length ? 1 : 0);
