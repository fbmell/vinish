// Vinoble – køres på https://vinoble.dk. WooCommerce' offentlige butiks-API (/wp-json/wc/store/v1/products, 100 pr. side), som
// butikkens egne blokke bruger. Priser i øre (currency_minor_unit). Navne er "CUVÉE, Producent" (fx "MEURSAULT LES GENEVRIERES ØKO,
// Domaine Remi Jobard"). Attributter: Størrelse (cl), Lande, Distrikt, Produktgruppe (type), Drue sort, Anbefales til, evt. Årgang.
window.vinRun = async function () {
  const V = window.__vin; let pages = 1; const all = [];
  for (let p = 1; p <= pages && p <= 100; p++) {
    let r, j; try { r = await vinFetch('/wp-json/wc/store/v1/products?per_page=100&page=' + p); j = await r.json(); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    pages = +r.headers.get('x-wp-totalpages') || pages; V.prog = 'side ' + p + '/' + pages;
    all.push(...j);
  }
  vinLog('katalog: ' + all.length);
  const keys = {};
  for (const p of all) {
    const at = {}; for (const a of p.attributes || []) { at[a.name] = (a.terms || []).map(t => t.name).join(', '); keys[a.name] = 1; }
    const group = at['Produktgruppe'] || (p.categories || []).map(c => c.name).join(' ');
    if (/spiritus|whisky|gin|rom|cognac|likør|øl|vand|olie|eddike|delikatesse|glas|gave|smagning|kursus|smagekasse|tilbehør|chokolade/i.test(group + ' ' + (at['Produktkategori'] || ''))) continue;
    const mu = 10 ** ((p.prices && p.prices.currency_minor_unit) ?? 2);
    const price = +p.prices.price / mu, reg = +p.prices.regular_price / mu;
    if (!(price > 0)) continue;
    const nm = vinText(p.name, 200);
    const ci = nm.lastIndexOf(',');
    const rec = { im: vinImgOf(p.images), i: String(p.id), n: nm, b: ci > 0 ? nm.slice(ci + 1).trim() : null, p: price, pn: reg > price + 0.01 ? reg : null, s: p.is_in_stock ? 1 : 0,
      q: (p.stock_availability && +((p.stock_availability.text || '').match(/\d+/) || [])[0]) || null, u: p.permalink,
      c: at['Produktgruppe'] || null, co: at['Lande'] || at['Land'] || null, r: [at['Region'], at['Distrikt']].filter(Boolean).join(' > ') || null,
      g: at['Drue sort'] ? at['Drue sort'].split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean) : null, f: at['Anbefales til'] ? at['Anbefales til'].replace(/\//g, ', ') : null,
      y: vinYear(at['Årgang'] || '') || vinYear(nm), z: vinSize(at['Størrelse'] ? at['Størrelse'] + ' cl' : nm) || vinSize(nm),
      tn: vinText(p.short_description || p.description, 600), cat: (p.categories || []).map(c => c.name).join(' > ') || null };
    if (/øko|organic/i.test(nm)) rec.o = ['oko'];
    const w = vinWindowText(vinText(p.description, 5000)); if (w) rec.dw = w;
    const sc = vinScoreText(vinThisVintage(vinText(p.description, 8000))); if (sc.length) rec.sc = sc; rec.scv = 1;
    vinAdd(rec);
  }
  vinLog('attributter: ' + Object.keys(keys).join(','));
};
// Årgangen står kun på produktsiden ("Årgang 2023" i varefakta) – ikke i butikkens JSON. Hentes for nye varer på lager.
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinVinobleDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinVinobleDetail = async function (r) {
  const d = await vinDoc(r.u); const t = (d.body.textContent || '').replace(/\s+/g, ' ');
  const y = t.match(/Årgang\s*((?:19|20)\d\d)\b/); if (y) r.y = +y[1];
  const k = t.match(/Kolli\s*(?:á|a|à)\s*(\d+)\s*stk/i); if (k && /kun hele kolli|sælges i kolli|pr\.? kolli/i.test(t)) r.mk = +k[1];
  r.dt = 1; return r;
};
vinStart('vinoble');
