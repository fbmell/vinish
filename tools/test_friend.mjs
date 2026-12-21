// Test af venner (js/lib/friend.js, #/venner og #/ven): del profil → åbn som ven → gem → match → gave → opdatér → fjern, og links, der er pillet ved.
// Brug: node tools/test_friend.mjs   (server på 127.0.0.1:8765 fra repoets rod). SHOTS=<mappe> gemmer skærmbilleder.
import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:8765/', bad = [], errs = []; let checks = 0;
const ok = (c, m) => { checks++; if (!c) bad.push(m); };
const b = await chromium.launch(); const open = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text()) && errs.push(m.text())); p.on('dialog', d => d.accept());
  await p.route('**/*', r => r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()); await p.goto(BASE); await p.waitForSelector('main h1, main h2'); return p; };
const seed = (p, spec) => p.evaluate(async spec => { const { wines } = await import('/js/data.js'); const ws = await wines(); const ratings = {}; let i = 0;
  for (const [g, co, s, n] of spec) ws.filter(w => (w.s & 1) && w.g[0] === g && w.co === co && w.p < 400).slice(3, 3 + n).forEach(w => { ratings[w.id] = { stars: s, date: '2026-10-0' + (1 + i++ % 9) }; });
  localStorage.setItem('vinish.v1', JSON.stringify({ v: 1, ratings, wish: [ws[0].id], notes: [{ uid: 'n_1', name: 'HEMMELIG', text: 'HEMMELIG', date: '2026-10-01' }] })); return Object.keys(ratings).length; }, spec).then(async n => { await p.reload(); await p.waitForTimeout(500); return n; });
