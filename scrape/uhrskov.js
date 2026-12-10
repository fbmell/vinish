// Uhrskov Vine – køres på https://www.uhrskov-vine.dk. Magento-kategorisiden /produkter/vin (ca. 3.800 vine, 24 pr. side, ?p=N).
// Kortet har producent (første linje), navn, varenummer (data-sku), pris pr. stk. og mængdepriser ("189,00 DKK ved 1 stk.",
// "119,00 DKK ved 6 stk."). Land/region/drue står ikke på kortet – assemble finder dem i navnet, hvis muligt.
// Uhrskov blokerer eksterne scripts: indsæt bundtet direkte i javascript_tool (se SCRAPING.md).
window.vinRun = async function () {
  const V = window.__vin; const seen = new Set(); let total = null;
  for (let p = 1; p <= 400; p++) {
    let d; try { d = await vinDoc('/produkter/vin?p=' + p); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    if (total == null) { const m = ((d.querySelector('.toolbar-amount') || {}).textContent || '').match(/(\d[\d.]*)\s*produkter/); total = m ? +m[1].replace(/\./g, '') : null; }
    const items = [...d.querySelectorAll('.product-item')]; let fresh = 0;
    V.prog = 'side ' + p + ' (' + seen.size + '/' + (total || '?') + ')';
    for (const it of items) {
      const a = it.querySelector('a.product-item-link'); if (!a) continue;
      const u = a.href; if (seen.has(u)) continue; seen.add(u); fresh++;
      const ps = [...a.querySelectorAll('p')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
      const t = it.textContent.replace(/\s+/g, ' ');
      const tiers = [...t.matchAll(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK\s*ved\s*(\d+)\s*stk/g)].map(m => [+m[2], vinNum(m[1])]);
      const one = tiers.find(x => x[0] === 1); const p1 = one ? one[1] : (tiers[0] && tiers[0][1]) || vinNum((t.match(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK/) || [])[1]);
      if (!(p1 > 0)) continue;
      const name = ps[1] || a.title || ps[0];
      vinAdd({ i: it.getAttribute('data-sku') || u, n: name, b: ps.length > 1 ? ps[0] : null, p: p1, t: tiers.filter(x => x[0] > 1 && x[1] < p1 - 0.01),
        s: /udsolgt|ikke på lager|midlertidigt|forventes på lager/i.test(t) ? 0 : 1, u, z: vinSize(name), y: vinYear(name) });
    }
    if (!items.length || !fresh || (total && seen.size >= total)) break;
  }
  vinLog('vare: ' + seen.size + ' af ' + total);
};
vinStart('uhrskov');
