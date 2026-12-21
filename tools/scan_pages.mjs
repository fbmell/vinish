// Gennemgår ~80 sider (faste sider, 25 vine, hver 6. drue og region) på mobilbredde og melder tekst med null/undefined/NaN,
// "Noget gik galt", vandret overløb og JS-fejl. Kræver lokal server på 8765 og d3/topojson i /tmp/vendor (som tools/test_page.mjs).
// Brug: NODE_PATH=$(npm root -g) node tools/scan_pages.mjs
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'); // repoets rod (også på Windows)
const VENDOR = { 'd3.min.js': '/tmp/vendor/node_modules/d3/dist/d3.min.js', 'topojson-client.min.js': '/tmp/vendor/node_modules/topojson-client/dist/topojson-client.min.js' };
import { readWines } from './lib_wines.mjs'; const d = readWines(); const c = Object.fromEntries(d.cols.map((k, i) => [k, i]));
const pick = (f, n) => d.rows.filter(f).slice(0, n).map(r => '/vin/' + r[0]);
const step = Math.floor(d.rows.length / 25);
const wines = d.rows.filter((_, i) => i % step === 0).map(r => '/vin/' + r[0]);
const G = JSON.parse(fs.readFileSync(ROOT + 'data/kb/grapes.json')).grapes.filter((_, i) => i % 6 === 0).map(g => '/drue/' + g.id);
const R = JSON.parse(fs.readFileSync(ROOT + 'data/kb/regions.json')).regions.filter((_, i) => i % 6 === 0).map(r => '/region/' + r.id);
const routes = ['/', '/vine', '/tilbud', '/bedste-koeb', '/druer', '/kort', '/producenter', '/mad', '/mad?ret=lam', '/laer', '/quiz', '/forslag', '/smagning', '/tema/nytaar', '/venner', '/butikker', '/om', '/kaelder', '/kaelder?tab=oenskeliste', '/kaelder?tab=noter', '/kaelder?tab=smag', '/smag/fri', '/eftersmag/2026-efteraar', '/venner', '/rum', '/ven', '/ven?n=Mikkel&i=mikkel01&k=12&a=2&g=nebbiolo.48.3_riesling.45.2_malbec.20.2&c=IT.47.4_DE.45.2&t=r.38.8_w.45.3&s=17_15_10&p=120_250', ...pick(r => (r[c.s] & 1) && r[c.c] === 'r', 1).map(x => x.replace('/vin/', '/smag/')), ...pick(r => (r[c.s] & 1) && r[c.c] === 'w', 1).map(x => x.replace('/vin/', '/smag/')), '/kasse', '/blind', '/scan', '/tema', '/tema/nytaar', '/tema/julemad', '/dagens', '/delt?w=0rocr1mg', '/butikker', '/om', '/land/FR', '/land/US', '/land/DK', ...wines, ...G, ...R];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.W || 390), height: 844 } });
const errs = []; p.on('pageerror', e => errs.push(p.url() + ' ' + e.message));
await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('http://127.0.0.1')) return r.continue(); const f = Object.keys(VENDOR).find(k => u.endsWith(k)); if (f) return fs.existsSync(VENDOR[f]) ? r.fulfill({ path: VENDOR[f], contentType: 'application/javascript' }) : r.continue(); return r.abort(); });
const bad = [];
// en kasse og en ønskeliste med vine fra flere butikker, så /kasse og ønskelisten har indhold
const multi = d.rows.filter(r => r[c.ps] >= 2 && (r[c.s] & 1)); const some = [0, 7, 19, 42, 77].map(i => multi[i * 13 % multi.length][0]);
await p.goto('http://127.0.0.1:8765/'); await p.evaluate(ids => localStorage.setItem('vinish.v1', JSON.stringify({ v: 1, box: Object.fromEntries(ids.map((id, i) => [id, i + 1])), wish: ids })), some);
for (const rt of routes) {
  await p.goto('http://127.0.0.1:8765/#' + rt); await p.waitForTimeout(rt.startsWith('/vin/') ? 600 : 900);
  const t = await p.evaluate(() => (document.querySelector('main')?.innerText || document.body.innerText) + '\n' + (document.querySelector('body > .sip')?.innerText || '')); // smagningen (#/smag) ligger direkte på body
  const m = t.match(/.{0,40}\b(null|undefined|NaN|Infinity|\[object Object\])\b.{0,40}/);
  if (m) bad.push(rt + ' :: ' + m[0].replace(/\n/g, ' '));
  if (/Noget gik galt|Siden findes ikke/.test(t)) bad.push(rt + ' :: ' + t.slice(0, 80).replace(/\n/g, ' '));
  const ow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  if (ow) bad.push(rt + ' :: vandret overløb');
}
console.log(routes.length, 'sider'); console.log(bad.join('\n') || 'ingen fund'); console.log(errs.join('\n') || 'ingen JS-fejl');
await b.close();
