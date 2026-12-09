// Philipson Wine – køres på https://philipsonwine.com. Søgesiden henter produkter fra et JSON-feed
// (Default.aspx?…&feed=true&feedtype=productListOnly), som vi kalder med søgeord fra vidensbasen (druer, regioner, lande, typer)
// og bladrer igennem (PageNum). Detaljer (land, region, drue, producent, anmeldelser, drikkevindue) læses fra produktsiden –
// kun for varer, der ikke allerede er i Vinish (window.VIN_KNOWN), så ugentlige kørsler er hurtige.
window.vinRun = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const found = new Map();
  const feed = (q, page) => '/Default.aspx?Search=' + encodeURIComponent(q) + '&ID=6301&DefaultSortValues=SpBottleSizePriority,SpCalculatedPrice&DefaultSortDirections=ASC,ASC&DoNotShowVariantsAsSingleProducts=True&feed=true&redirect=false&HideDefaultFacets=True&feedtype=productListOnly&PageSize=48&PageNum=' + page;
  const terms = window.VIN_ONLY_TERMS || VIN_TERMS;
  let ti = 0;
  for (const q of terms) {
    ti++; V.prog = `søgning ${ti}/${terms.length} (${found.size} varer)`;
    for (let page = 1; page <= 30; page++) {
      let j; try { j = await vinJSON(feed(q, page)); } catch (e) { break; }
      const ps = []; for (const c of (j[0] && j[0].ProductsContainer) || []) for (const p of c.Product || []) ps.push(p);
      if (!found.size && ps[0]) vinLog('feed-felter: ' + Object.keys(ps[0]).join(','));
      let fresh = 0; for (const p of ps) if (!found.has(p.productId)) { found.set(p.productId, p); fresh++; }
      if (ps.length < 48 || !fresh) break;
    }
  }
  let k = 0;
  for (const [pid, p] of found) {
    k++; V.prog = `varer ${k}/${found.size}`;
    let g = {}; try { g = JSON.parse(p.googleImpression || '{}'); } catch (e) { }
    const unit = +p.priceDouble || +g.unitprice || +g.price;
    const km = (p.quantityDescription || '').match(/v\/\s*(\d+)/);
    const kolli = km ? +km[1] : 1;
    const t = kolli > 1 && g.price && g.price < unit ? [[kolli, +g.price]] : null;
    const rec = { i: String(pid), n: p.name, b: g.brand || p.manufacturer || p.brand, p: unit, t, s: !p.outOfStock && +(p.stockLevel || 0) > 0 ? 1 : 0, q: +(p.stockLevel || 0) || null,
      z: g.bottleSize ? +g.bottleSize : vinSize(p.quantityDescription || p.name), y: vinYear(p.name), u: 'https://philipsonwine.com' + p.link, cat: g.category || p.category };
    vinMapFields(p, rec);
    if (VIN_NOT.test(p.name) && !/vin|wine|champagne/i.test(rec.cat || '')) continue;
    if (!known.has(String(pid)) && window.VIN_DETAILS !== false) {
      try {
        const d = await vinDoc(rec.u);
        const ld = vinLD(d); const sp = vinSpecs(d);
        vinMapFields(sp, rec);
        if (ld) { rec.b = rec.b || (ld.brand && (ld.brand.name || ld.brand)); rec.tn = rec.tn || vinText(ld.description); }
        const rev = [...d.querySelectorAll('[class*="review" i],[class*="anmeld" i],[class*="rating" i],[id*="review" i]')].map(e => e.textContent).join(' ');
        const sc = vinScoreText(rev); if (sc.length) rec.sc = sc;
        if (!rec.f) { const m = (d.body.textContent || '').replace(/\s+/g, ' ').match(/(?:Passer til|Serveres til|Velegnet til)[:\s]+([^.]{3,160})/i); if (m) rec.f = m[1]; }
        if (!rec.dw) { const m = (d.body.textContent || '').replace(/\s+/g, ' ').match(/(?:Drikkevindue|Lagringspotentiale|Drikkes|Kan lagres)[:\s]+([^.]{3,80})/i); if (m) rec.dw = m[1]; }
      } catch (e) { vinLog('side fejlede: ' + rec.u); }
    }
    vinAdd(rec);
  }
};
vinStart('philipson');
