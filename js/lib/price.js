// Prisen, Vinish viser: flaskeprisen ved køb af højst QTY flasker (1, 6 eller 12 – brugeren vælger, 12 som udgangspunkt), når den er
// lavere end prisen for én flaske. Enkeltprisen står med småt under. w.pm/w.pq (og w.sh, w.dl, w.gp, w.sa, w.mp) er altid regnet for det
// valgte antal: data.js kalder applyQty(), når vinene er hentet, og når valget ændres – resten af siden bruger bare price(w).
export const QTYS = [1, 6, 12];
let qty = 12; if (typeof window !== 'undefined') try { const v = +localStorage.getItem('vinish.antal'); if (QTYS.includes(v)) qty = v; } catch (e) { }
export const getQty = () => qty;
export function setQty(n) { qty = QTYS.includes(n) ? n : 12; try { localStorage.setItem('vinish.antal', qty); } catch (e) { } }
// kasseprisen (højst 12 fl.) uanset valget – ønskelistens prisfald sammenligner altid på den
export const basePrice = w => { const b = w.b12; const m = b ? b.pm : w.pm; return m && m < w.p - 0.001 ? m : w.p; };
// b = hældningen i "forventet score mod pris" pr. type (meta.reg): dyrere pr. flaske → højere forventet score → færre merpoint
export function applyQty(w, reg) {
  if (!w.b12) { if (!w.pm) return; w.b12 = { pm: w.pm, pq: w.pq, dl: w.dl, gp: w.gp, sa: w.sa, mp: w.mp, sh: w.sh }; }
  const o = w.b12; Object.assign(w, o); if (qty === 12) return;
  const pm = qty === 6 ? (w.p6 || o.pm) : w.p, pq = qty === 6 ? (w.p6 ? w.q6 : o.pq) : 1;
  w.pm = pm < w.p - 0.001 ? pm : null; w.pq = w.pm ? pq : null;
  if (o.pq > qty) { w.dl = 0; w.gp = null; } // tilbuddet og "God pris" gælder kun, når man køber flere
  if (o.sh && o.sh.length) w.sh = (w.sx ? w.sx.map(x => [x[0], qty === 6 ? x[2] : x[1]]) : o.sh.length === 1 ? [[o.sh[0][0], price(w)]] : o.sh).sort((a, b) => a[1] - b[1]);
  const f = reg && (reg[w.c] || reg._all);
  if (f && o.mp != null && o.sa && w.sn) { const d = f.b * Math.log(price(w) / o.pm), r = x => Math.round(x * 10) / 10; w.sa = r(o.sa + d * 2 / (w.sn + 2)); w.mp = r(o.mp - d * w.sn / (w.sn + 2)); }
}
export const price = w => (w.pm && w.pm < w.p - 0.001 ? w.pm : w.p);
export const casePrice = w => !!(w.pm && w.pm < w.p - 0.001);

// Over 1.000 kr. pr. flaske er sjældent relevant: vises efter de andre, er ikke med i fremhævede lister ("Ugens fund", forslag …)
// og vises mere afdæmpet. Man kan stadig finde dem (søg "over 1000 kr." eller sortér efter højeste pris).
export const PRICEY = 1000;
export const pricey = w => price(w) > PRICEY;
export const cheapFirst = (a, b) => pricey(a) - pricey(b);
