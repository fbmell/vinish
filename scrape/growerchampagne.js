// Grower Champagne – køres på https://growerchampagne.dk. WooCommerce' offentlige butiks-API (/wp-json/wc/store/v1/products, 100 pr. side).
// Kun champagne. Producenten er en underkategori af "Producenter" (kategoritræet fra /products/categories); varer uden producent
// (smagekasser, adventskalender, firmagaver, tilbehør) springes over. Ingen attributter; priser i øre.
window.vinRun = async function () {
  const V = window.__vin; let pages = 1; const all = [];
  let cats = []; try { cats = await (await vinFetch('/wp-json/wc/store/v1/products/categories?per_page=100')).json(); } catch (e) { vinLog('kategorier fejlede'); }
  const byId = {}; cats.forEach(c => byId[c.id] = c);
  const parentName = id => { const c = byId[id]; return c && byId[c.parent] ? vinText(byId[c.parent].name, 80) : null; };
  for (let p = 1; p <= pages && p <= 20; p++) {
    let r, j; try { r = await vinFetch('/wp-json/wc/store/v1/products?per_page=100&page=' + p); j = await r.json(); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    pages = +r.headers.get('x-wp-totalpages') || pages; V.prog = 'side ' + p + '/' + pages; all.push(...j);
  }
  vinLog('katalog: ' + all.length);
  for (const p of all) {
    const pc = p.categories || [];
    const prod = pc.find(c => parentName(c.id) === 'Producenter'); if (!prod) continue;
    const area = pc.find(c => parentName(c.id) === 'Områder');
    const nm = vinText(p.name, 200); if (/kasse|favoritter|gavekort|kalender|smagning|glas\b|\d\s*(?:flasker|fl\.)/i.test(nm)) continue; // Julekassen, Valuekassen - 3 flasker, Trilogie (3 flasker)
    const mu = 10 ** ((p.prices && p.prices.currency_minor_unit) ?? 2);
    const price = +p.prices.price / mu, reg = +p.prices.regular_price / mu; if (!(price > 0)) continue;
    const desc = vinText(p.description, 6000) || '';
    const rec = { im: vinImgOf(p.images), i: String(p.id), n: nm, b: vinText(prod.name, 120), p: price, pn: reg > price + 0.01 ? reg : null, s: p.is_in_stock ? 1 : 0, u: p.permalink,
      c: 'Mousserende', co: 'Frankrig', r: area ? 'Champagne, ' + vinText(area.name, 80) : 'Champagne',
      y: vinYear(nm), z: vinSize(nm) || 75, tn: vinText(p.short_description, 600) || desc.slice(0, 600), cat: pc.map(c => vinText(c.name, 80)).join(' > ') || null };
    const g = []; const gt = desc.toLowerCase();
    if (/chardonnay/.test(gt)) g.push('Chardonnay'); if (/pinot noir/.test(gt)) g.push('Pinot Noir'); if (/meunier/.test(gt)) g.push('Pinot Meunier');
    if (g.length) rec.g = g;
    if (/økolog|biodynam|organic/i.test(desc + ' ' + nm)) rec.o = ['oko'];
    const w = vinWindowText(desc); if (w) rec.dw = w;
    const al = desc.match(/(\d{1,2}(?:[.,]\d)?)\s*%\s*(?:alkohol|vol)/i); if (al) rec.a = vinNum(al[1]);
    const sc = vinScoreText(vinThisVintage(desc)); if (sc.length) rec.sc = sc; rec.scv = 1;
    rec.dt = 1; vinAdd(rec);
  }
};
vinStart('growerchampagne');
