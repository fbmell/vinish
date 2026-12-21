// H.J. Hansen Vin – køres på https://www.hjhansen-vin.dk. Kategorisiderne leveres som JSON, når man beder om det
// (Accept: application/json): /roedvin?pageSize=200&page=N → response.products + pagingInformation. Hvert produkt har
// priser med mængdetrin (prices[].fromQuantity; priceType "Offer" med listPrice og expiresAt), kritikerscorer
// (reviews: source, score, maxScore), lager, producent (brand) og smagskommentar. Adressen giver type/land/område.
// Nye varer (ikke i window.VIN_KNOWN) får detaljer fra produktsiden som JSON: specifications (Producent, Land, Område,
// Underområde, Klassifikation, Type, Druesammensætning, Serveringsforslag, Alkohol, Flaskestørrelse, Dyrkningsmetode) og
// anmeldelsernes citater, hvor kritikerens drikkevindue ("Best from 2026 through 2042") læses – citaterne gemmes ikke.
window.VIN_STICKY_EXTRA = ['c', 'co', 'r']; // listen kender kun type/land/region som URL-slugs ("new-zealand"); produktsidens værdier vinder
window.vinRun = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const getJ = u => vinJSON(u, { headers: { Accept: 'application/json' } });
  const CATS = window.VIN_CATS || ['roedvin', 'hvidvin', 'rosevin', 'champagne', 'mousserende', 'dessertvin', 'andre-vintyper'];
  const found = new Map();
  for (const cat of CATS) {
    let last = 1;
    for (let page = 1; page <= last && page <= 40; page++) {
      let j; try { j = await getJ('/' + cat + '?pageSize=200&page=' + page); } catch (e) { vinLog(cat + ' side ' + page + ' fejlede'); break; }
      const r = j.response || {}; const pi = r.pagingInformation || {};
      last = Math.ceil((pi.totalNumberOfItems || 0) / 200) || 1;
      V.prog = cat + ' ' + page + '/' + last + ' (' + found.size + ' varer)';
      for (const p of r.products || []) if (!found.has(p.id)) found.set(p.id, Object.assign(p, { _cat: (r.categoryViewModel && r.categoryViewModel.name) || cat }));
    }
  }
  vinLog('katalog: ' + found.size + ' varer');
  const items = [];
  for (const p of found.values()) {
    if (p.discontinued) continue;
    const prices = (p.prices || []).slice().sort((a, b) => a.fromQuantity - b.fromQuantity);
    if (!prices.length) continue;
    const base = prices[0];
    const seg = String(p.url || '').split('/').filter(Boolean);
    const rec = { im: vinImgOf(p), i: String(p.id), n: p.name, b: p.brand, p: base.price, pn: base.listPrice > base.price + 0.01 ? base.listPrice : null,
      te: base.priceType === 'Offer' && base.expiresAt ? String(base.expiresAt).slice(0, 10) : null,
      t: prices.filter(x => x.fromQuantity > 1 && x.price < base.price - 0.01).map(x => [x.fromQuantity, x.price]),
      s: (p.stock || 0) > 0 ? 1 : 0, q: p.showStockValue ? p.stock : null, z: vinSize(p.name), y: vinYear(p.name), u: location.origin + p.url,
      c: p._cat, cat: seg.slice(0, -1).join(' > '), tn: vinText([p.tasteDescription, vinText(p.shortDescription)].filter(Boolean).join(' '), 600) };
    if (seg.length >= 3) { rec.co = seg[1]; rec.r = seg.slice(2, -1).join(' > ') || null; }
    if ((p.textSplashes || []).some(x => x && (x.systemName === 'PrePay' || /primeur|forsalg/i.test(x.displayName || '')))) rec.ep = 1; // "En Primeur | Forsalg": betales nu, leveres om 1–2 år
    const sc = (p.reviews || []).filter(x => x && x.score != null && !x.showScoreAsStars).map(x => [x.source, x.score, x.maxScore || 100]);
    if (sc.length) rec.sc = sc;
    items.push(rec);
  }
  const todo = window.VIN_DETAILS === false ? [] : items.filter(r => !known.has(r.i)).slice(0, window.VIN_LIMIT || 1e9);
  vinLog('vine: ' + items.length + ', detaljer hentes for ' + todo.length);
  const specNames = {};
  await vinPool(todo, 3, async rec => {
    const d = await getJ(new URL(rec.u).pathname); const r = d.response || {};
    rec.dt = 1; // detaljer hentet
    const sp = {}; for (const x of (r.specifications && r.specifications.value) || []) if (x && x.displayName) { sp[x.displayName] = String(x.value == null ? '' : x.value).trim(); specNames[x.displayName] = 1; }
    if (sp['Producent']) rec.b = sp['Producent'];
    if (sp['Land']) rec.co = sp['Land'];
    const reg = [sp['Område'], sp['Underområde']].filter(Boolean).join(' > '); if (reg) rec.r = reg;
    if (sp['Klassifikation']) rec.cl = sp['Klassifikation'];
    if (sp['Type']) rec.c = sp['Type'];
    if (sp['Druesammensætning']) rec.g = sp['Druesammensætning'].split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean);
    else if (r.primaryGrape && r.primaryGrape.value) rec.g = [r.primaryGrape.value];
    if (sp['Serveringsforslag']) rec.f = sp['Serveringsforslag'];
    if (sp['Alkohol']) rec.a = vinNum(sp['Alkohol']);
    if (sp['Flaskestørrelse']) rec.z = vinSize(sp['Flaskestørrelse']) || rec.z;
    if (/økolog|organic/i.test(sp['Dyrkningsmetode'] || '')) rec.o = ['oko']; if (/biodynam/i.test(sp['Dyrkningsmetode'] || '')) rec.o = ['oko', 'bio'];
    if (sp['Restsukker']) rec.rs = vinNum(sp['Restsukker']);
    const revs = (r.reviews && r.reviews.value) || [];
    const sc = revs.filter(x => x && x.score != null && !x.showScoreAsStars).map(x => [x.source, x.score, x.maxScore || 100]); if (sc.length) rec.sc = sc;
    const dwc = []; for (const x of revs) { const w = vinCriticWindow([x.quotation, x.summary].filter(Boolean).join(' ')); if (w) dwc.push([w[0], w[1], x.source]); }
    if (dwc.length) rec.dwc = dwc;
    const desc = vinText(r.description && r.description.value, 5000); const w = vinWindowText(desc); if (w) rec.dw = w;
    if (!rec.tn || rec.tn.length < 80) rec.tn = vinText([rec.tn, desc].filter(Boolean).join(' '), 600);
  }, 'detaljer');
  vinLog('specifikationer: ' + Object.keys(specNames).join(','));
  for (const rec of items) vinAdd(rec);
};
vinStart('hjhansen');
