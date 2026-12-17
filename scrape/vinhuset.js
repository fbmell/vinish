// Vinhuset – køres på https://www.vinhuset.dk. Shopify /products.json; mest spiritus (Ginhuset), vinene har product_type rødvin/hvidvin/
// rosé/cremant/bobler/champagne. Varianterne "Enkelt flaske", "1 Kasse", "2 Kasser" … (6 flasker pr. kasse) → mængdetrin. Titlen har alkohol
// ("Eternity - 12%"); land og område står kun i beskrivelsen.
window.vinRun = async function () {
  await vinShopify({
    type: p => { const t = (p.product_type || '').toLowerCase(); return /^rødvin$/.test(t) ? 'Rødvin' : /^hvidvin$/.test(t) ? 'Hvidvin' : /^ros/.test(t) ? 'Rosé' : /cremant|bobler|champagne|mousserende/.test(t) ? 'Mousserende' : null; },
    rec: (p, v, r) => {
      const al = r.n.match(/\s*-?\s*(\d{1,2}(?:[.,]\d)?)\s*%\s*$/); if (al) { r.a = vinNum(al[1]); r.n = r.n.slice(0, al.index).trim(); }
      if (p.vendor && !/vinhuset|ginhuset/i.test(p.vendor)) r.b = vinText(p.vendor, 80);
    } });
};
vinStart('vinhuset');
