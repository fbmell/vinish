// H.J. Hansen Vin – køres på https://www.hjhansen-vin.dk. Bruger sidens egen søgning (/internal/search?phrase=…, JSON)
// med søgeord fra vidensbasen. Detaljer (størrelse, land, region, drue, årgang …) hentes fra produktsiden som JSON
// (samme adresse med Accept: application/json) – kun for nye varer (window.VIN_KNOWN). Mængdepriser i prices[].fromQuantity.
window.vinRun = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const getJ = u => vinJSON(u, { headers: { Accept: 'application/json' } });
  const found = new Map();
  const terms = window.VIN_ONLY_TERMS || VIN_TERMS; let ti = 0;
  for (const q of terms) {
    ti++; V.prog = `søgning ${ti}/${terms.length} (${found.size} varer)`;
    for (let page = 1; page <= 20; page++) {
      let j; try { j = await getJ('/internal/search?phrase=' + encodeURIComponent(q) + (page > 1 ? '&page=' + page : '')); } catch (e) { break; }
      const ps = j.products || [];
      if (!found.size && ps[0]) vinLog('søge-felter: ' + Object.keys(ps[0]).join(',') + ' | top: ' + Object.keys(j).join(','));
      let fresh = 0; for (const p of ps) if (!found.has(p.url)) { found.set(p.url, p); fresh++; }
      if (!fresh || !(j.pagination || j.totalPages || j.total)) break; // ingen sidetal i svaret → én side
      if (j.totalPages && page >= j.totalPages) break;
    }
  }
  let k = 0;
  for (const [url, p] of found) {
    k++; V.prog = `varer ${k}/${found.size}`;
    if (p.discontinued) continue;
    const prices = (p.prices || []).slice().sort((a, b) => a.fromQuantity - b.fromQuantity);
    if (!prices.length) continue;
    const base = prices[0].price;
    const rec = { i: String(p.id || p.sku || p.productNumber || url), n: p.name, b: p.brand || p.producer, p: base, t: prices.filter(x => x.fromQuantity > 1 && x.price < base).map(x => [x.fromQuantity, x.price]),
      pn: p.beforePrice || p.normalPrice, s: (p.stock || 0) > 0 ? 1 : 0, q: p.stock, z: vinSize(p.name), y: vinYear(p.name), u: location.origin + url };
    vinMapFields(p, rec);
    if (VIN_NOT.test(p.name) && !rec.g) continue;
    if (!known.has(rec.i) && window.VIN_DETAILS !== false) {
      try {
        const d = await getJ(url); const r = d.response || d;
        if (k === 1) vinLog('produkt-felter: ' + Object.keys(r).join(',').slice(0, 900));
        vinMapFields(r, rec);
        for (const v of Object.values(r)) if (v && typeof v === 'object' && !Array.isArray(v) && v.label && v.value != null) vinMapFields({ [v.label]: v.value }, rec); // {label, value}-felter
        for (const v of [].concat(r.attributes || r.specifications || r.properties || [])) if (v && (v.name || v.label)) vinMapFields({ [v.name || v.label]: v.value ?? v.values }, rec);
        rec.tn = rec.tn || vinText(r.description || r.longDescription || r.shortDescription);
        const sc = vinScoreText([r.reviews, r.awards, r.ratings, r.description].map(x => typeof x === 'string' ? x : JSON.stringify(x || '')).join(' ')); if (sc.length) rec.sc = sc;
      } catch (e) { vinLog('side fejlede: ' + url); }
    }
    vinAdd(rec);
  }
};
vinStart('hjhansen');
