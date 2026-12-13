// Byg en kasse: den billigste fordeling af en liste vine på butikkerne, med fragt, fri fragt-grænser,
// mindstekøb og mængdepriser regnet med. Ren funktion uden DOM, så den kan testes med node (tools/test_box.mjs).
//
// items: [{ id, qty, offers: [{ s, p, t: [[antal, stykpris]], mk, st, ep, u, nm }] }]
// shops: { <id>: { fee, free_from, fee_when_free, fee_by_subtotal, extra_fees, min_order } }
//
// Hver vin købes hos én butik (en vin deles ikke over flere butikker). Mængdepriser gælder pr. vin;
// rabatter på blandede kasser regnes ikke med. Vine, der kun sælges i kasser (mk), rundes op til hele kasser.

const r2 = x => Math.round(x * 100) / 100;

export function lineCost(o, q) {
  const n = o.mk > 1 ? Math.ceil(q / o.mk) * o.mk : q;
  let unit = o.p, tier = null;
  for (const [m, p] of o.t || []) if (n >= m && p < unit) { unit = p; tier = m; }
  return { n, unit, cost: r2(n * unit), tier };
}

// Fragt for et varebeløb hos en butik (Infinity, hvis mindstekøbet ikke er nået)
export function shipFee(sh, sub) {
  if (!sh) return 0;
  if (sh.min_order && sub < sh.min_order) return Infinity;
  let fee = sh.fee || 0;
  if (Array.isArray(sh.fee_by_subtotal)) for (const [m, f] of sh.fee_by_subtotal) if (sub >= m) fee = f;
  if (sh.free_from != null && sub >= sh.free_from) fee = sh.fee_when_free || 0;
  return fee + (sh.extra_fees || 0);
}
// Den mindste fragt, en butik kan koste, når man først handler der (uanset beløb)
function shipMin(sh) {
  if (!sh) return 0;
  let f = sh.fee || 0;
  if (Array.isArray(sh.fee_by_subtotal)) for (const [, x] of sh.fee_by_subtotal) f = Math.min(f, x);
  if (sh.free_from != null) f = Math.min(f, sh.fee_when_free || 0);
  return f + (sh.extra_fees || 0);
}

// Pris for en given fordeling (pick[i] = valgt mulighed for linje i)
function evaluate(lines, pick, shops) {
  const subs = new Map(); let items = 0;
  lines.forEach((L, i) => { const c = L.opts[pick[i]]; items += c.cost; subs.set(c.o.s, (subs.get(c.o.s) || 0) + c.cost); });
  let ship = 0; for (const [s, sub] of subs) ship += shipFee(shops[s], sub);
  return { items: r2(items), ship: r2(ship), total: r2(items + ship), n: subs.size };
}

