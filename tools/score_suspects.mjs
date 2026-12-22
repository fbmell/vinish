// Tvivlsomme kritikerscorer. Regel 1: en stor kritiker (Parker, Suckling, Spectator …) med 97+ point på en vin, der koster langt mindre end
// vine med de point plejer, og hvor de andre anmeldere (hvis der er nogen) ligger mindst 4 point lavere. Typiske fejl: "Top 100"
// læst som 100 point, grand vin'ens point vist på andenvinen, point fra butikkens data, der ikke står på siden.
// Brug: node tools/score_suspects.mjs  (efter assemble). Bekræftede fejl skrives som xsc i data/pins/<butik>.json.
import fs from 'fs';
const all = {}; for (const f of fs.readdirSync('data/w')) { const j = JSON.parse(fs.readFileSync('data/w/' + f)); Object.assign(all, j.w || j); }
import { readWines } from './lib_wines.mjs'; const W = readWines(); const ci = k => W.cols.indexOf(k); const P = {};
for (const r of W.rows) P[r[0]] = r[ci('p')] * 75 / (r[ci('z')] || 75);
const MAJOR = /parker|wine advocate|suckling|wine spectator|wine enthusiast|vinous|galloni|decanter|dunnuck|falstaff|atkin|jancis|burghound|wine & spirits|halliday|gardini|tasting ?book/i;
const LIM = { 97: 250, 98: 350, 99: 450, 100: 600 };
const moved = (() => { try { return JSON.parse(fs.readFileSync('data/moved.json')); } catch (e) { return {}; } })();
const ok = (() => { try { return Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync('data/pins/scores_ok.json'))).flatMap(([id, c]) => [[id, c], [(moved.map || moved)[id] || id, c]])); } catch (e) { return {}; } })(); // bekræftet rigtige: {id: "kritiker"}
const out = [];
for (const [id, d] of Object.entries(all)) {
  const p = P[id]; if (!p) continue; const sc = (d.scores || []).filter(s => !s.of);
  for (const s of sc) {
    if (s.gm || (ok[id] && new RegExp(ok[id], 'i').test(s.c))) continue;
    const others = sc.filter(o => o.c !== s.c).map(o => o.v), mx = others.length ? Math.max(...others) : null;
    // regel 3 (23/12): enhver international anmelder, der ligger mindst 6 over ALLE andre internationale (mindst to) – læsefejl som "92+/100" → 100
    const io = sc.filter(o => o.intl && o.c !== s.c).map(o => o.v), odd = s.intl && io.length >= 2 && Math.max(...io) <= s.v - 6;
    // regel 4: 100 point uden andre anmeldere på en vin under 600 kr. – uanset hvem anmelderen er
    const solo = s.v >= 100 && mx == null && p < 600;
    const cheap = s.v >= 97 && MAJOR.test(s.c) && p < (LIM[Math.round(s.v)] || 600) && (mx == null || mx <= s.v - 4);
    // regel 2 (17/12, Lanson: Tasting Book "Top 100 Champagnes"): 99–100 point fra en international anmelder, når alle andre giver 5+ point mindre – uanset pris
    const lone = s.intl && s.v >= 99 && mx != null && mx <= s.v - 5;
    if (cheap || lone || odd || solo) out.push({ regel: cheap ? 'pris' : lone ? 'alene' : odd ? 'afviger' : 'hundrede', id, vin: `${d.pr || ''} – ${d.n} ${d.y || ''}`.trim(), kr: Math.round(p), kritiker: s.c, point: s.v, andre: others, butik: s.s, url: (d.offers.find(o => o.s === s.s) || {}).u });
  }
}
out.sort((a, b) => a.kr / a.point - b.kr / b.point);
fs.writeFileSync('raw/score_suspects.json', JSON.stringify(out, null, 1) + '\n');
console.log(out.length + ' tvivlsomme scorer → raw/score_suspects.json'); for (const o of out.slice(0, 40)) console.log(`${o.kr} kr  ${o.point} ${o.kritiker} (${o.butik})  andre: ${o.andre.join(',') || '–'}  ${o.vin}`);
