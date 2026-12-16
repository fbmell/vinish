// Engangsværktøj: tilføj kolonnen gp ("God pris nu?", js/lib/goodprice.js) til en eksisterende data/wines.json ud fra data/w og data/h,
// uden at køre assemble igen. Fremover skriver assemble.mjs kolonnen selv.  Brug: node tools/add_gp.mjs
import fs from 'node:fs';
import { goodPrice } from '../js/lib/goodprice.js';
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const wj = J('data/wines.json'); const ci = Object.fromEntries(wj.cols.map((c, i) => [c, i]));
const today = wj.updated; const W = {}, H = {};
const sh = fid => fid.slice(0, 2);
const get = (M, dir, s) => M[s] || (M[s] = fs.existsSync(`data/${dir}/${s}.json`) ? J(`data/${dir}/${s}.json`) : {});
if (ci.gp == null) { wj.cols.push('gp'); ci.gp = wj.cols.length - 1; }
const n = { 1: 0, '-1': 0, 0: 0 };
for (const r of wj.rows) { const id = r[ci.id], s = sh(r[ci.fid]); const d = get(W, 'w', s)[id]; const k = d ? goodPrice(d.offers, get(H, 'h', s)[id], today).k : 0; r[ci.gp] = k; n[k]++; }
const txt = fs.readFileSync('data/wines.json', 'utf8'); const head = txt.slice(0, txt.indexOf('"rows":['));
fs.writeFileSync('data/wines.json', head.replace(/"cols":\[[^\]]*\]/, '"cols":' + JSON.stringify(wj.cols)) + '"rows":[\n' + wj.rows.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n');
console.log('gp:', n);
