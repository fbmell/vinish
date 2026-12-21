// Vinsiden åbnet direkte (delt link): må ikke vente på hele vinindekset og skal vise det samme, som når indekset er hentet.
// Kør: node tools/test_wine.mjs (serveren på 127.0.0.1:8765 skal køre fra repoets rod)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { readWines } from './lib_wines.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const B = 'http://127.0.0.1:8765/', d = readWines({ sold: true }), i = c => d.cols.indexOf(c), R = d.rows; let bad = 0;
const ok = (c, t) => { if (!c) bad++; console.log((c ? 'OK   ' : 'FEJL ') + t); };
const fam = {}; R.forEach(r => fam[r[i('fid')]] = (fam[r[i('fid')]] || 0) + 1);
const live = R.filter(r => r[i('s')] & 1), many = live.find(r => r[i('ps')] > 5 && fam[r[i('fid')]] > 2), sold = R.find(r => !(r[i('s')] & 1) && fam[r[i('fid')]] > 1);
const ids = new Set(R.map(r => r[0])), mv = Object.entries(JSON.parse(fs.readFileSync(new URL('../data/moved.json', import.meta.url))).map).find(([a, b]) => !ids.has(a) && ids.has(b));
const b = await chromium.launch(), errs = [];
const open = async (hash, block) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(), req = [];
  p.on('pageerror', e => errs.push(hash + ': ' + e)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(hash + ': ' + m.text()); });
  p.on('request', r => { if (r.url().startsWith(B)) req.push(r.url().slice(B.length).split('?')[0]); });
  if (block) await p.route(block, r => r.abort()); await p.goto(B + '#/' + hash); return { c, p, req }; };
const top = p => p.evaluate(() => [document.querySelector('h1').textContent, document.querySelector('.w-side .pricebig')?.textContent, document.querySelectorAll('.offers tbody tr').length, [...document.querySelectorAll('.w-head .chip')].map(x => x.textContent).join('|')].join(' · '));
for (const [t, r] of [['på lager', many], ['udsolgt', sold]]) {
  // uden wines.json og sold.json overhovedet: hovedet, priserne og butikkerne skal være der
  const a = await open('vin/' + r[0], /data\/(wines|sold)\.json/); await a.p.waitForSelector('.winepage h1'); const x = await top(a.p); ok(x.includes(r[i('n')]), `${t}: vises uden vinindekset (${x.slice(0, 110)})`);
  const e = await open('vine'); await e.p.waitForSelector('.wrow'); await e.p.evaluate(id => { location.hash = '#/vin/' + id; }, r[0]); await e.p.waitForSelector('.winepage h1'); ok(await top(e.p) === x, `${t}: samme indhold, når indekset er hentet først`); await a.c.close(); await e.c.close();
}
{ const { c, p, req } = await open('vin/' + many[0]); await p.waitForSelector('.winepage h1'); ok(!req.some(u => /wines\.json|sold\.json|img\.json/.test(u)), 'vinindekset hentes ikke, før siden er vist'); ok(!req.some(u => /cellar\.js|sip\.js|map\.js/.test(u)), 'kælder, smagsspil og kort hentes ikke til vinsiden');
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForFunction(() => /Andre årgange og størrelser/.test(document.body.innerText) && /Lignende vine/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => { });
  const t = await p.evaluate(() => document.querySelector('#main').innerText); ok(/Andre årgange og størrelser/.test(t) && /Lignende vine/.test(t) && !/Henter andre/.test(t), 'andre årgange og lignende vine kommer, når man ruller ned');
  await p.evaluate(() => { [...document.querySelectorAll('.w-side button')].find(x => /Læg i min kælder/.test(x.textContent)).click(); }); ok(await p.waitForSelector('dialog[open], .dialog', { timeout: 5000 }).then(() => 1, () => 0), 'Læg i min kælder åbner dialogen'); await c.close(); }
if (mv) { const { c, p } = await open('vin/' + mv[0]); await p.waitForFunction(id => location.hash === '#/vin/' + id && document.querySelector('.winepage h1'), mv[1], { timeout: 15000 }).catch(() => { }); ok(await p.evaluate(id => location.hash === '#/vin/' + id && !!document.querySelector('.winepage h1'), mv[1]), 'et gammelt link sendes videre til vinens nye id'); await c.close(); }
for (const x of ['zzzzzzzz', '1']) { const { c, p } = await open('vin/' + x); ok(await p.waitForFunction(() => /Vinen findes ikke/.test(document.body.innerText), null, { timeout: 15000 }).then(() => 1, () => 0), `ukendt vin (${x}): pæn besked`); await c.close(); }
{ const { c, p } = await open('vin/' + many[0], /data\/id\//); ok(await p.waitForSelector('.winepage h1', { timeout: 20000 }).then(() => 1, () => 0), 'mangler id-filen (uden net), bruges hele indekset'); await c.close(); }
await b.close(); console.log(bad ? bad + ' FEJL' : 'alle OK'); console.log(errs.length ? errs.join('\n') : 'ingen JS-fejl'); process.exit(bad || errs.length ? 1 : 0);
