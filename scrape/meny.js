// MENY Vin – køres på https://shop.meny.dk. Samme Dynamicweb-platform som Philipson: sidens eget søgefeed
// (Default.aspx?Search=&ID=6301&…&feed=true&feedtype=productListOnly) giver hele kataloget ved tom søgning (ca. 1.000 varer, 200 pr. side).
// Feedet har felterne direkte: producerName, type, area, country, year, bottleSizeCl, primaryGrape/secondaryGrape, isPrimeur,
// oneUnitPrice (enkeltpris) og volumeUnitPrice (pris pr. flaske ved startingQuantity/kolli, typisk 6), ExpertRatings (kritikerscorer),
// recommendedFor (mad) og longDescription. Fast sortering (flaskestørrelse, pris), så siderne ikke overlapper.
window.vinRun = async function () {
  const V = window.__vin;
  const feed = page => '/Default.aspx?Search=&ID=6301&DefaultSortValues=SpBottleSizePriority,SpCalculatedPrice&DefaultSortDirections=ASC,ASC&SortBy=SpBottleSizePriority,SpCalculatedPrice&SortOrder=ASC,ASC&DoNotShowVariantsAsSingleProducts=True&feed=true&redirect=false&feedtype=productListOnly&PageSize=200&PageNum=' + page;
  const all = new Map(); let pages = 1, total = null;
  for (let page = 1; page <= pages && page <= 30; page++) {
    let j; try { j = await vinJSON(feed(page)); } catch (e) { vinLog('feed-side ' + page + ' fejlede'); continue; }
    pages = +j[0].totalPages || pages; total = parseInt(j[0].header) || total; V.prog = 'katalog ' + page + '/' + pages;
    for (const c of j[0].ProductsContainer || []) for (const p of c.Product || []) all.set(p.productId, p);
  }
  vinLog('katalog: ' + all.size + ' af ' + total + ' varer');
  const types = {};
  for (const [pid, p] of all) {
    const type = p.type || '';
    types[type] = (types[type] || 0) + 1;
    if (!/vin|champagne|cava|prosecco|mousserende|crémant|cremant|port|sherry|madeira|rosé|rose|hedvin/i.test(type) || /spiritus|øl|cider|alkoholfri|tilbehør|glas|gave|smagning|smagekasse|event/i.test(type)) continue;
    const one = +p.oneUnitPrice || +p.priceDouble; if (!(one > 0)) continue;
    const vol = +p.volumeUnitPrice; const n = +p.startingQuantity || +p.kolli || 6;
    const sc = (p.ExpertRatings || []).map(e => [String(e.name || '').trim(), vinNum(e.text || e.percentage), 100]).filter(x => x[0] && x[1] >= 80 && x[1] <= 100);
    const rec = {
      im: vinImgOf(p), i: String(pid), n: p.name, b: p.producerName, p: one, t: vol > 0 && vol < one - 0.01 && n > 1 ? [[n, vol]] : null,
      s: !p.outOfStock && p.availableForPurchase !== false && +(p.stockLevel || 0) > 0 ? 1 : 0, q: +(p.stockLevel || 0) || null,
      z: +p.bottleSizeCl || vinSize(p.postQuantityDescription || p.name), y: +p.year || vinYear(p.combinedName || p.name), c: type, co: p.country,
      r: p.area || null, g: [p.primaryGrape, p.secondaryGrape].filter(Boolean), f: p.recommendedFor ? String(p.recommendedFor).split(/,\s*/) : null,
      u: 'https://shop.meny.dk' + p.link, sc: sc.length ? sc : null, ep: p.isPrimeur ? 1 : null, dt: 1,
      tn: vinText(p.longDescription || p.description, 600)
    };
    const w = vinWindowText(vinText(p.longDescription, 5000)); if (w) rec.dw = w;
    vinAdd(rec);
  }
  vinLog('typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
};
vinStart('meny');
