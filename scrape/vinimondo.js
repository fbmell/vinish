// Vinimondo – køres på https://vinimondo.dk. Shopify /products.json. Vintypen = product_type (tomme springes over); producent = vendor.
// Anmeldelser står som tags: "rp_93-James-Suckling", "rc_88-point-Falstaff", "rp_94_Decanter" (point), "rs_6-…" (stjerner – bruges ikke).
window.vinRun = async function () {
  await vinShopify({
    type: p => { const t = (p.product_type || '').toLowerCase(); return /portvin/.test(t) && /champ/.test(t) ? null : /rødvin, hvidvin/.test(t) ? null : /rød/.test(t) ? 'Rødvin' : /hvid/.test(t) ? 'Hvidvin' : /ros/.test(t) ? 'Rosé' : /champ|mousser/.test(t) ? 'Mousserende' : /orange/.test(t) ? 'Orangevin' : /port/.test(t) ? 'Portvin' : /sherry/.test(t) ? 'Sherry' : null; },
    rec: (p, v, r) => {
      if (p.vendor && !/vinimondo/i.test(p.vendor)) r.b = vinText(p.vendor, 80);
      const sc = [];
      for (const t of p.tags || []) {
        const m = t.match(/^r[pc]_(\d{2,3}(?:[.,]5)?)(?:\+*)?(?:\/(\d{2,3}))?[-_\s]+(?:point[-_\s]+)?(.+)$/i); if (!m) continue;
        const v1 = vinNum(m[1]); const who = m[3].replace(/[-_]+/g, ' ').replace(/\.com$/i, '').trim(); if (!(v1 >= 80 && v1 <= 100) || VIN_SCORE_LIST.test(who)) continue;
        sc.push([who, m[2] ? Math.max(v1, +m[2]) : v1, 100]);
      }
      if (sc.length) { r.sc = sc; r.scv = 1; }
    } });
};
vinStart('vinimondo');
