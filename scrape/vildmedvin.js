// VildMedVin – køres på https://www.vildmedvin.dk. Storefronten (Vue Storefront) bruger sit eget katalog-API
// (/api/catalog/vue_storefront_magento_1/…), som vi bladrer igennem side for side (alle synlige, aktive produkter).
// Attributter (land, region, drue, årgang …) er option-id'er, som oversættes via katalogets attributliste.
// Aktuelle priser hentes fra /api/product/prices (normalpris eller tilbudspris i gyldig periode; medlemspriser bruges ikke).
window.vinRun = async function () {
  const V = window.__vin;
  const api = '/api/catalog/vue_storefront_magento_1/';
  const post = (u, body) => vinJSON(api + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  // Attributter og deres valgmuligheder
  const attrs = {}; let from = 0;
  for (; from < 3000; from += 200) {
    const a = await post('attribute/_search?from=' + from + '&size=200', { query: { match_all: {} } });
    const hits = (a.hits && a.hits.hits) || []; if (!hits.length) break;
    for (const h of hits) { const s = h._source; attrs[s.attribute_code] = { label: s.frontend_label || s.default_frontend_label || s.attribute_code, opts: Object.fromEntries((s.options || []).map(o => [String(o.value), o.label])) }; }
  }
  vinLog('attributter: ' + Object.keys(attrs).length);
  const label = (code, v) => { const a = attrs[code]; if (!a) return v; return [].concat(v).map(x => a.opts[String(x)] ?? x).join(', '); };
  // Kategorier: find id'er for vin (navne med vin/champagne/portvin …), så spiritus og tilbehør springes over
  let wineCats = null;
  try {
    const c = await post('category/_search?from=0&size=500&_source_include=id,name,parent_id,url_path', { query: { match_all: {} } });
    const cats = ((c.hits && c.hits.hits) || []).map(h => h._source);
    wineCats = new Set(cats.filter(x => /vin|champagne|cava|prosecco|crémant|cremant|portvin|sherry|rosé|rose|mousserende|dessert/i.test(x.name) && !/spiritus|whisky|gin|rom|øl|likør|vinglas|tilbehør|gave/i.test(x.name)).map(x => x.id));
    vinLog('vinkategorier: ' + wineCats.size);
  } catch (e) { vinLog('kategorier fejlede'); }
  const items = [];
  const size = 100;
  for (from = 0; from < 20000; from += size) {
    const q = { query: { bool: { filter: [{ terms: { visibility: [2, 3, 4] } }, { terms: { status: [1] } }] } } };
    if (wineCats && wineCats.size) q.query.bool.filter.push({ terms: { category_ids: [...wineCats] } });
    const j = await post('product/_search?from=' + from + '&size=' + size, q);
    const hits = (j.hits && j.hits.hits) || [];
    V.prog = 'katalog ' + (from + hits.length) + '/' + ((j.hits && (j.hits.total.value ?? j.hits.total)) || '?');
    if (!hits.length) break;
    for (const h of hits) items.push(h._source);
    if (from === 0 && hits[0]) vinLog('felter: ' + Object.keys(hits[0]._source).join(',').slice(0, 900));
  }
  // Priser i bidder af 20
  const now = new Date(); const price = {};
  for (let i = 0; i < items.length; i += 20) {
    const chunk = items.slice(i, i + 20);
    V.prog = 'priser ' + i + '/' + items.length;
    let pr; try { pr = await vinJSON('/api/product/prices?skus=' + chunk.map(x => encodeURIComponent(x.sku)).join('%2C') + '&currencyCode=DKK&storeId=1&storeCode=default'); } catch (e) { continue; }
    for (const it of (pr.result && pr.result.items) || []) {
      let p = it.price; const okF = !it.special_from_date || new Date(it.special_from_date) <= now, okT = !it.special_to_date || new Date(it.special_to_date) >= now;
      if (it.special_price > 0 && okF && okT && it.special_price < p) price[it.sku] = { p: it.special_price, pn: p }; else price[it.sku] = { p };
    }
  }
  for (const s of items) {
    const pr = price[s.sku] || (s.final_price || s.price ? { p: s.final_price || s.price } : null);
    if (!pr) continue;
    const fields = {};
    for (const [code, a] of Object.entries(attrs)) if (s[code] != null && s[code] !== '') { fields[code] = label(code, s[code]); fields[a.label] = fields[code]; }
    const rec = vinMapFields(fields, { i: s.sku, n: s.name, p: pr.p, pn: pr.pn, s: s.stock && s.stock.is_in_stock ? 1 : 0, q: s.stock && s.stock.qty, u: location.origin + '/' + (s.url_path || s.url_key) });
    rec.z = rec.z || vinSize(s.name); rec.y = rec.y || vinYear(s.name);
    rec.tn = rec.tn || vinText(s.short_description || s.description);
    rec.cat = (s.category || []).map(c => c.name).filter(Boolean).slice(0, 6).join(' > ') || undefined;
    if (VIN_NOT.test(s.name) && !rec.g && !rec.r) continue;
    vinAdd(rec);
  }
};
vinStart('vildmedvin');
