// Ludv. Bjørns Vinhandel – køres på https://www.lbv.dk. Shopify /products.json. Vintypen = product_type; titlen er "Årgang Navn[, Producent/område]"; producent = vendor;
// tags rummer årgang, land, område og drue (lægges i `cat`, så assemble finder sted og drue). Kun vine.
window.vinRun = async function () {
  const T = { 'rødvin': 'Rødvin', 'hvidvin': 'Hvidvin', 'rosé': 'Rosé', 'mousserende': 'Mousserende', 'champagne': 'Mousserende', 'cava': 'Mousserende', 'portvin': 'Portvin', 'dessertvin': 'Dessertvin', 'sherry': 'Sherry', 'magnum': null, 'vin': null };
  await vinShopify({
    type: p => { const t = (p.product_type || '').trim().toLowerCase(); if (t in T) return T[t] || ((p.tags || []).find(x => /^(rødvin|hvidvin|rosé|champagne|mousserende|portvin)$/i.test(x)) || null); return null; },
    rec: (p, v, r, desc) => {
      // producent = vendor, men kun når den også står i titlen (vendor er nogle gange importøren: Gaja står som "Tenute Salvaterra")
      const fold = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ');
      const vw = fold(String(p.vendor || '').replace(/\(.*?\)/g, '')).split(/\s+/).filter(w => w.length > 2 && !/^(chateau|domaine|weingut|tenute|tenuta|bodegas|the|les|del|von)$/.test(w));
      if (p.vendor && !/bjørn/i.test(p.vendor) && vw.some(w => fold(r.n).includes(w))) r.b = vinText(p.vendor.replace(/\s*\(magnum\)/i, ''), 80);
      r.n = r.n.replace(/^((?:19|20)\d\d)\/\d\d\b/, '$1');
      if (!r.y) { const yt = (p.tags || []).find(t => /^(19|20)\d\d$/.test(t)); if (yt) r.y = +yt; }
      if (/magnum/i.test(p.product_type + ' ' + p.title) && r.z === 75) r.z = 150;
    } });
};
vinStart('lbv');
