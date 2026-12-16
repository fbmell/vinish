// Lieu-dit – køres på https://lieu-dit.dk. Naturvin (økologisk/biodynamisk), ca. 650 vine. WooCommerce' offentlige butiks-API
// (/wp-json/wc/store/v1/products, 100 pr. side), som butikkens egne blokke bruger. Priser i øre. Attributter: Drue, Land, Område,
// Producent, Produkttype, Årgang, Indhold ("0.75 l"). Navne er "2025 Chablis – Arnaud Combier – ØKO 750 ml". Ingen produktsider nødvendige.
window.vinRun = async function () {
  const V = window.__vin; let pages = 1; const all = [];
  for (let p = 1; p <= pages && p <= 60; p++) {
    let r, j; try { r = await vinFetch('/wp-json/wc/store/v1/products?per_page=100&page=' + p); j = await r.json(); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    if (!Array.isArray(j) || !j.length) break;
    pages = Math.max(pages, +r.headers.get('x-wp-totalpages') || 0, j.length === 100 ? p + 1 : p); V.prog = 'side ' + p + ' (' + (all.length + j.length) + ')';
    all.push(...j);
  }
  vinLog('katalog: ' + all.length);
  const types = {};
  for (const p of all) {
    const at = {}; for (const a of p.attributes || []) at[a.name] = (a.terms || []).map(t => vinText(t.name, 80)).filter(Boolean);
    const type = (at['Produkttype'] || []).join('/'); types[type] = (types[type] || 0) + 1;
    const nm0 = vinText(p.name, 200) || '';
    if (/spiritus|øl|cider|glas|tilbehør|gavekort/i.test(type) || /smagekasse|kasse med|smagning|gavekort|vinglas/i.test(nm0)) continue;
    const mu = 10 ** ((p.prices && p.prices.currency_minor_unit) ?? 2);
    const price = +p.prices.price / mu, reg = +p.prices.regular_price / mu; if (!(price > 0)) continue;
    // "2025 Chablis – Arnaud Combier – ØKO 750 ml": årgang forrest, producent i midten (står også som attribut)
    const parts = nm0.split(/\s+[–-]\s+/); const prod = (at['Producent'] || [])[0] || (parts.length >= 3 ? parts[1] : null);
    const lit = parseFloat(String((at['Indhold'] || [])[0] || '').replace(',', '.'));
    const rec = { im: vinImgOf(p.images), i: String(p.sku || p.id), n: nm0, b: prod, p: price, pn: reg > price + 0.01 ? reg : null, s: p.is_in_stock ? 1 : 0, u: p.permalink,
      c: type || null, co: (at['Land'] || [])[0] || null, r: (at['Område'] || []).join(' > ') || null, g: at['Drue'] && at['Drue'].length ? at['Drue'] : null,
      y: vinYear((at['Årgang'] || [])[0] || '') || vinYear(nm0), z: lit > 0.05 && lit < 20 ? Math.round(lit * 1000) / 10 : vinSize(nm0),
      tn: [vinText(p.description, 600), vinText(p.short_description, 600)].find(t => t && t.length >= 60 && !/^(https?:|næringsindhold|indeholder)/i.test(t)) || null, cat: (p.categories || []).map(c => c.name).join(' > ') || null };
    const cats = (p.categories || []).map(c => c.name).join(' ') + ' ' + nm0;
    if (/øko|organic/i.test(cats)) rec.o = ['oko']; if (/biodyn/i.test(cats)) rec.o = (rec.o || []).concat('bio'); if (/naturvin|natural/i.test(cats)) rec.o = (rec.o || []).concat('natur');
    const sc = vinScoreText(vinThisVintage(vinText(p.description, 8000))); if (sc.length) rec.sc = sc; rec.scv = 1;
    const w = vinWindowText(vinText(p.description, 5000)); if (w) rec.dw = w;
    rec.dt = 1; vinAdd(rec);
  }
  vinLog('typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => (k || '?') + ' ' + v).join(', '));
};
vinStart('lieudit');
