// Udvalg til forsiden – rene funktioner (ingen DOM), så scrape/assemble.mjs (data/home.json) og siden vælger efter samme regel.
// W = opslag vin-id → vin. "Ugens fund": en butik er markant billigere end den næstbilligste. Højst 2 pr. butik og 1 pr. producent;
// med kun to butikker og over 40 % springes over (risiko for to forskellige varer). Point og flere butikker trækker op.
export function pickFinds(F, W, n = 6) {
  const sc = f => { const w = W[f.id]; return f.pct / 100 * (1 + 0.12 * Math.min(f.n - 1, 3)) + (w && w.sc ? (w.sc - 88) * 0.012 : 0); };
  // ikke vine over 1.000 kr. (sjældent relevante) – de står stadig under "Billigst ét sted" på Tilbud
  const L = F.filter(f => W[f.id] && (W[f.id].s & 1) && f.p <= 1000 && !(f.n === 2 && f.pct > 40)).sort((a, b) => sc(b) - sc(a));
  const out = [], perShop = {}, prods = new Set();
  for (const f of L) { const w = W[f.id]; if ((perShop[f.s] || 0) >= 2 || prods.has(w.pr)) continue; out.push(f); perShop[f.s] = (perShop[f.s] || 0) + 1; prods.add(w.pr); if (out.length >= n) break; }
  return out;
}
// "Bedst først" på tilbud: rabatten, men en kendt vin (kritikerpoint, flere butikker) går foran en ukendt med lidt større rabat
export const dealRank = (d, w = {}) => Math.min(d.pct, 45) + (w.sc ? (w.sc - 86) * 2 : 0) + Math.min((w.ps || 1) - 1, 4) * 3;
// tilbud og fund gælder kun, når man køber mindst det antal flasker, prisen kræver
export const fitsQty = (d, qty) => !d.q || d.q <= qty;
const cheap = w => (w.pm || w.p) <= 1000;
// "Mest point for pengene": mindst to internationale kritikere. Højst to pr. producent, så ét hus ikke fylder listen
export function topValue(ws, n = 8) { const per = {}; return ws.filter(w => (w.s & 1) && w.mp != null && w.sn >= 2 && cheap(w)).sort((a, b) => b.mp - a.mp).filter(w => (per[w.pr] = (per[w.pr] || 0) + 1) <= 2).slice(0, n); }
export const topShops = (ws, n = 8) => ws.filter(w => (w.s & 1) && w.ps > 1 && cheap(w)).sort((a, b) => b.ps - a.ps || (b.sc || 0) - (a.sc || 0)).slice(0, n);
