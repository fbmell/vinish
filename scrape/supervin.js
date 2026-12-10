// Supervin – køres på https://www.supervin.dk. Kataloget søges med Algolia fra browseren; den nøgle bruger vi IKKE.
// I stedet læses selve brugerfladen (som champagne-projektet): hver kategoriside (?Products_dk%5Bpage%5D=N, 48 vine) indlæses i en
// usynlig iframe på Supervins egen side, og de viste kort (app-search-page-results article) læses med textContent.
// Kortet: navn (p.product-title a), land (flag-ikonets alt), anmeldelser (app-product-compact-rating: "96 Point" + kritiker;
// "95+ Point", "92-94 Point"; stjerner, "røde glas" og "⭐ 4,2" er ikke point), priser "1 fl. pr. stk. 209,95 DKK" og
// "6 fl. pr. stk. 89,95 DKK", "Udsolgt". Listen viser ikke, om en score gælder en tidligere årgang (data har is_previous_vintage).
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
          c: type, co: flag ? flag.alt : null, y: vinYear(name), z: vinSize(name) || (/magnum/i.test(name) ? 150 : null), sc });
      }
      await vinSleep(1200);
    }
  }
  f.remove();
};
vinStart('supervin');
