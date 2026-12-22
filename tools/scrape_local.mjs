#!/usr/bin/env node
// Vinish – kør butikkernes scrapere lokalt (Claude Code / egen computer) og skriv resultatet direkte til raw/in/<butik>.jsonl.
// Samme scrapere som i browserpanelet (scrape/dist/<butik>.js), men data går aldrig gennem en chat: Playwright åbner butikken i et
// SYNLIGT Chrome-vindue med en fast Vinish-profil (cookievalg huskes), kører scraperen i siden og læser window.__vin.lines direkte.
//
//   node tools/scrape_local.mjs                 alle butikker (langsomste først, højst 6 ad gangen)
//   node tools/scrape_local.mjs megavin lbv     kun de nævnte
//   VIN_PAR=3 node tools/scrape_local.mjs       færre samtidige faner
//   VIN_FULL=1 …                                send hele kørslen i stedet for delta
//   VIN_REDO=jyskvin,megavin …                  hent alle varers produktsider igen hos de nævnte (ellers kun nye varers)
//   VIN_HEADLESS=1, VIN_URL_<butik>=<adresse>   kun til test af selve kørslen
//
// Bagefter:  node scrape/assemble.mjs  (+ tests, se CLAUDE.md).
// Grundlaget for delta (sidste uges raw/<butik>.jsonl) serveres fra den LOKALE fil, så det altid passer med det, assemble fletter
// ind i – og butikker, der blokerer fetch til vinish.dk (Nemlig, Uhrskov), får også delta. Siden kører med bypassCSP, fordi vores
// eget indsatte script ellers ikke må hente noget. Det ændrer intet ved butikkernes beskyttelse mod robotter: møder en butik en
// Cloudflare-udfordring eller lignende, springes den over (eller løs den selv i vinduet inden for 2 minutter) – vi omgår den aldrig.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright mangler: kør  npm install  i repoets rod (og evt.  npx playwright install chromium).'); process.exit(1); }

// Startside pr. butik (samme som tabellen i UGENTLIG.md). Rækkefølge: langsomste først.
const SHOPS = [
  ['supervin', 'https://www.supervin.dk/vin/rodvin'], ['megavin', 'https://www.megavin.dk'], ['loegismose', 'https://www.loegismose.dk/vin/'],
  ['bichel', 'https://bichel.dk/vine.html'], ['nemlig', 'https://www.nemlig.com'], ['foetex', 'https://www.foetex.dk/vin-spiritus/vin/roedvin/pl/roedvin/'],
  ['bilkatogo', 'https://www.bilkatogo.dk/kategori/drikkevarer/vin/'], ['philipson', 'https://philipsonwine.com'], ['jyskvin', 'https://www.jyskvin.dk/roedvin'],
  ['uhrskov', 'https://www.uhrskov-vine.dk'], ['hjhansen', 'https://www.hjhansen-vin.dk'], ['vildmedvin', 'https://www.vildmedvin.dk'],
  ['ks', 'https://www.kjaersommerfeldt.dk/vin/c-33792/'], ['juuls', 'https://www.juuls.dk/roedvin'], ['vinoble', 'https://vinoble.dk'], ['laudrup', 'https://laudrup.dk'],
  ['andrupvin', 'https://www.andrupvin.dk'], ['meny', 'https://shop.meny.dk'], ['theis', 'https://www.theis-vine.dk'], ['lieudit', 'https://lieu-dit.dk'],
  ['osterbro', 'https://osterbrovin.dk'], ['vinstorm', 'https://vinstorm.dk'], ['vininvestoren', 'https://vininvestoren.dk'], ['vinstunder', 'https://vinstunder.dk/sortiment'],
  ['vinmedmere', 'https://vinmedmere.dk'], ['growerchampagne', 'https://growerchampagne.dk'], ['lbv', 'https://www.lbv.dk'], ['vinimondo', 'https://vinimondo.dk'],
  ['vinhuset', 'https://www.vinhuset.dk'],
];
const want = process.argv.slice(2);
const todo = want.length ? SHOPS.filter(([s]) => want.includes(s)) : SHOPS;
for (const w of want) if (!SHOPS.some(([s]) => s === w)) console.warn('ukendt butik:', w);
const PAR = +(process.env.VIN_PAR || 6), MAX_MIN = +(process.env.VIN_MAX_MIN || 120);
const profile = path.join(ROOT, 'tools/cache/chrome-profile'); fs.mkdirSync(profile, { recursive: true }); fs.mkdirSync(path.join(ROOT, 'raw/in'), { recursive: true });

