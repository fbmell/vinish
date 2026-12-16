// føtex.dk – køres på https://www.foetex.dk (en hvilken som helst side).
// Varerne hentes i browseren fra en søgetjeneste med nøgle – den bruges ALDRIG. Vi læser brugerfladen: hver vintype
// (/vin-spiritus/vin/<type>/pl/<type>/) indlæses i en usynlig iframe, "Indlæs flere" trykkes, til alle kort er vist, og kortene læses
// ("59,- pr. fl", "Sælges á 6 fl" = kun hele kasser, "6x75cl" = kassepris, "KØB 3 FOR 2", "På lager online").
// Kortenes navne er generiske ("Pinot Noir"), så nye varer (ikke i window.VIN_KNOWN) slås op på produktsiden, som er
// server-renderet: schema.org Product (mærke = producent, navn, GTIN) og beskrivelsen. føtex' tilbudsuge er fredag–torsdag.
window.vinRun = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const TYPES = [['roedvin', 'roedvin', 'Rødvin'], ['hvidvin', 'hvidvin', 'Hvidvin'], ['rosevin', 'rosevin', 'Rosévin'], ['bobler-mousserende', 'bobler', 'Mousserende vin'],
    ['portvin', 'portvin', 'Portvin'], ['dessertvin', 'dessertvin', 'Dessertvin'], ['hedvin', 'hedvin', 'Hedvin'], ['bag-in-box', 'bag-in-box', '']];
  // Sidens router opdaterer ikke listen, når man skifter mellem kategorier efter en fuld sideindlæsning. Hver vintype indlæses derfor
  // frisk i en usynlig iframe på føtex' egen side, og "Indlæs flere" trykkes dér.
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:1000px;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(f);
  const fdoc = () => { try { return f.contentDocument; } catch (e) { return null; } };
  const cards = () => { const d = fdoc(); return d ? [...d.querySelectorAll('a.product-card')] : []; };
  const countTxt = () => { const d = fdoc(); return d && d.body ? ((d.body.innerText.match(/(\d[\d.]*)\s*varer\s*Sorter/i) || [])[1] || '') : ''; };
  const money = s => { if (!s) return null; const m = String(s).replace(/\s/g, '').match(/(\d+(?:\.\d{3})*)(?:,(\d{2}))?/); return m ? +m[1].replace(/\./g, '') + (m[2] ? +m[2] / 100 : 0) : null; };
  const recs = new Map();
  for (const [a, b, type] of TYPES) {
    const path = `/vin-spiritus/vin/${a}/pl/${b}/`;
    f.src = path;
    let total = null;
    for (let i = 0; i < 60; i++) { await vinSleep(500); const d = fdoc(); if (d && d.location && d.location.pathname === path && cards().length && countTxt()) { total = +countTxt().replace(/\./g, ''); break; } }
    await vinSleep(1500);
    for (let k = 0; k < 60; k++) {
      const n0 = cards().length; if (total && n0 >= total) break;
      const d = fdoc(); const btn = d && [...d.querySelectorAll('button')].find(x => /indlæs flere/i.test(x.innerText)); if (!btn) break;
      btn.click(); let n1 = n0;
      for (let i = 0; i < 40; i++) { await vinSleep(350); n1 = cards().length; if (n1 > n0) break; }
      V.prog = (type || 'bag-in-box') + ' ' + n1 + '/' + (total || '?');
      if (n1 <= n0) break;
      await vinSleep(700);
    }
    let got = 0;
    for (const c of cards()) {
      const href = c.getAttribute('href') || ''; const id = (href.match(/\/(\d+)\/?$/) || [])[1]; if (!id || recs.has(id)) continue;
      const txt = (c.innerText || c.textContent).replace(/\s+/g, ' ').trim();
      const name = txt.replace(/^(Skarp Pris|Se Her|KØB \d+ FOR \d+|Spar [\d,.]+\s*%?|Nyhed|Tilbud|Online pris|Bedste pris)\s*/gi, '').replace(/\s+Plus evt\. fragt.*$/i, '').replace(/\s+Før\s+[\d.,]+.*$/i, '').replace(/\s+\d+\s*x\s*\d+(?:[.,]\d+)?\s*cl\b/i, '').replace(/\s+[\d.,]+,-.*$|\s+[\d.,]+\s*pr\..*$/, '').replace(/\s+\d+,\d{2}\s.*$/, '').replace(/\s+Før$/i, '').trim();
      const perEach = txt.match(/(\d+(?:\.\d{3})*(?:,\d{2}|,-))\s*pr\.\s*(?:fl|stk)/i);
      const perL = txt.match(/(\d+(?:\.\d{3})*,\d{2})\s*\/\s*L/i);
      const sold = txt.match(/Sælges [åáa]\s*(\d+)\s*(?:fl|stk)/i);
      const pack = txt.match(/(\d+)\s*x\s*(\d+(?:[.,]\d+)?)\s*(cl|l)\b/i);
      const tot = (txt.match(/fragt\s*(\d+(?:\.\d{3})*(?:,\d{2}|,-))/i) || [])[1];
      let p, mk = null, z = null;
      if (perEach) { p = money(perEach[1]); mk = sold ? +sold[1] : null; }
      else if (pack) { mk = +pack[1]; p = Math.round(money(tot) / mk * 100) / 100; z = vinSize(pack[2] + ' ' + pack[3]); }
      else if (sold && tot) { mk = +sold[1]; p = Math.round(money(tot) / mk * 100) / 100; } // "Spar 30% … Før 714,- … 499,80 … Sælges á 6 stk." (fra 14/12): kun kassens pris
      else p = money(tot);
      if (!(p > 0)) continue;
      if (!z && perL) { const l = money(perL[1]); const bottle = perEach ? p : money(tot) / (mk || 1); if (l > 0) z = Math.round(bottle / l * 100 * 2) / 2; }
      const rec = { i: id, n: name, p, mk: mk > 1 ? mk : null, z, c: type || null, u: 'https://www.foetex.dk' + href,
        s: /p[åa] lager online/i.test(txt) && !/s[æa]lges ikke online|udsolgt|ikke p[åa] lager online/i.test(txt) ? 1 : 0, im: vinImgEl(c) };
      if (/^(tilbud|spar [\d,.]+)/i.test(txt)) rec.of = 1; // tilbudsmærke på kortet, ofte uden førpris ("Skarp Pris" alene kan være en fast lavpris)
      const before = txt.match(/Før\s*(\d+(?:\.\d{3})*(?:,\d{2}|,-))/i); // førpris: pr. flaske ved "pr. fl", ellers for kassen
      if (before) { const b = money(before[1]) / (perEach ? 1 : (mk || 1)); if (b > p + 0.5) rec.pn = Math.round(b * 100) / 100; }
      const per = txt.match(/Tilbuddet gælder:\s*(\d{1,2})\.(\d{1,2})\.(\d{2})\s*-\s*(\d{1,2})\.(\d{1,2})\.(\d{2})/i);
      if (per) { const dd = (d, m, y) => `20${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`; rec.tf = dd(per[1], per[2], per[3]); rec.te = dd(per[4], per[5], per[6]); }
      const f3 = txt.match(/KØB\s*(\d+)\s*FOR\s*(\d+)/i);
      if (f3 && +f3[1] > +f3[2]) { const n = mk && mk % +f3[1] === 0 ? mk : +f3[1]; rec.t = [[n, Math.round(p * +f3[2] / +f3[1] * 100) / 100]]; }
      recs.set(id, rec); got++;
    }
    vinLog((type || 'bag-in-box') + ': ' + got + ' af ' + (total || '?'));
    await vinSleep(1000);
  }
  f.remove();
  const todo = [...recs.values()].filter(r => !known.has(r.i));
  await vinPool(todo, 2, async rec => {
    const d = await vinDoc(rec.u);
    const lds = [...d.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent); } catch (e) { return null; } });
    const p = lds.find(x => x && x['@type'] === 'Product'); if (!p) return;
    if (p.brand) rec.b = String(p.brand.name || p.brand).trim();
    if (p.name) rec.n = (rec.b && !String(p.name).toLowerCase().includes(rec.b.toLowerCase()) ? p.name + ', ' + rec.b : p.name);
    if (p.gtin13) rec.gtin = String(p.gtin13);
    const main = ((d.querySelector('main') || d.body).textContent || '').replace(/\s+/g, ' ');
    const desc = (main.match(/Beskrivelse\s+Specifikationer\s+Beskrivelse\s+(.+?)(?:Læs mere|Se mere|Specifikationer ID)/) || [])[1] || '';
    if (desc) { rec.tn = desc.slice(0, 600); const w = vinWindowText(desc); if (w) rec.dw = w; }
    if (!rec.y) rec.y = vinYear(p.name);
    if (!rec.z) rec.z = vinSize(p.name + ' ' + desc.slice(0, 200));
    rec.dt = 1;
  }, 'produktsider');
  for (const r of recs.values()) vinAdd(r);
};
vinStart('foetex');
