// AndrupVin – køres på https://www.andrupvin.dk. Magento (Hyvä) med Osearch: hver kategoriside har listen som JSON i
// `OsearchInitialData = {...}` (24 pr. side, ?p=N). Felter: name, drue_value (streng eller liste), land_value, region_value,
// regular_price (enkeltflaske), price (= kassepris, når der er mængderabat), tier_prices [{qty, price}], product_url, list_image, sku, id.
// Producenten står kun på produktsiden (vinAfter, nye varer på lager).
// Vintypen kommer fra kategorien (rødvin, hvidvin, rosé, mousserende, dessert); /vine til sidst fanger resten. Kun varer på lager vises.
window.vinRun = async function () {
  const V = window.__vin; const seen = new Map();
  const CATS = [['/vine/roedvin', 'Rødvin'], ['/vine/hvidvin', 'Hvidvin'], ['/vine/rosevin', 'Rosé'], ['/vine/mousserende-vin', 'Mousserende'], ['/vine/dessertvin', 'Dessertvin'], ['/vine', null]];
  const page = async u => {
    const t = await (await vinFetch(u)).text();
    const m = t.match(/OsearchInitialData = (\{[\s\S]*?\});\s*(?:<\/script>|\n)/); if (!m) throw new Error('ingen OsearchInitialData');
    return JSON.parse(m[1]);
  };
  for (const [path, type] of CATS) {
    let pages = 1;
    for (let p = 1; p <= pages && p <= 80; p++) {
      let d; try { d = await page(path + (p > 1 ? '?p=' + p : '')); } catch (e) { vinLog(path + ' side ' + p + ': ' + e.message); break; }
      pages = +d.pages || pages; V.prog = path + ' ' + p + '/' + pages;
      for (const it of d.items || []) if (it.item_type === 'product' && !seen.has(it.id)) seen.set(it.id, [it, type]);
    }
    vinLog(path + ': ' + seen.size + ' i alt');
  }
  for (const [id, [it, type]] of seen) {
    const nm = vinText(it.name, 200); if (!nm || !type || /smagekasse|gavekort|gaveæske|gavekasse|giftbox|vinpakke|kassen\b|\bkasse\b|tasting mix|alkoholfri/i.test(nm)) continue; // uden vintype = blandede kasser og alkoholfri
    const reg = +it.regular_price || +it.price; if (!(reg > 0)) continue;
    const tiers = (it.tier_prices || []).filter(t => t.qty > 1 && t.qty <= 12 && t.price > 0 && t.price < reg - 0.01).sort((a, b) => a.price - b.price);
    const cur = +it.price; let p = reg, pn = null;
    if (cur > 0 && cur < reg - 0.01 && !tiers.some(t => Math.abs(t.price - cur) < 0.02)) { p = cur; pn = reg; } // særpris uden kassekrav
    const g = Array.isArray(it.drue_value) ? it.drue_value : (it.drue_value && !/diverse/i.test(it.drue_value) ? [it.drue_value] : null);
    const rec = { im: it.list_image || null, i: String(id), n: nm, p, pn, s: 1, u: it.product_url, c: type, co: it.land_value || null, r: it.region_value || null,
      g: g && g.length ? g.map(x => vinText(x, 60)) : null, y: vinYear(nm), z: vinSize(nm) || 75, tn: vinText(it.short_description, 400), sku: it.sku || null };
    if (tiers.length && tiers[0].price < p - 0.01) rec.t = [[tiers[0].qty, tiers[0].price]]; // særprisen kan være lavere end kasseprisen
    if (/økolog|organic|\bøko\b|\bbio\b/i.test(nm)) rec.o = ['oko'];
    vinAdd(rec);
  }
  vinLog('varer: ' + V.n);
};
// Produktsiden (kun nye varer på lager): tabellens felter står som <td data-th="Producent">; listen har ingen producent.
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []); if (window.VIN_DETAILS === false) return;
  let todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i)); if (window.VIN_LIMIT) todo = todo.slice(0, window.VIN_LIMIT);
  await vinPool(todo, 2, async ([k, r]) => {
    const res = await vinFetch(r.u); if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = new DOMParser().parseFromString(await res.text(), 'text/html'); const F = {};
    for (const e of d.querySelectorAll('[data-th]')) { const n = e.getAttribute('data-th').trim(), v = vinText(e.textContent, 120); if (n && v && !(n in F)) F[n] = v; }
    if (!Object.keys(F).length) throw new Error('ingen felter');
    if (F['Producent'] && !/^(diverse|andre|ukendt|-)$/i.test(F['Producent'])) r.b = F['Producent'].slice(0, 80);
    if (!r.co && F['Land']) r.co = F['Land'];
    if (!r.r && (F['Region'] || F['Underregion'])) r.r = [F['Region'], F['Underregion']].filter(Boolean).join(' > ');
    if (F['Alkohol'] && !r.a) r.a = vinNum(F['Alkohol']);
    r.dt = 1; V.lines[k] = JSON.stringify(r);
  }, 'produktsider');
};
vinStart('andrupvin');
