// Test af "Byg en kasse" (js/lib/box.js): tilfældige kasser fra de rigtige data, sammenlignet med udtømmende søgning.
// Kør: node tools/test_box.mjs [antal kasser]
import fs from 'node:fs';
import { solve, lineCost, shipFee } from '../js/lib/box.js';

const P = p => new URL('../' + p, import.meta.url);
import { readWines } from './lib_wines.mjs'; const W = readWines();
const ci = Object.fromEntries(W.cols.map((c, i) => [c, i]));
const shops = Object.fromEntries(JSON.parse(fs.readFileSync(P('data/shops.json'))).shops.map(s => [s.id, s]));
const shard = {}; const det = id => { const r = W.rows.find(x => x[ci.id] === id); const f = r[ci.fid].slice(0, 2); shard[f] = shard[f] || JSON.parse(fs.readFileSync(P('data/w/' + f + '.json'))); return shard[f][id]; };
// vine i mindst to butikker på lager (dem, hvor fordelingen betyder noget)
const multi = W.rows.filter(r => r[ci.ps] >= 2 && (r[ci.s] & 1));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function brute(items, exclude = []) {
  const lines = items.map(it => ({ it, opts: it.offers.filter(o => o.st && !o.ep && o.p > 0 && !exclude.includes(o.s)).map(o => ({ o, ...lineCost(o, it.qty) })) })).filter(L => L.opts.length);
  let best = Infinity; const pick = [];
  const rec = i => {
    if (i === lines.length) { const subs = {}; let it = 0; lines.forEach((L, k) => { const c = L.opts[pick[k]]; it += c.cost; subs[c.o.s] = (subs[c.o.s] || 0) + c.cost; }); let sh = 0; for (const s in subs) sh += shipFee(shops[s], subs[s]); best = Math.min(best, it + sh); return; }
    for (let j = 0; j < lines[i].opts.length; j++) { pick[i] = j; rec(i + 1); }
  };
  rec(0); return Math.round(best * 100) / 100;
}

const N = +process.argv[2] || 300;
let ok = 0, bad = 0, approx = 0, saved = 0, t0 = Date.now();
for (let k = 0; k < N; k++) {
  const m = 2 + Math.floor(rnd() * 7); // 2–8 vine
  const items = [];
  for (let j = 0; j < m; j++) { const r = multi[Math.floor(rnd() * multi.length)]; items.push({ id: r[ci.id], qty: 1 + Math.floor(rnd() * 6), offers: det(r[ci.id]).offers }); }
  const res = solve(items, shops);
  const b = brute(items);
  if (!res.exact) approx++;
  if (Math.abs(res.total - b) < 0.01 || (!isFinite(b) && !res.ok)) ok++; else { bad++; if (bad < 5) console.log('AFVIGER', res.total, b, items.map(i => i.id + '×' + i.qty).join(' ')); }
  if (res.naive) saved += res.naive.total - res.total;
}
console.log(`${ok}/${N} kasser = udtømmende søgning, ${bad} afviger, ${approx} ikke-eksakte; gns. besparelse mod "billigst pr. vin": ${(saved / N).toFixed(1)} kr.; ${Date.now() - t0} ms`);

// Et stort tilfælde: 25 vine × 1 fl. – må ikke tage lang tid
const big = []; for (let j = 0; j < 25; j++) { const r = multi[Math.floor(rnd() * multi.length)]; big.push({ id: r[ci.id], qty: 1, offers: det(r[ci.id]).offers }); }
const t1 = Date.now(); const rb = solve(big, shops);
console.log(`25 vine: ${rb.total} kr. (${rb.shops.length} butikker, fragt ${rb.ship}), eksakt=${rb.exact}, ${rb.nodes} knuder, ${Date.now() - t1} ms; billigst pr. vin ville give ${rb.naive && rb.naive.total}`);
process.exitCode = bad ? 1 : 0;
