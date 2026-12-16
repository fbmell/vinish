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
  // Mængdepris og land|region|drue står kun på kollektionssidernes kort ("Fra 60,00 kr. / Spar 60% ved køb af 6 stk")
  const card = {};
  for (let p = 1; p <= 60; p++) {
    let d; try { d = await vinDoc('/collections/all?page=' + p); } catch (e) { vinLog('kollektion ' + p + ' fejlede'); break; }
    const cs = [...d.querySelectorAll('product-card[product-handle]')]; V.prog = 'kollektion ' + p + ' (' + Object.keys(card).length + ')';
    let fresh = 0;
    for (const c of cs) {
      const hd = c.getAttribute('product-handle'); if (card[hd]) continue; fresh++;
      const t = c.textContent.replace(/\s+/g, ' ');
      const m = t.match(/Fra\s*(\d{1,3}(?:\.\d{3})*,\d{2})\s*kr\.?[^]*?ved køb af\s*(\d+)\s*stk/i);
      const leaf = [...c.querySelectorAll('*')].find(e => !e.children.length && /\S\|\S/.test(e.textContent));
      card[hd] = { t: m ? [+m[2], vinNum(m[1])] : null, o: leaf ? leaf.textContent.trim().split('|').map(x => x.trim()) : null };
    }
    if (!cs.length || !fresh) break;
  }
  vinLog('kort: ' + Object.keys(card).length + ', med mængdepris: ' + Object.values(card).filter(x => x.t).length);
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
      const rec = { im: vinImgOf(v.featured_image) || vinImgOf(p.images), i: '~' + BigInt(v.id).toString(36), n: nm, b: p.vendor, p: price, pn: +v.compare_at_price > price + 0.01 ? +v.compare_at_price : null, s: v.available ? 1 : 0,
        u: location.origin + '/products/' + p.handle + (p.variants.length > 1 ? '?variant=' + v.id : ''), c: type || null, z, y: vinYear(p.title) || (sy ? +sy[1] : null),
        tn: vinText(p.body_html, 600), cat: (p.tags || []).filter(t => !/^\+18$|enriched/i.test(t)).slice(0, 6).join(' > ') || null };
      if ((p.tags || []).some(t => /økolog|organic/i.test(t))) rec.o = ['oko'];
      const cd = card[p.handle];
      if (cd && cd.t && cd.t[0] > 1 && cd.t[1] < price - 0.01) rec.t = [cd.t];
      if (cd && cd.o) { rec.co = cd.o[0] || null; if (cd.o[1]) rec.r = cd.o[1]; if (cd.o[2] && !/^nv$/i.test(cd.o[2])) rec.g = cd.o[2].split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean); }
      const sc = vinScoreText(vinThisVintage(vinText(p.body_html, 8000))); if (sc.length) rec.sc = sc; rec.scv = 1;
      const w = vinWindowText(vinText(p.body_html, 5000)); if (w) rec.dw = w;
      vinAdd(rec);
    }
  }
  vinLog('typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
};
// Produktsiden for nye varer på lager (ikke i window.VIN_KNOWN): druer, producent m.m. (se vinLaudrupDetail).
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinLaudrupDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinLaudrupDetail = async function (r) {
  // Shopify-temaet: badges (Land, Område, Drue) og kort (Årgang, Primær Drue, Vin stil, Alkohol procent); druer med procenter i beskrivelsen.
  const d = await vinDoc(r.u); const F = {};
  d.querySelectorAll('.product-badge-text-wrap').forEach(w => { const l = w.querySelector('.product-badge-label'), v = w.querySelector('.product-badge-value'); if (l && v) F[l.textContent.trim()] = v.textContent.replace(/\s+/g, ' ').trim(); });
  d.querySelectorAll('.benefits__card-heading').forEach(e => { const l = e.textContent.trim(); const v = (e.nextElementSibling || {}).textContent; if (l && v) F[l] = F[l] || v.replace(/\s+/g, ' ').trim(); });
  if (F['Land']) r.co = F['Land']; if (F['Område']) r.r = F['Område'];
  if (/^(19|20)\d\d/.test(F['Årgang'] || '')) r.y = +F['Årgang'].slice(0, 4);
  if (F['Alkohol procent']) r.a = vinNum(F['Alkohol procent']);
  const desc = vinText((d.querySelector('.product__description, .rte, [class*="description"]') || {}).innerHTML || '', 3000) || '';
  const pct = [...desc.matchAll(/(\d{1,3})\s*%\s*([A-ZÆØÅ][A-Za-zÀ-ÿ' -]{2,25}?)(?=\s*(?:,|og|and|\.|\)|$))/g)].map(m => m[2].trim()).filter(x => !/alkohol|egetræ|fad|ny|nye/i.test(x));
  const g = pct.length ? pct : [F['Drue'] || F['Primær Drue']].filter(Boolean).flatMap(x => x.split(/\s*\/\s*/).slice(0, 1));
  if (g.length) r.g = g;
  if (F['Vin stil']) r.sw = F['Vin stil'];
  r.dt = 1; return r;
};
vinStart('laudrup');
