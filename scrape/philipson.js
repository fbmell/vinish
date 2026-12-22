// Philipson Wine – køres på https://philipsonwine.com. Sidens eget søgefeed (Default.aspx?…&feed=true&feedtype=productListOnly)
// giver hele kataloget ved tom søgning (ca. 4.800 varer, 200 pr. side). Feedets googleImpression har producent (brand), type,
// land, område, primær drue, årgang og flaskestørrelse; quantityDescription "Pr. fl. v/ 6" + price = mængdepris.
// Nye varer (ikke i window.VIN_KNOWN) får detaljer fra produktsiden: ALLE kritikerscorer (.masonry-grid-item; toppen viser kun 3), felterne
// (.field__key/.field__value: Producent, Druesorter, Anbefalet til, Alkoholprocent, Restsukker, Lagring) og to små
// htmx-stykker: smagsnoter (aromaer) og smagsprofil (krop/sødme/alkohol/tannin/syre på 1–7). 3 samtidige arbejdere.
window.vinRun = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const feed = page => '/Default.aspx?Search=&ID=6301&DefaultSortValues=SpBottleSizePriority,SpCalculatedPrice&DefaultSortDirections=ASC,ASC&DoNotShowVariantsAsSingleProducts=True&feed=true&redirect=false&HideDefaultFacets=True&feedtype=productListOnly&PageSize=200&PageNum=' + page;
  const all = new Map(); let pages = 1;
  for (let page = 1; page <= pages && page <= 60; page++) {
    let j; try { j = await vinJSON(feed(page)); } catch (e) { vinLog('feed-side ' + page + ' fejlede'); continue; }
    pages = +j[0].totalPages || pages; V.prog = 'katalog ' + page + '/' + pages;
    for (const c of j[0].ProductsContainer || []) for (const p of c.Product || []) all.set(p.productId, p);
  }
  vinLog('katalog: ' + all.size + ' varer');
  const types = {};
  const items = [];
  for (const [pid, p] of all) {
    let g = {}; try { g = JSON.parse(p.googleImpression || '{}'); } catch (e) { }
    const type = g.type || g.category || '';
    types[type] = (types[type] || 0) + 1;
    if (!/vin|champagne|cava|prosecco|mousserende|crémant|cremant|port|sherry|madeira|sake|cider|rosé|rose/i.test(type) || /spiritus|øl|cider|sake|alkoholfri ?øl|tilbehør|glas|gave|smagning|smagekasse/i.test(type)) continue;
    const unit = +p.priceDouble || +g.unitprice || +g.price;
    const km = (p.quantityDescription || '').match(/v\/\s*(\d+)/);
    const kolli = km ? +km[1] : 1;
    const tier = +g.price;
    const rec = { im: vinImgOf(p), i: String(pid), n: p.name, b: g.brand, p: unit, t: kolli > 1 && tier && tier < unit - 0.01 ? [[kolli, tier]] : null,
      s: !p.outOfStock && +(p.stockLevel || 0) > 0 ? 1 : 0, q: +(p.stockLevel || 0) || null,
      z: +g.bottleSize || vinSize(p.quantityDescription || p.name), y: +g.vintage || vinYear(p.name), c: type, co: g.country,
      r: [g.area, g.county].filter(Boolean).join(' > ') || null, g: g.primaryGrape ? [g.primaryGrape] : null,
      u: 'https://philipsonwine.com' + p.link, cat: g.category, tn: vinText(p.description, 600) };
    if (g.primeur === true || g.variant === 'preOrder') rec.ep = 1; // en primeur/forsalg: betales nu, leveres om 1–2 år
    const w = vinWindowText(vinText(p.description, 5000)); if (w) rec.dw = w;
    items.push(rec);
  }
  vinLog('typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
  const todo = window.VIN_DETAILS === false ? [] : items.filter(r => !known.has(r.i)).slice(0, window.VIN_LIMIT || 1e9);
  vinLog('vine: ' + items.length + ', detaljer hentes for ' + todo.length);
  await vinPool(todo, 3, async rec => {
    const d = await vinDoc(rec.u);
    rec.dt = 1; // detaljer hentet
    // Alle anmeldelser står i .masonry-grid-item (toppen .main-expert-ratings__li viser kun de 3 første). Stjerner (.fa-star) er ikke point.
    const scm = new Map(), dwc = [];
    const items = [...d.querySelectorAll('.masonry-grid-item')];
    const src = items.length ? items : [...d.querySelectorAll('.main-expert-ratings__li')];
    for (const e of src) {
      const m = e.querySelector('.rating-media'); const img = m && m.querySelector('img');
      const lab = ((img && img.alt) || (m && m.textContent) || (e.querySelector('.main-expert-ratings__label') || {}).textContent || '').replace(/\s+/g, ' ').trim();
      if (!lab || e.querySelector('.fa-star')) continue;
      const sv = ((e.querySelector('.rating-score') || {}).textContent || '').replace(/\s+/g, ' ');
      if (VIN_SCORE_LIST.test(sv + ' ' + lab + ' ' + ((e.querySelector('.rating-media') || {}).textContent || ''))) continue; // Lanson: Tasting Book "Top 100 Champagnes 2023"
      const mm = sv.match(/(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*(\d{2,3}))?/); if (!mm) continue;
      const a = parseFloat(mm[1].replace(',', '.')), b = mm[2] ? +mm[2] : null; let x = null;
      if (b === 20 || (!b && a <= 20)) x = [lab, a, 20];
      else if (b && b > a && b - a <= 5 && b <= 100) x = [lab, b, 100, a]; // en primeur-spænd "94/95"
      else if (a >= 50 && a <= 100) x = [lab, a, 100];
      if (x) scm.set(lab + '|' + x[1] + '|' + (x[3] || ''), x); // samme kritiker med flere tal ("98" og "93/95"): assemble vælger det laveste
      const w = vinCriticWindow((e.querySelector('.rating-quote') || {}).textContent); if (w && !dwc.some(y => y[2] === lab)) dwc.push([w[0], w[1], lab]);
    }
    const sc = [...scm.values()]; if (dwc.length) rec.dwc = dwc;
    if (sc.length) rec.sc = sc; rec.scv = 1;
    // alle mængdetrin fra siden ("6+ flasker 95,00 … 12+ flasker 49,95"); feedet viser kun det sidste
    const bt = (d.body.textContent || '').replace(/\s+/g, ' '); const bi = bt.indexOf('Stk. pris ved køb');
    if (bi >= 0) { const tiers = [...bt.slice(bi, bi + 700).matchAll(/(\d+)\+\s*flasker\s*(\d{1,3}(?:\.\d{3})*,\d{2})/g)].map(m => [+m[1], vinNum(m[2])]).filter(([q, v]) => q > 1 && v < rec.p - 0.01);
      const uniq = []; for (const x of tiers) if (!uniq.some(u => u[0] === x[0])) uniq.push(x); if (uniq.length) rec.t = uniq; }
    const f = {}; d.querySelectorAll('.field__key').forEach(k => { const v = k.nextElementSibling; if (v) f[k.textContent.trim()] = v.textContent.replace(/\s+/g, ' ').trim(); });
    if (f['Producent']) { if (rec.b && rec.b !== f['Producent']) rec.b2 = rec.b; rec.b = f['Producent']; }
    if (f['Druesorter']) rec.g = f['Druesorter'].split(/\s*,\s*/).filter(Boolean);
    if (f['Anbefalet til']) rec.f = f['Anbefalet til'];
    if (f['Alkoholprocent']) rec.a = vinNum(f['Alkoholprocent']);
    if (f['Restsukker']) rec.rs = vinNum(f['Restsukker']);
    if (f['Lagring']) rec.fad = f['Lagring'].slice(0, 160);
    if (f['Klassifikation']) rec.cl = f['Klassifikation'];
    if (!V._fl) { vinLog('felter: ' + Object.keys(f).join(',')); V._fl = 1; }
    const comp = c => '/Default.aspx?ID=35890&ProductID=' + rec.i + '&ProductPageComponent=' + c;
    try {
      const tdoc = new DOMParser().parseFromString(await (await vinFetch(comp('TastingNotesSection'))).text(), 'text/html');
      const ar = [...tdoc.querySelectorAll('.tasting-notes-section__note__text')].map(e => e.textContent.trim()).filter(Boolean);
      if (ar.length) rec.ar = ar.slice(0, 12);
    } catch (e) { }
    try {
      const fdoc = new DOMParser().parseFromString(await (await vinFetch(comp('FlavorProfileSection'))).text(), 'text/html');
      const st = {};
      fdoc.querySelectorAll('.flavor-profile-section__flavor').forEach(fl => {
        const lab = (fl.querySelector('.flavor-score__lowest-text div') || {}).textContent;
        const cells = [...fl.querySelectorAll('.flavor-profile-section__flavor__score > div')];
        const k = cells.findIndex(c => c.classList.contains('flavor-set-score'));
        if (lab && k >= 0) st[lab.trim().toLowerCase()] = [k + 1, cells.length];
      });
      if (Object.keys(st).length) rec.st = st;
    } catch (e) { }
    vinAdd(rec);
  }, 'detaljer');
  for (const rec of items) vinAdd(rec); // resten (kendte varer uden nye detaljer)
};
vinStart('philipson');
