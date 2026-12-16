// BilkaToGo – køres på https://www.bilkatogo.dk/kategori/drikkevarer/vin/ (standardvarehusets priser, uden login).
// Varerne hentes i browseren fra en søgetjeneste med nøgle – den bruges ALDRIG. Vi læser brugerfladen: sidens router skifter til
// hver vintype (/kategori/drikkevarer/vin/<type>/), "Indlæs flere" trykkes, til alle kort er vist (60 ad gangen), og kortene læses:
// p.name = vinens navn, .description strong = producent/mærke, størrelse, pris, "Pris gældende 04/12 - 10/12 | før 109,00",
// "3 FOR 2", "Mix 6 for 269.-", "BILKA AVISEN" (tilbud uden førpris → of: 1), "UDSOLGT". Produktsiden renderes i browseren og bruges ikke. Bilkas tilbudsuge er fredag–torsdag;
// weekendtilbud kan stå online et par dage efter slutdatoen.
window.vinRun = async function () {
  const V = window.__vin;
  const TYPES = { roedvin: 'Rødvin', hvidvin: 'Hvidvin', rose: 'Rosévin', 'champagne-og-mousserende-vin': 'Mousserende vin', 'dessertvin-og-hedvin': 'Dessertvin' };
  const go = async path => { try { const pr = window.$nuxt.$router.push(path); if (pr && pr.catch) pr.catch(() => {}); } catch (e) { } };
  const cards = () => [...document.querySelectorAll('.product-card')];
  const now = new Date();
  const dateOf = (dd, mm) => { let y = now.getFullYear(); if (+mm < now.getMonth() + 1 - 6) y++; else if (+mm > now.getMonth() + 1 + 6) y--; return `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; };
  const money = s => { if (!s) return null; const m = String(s).replace(/\s/g, '').match(/(\d+(?:\.\d{3})*)(?:[,.](\d{2}))?/); return m ? +m[1].replace(/\./g, '') + (m[2] ? +m[2] / 100 : 0) : null; };
  for (const [slug, type] of Object.entries(TYPES)) {
    const path = '/kategori/drikkevarer/vin/' + slug + '/';
    await go(path);
    let total = null;
    for (let i = 0; i < 40; i++) { await vinSleep(400); const m = document.body.innerText.match(/(\d+)\s*VARER/); if (location.pathname === path && cards().length && m) { total = +m[1]; break; } }
    await vinSleep(1200);
    for (let k = 0; k < 40; k++) {
      const n0 = cards().length; if (total && n0 >= total) break;
      const btn = [...document.querySelectorAll('button')].find(b => /indlæs flere/i.test(b.innerText) && b.offsetParent); if (!btn) break;
      btn.click(); let n1 = n0;
      for (let i = 0; i < 40; i++) { await vinSleep(350); n1 = cards().length; if (n1 > n0) break; }
      V.prog = type + ' ' + n1 + '/' + (total || '?');
      if (n1 <= n0) break;
      await vinSleep(700);
    }
    let got = 0;
    for (const c of cards()) {
      const a = c.querySelector('a[href*="/produkt/"]'); if (!a) continue;
      const id = c.getAttribute('data-productid') || (a.getAttribute('href').split('/')[3] || '');
      const name = (c.querySelector('p.name') || {}).innerText; if (!name) continue;
      const brand = ((c.querySelector('.description strong') || {}).innerText || '').trim();
      const txt = c.innerText.replace(/\s+/g, ' ').trim();
      const spans = [...c.querySelectorAll('.description span')].map(s => s.innerText.trim());
      const z = vinSize(spans.find(s => /\d\s*(cl|ml|l)\b/i.test(s)) || txt);
      const price = money((c.querySelector('.product-price') || {}).innerText);
      if (!(price > 0)) continue;
      const rec = { i: String(id), n: (brand ? name + ', ' + brand : name).trim(), b: brand || null, p: price, z, c: type, y: vinYear(name),
        s: /udsolgt|ikke p[åa] lager|midlertidigt/i.test(txt) ? 0 : 1, u: 'https://www.bilkatogo.dk' + a.getAttribute('href') };
      const per = txt.match(/Pris gældende\s*(\d{1,2})\/(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})/i);
      const before = txt.match(/før\s*(\d+(?:\.\d{3})*(?:,\d{2})?)/i);
      if (before) { const pn = money(before[1]); if (pn > price + 0.5) rec.pn = pn; }
      const t = [];
      const f3 = txt.match(/\b(\d+)\s*FOR\s*(\d+)\b(?!\s*[.,-]|\.-)/i); // "3 FOR 2"
      const mix = txt.match(/(?:Mix\s*)?(\d+)\s*for\s*(\d+(?:[.,]\d{2})?)\s*(?:\.-|,-|kr)/i); // "Mix 6 for 269.-"
      if (mix && +mix[1] > 1) t.push([+mix[1], Math.round(money(mix[2]) / +mix[1] * 100) / 100]);
      else if (f3 && +f3[1] > +f3[2] && +f3[2] > 0) t.push([+f3[1], Math.round(price * +f3[2] / +f3[1] * 100) / 100]);
      if (t.length) rec.t = t;
      if (/avisen|avistilbud|weekendtilbud/i.test(txt)) rec.of = 1; // tilbud uden førpris ("SKARP PRIS | BILKA AVISEN"; "Skarp pris" alene kan være en fast lavpris)
      if (per && (rec.pn || rec.t || rec.of)) rec.te = dateOf(per[3], per[4]);
      if (per) rec.tf = dateOf(per[1], per[2]);
      rec.im = vinImgEl(c);
      if (vinAdd(rec)) got++;
    }
    vinLog(type + ': ' + got + ' af ' + (total || '?'));
    await vinSleep(1000);
  }
};
// Produktsiden renderes i browseren, og BilkaToGo tillader ikke, at den vises i en iframe (testet 10/12) – derfor ingen detaljer herfra.
// Type kommer fra kategorien; land, region og druer gættes ud fra navnet.
vinStart('bilkatogo');
