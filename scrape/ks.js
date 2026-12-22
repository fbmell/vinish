// Kjær & Sommerfeldt – køres på https://www.kjaersommerfeldt.dk. Kategorisiden "Alle vine" (c-33792) henter flere varer med
// sidens eget søgekald (samme som knappen "Vis flere"): POST api.kjaersommerfeldt.dk/search/api/search/products?term=*&page=N
// &categoryId=33792 med tomme filtre – 20 varer pr. side. Ingen nøgle. Hver vare har pris (unitPrice, førpris originalUnitPrice,
// tiers), producent (winery/brand), land, område, distrikt, årgang, druer, mad (winePairing), type, lagerstatus og anmeldelser
// (authorName, score, year). Stjerner ("*****") er ikke point og bruges ikke som kritikerscore.
window.vinRun = async function () {
  const V = window.__vin;
  const api = p => 'https://api.kjaersommerfeldt.dk/search/api/search/products?term=*&page=' + p + '&previousPage=' + (p - 1) + '&categoryId=33792&campaignCode=&sortBy=0';
  const body = JSON.stringify({ multipleFilters: [], rangeFilters: [], bitFilters: [], priceFilter: {} });
  const all = new Map(); let total = null, fails = 0, empty = 0;
  for (let page = 1; page <= 400; page++) {
    let j; try { j = await vinJSON(api(page), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit' }); } catch (e) { if (++fails <= 5) { vinLog('side ' + page + ' fejlede – prøver igen'); await vinSleep(4000 * fails); page--; continue; } throw new Error('side ' + page + ' fejlede 5 gange: kataloget er ikke helt (' + all.size + ' af ' + total + ')'); }
    total = j.total ?? total; const rs = j.results || [];
    V.prog = 'side ' + page + ' (' + all.size + '/' + (total || '?') + ')';
    let fresh = 0; for (const p of rs) if (!all.has(p.id)) { all.set(p.id, p); fresh++; }
    if (!rs.length || (total && all.size >= total)) break;
    if (!fresh && ++empty >= 5) break; // rækkefølgen kan skifte undervejs, så én side uden nyt er ikke slutningen
    if (window.VIN_LIMIT && all.size >= window.VIN_LIMIT) break;
  }
  vinLog('katalog: ' + all.size + ' af ' + total);
  if (!window.VIN_LIMIT && total && all.size < total * 0.95) throw new Error('kataloget er ikke helt: ' + all.size + ' af ' + total);
  const types = {}; let tiersSeen = 0;
  for (const p of all.values()) {
    const a = p.attributes || {}; const pr = p.price || {};
    const type = a.itemType || a.productType || ''; types[type] = (types[type] || 0) + 1;
    if (/kildevand|læskedrik|ginger|eau de vie|cider|øl|spiritus|gin|whisky|rom|likør|vand|juice|gave|smagning|smagekasse|glas|tilbehør|delikatesse|chokolade|olie/i.test(type) || /\/smagekasser\//.test(p.url || '')) continue;
    const price = pr.unitPrice && pr.unitPrice.amount; if (!(price > 0)) continue;
    const before = pr.originalUnitPrice && pr.originalUnitPrice.amount;
    const tiers = (pr.tiers || []).map(t => [t.minimumQuantity ?? t.quantity ?? t.minQuantity, (t.unitPrice && t.unitPrice.amount) ?? t.price ?? t.amount]).filter(([q, v]) => q > 1 && v > 0 && v < price - 0.01);
    if ((pr.tiers || []).length && !tiersSeen++) vinLog('tiers-eksempel: ' + JSON.stringify(pr.tiers).slice(0, 300));
    const rec = { im: vinImgOf(p), i: String(p.id), n: p.name, b: a.winery || a.brand, b2: a.brand && a.winery && a.brand !== a.winery ? a.brand : null, p: price, pn: before > price + 0.01 ? before : null, t: tiers,
      s: /instock|lowstock|few/i.test(p.inventoryStatus || '') ? 1 : 0, u: location.origin + p.url, c: type, co: a.originCountry,
      r: [a.originRegion, a.originDistrict].filter(Boolean).join(' > ') || null, y: +a.year || vinYear(p.name), z: vinSize(p.name) || (/magnum/i.test(p.url || '') ? 150 : null),
      g: a.grapes ? [].concat(a.grapes).flatMap(x => String(x).split(/\s*(?:,|\/| og |&)\s*/)).filter(Boolean) : null,
      f: a.winePairing ? [].concat(a.winePairing).join(', ') : null, tn: vinText(p.description || a.salesText, 600),
      mk: a.isColliSaleOnly ? a.unitsPerParcel : null, o: (p.ecologicalBadges || []).map(x => /bio/i.test(JSON.stringify(x)) ? 'bio' : /øko|eco|organic/i.test(JSON.stringify(x)) ? 'oko' : null).filter(Boolean) };
    const sc = [];
    for (const rv of p.reviews || []) { if (/top|liste|list|bedste/i.test(String(rv.score || '')) || VIN_SCORE_LIST.test(String(rv.name || '') + ' ' + String(rv.score || ''))) continue; /* "Top 100" er en plads på en liste, ikke 100 point (Clos Henri hos Suckling) */ const m = String(rv.score || '').match(/(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*(\d{2,3}))?/); if (!m) continue; const v = parseFloat(m[1].replace(',', '.')), of = m[2] ? +m[2] : (v <= 20 ? 20 : 100); if ((of === 100 && v >= 80 && v <= 100) || (of === 20 && v >= 12 && v <= 20)) sc.push([rv.authorName, v, of, null, rv.year ? +rv.year : null]); }
    if (sc.length) rec.sc = sc;
    vinAdd(rec);
  }
  vinLog('typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
};
// Produktsiden for nye varer på lager (ikke i window.VIN_KNOWN): druer, producent m.m. (se vinKsDetail).
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinKsDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinKsDetail = async function (r) {
  // Nuxt-siden har produktets data i det serialiserede state: grapes:[{name:"Grenache"},…], agingPotential:"5-7 år fra høsttidspunktet.", barcode:"8437…"
  const h = await (await vinFetch(r.u)).text();
  const gm = h.match(/grapes:\[(.*?)\],(?:faq|tasteNotes)/);
  if (gm) { const g = [...gm[1].matchAll(/name:"([^"]+)"/g)].map(m => m[1]); if (g.length) r.g = g; }
  const ap = (h.match(/agingPotential:"([^"]{2,120})"/) || [])[1]; if (ap) r.dw = 'Lagring ' + ap;
  const bc = (h.match(/barcode:"(\d{13})"/) || [])[1]; if (bc) r.gtin = bc;
  const am = (h.match(/agingMethod:"([^"]{2,160})"/) || [])[1]; if (am) r.fad = am;
  const st = (h.match(/salesText:"([^"]{10,800})"/) || [])[1]; if (st) r.tn = st.replace(/\\u002F/g, '/').slice(0, 600);
  r.dt = 1; return r;
};
vinStart('ks');
