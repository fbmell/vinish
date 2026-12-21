// Prisvalget 1/6/12 flasker: hver vines pris på siden = laveste flaskepris hos butikker med vinen på lager ved højst det antal
// (regnet direkte fra data/w), og et skift i valget må ikke ligne et prisfald på ønskelisten.
// Start en server i repoets rod på port 8765:  node tools/test_qty.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), { chromium } = createRequire(import.meta.url)('playwright');
const W = {}; for (const f of fs.readdirSync(path.join(ROOT, 'data/w'))) Object.assign(W, JSON.parse(fs.readFileSync(path.join(ROOT, 'data/w', f))));
const want = (x, n) => { const L = x.offers.filter(o => o.st && !o.ep); return L.length ? Math.min(...L.flatMap(o => [o.p, ...(o.t || []).filter(t => t[0] <= n).map(t => t[1])])) : null; };
const b = await chromium.launch(), p = await b.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); let bad = 0;
await p.goto('http://127.0.0.1:8765/index.html#/vine'); await p.waitForSelector('.qty button');
for (const n of [1, 6, 12, 1]) {
  await p.locator('.qty button', { hasText: n === 1 ? '1 flaske' : new RegExp('^' + n + '$') }).first().click(); await p.waitForTimeout(700);
  const got = await p.evaluate(async () => { const { D } = await import('./js/data.js'), { price } = await import('./js/lib/price.js'); return D.wines.filter(w => w.s & 1).map(w => [w.id, price(w), w.sh && w.sh[0] && w.sh[0][1]]); });
  const f = got.filter(([id, v, s]) => { const x = want(W[id], n); return Math.abs(v - x) > 0.02 || Math.abs(s - x) > 0.02; }); bad += f.length;
  console.log(f.length ? 'FEJL' : 'OK  ', `${n} fl.: ${got.length} vine, ${f.length} med forkert pris`, f.slice(0, 5).map(x => x.join(' ')).join(' | '));
}
const news = await p.evaluate(async () => { const s = await import('./js/store.js'), c = await import('./js/comp.js'), d = await import('./js/data.js'); const w = d.D.wines.find(w => (w.s & 1) && w.b12 && w.p - w.b12.pm > 20); s.toggleWish(w.id, d.D && c.curPrice(w.id).p, 1); d.chooseQty(12); return s.wishNews(c.curPrice).drops.length; });
if (news) bad++; console.log(news ? 'FEJL' : 'OK  ', 'skift i prisvalget giver ikke et falsk prisfald på ønskelisten');
console.log(err.length ? 'JS-fejl: ' + err.join(' | ') : 'ingen JS-fejl'); await b.close(); process.exit(bad || err.length ? 1 : 0);