const go = async (p, h, sel) => { await p.goto(BASE + '#' + h); await p.waitForSelector(sel, { timeout: 8000 }).catch(() => ok(false, `${h}: ${sel} mangler`)); await p.waitForTimeout(350); };
const clean = async (p, w) => { const t = await p.locator('main').innerText(); const m = t.match(/.{0,30}\b(null|undefined|NaN|Infinity|\[object Object\])\b.{0,30}/); ok(!m, `${w}: ${m && m[0]}`); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ': vandret overløb'); return t; };
const shot = (p, n) => process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${n}.png`, fullPage: true }) : null;
const data = p => p.evaluate(() => JSON.parse(localStorage.getItem('vinish.v1')));

// Mikkel deler sin profil
const M = await open(); await go(M, '/venner', '.card.note'); ok(/mindst 3 vine/.test(await clean(M, 'venner tom')), 'tom profil: forklaring mangler');
await seed(M, [['nebbiolo', 'IT', 5, 3], ['riesling', 'DE', 5, 2], ['pinot-noir', 'FR', 4, 2], ['malbec', 'AR', 2, 2]]);
await go(M, '/venner', '.fp'); await M.click('.fr-act .btn.pri'); ok(await M.evaluate(() => document.activeElement.matches('.fr-form input')), 'deling uden navn skal bede om navnet');
await M.fill('.fr-form input[type=text]', 'Mikkel'); ok(await M.locator('.fp-w').count() === 1, 'topvine vises ikke i forhåndsvisningen');
ok(!/Prisleje/.test(await M.locator('.fp').innerText()), 'prislejet deles uden at være valgt til');
await M.locator('.fr-tog input').nth(1).check(); ok(/Prisleje/.test(await M.locator('.fp').innerText()), 'prislejet vises ikke, når det vælges til');
await M.click('.fr-act .btn.pri'); await M.waitForTimeout(200); const url = await M.evaluate(() => navigator.clipboard.readText());
ok(url.startsWith('https://vinish.dk/#/ven?n=Mikkel&'), 'linket er forkert: ' + url); ok(url.length < 900, 'linket er for langt: ' + url.length);
ok(!/HEMMELIG|2026|wish/i.test(url), 'linket indeholder noter eller datoer'); ok(new URL(url).search === '' && new URL(url).pathname === '/', 'profilen må kun ligge efter #');
await shot(M, '1-min-profil'); await M.locator('.fr-act .btn', { hasText: 'som din ven' }).click(); await M.waitForSelector('main .fp'); await M.waitForTimeout(400);
ok(/din egen profil/.test(await clean(M, 'egen profil')) && await M.locator('.gift').count() === 0, 'ens egen profil vises som en ven');

// Fredrik åbner linket – først uden egne vurderinger
const link = url.split('#')[1], A = await open(); await go(A, link, '.gift'); let t = await clean(A, 'ven uden egne vurderinger');
ok(/Mikkels smag/.test(t) && /mindst 3 vine/.test(t) && await A.locator('.fr-pct').count() === 0, 'match uden egne vurderinger'); ok(await A.locator('.gift .fr-item').count() >= 3, 'gaver mangler uden egne vurderinger');
await seed(A, [['nebbiolo', 'IT', 4, 2], ['sangiovese', 'IT', 5, 2], ['riesling', 'DE', 4, 2], ['malbec', 'AR', 3, 1]]);
await go(A, link, '.fr-pct'); t = await clean(A, 'ven'); const pct = +(await A.locator('.fr-pct b').innerText()).replace(/\D/g, ''); ok(pct >= 65 && pct <= 98, 'match er urimeligt: ' + pct);
ok(/I elsker begge[^.]*Nebbiolo/.test(t), 'fælles druer mangler'); ok(/En flaske til jer begge/.test(t), 'fælles flaske mangler'); await shot(A, '2-ven');
for (const m of [100, 500]) { await A.locator('.fr-pick .chip', { hasText: `Højst ${m} kr.` }).click(); await A.waitForTimeout(150);
  const P = await A.$$eval('.gift .fr-item', els => els.map(e => ({ p: +e.querySelector('.price b').textContent.replace(/[^\d,]/g, '').replace(',', '.'), n: e.querySelector('a.wrow').getAttribute('href') })));
  ok(P.length >= 2 && P.every(x => x.p > 0 && x.p <= m), `gaver til ${m} kr.: ` + JSON.stringify(P)); ok(new Set(P.map(x => x.n)).size === P.length, 'samme gave to gange'); }
await A.locator('.fr-pick .chip', { hasText: 'Hvidvin' }).click(); await A.waitForTimeout(150); ok((await A.locator('.gift .fr-item .mt').allInnerTexts()).every(x => /Hvidvin/.test(x)), 'gave: typefilteret virker ikke');
await A.locator('.fr-act .btn.pri').click(); await A.waitForTimeout(200); ok((await data(A)).friends.length === 1 && /Gemt/.test(await A.locator('.fr-act').innerText()), 'vennen gemmes ikke');
await go(A, '/venner', '.fr-card'); ok((await A.locator('.fr-badge').innerText()) === pct + ' %', 'match på listen passer ikke'); await clean(A, 'venner'); await shot(A, '3-venner');
await go(A, '/kaelder?tab=smag', '.palate .fr-card'); await A.click('.palate .fr-card'); await A.waitForSelector('.gift'); ok(/#\/ven\/v_/.test(A.url()), 'kortet i Min smag åbner ikke vennen');
// nyt link fra samme ven opdaterer i stedet for at lave en dublet
await go(A, link.replace('n=Mikkel', 'n=Mikkel+B'), '.gift'); await A.locator('.fr-act .btn.pri', { hasText: 'Opdatér' }).click(); await A.waitForTimeout(200);
const fr = (await data(A)).friends; ok(fr.length === 1 && /Mikkel\+B/.test(fr[0].q), 'nyt link fra samme ven opdaterer ikke'); await go(A, '/venner', '.fr-card'); await A.locator('.fr-cell .btn').click(); await A.waitForTimeout(200);
ok((await data(A)).friends.length === 0 && await A.locator('.fr-card').count() === 0, 'vennen fjernes ikke');

// links, der er pillet ved
await go(A, '/ven?n=' + encodeURIComponent('<img src=x onerror=window.HAK=1>https://ond.dk') + '&k=1e9&a=constructor&g=__proto__.50.9_constructor.50.9_nebbiolo.999.1_riesling.45.99999_riesling.10.1&c=toString.50.3&t=q.50.3_r.40.2&s=99_x_10&p=1_999999999&w=toString.5_../../x.5&y=hasOwnProperty_merlot', '.fp');
t = await clean(A, 'pillet link'); ok(!(await A.evaluate(() => window.HAK)) && await A.locator('main h1 img').count() === 0, 'HTML fra linket køres'); ok(!/https?:|[<>]/.test(await A.locator('main h1').innerText()), 'adresse eller HTML i navnet'); ok(/Riesling 4,5/.test(t.replace(/\s+/g, ' ')) && /Merlot/.test(t), 'gyldige dele af linket går tabt');
for (const q of ['', '?n=Bo', '?g=_____...&t=..', '/v_findesikke']) { await go(A, '/ven' + q, '.empty'); ok(/kan ikke læses/.test(await clean(A, 'tomt link ' + q)), 'tomt link giver ingen forklaring: ' + q); }
ok(await A.evaluate(async () => { const F = await import('/js/lib/friend.js'); return F.gen('Jonas') === 'Jonas’' && F.gen('Mikkel') === 'Mikkels'; }), 'ejefald');

console.log(`${checks} tjek`); console.log(bad.length ? bad.join('\n') : 'alle OK'); console.log(errs.length ? errs.join('\n') : 'ingen JS-fejl'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
