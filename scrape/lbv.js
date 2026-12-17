// Ludv. Bjørns Vinhandel – køres på https://www.lbv.dk. Shopify /products.json. Vintypen = product_type; titlen er "Årgang Navn, Producent";
// tags rummer årgang, land, område og drue (lægges i `cat`, så assemble finder sted og drue). Kun vine.
window.vinRun = async function () {
  const T = { 'rødvin': 'Rødvin', 'hvidvin': 'Hvidvin', 'rosé': 'Rosé', 'mousserende': 'Mousserende', 'champagne': 'Mousserende', 'cava': 'Mousserende', 'portvin': 'Portvin', 'dessertvin': 'Dessertvin', 'sherry': 'Sherry', 'magnum': null, 'vin': null };
  await vinShopify({
    type: p => { const t = (p.product_type || '').trim().toLowerCase(); if (t in T) return T[t] || ((p.tags || []).find(x => /^(rødvin|hvidvin|rosé|champagne|mousserende|portvin)$/i.test(x)) || null); return null; },
    rec: (p, v, r, desc) => {
      const m = r.n.match(/^(.*\S),\s*([^,]{2,60})$/); if (m) { r.b = m[2].trim(); r.n = m[1].trim(); }
      else if (p.vendor && !/bjørn/i.test(p.vendor)) r.b = vinText(p.vendor, 80);
      if (!r.y) { const yt = (p.tags || []).find(t => /^(19|20)\d\d$/.test(t)); if (yt) r.y = +yt; }
      if (/magnum/i.test(p.product_type + ' ' + p.title) && r.z === 75) r.z = 150;
    } });
};
vinStart('lbv');
