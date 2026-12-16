// VildMedVin – køres på https://www.vildmedvin.dk. Storefronten (Vue Storefront) har sit eget katalog-API
// (/api/catalog/vue_storefront_magento_1/…). Vi bladrer kategorien "Vine" (id 37, ca. 5.300 varer) igennem, 100 ad gangen.
// Attributter (land, område, underområde, druer, årgang, størrelse, alkohol, type, point_*) er option-id'er, som oversættes
// via katalogets attributliste. Aktuelle priser fra /api/product/prices (normalpris eller tilbudspris i gyldig periode;
// medlemspriser bruges ikke). Producenten står først i navnet ("Pio Cesare, Barolo Ornato 2021").
// Pointtal i beskrivelsen gælder ofte en anden årgang ("98 point James Suckling (Årgang 2016)") – årgangen gemmes med scoren.
window.vinRun = async function () {
  const V = window.__vin;
  const api = '/api/catalog/vue_storefront_magento_1/';
  const post = (u, body) => vinJSON(api + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const attrs = {};
  for (let from = 0; from < 3000; from += 200) {
    const a = await post('attribute/_search?from=' + from + '&size=200', { query: { match_all: {} } });
    const hits = (a.hits && a.hits.hits) || []; if (!hits.length) break;
    for (const h of hits) { const s = h._source; attrs[s.attribute_code] = { label: s.frontend_label || s.default_frontend_label || s.attribute_code, opts: Object.fromEntries((s.options || []).map(o => [String(o.value), o.label])) }; }
  }
  const labs = (code, v) => { const a = attrs[code]; if (!a || v == null || v === '') return []; return [].concat(v).map(x => Array.isArray(x) ? x[0] : x).filter(x => x != null && x !== '').map(x => String(a.opts[String(x)] ?? x).trim()).filter(Boolean); };
  const lab = (code, v) => { const l = labs(code, v); return l.length ? l.join(', ') : null; };
  const LVL = { 'let': 1, 'lav': 1, 'tør': 1, 'tor': 1, 'let-medium': 2, 'lav-medium': 2, 'halvtør': 2, 'medium': 3, 'mellem': 3, 'halvsød': 4, 'medium-fyldig': 4, 'medium-høj': 4, 'fyldig': 5, 'høj': 5, 'sød': 5, 'kraftig': 5 };
  const pointAttrs = Object.keys(attrs).filter(k => /^point_/.test(k));
  vinLog('attributter: ' + Object.keys(attrs).length + ', point: ' + pointAttrs.join(','));
  const SKIPCAT = new Set([53]); // smagekasser
  const items = []; const size = 100; let total = '?';
  for (let from = 0; from < 20000; from += size) {
    const j = await post('product/_search?from=' + from + '&size=' + size + '&sort=id:asc', { query: { bool: { filter: [{ terms: { visibility: [2, 3, 4] } }, { terms: { status: [1] } }, { terms: { category_ids: [37] } }] } } });
    const hits = (j.hits && j.hits.hits) || [];
    total = (j.hits && (j.hits.total.value ?? j.hits.total)) || total;
    V.prog = 'katalog ' + (from + hits.length) + '/' + total;
    if (!hits.length) break;
    for (const h of hits) items.push(h._source);
    if (window.VIN_LIMIT && items.length >= window.VIN_LIMIT) break;
  }
  vinLog('katalog: ' + items.length + ' varer');
  const now = new Date(); const price = {};
  for (let i = 0; i < items.length; i += 20) {
    const chunk = items.slice(i, i + 20);
    V.prog = 'priser ' + i + '/' + items.length;
    let pr; try { pr = await vinJSON('/api/product/prices?skus=' + chunk.map(x => encodeURIComponent(x.sku)).join('%2C') + '&currencyCode=DKK&storeId=1&storeCode=default'); } catch (e) { continue; }
    for (const it of (pr.result && pr.result.items) || []) {
      const p = it.price; const okF = !it.special_from_date || new Date(it.special_from_date) <= now, okT = !it.special_to_date || new Date(it.special_to_date) >= now;
      if (it.special_price > 0 && okF && okT && it.special_price < p - 0.01) price[it.sku] = { p: it.special_price, pn: p, te: it.special_to_date ? String(it.special_to_date).slice(0, 10) : null }; else price[it.sku] = { p };
    }
  }
  const scoreRe = /(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*100\s*)?(?:point|points|pts|p\.)\s*[-–:]?\s*(?:(?:i|fra|af|by|from)\s+)?([A-ZÆØÅ][^(<\n"“”.!?\d]{2,60})(?:\(\s*(?:[Åå]rgang|[Vv]intage)\s*((?:19|20)\d\d)\s*\))?/g;
  let skipped = 0;
  for (const s of items) {
    if ((s.category_ids || []).some(c => SKIPCAT.has(c))) { skipped++; continue; }
    const pr = price[s.sku]; if (!pr) continue;
    const area = lab('wine_area', s.wine_area), sub = lab('sub_area', s.sub_area);
    const grapes = lab('grape', s.grape) || lab('grape_types', s.grape_types) || lab('grape_composition', s.grape_composition);
    const rec = { im: vinImgOf(s), i: s.sku, n: s.name, p: pr.p, pn: pr.pn, te: pr.te, s: s.stock && s.stock.is_in_stock ? 1 : 0, q: s.stock && s.stock.qty > 0 ? Math.round(s.stock.qty) : null,
      u: location.origin + '/' + (s.url_path || s.url_key), c: lab('color', s.color), co: lab('country_code', s.country_code),
      r: [area, sub].filter(Boolean).join(' > ') || null, g: grapes ? grapes.split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean) : null,
      y: vinYear(lab('year', s.year)) || vinYear(s.name), z: vinSize(lab('bottle_size', s.bottle_size)) || vinSize(s.name), a: vinNum(lab('alcohol_percentage', s.alcohol_percentage)),
      tn: vinText(s.short_description || s.description, 600) };
    const nm = String(s.name || ''); if (nm.includes(',')) rec.b = nm.split(',')[0].trim();
    rec.cat = (s.category || []).map(c => c.name).filter(Boolean).slice(0, 6).join(' > ') || null;
    const st = {}; for (const [k, code] of [['krop', 'taste_body'], ['syre', 'taste_acidity'], ['sødme', 'taste_sweetness'], ['tannin', 'taste_tannin']]) { const v = lab(code, s[code]); if (v && LVL[v.toLowerCase()]) st[k] = [LVL[v.toLowerCase()], 5]; }
    if (Object.keys(st).length) rec.st = st;
    const fl = labs('flavors', s.flavors); if (fl.length) rec.ar = fl;
    const sv = labs('serving_tips', s.serving_tips); if (sv.length) rec.f = sv.join(', ');
    const stor = lab('storage', s.storage); if (stor && /\d/.test(stor)) rec.dw = 'Lagring ' + stor.replace(/\s*[;,]\s*/, '-') + ' år';
    if (/økolog/i.test(lab('dyrkning', s.dyrkning) || '')) rec.o = ['oko']; if (/biodynam/i.test(lab('dyrkning', s.dyrkning) || '')) rec.o = ['oko', 'bio'];
    if ((s.category || []).some(c => /økolog/i.test(c.name))) rec.o = ['oko'];
    if ((s.category || []).some(c => /biodynam/i.test(c.name))) rec.o = ['oko', 'bio'];
    // scorer: attributter (point_wine_spectator …) + "N point Kritiker (Årgang Y)" i beskrivelsen
    const sc = [];
    const ext = {}; for (const o of [].concat(s.external_reviews || [])) for (const [code, x] of Object.entries(o || {})) if (x && x.points != null && !x.isStars) { ext[code] = 1; const of = x.maxScore || 100; if ((of === 100 && x.points >= 50) || of === 20) sc.push([attrs[code] ? attrs[code].label.replace(/\s*point\s*$/i, '') : code.replace(/^point_/, '').replace(/_/g, ' '), +x.points, of, null, vinYear(x.year)]); }
    for (const k of pointAttrs) { if (ext[k]) continue; const v = vinNum(lab(k, s[k])); if (v && v >= 50 && v <= 100) sc.push([attrs[k].label.replace(/\s*point\s*$/i, ''), v, 100]); }
    const desc = String(s.description || '');
    for (const para of desc.split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>/i)) {
      const t = vinText(para, 3000) || ''; let m; scoreRe.lastIndex = 0; const here = [];
      while ((m = scoreRe.exec(t))) { const v = parseFloat(m[1].replace(',', '.')); if (v < 80 || v > 100) continue; here.push([m[2].replace(/[\s,–-]+$/, '').trim(), v, 100, null, m[3] ? +m[3] : null]); }
      sc.push(...here);
      const w = here.length ? vinCriticWindow(t.replace(/better after/ig, 'best after')) : null;
      if (w) (rec.dwc = rec.dwc || []).push([w[0], w[1], here[0][0], here[0][4]]);
    }
    if (sc.length) rec.sc = sc;
    const w = vinWindowText(vinText(desc, 5000)); if (w && !/point|drink|best/i.test(w) && !rec.dw) rec.dw = w;
    // druer nævnt i den fulde beskrivelse (kun sætninger om druerne), når katalogets drueattribut er tom – assemble læser dem
    if (!rec.g) { const gs = (vinText(desc, 8000) || '').split(/(?<=[.!?])\s+/).filter(x => /drue|lavet (på|af)|\d\s*%|blend|cuvée af|grape|består af/i.test(x) && !/point|alkohol/i.test(x)).slice(0, 3).join(' '); if (gs) rec.gs = gs.slice(0, 500); }
    vinAdd(rec);
  }
  vinLog('smagekasser sprunget over: ' + skipped);
};
vinStart('vildmedvin');