const opts = { headless: !!process.env.VIN_HEADLESS, bypassCSP: true, viewport: { width: 1280, height: 860 }, locale: 'da-DK' };
let ctx; try { ctx = await chromium.launchPersistentContext(profile, Object.assign({ channel: process.env.VIN_CHANNEL || 'chrome' }, opts)); }
catch (e) { console.warn('Chrome blev ikke fundet – bruger Playwrights Chromium (npx playwright install chromium).'); ctx = await chromium.launchPersistentContext(profile, opts); }
// sidste uges data til delta: fra den lokale raw-fil, ikke fra Pages
await ctx.route(/^https:\/\/vinish\.dk\/raw\/([a-z0-9]+)\.jsonl/, r => {
  const shop = r.request().url().match(/raw\/([a-z0-9]+)\.jsonl/)[1], f = path.join(ROOT, 'raw', shop + '.jsonl');
  return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body: fs.readFileSync(f, 'utf8') }) : r.fulfill({ status: 404, body: '' });
});

const sleep = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now(); const results = [];
async function runShop([shop, url]) {
  url = process.env['VIN_URL_' + shop] || url; // til test: VIN_URL_lbv=http://127.0.0.1:8765/ …
  const start = Date.now(); const page = await ctx.newPage();
  const log = m => console.log(`[${new Date().toTimeString().slice(0, 8)}] ${shop}: ${m}`);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 }); await sleep(3000);
    // robot-udfordring? Vent op til 2 min på, at brugeren selv løser den i vinduet – ellers spring over
    for (let k = 0; k < 24; k++) { const t = (await page.title()) + ' ' + (await page.evaluate(() => document.body ? document.body.innerText.slice(0, 400) : '')); if (!/just a moment|verify you are human|attention required|bekræft at du er et menneske|captcha/i.test(t)) break; if (k === 0) log('robot-udfordring – løs den i vinduet, ellers springes butikken over om 2 min.'); if (k === 23) throw new Error('robot-udfordring ikke løst'); await sleep(5000); }
    const code = fs.readFileSync(path.join(ROOT, 'scrape/dist', shop + '.js'), 'utf8');
    if (process.env.VIN_FULL) await page.evaluate(() => { window.VIN_FULL = 1; });
    if ((process.env.VIN_REDO || "").split(",").includes(shop)) await page.evaluate(() => { window.VIN_REDO = 1; }); // hent alle produktsider igen (fx efter en rettet læsefejl)
    await page.evaluate(code); log('startet');
    let last = '';
    for (;;) {
      await sleep(10000);
      const st = await page.evaluate(() => window.vinStatus ? vinStatus() : 'ikke startet').catch(e => 'FEJL siden: ' + e.message.slice(0, 80));
      if (st !== last && (Date.now() - start > 60000 || /færdig|FEJL/.test(st))) { log(st.replace(/^[a-z]+: /, '')); last = st; }
      if (/: færdig|^FEJL|: FEJL/.test(st)) { if (!/færdig/.test(st)) throw new Error(st); break; }
      if (Date.now() - start > MAX_MIN * 60000) throw new Error('over ' + MAX_MIN + ' min');
    }
    const lines = await page.evaluate(() => window.__vin.lines);
    fs.writeFileSync(path.join(ROOT, 'raw/in', shop + '.jsonl'), lines.join('\n') + '\n');
    const n = await page.evaluate(() => window.__vin.n);
    results.push([shop, 'ok', `${n} varer, ${lines.length} linjer, ${Math.round((Date.now() - start) / 60000)} min`]); log(`gemt raw/in/${shop}.jsonl (${n} varer)`);
  } catch (e) { results.push([shop, 'FEJL', String(e.message || e).slice(0, 160)]); log('FEJL ' + (e.message || e)); }
  finally { await page.close().catch(() => { }); }
}
// højst PAR butikker ad gangen; hver scraper holder selv pause mellem sine forespørgsler (VIN_PAUSE i common.js)
let next = 0; await Promise.all(Array.from({ length: Math.min(PAR, todo.length) }, async () => { while (next < todo.length) await runShop(todo[next++]); }));
await ctx.close();
console.log(`\nFærdig på ${Math.round((Date.now() - t0) / 60000)} min:`); for (const [s, k, m] of results) console.log(`  ${k === 'ok' ? '✓' : '✗'} ${s.padEnd(16)} ${m}`);
console.log('\nNæste: node scrape/assemble.mjs   (se CLAUDE.md for tests og push)');
process.exitCode = results.some(r => r[1] !== 'ok') ? 2 : 0;