export function solve(items, shops, { exclude = [], maxNodes = 2000000 } = {}) {
  const ex = new Set(exclude);
  const lines = [], missing = [];
  for (const it of items) {
    if (!(it.qty > 0)) continue;
    const opts = (it.offers || []).filter(o => o.st && !o.ep && !ex.has(o.s) && o.p > 0).map(o => Object.assign({ o }, lineCost(o, it.qty))).sort((a, b) => a.cost - b.cost);
    if (opts.length) lines.push({ it, opts }); else missing.push(it);
  }
  if (!lines.length) return { shops: [], items: 0, ship: 0, total: 0, missing, exact: true, naive: null, single: [], bottles: 0 };
  // de mest bundne vine først (få butikker), derefter de dyreste
  lines.sort((a, b) => a.opts.length - b.opts.length || b.opts[0].cost - a.opts[0].cost);
  const n = lines.length;
  const restMin = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) restMin[i] = restMin[i + 1] + lines[i].opts[0].cost;

  // 1) Startløsninger: billigst pr. vin, og hver butik der har det hele
  const naivePick = lines.map(() => 0);
  let best = evaluate(lines, naivePick, shops), bestPick = naivePick.slice();
  const naive = best;
  const allShops = [...new Set(lines.flatMap(L => L.opts.map(c => c.o.s)))];
  const single = [];
  for (const s of allShops) {
    const pick = lines.map(L => L.opts.findIndex(c => c.o.s === s));
    if (pick.some(x => x < 0)) continue;
    const v = evaluate(lines, pick, shops);
    if (isFinite(v.total)) single.push({ s, ...v });
    if (v.total < best.total) { best = v; bestPick = pick; }
  }
  single.sort((a, b) => a.total - b.total);
  // 2) Lokal forbedring: flyt én vin ad gangen, så længe det hjælper
  for (let pass = 0, better = true; better && pass < 50; pass++) {
    better = false;
    for (let i = 0; i < n; i++) for (let j = 0; j < lines[i].opts.length; j++) {
      if (j === bestPick[i]) continue;
      const pick = bestPick.slice(); pick[i] = j; const v = evaluate(lines, pick, shops);
      if (v.total < best.total - 0.004) { best = v; bestPick = pick; better = true; }
    }
  }
  // 3) Gren og grænse over alle fordelinger (nedre grænse: varer hidtil + billigste rest + mindste fragt for åbne butikker)
  const subs = new Map(); const pick = new Array(n).fill(0); let nodes = 0, exact = true;
  const dfs = (i, itemSum, shipLB) => {
    if (++nodes > maxNodes) { exact = false; return; }
    if (itemSum + restMin[i] + shipLB >= best.total - 0.004) return;
    if (i === n) {
      let ship = 0; for (const [s, sub] of subs) { ship += shipFee(shops[s], sub); if (!isFinite(ship)) return; }
      const total = r2(itemSum + ship);
      if (total < best.total - 0.004) { best = { items: r2(itemSum), ship: r2(ship), total }; bestPick = pick.slice(); }
      return;
    }
    const L = lines[i];
    // åbne butikker først (fragten er allerede betalt), ellers billigst først
    const order = L.opts.map((c, j) => j).sort((a, b) => (L.opts[a].cost + (subs.has(L.opts[a].o.s) ? 0 : shipMin(shops[L.opts[a].o.s]))) - (L.opts[b].cost + (subs.has(L.opts[b].o.s) ? 0 : shipMin(shops[L.opts[b].o.s]))));
    for (const j of order) {
      if (!exact) return;
      const c = L.opts[j], s = c.o.s, open = !subs.has(s);
      subs.set(s, (subs.get(s) || 0) + c.cost); pick[i] = j;
      dfs(i + 1, itemSum + c.cost, shipLB + (open ? shipMin(shops[s]) : 0));
      const v = subs.get(s) - c.cost; if (open) subs.delete(s); else subs.set(s, v);
    }
  };
  dfs(0, 0, 0);

  // Resultat pr. butik
  const by = new Map();
  lines.forEach((L, i) => { const c = L.opts[bestPick[i]]; const s = c.o.s; if (!by.has(s)) by.set(s, []); by.get(s).push(Object.assign({ it: L.it, alts: L.opts.length }, c)); });
  const out = [...by].map(([s, ls]) => {
    const sh = shops[s] || {};
    const sub = r2(ls.reduce((a, l) => a + l.cost, 0));
    // mindstekøb ikke nået (kun muligt, når ingen fordeling når det): vis fragten og hvor meget der mangler
    const minShort = sh.min_order && sub < sh.min_order ? r2(sh.min_order - sub) : 0;
    const ship = shipFee(Object.assign({}, sh, { min_order: 0 }), sub);
    const toFree = sh.free_from != null && sub < sh.free_from && ship > (sh.fee_when_free || 0) + (sh.extra_fees || 0) ? r2(sh.free_from - sub) : 0;
    // køb flere af samme vin, hvis næste mængdepris gør det billigere eller næsten gratis
    ls.forEach(l => { for (const [m, p] of l.o.t || []) if (m > l.n && (!l.o.mk || m % l.o.mk === 0)) { const c = r2(m * Math.min(p, l.unit)); if (c <= l.cost + 0.004 || (c - l.cost) <= l.unit * 0.35 * (m - l.n)) { l.up = { n: m, cost: c, diff: r2(c - l.cost) }; break; } } });
    // butikken oplyser ikke fragten under fragtfri-grænsen (fee: null) – regnes som 0 kr., men vises som ukendt
    const unk = sh.fee == null && !(sh.free_from != null && sub >= sh.free_from) && !Array.isArray(sh.fee_by_subtotal);
    return { s, lines: ls, sub, ship: r2(ship), total: r2(sub + ship), toFree: unk ? 0 : toFree, minShort, fee: sh.fee || 0, unk, toFreeUnk: unk && sh.free_from != null ? r2(sh.free_from - sub) : 0 };
  }).sort((a, b) => b.total - a.total);
  const bottles = out.reduce((a, x) => a + x.lines.reduce((b, l) => b + l.n, 0), 0);
  const itemsSum = r2(out.reduce((a, x) => a + x.sub, 0)), shipSum = r2(out.reduce((a, x) => a + x.ship, 0));
  return { shops: out, items: itemsSum, ship: shipSum, total: r2(itemsSum + shipSum), ok: out.every(x => !x.minShort), missing, exact, nodes, naive: isFinite(naive.total) ? naive : null, single, bottles };
}
