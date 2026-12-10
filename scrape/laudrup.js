// Laudrup Vin – køres på https://laudrup.dk. Shopify: den offentlige /products.json?limit=250&page=N (alle produkter).
// vendor = producent, product_type = type ("Rødvin", "Hvidvin", "Mousserende vin" …), variants[].price/available/compare_at_price.
// Årgang fra navnet eller fra varenummeret ("4977.2024"). Størrelse fra navnet, ellers fra vægten (Flaskers Shopify-regel).
window.vinRun = async function () {
  const V = window.__vin; const all = [];
  for (let p = 1; p <= 60; p++) {
    let j; try { j = await vinJSON('/products.json?limit=250&page=' + p); } catch (e) { vinLog('side ' + p + ' fejlede'); break; }
    const ps = j.products || []; V.prog = 'side ' + p + ' (' + (all.length + ps.length) + ')';
    all.push(...ps); if (ps.length < 250) break;
  }
  vinLog('katalog: ' + all.length);
  const types = {};
  for (const p of all) {
    const type = (p.product_type || '').replace(/\s*\(.*\)\s*$/, ''); types[type] = (types[type] || 0) + 1;
    if (/spiritus|andet|øl|gin|whisky|rom|likør|gave|tilbehør|glas|smagning|event|kursus|vand|juice/i.test(type) || /smagekasse|gavekort|arrangement/i.test(p.title)) continue;
    for (const v of p.variants || []) {
      const price = +v.price; if (!(price > 0)) continue;
      const nm = p.title + (v.title && v.title !== 'Default Title' ? ' ' + v.title : '');
      let z = vinSize(nm); const kg = (v.grams || 0) / 1000;
      if (!z && kg) z = kg >= 0.95 && kg <= 1.7 ? 75 : kg >= 2.3 && kg <= 3.4 ? 150 : kg >= 0.55 && kg < 0.95 ? 37.5 : null;
      const sy = String(v.sku || '').match(/\.((?:19|20)\d\d)$/);
      const rec = { i: '~' + BigInt(v.id).toString(36), n: nm, b: p.vendor, p: price, pn: +v.compare_at_price > price + 0.01 ? +v.compare_at_price : null, s: v.available ? 1 : 0,
        u: location.origin + '/products/' + p.handle + (p.variants.length > 1 ? '?variant=' + v.id : ''), c: type || null, z, y: vinYear(p.title) || (sy ? +sy[1] : null),
        tn: vinText(p.body_html, 600), cat: (p.tags || []).filter(t => !/^\+18$|enriched/i.test(t)).slice(0, 6).join(' > ') || null };
      if ((p.tags || []).some(t => /økolog|organic/i.test(t))) rec.o = ['oko'];
      const sc = vinScoreText(vinThisVintage(vinText(p.body_html, 8000))); if (sc.length) rec.sc = sc; rec.scv = 1;
      const w = vinWindowText(vinText(p.body_html, 5000)); if (w) rec.dw = w;
      vinAdd(rec);
    }
  }
  vinLog('typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
};
vinStart('laudrup');
