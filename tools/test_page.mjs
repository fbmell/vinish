// Headless test af Vinish: besøger sider, samler konsolfejl og tager skærmbilleder.
// D3/topojson fra jsDelivr serveres lokalt (sandkassen når ikke CDN'er): npm i --prefix /tmp/vendor d3@7 topojson-client@3
// Start en server i repoets rod:  python3 -m http.server 8765 --bind 127.0.0.1 &
// Mørk tilstand/mobil: DARK=1 W=400 H=860 …   Hele siden: FULL=1
// Brug: NODE_PATH=$(npm root -g) node tools/test_page.mjs <mappe til skærmbilleder> [rute …]   (fx '/vine' '/vin/<id>')
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/shots'; fs.mkdirSync(out, { recursive: true });
const routes = process.argv.slice(3).length ? process.argv.slice(3) : ['/', '/vine', '/tilbud', '/druer', '/kort', '/producenter', '/laer', '/kaelder'];
const VENDOR = { 'd3.min.js': '/tmp/vendor/node_modules/d3/dist/d3.min.js', 'topojson-client.min.js': '/tmp/vendor/node_modules/topojson-client/dist/topojson-client.min.js' };
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 900) } });
if (process.env.DARK) await page.emulateMedia({ colorScheme: 'dark' });
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource: net::ERR_FAILED/.test(m.text())) errors.push(m.text()); }); // ERR_FAILED = eksterne adresser (butikkernes billeder), som testen selv blokerer
page.on('requestfailed', q => { if (q.url().startsWith('http://127.0.0.1')) errors.push('mislykket: ' + q.url()); });
page.on('response', q => { if (q.url().startsWith('http://127.0.0.1') && q.status() >= 400) errors.push(q.status() + ': ' + q.url()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.route('**/*', r => {
  const u = r.request().url();
  if (u.startsWith('http://127.0.0.1')) return r.continue();
  const f = Object.keys(VENDOR).find(k => u.endsWith(k));
  if (f) return fs.existsSync(VENDOR[f]) ? r.fulfill({ path: VENDOR[f], contentType: 'application/javascript' }) : r.continue(); // uden lokal kopi: hent fra CDN
  return r.abort();
});
for (const rt of routes) {
  const before = errors.length;
  await page.goto('http://127.0.0.1:8765/index.html#' + rt, { waitUntil: 'networkidle' });
  await page.waitForTimeout(+(process.env.WAIT || 1200));
  const name = rt.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'forside';
  if (process.env.FULL) await page.screenshot({ path: `${out}/${name}.png`, fullPage: true }); else await page.screenshot({ path: `${out}/${name}.png` });
  const txt = (await page.textContent('#main') || '').replace(/\s+/g, ' ').trim();
  console.log(`${rt}: ${txt.slice(0, +(process.env.TXT || 300))}${errors.length > before ? '\n  FEJL: ' + errors.slice(before).join(' | ') : ''}`);
}
await browser.close();
process.exit(errors.length ? 1 : 0);
