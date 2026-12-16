// Vinstorm – køres på https://vinstorm.dk. WooCommerce' offentlige butiks-API (/wp-json/wc/store/v1/products, 100 pr. side).
// Attributter: Drue, Producent, Land, Område. Type = kategorien (Rødvin, Hvidvin, Rosevin, Bobler, Dessertvin). Priser i øre.
// Mængderabat står kun på kategorisiden /vare-kategori/maengderabat/ ("Pr. fl. v/6 stk. 95,00 kr.").
window.vinRun = async function () {
  const V = window.__vin; let pages = 1; const all = [];
  for (let p = 1; p <= pages && p <= 50; p++) {
    let r, j; try { r = await vinFetch('/wp-json/wc/store/v1/products?per_page=100&page=' + p); j = await r.json(); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    pages = +r.headers.get('x-wp-totalpages') || pages; V.prog = 'side ' + p + '/' + pages; all.push(...j);
  }
  vinLog('katalog: ' + all.length);
  // mængderabat: produktlink → [antal, pris]
  const tier = {};
  for (let p = 1; p <= 10; p++) {
    let d; try { d = await vinDoc('/vare-kategori/maengderabat/' + (p > 1 ? 'page/' + p + '/' : '')); } catch (e) { break; }
    const L = [...d.querySelectorAll('li.product, .product')].filter(e => e.querySelector('a[href*="/vare/"]')); if (!L.length) break;
    for (const e of L) { const a = e.querySelector('a[href*="/vare/"]'); const m = e.textContent.replace(/\s+/g, ' ').match(/v\/\s*(\d+)\s*stk\.?\s*([\d.]+,\d{2})/i); if (a && m) tier[a.href.replace(/\/$/, '')] = [+m[1], vinNum(m[2])]; }
    if (!d.querySelector('a.next, .next.page-numbers')) break;
  }
  vinLog('mængderabat: ' + Object.keys(tier).length);
  for (const p of all) {
    const cats = (p.categories || []).map(c => c.name);
    if (cats.some(c => /smagekasse|gaveæske|gavekort/i.test(c)) || /smagekasse|gavekort|smagning/i.test(p.name)) continue;
    const at = {}; for (const a of p.attributes || []) at[a.name] = (a.terms || []).map(t => vinText(t.name, 200)).join(', ');
    const mu = 10 ** ((p.prices && p.prices.currency_minor_unit) ?? 2);
    const price = +p.prices.price / mu, reg = +p.prices.regular_price / mu; if (!(price > 0)) continue;
    const nm = vinText(p.name, 200);
    const type = cats.find(c => /rødvin|hvidvin|rosevin|rosé|bobler|mousserende|dessertvin|portvin/i.test(c)) || null;
    const rec = { im: vinImgOf(p.images), i: String(p.id), n: nm, b: at['Producent'] || null, p: price, pn: reg > price + 0.01 ? reg : null, s: p.is_in_stock ? 1 : 0, u: p.permalink,
      c: type === 'Bobler' ? 'Mousserende' : type, co: at['Land'] || null, r: at['Område'] || null,
      g: at['Drue'] ? at['Drue'].split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean) : null,
      y: vinYear(nm), z: vinSize(nm) || 75, tn: vinText(p.short_description || p.description, 600), cat: cats.join(' > ') || null };
    if (cats.some(c => /organisk|biodynamisk/i.test(c)) || /organic|øko|bio\b/i.test(nm)) rec.o = ['oko'];
    const tt = tier[(p.permalink || '').replace(/\/$/, '')]; if (tt && tt[1] < price - 0.01) rec.t = [tt];
    const desc = vinText(p.description, 6000) || ''; const w = vinWindowText(desc); if (w) rec.dw = w;
    const al = desc.match(/(\d{1,2}(?:[.,]\d)?)\s*%\s*alkohol/i); if (al) rec.a = vinNum(al[1]);
    const sc = vinScoreText(vinThisVintage(desc)); if (sc.length) rec.sc = sc; rec.scv = 1;
    rec.dt = 1; vinAdd(rec);
  }
};
vinStart('vinstorm');
