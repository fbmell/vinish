// Test af Bedste køb med filtre: prikker, liste og tællere skal passe sammen, og ingen JS-fejl (billeder fra butikkerne blokeres og tæller ikke).
// Brug: NODE_PATH=$(npm root -g) node tools/test_value.mjs   (server på 127.0.0.1:8765, d3 i /tmp/vendor som test_page.mjs)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith('http://127.0.0.1')) return r.continue(); if (u.endsWith('d3.min.js')) return fs.existsSync('/tmp/vendor/node_modules/d3/dist/d3.min.js') ? r.fulfill({ path: '/tmp/vendor/node_modules/d3/dist/d3.min.js', contentType: 'application/javascript' }) : r.continue(); return u.includes('cdn.jsdelivr.net') ? r.continue() : r.abort(); });
const cases = process.argv.slice(2).length ? process.argv.slice(2) : ['', 'r=bourgogne&g=pinot-noir', 'q=rødvin under 150 fra Italien', 'butik=growerchampagne', 'tilbud=1', 'dw=gem&oko=1&z=1', 'pmin=100&pmax=200&n=2'];
let bad = 0;
for (const c of cases) {
  await page.goto('http://127.0.0.1:8765/index.html#/bedste-koeb' + (c ? '?' + encodeURI(c) : ''), { waitUntil: 'networkidle' }); await page.waitForSelector('.vq-pt', { timeout: 10000 }).catch(() => {}); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const cnt = document.querySelector('.vq-chart')?.previousElementSibling?.textContent || [...document.querySelectorAll('p.small.muted')].map(e => e.textContent).find(t => / af .* vine/.test(t)) || '';
    const dots = document.querySelectorAll('.vq-pt').length; const rows = document.querySelectorAll('.section .wrow').length;
    const pt = document.querySelector('.section p.small.muted')?.textContent || '';
    const sel = [...document.querySelectorAll('aside.filters select')].map(s => s.selectedOptions[0]?.textContent || '');
    return { cnt, dots, rows, pt: pt.slice(0, 90), sel, hash: location.hash };
  });
  const n = +((r.cnt.match(/^([\d.]+)/) || [])[1] || '0').replace(/\./g, '');
  const okDots = r.dots === Math.min(n, 2500) || (n === 0 && r.dots === 0);
  // tæller i den valgte facet skal være ≥ antal prikker (facetten tæller før "antal kritikere")
  const facN = r.sel.map(t => +((t.match(/\((\d+)\)$/) || [])[1] || 0)).filter(Boolean);
  const okFac = facN.every(x => x >= n);
  if (!c && !n) { bad++; console.log('FEJL uden filtre skal der være vine på siden'); } // ellers består testen på en tom side
  if (!okDots || !okFac) bad++;
  console.log(`${okDots && okFac ? 'OK ' : 'FEJL'} [${c || 'ingen filtre'}] ${r.cnt} · prikker ${r.dots} · liste ${r.rows} · valgt: ${r.sel.filter(x => /\(/.test(x)).join(' | ')} · ${r.pt}`);
}
console.log(errs.length ? 'JS-fejl: ' + [...new Set(errs)].join(' | ') : 'ingen JS-fejl'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
