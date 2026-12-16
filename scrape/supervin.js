// Supervin – køres på https://www.supervin.dk. Kataloget søges med Algolia fra browseren; den nøgle bruger vi IKKE.
// I stedet læses selve brugerfladen (som champagne-projektet): hver kategoriside (?Products_dk%5Bpage%5D=N, 48 vine) indlæses i en
// usynlig iframe på Supervins egen side, og de viste kort (app-search-page-results article) læses med textContent.
// Kortet: navn (p.product-title a), land (flag-ikonets alt), anmeldelser (app-product-compact-rating: "96 Point" + kritiker;
// "95+ Point", "92-94 Point"; stjerner, "røde glas" og "⭐ 4,2" er ikke point), priser "1 fl. pr. stk. 209,95 DKK" og
// "6 fl. pr. stk. 89,95 DKK", "Udsolgt". Listen viser ikke, om en score gælder en tidligere årgang (data har is_previous_vintage).
window.VIN_STICKY_EXTRA = ['c']; // produktsidens type ("Sherry / hedvin", "Mousserende vin") er mere præcis end kategorisidens
window.vinRun = async function () {
  const V = window.__vin;
  const CATS = window.VIN_CATS || [['rodvin', 'Rødvin'], ['hvidvin', 'Hvidvin'], ['mousserende-vin', 'Mousserende'], ['rosevin', 'Rosévin'], ['portvin', 'Portvin'], ['dessertvin', 'Dessertvin'], ['sherry-hedvin', 'Hedvin'], ['orangevin', 'Orangevin']];
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:900px;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(f);
  const arts = () => { try { return [...f.contentDocument.querySelectorAll('app-search-page-results article')]; } catch (e) { return []; } };
  const firstHref = () => { const a = arts()[0]; const l = a && a.querySelector('p.product-title a'); return l ? l.getAttribute('href') : null; };
  const seen = new Set();
  for (const [slug, type] of CATS) {
    let pages = 1, prev = null;
    for (let p = 0; p < pages && p < 200; p++) {
      f.src = '/vin/' + slug + (p ? '?Products_dk%5Bpage%5D=' + (p + 1) : '');
      let ok = false;
      for (let t = 0; t < 40; t++) { await vinSleep(400); const fh = firstHref(); if (fh && fh !== prev && arts().length) { ok = true; break; } }
      await vinSleep(900);
      if (!ok) { vinLog(slug + ' side ' + (p + 1) + ': ingen nye kort'); break; }
      if (p === 0) { const m = ((f.contentDocument.body.textContent || '').match(/(\d[\d.]*)\s*produkter fundet/) || [])[1]; if (m) pages = Math.ceil(+m.replace(/\./g, '') / 48); }
      prev = firstHref(); V.prog = slug + ' ' + (p + 1) + '/' + pages + ' (' + V.n + ' vine)';
      for (const art of arts()) {
        const a = art.querySelector('p.product-title a'); if (!a) continue;
        const href = a.getAttribute('href'); if (seen.has(href)) continue; seen.add(href);
        const name = a.textContent.replace(/\s+/g, ' ').trim(); const t = art.textContent.replace(/\s+/g, ' ');
        const tiers = [...t.matchAll(/(\d+)\s*fl\.\s*pr\.\s*stk\.\s*(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK/g)].map(m => [+m[1], vinNum(m[2])]);
        const one = tiers.find(x => x[0] === 1); const p1 = one ? one[1] : tiers.length ? Math.max(...tiers.map(x => x[1])) : null;
        if (!(p1 > 0)) continue;
        const sc = [];
        art.querySelectorAll('app-product-compact-rating').forEach(r => {
          const pts = ((r.querySelector('app-product-compact-rating-points') || {}).title || '').trim(); const who = ((r.querySelector('span') || {}).textContent || '').replace(/\s+/g, ' ').trim();
          const m = pts.match(/^(\d{2,3})(?:\s*[-–]\s*(\d{2,3}))?\+?\s*Point$/i); if (!m || !who) return;
          if (m[2]) sc.push([who, +m[2], 100, +m[1]]); else sc.push([who, +m[1], 100]);
        });
        const flag = art.querySelector('app-product-tags img');
        vinAdd({ i: href.replace(/^\//, ''), n: name, p: p1, t: tiers.filter(x => x[0] > 1 && x[1] < p1 - 0.01), s: /udsolgt/i.test(t) ? 0 : 1, u: location.origin + href,
          c: type, co: flag ? flag.alt : null, y: vinYear(name), z: vinSize(name) || (/magnum/i.test(name) ? 150 : null), sc, im: vinImgEl(art.querySelector('app-product-image, picture, .image, a') || art) });
      }
      await vinSleep(1200);
    }
  }
  f.remove();
  // Produktsiden for nye varer på lager: Angular-siden har alle felter som JSON i <script id="ng-state"> (query-getPageInfo → product.meta).
  const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinSupervinDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinSupervinDetail = async function (r) {
  const h = await (await vinFetch(r.u)).text();
  const m = h.match(/<script id="ng-state" type="application\/json">([\s\S]*?)<\/script>/); if (!m) return null;
  const st = JSON.parse(m[1]); const k = Object.keys(st).find(x => x.startsWith('query-getPageInfo')); if (!k) return null;
  const p = (((st[k].data || {}).getPageInfo || {}).pageData || {}).product; if (!p || !p.meta) return null;
  const M = p.meta; const t = x => x && x.title && !/^øvrige$/i.test(x.title) ? x.title : null;
  if (M.producer && M.producer.title) r.b = M.producer.title;
  const g = (M.grapesV2 || []).map(x => x.title).filter(Boolean); if (g.length) r.g = g;
  if (t(M.countryEnt)) r.co = t(M.countryEnt);
  const reg = [t(M.areaEnt), t(M.districtEnt)].filter(Boolean); if (reg.length) r.r = reg.join(' > ');
  if (/^(19|20)\d\d$/.test(String(M.vintage || ''))) r.y = +M.vintage;
  if (M.alcohol) r.a = vinNum(M.alcohol);
  if (M.productSubType) r.c = M.productSubType;
  if (M.savingPotential) r.dw = 'Lagring ' + String(M.savingPotential).replace(/^\+\s*/, '');
  const sc = (M.ratings || []).filter(x => !x.isPreviousVintage && x.rating >= 80 && x.rating <= 100 && x.name).map(x => [String(x.name).replace(/\s+/g, ' ').trim(), +x.rating, 100, null, r.y || null]);
  if (sc.length) r.sc = sc;
  const f = (M.foods || []).map(x => x.label).filter(Boolean); if (f.length) r.f = f;
  const ar = (M.tastingNotes || []).map(x => x.title).filter(Boolean); if (ar.length) r.ar = ar;
  const stx = {}; if (M.powerValue) stx['krop'] = [+M.powerValue, 5]; if (M.sweetnessValue) stx['sødme'] = [+M.sweetnessValue, 5]; if (M.wineBodyValue) stx['tannin'] = [+M.wineBodyValue, 5];
  if (Object.keys(stx).length) r.st = stx;
  if ((M.barrelTypes || []).length) r.fad = M.barrelTypes.map(x => x.title).join(', ');
  if (p.isEnPrimeur) r.ep = 1;
  if (p.vismaSku && /^\d{13}$/.test(p.vismaSku)) r.gtin = p.vismaSku;
  const tn = vinText(p.tastingNotesDescription || p.shortText, 600); if (tn) r.tn = tn;
  r.dt = 1; return r;
};
vinStart('supervin');
