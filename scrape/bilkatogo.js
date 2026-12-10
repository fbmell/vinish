// BilkaToGo – køres på https://www.bilkatogo.dk/kategori/drikkevarer/vin/ (standardvarehusets priser, uden login).
// Varerne hentes i browseren fra en søgetjeneste med nøgle – den bruges ALDRIG. Vi læser brugerfladen: sidens router skifter til
// hver vintype (/kategori/drikkevarer/vin/<type>/), "Indlæs flere" trykkes, til alle kort er vist (60 ad gangen), og kortene læses:
// p.name = vinens navn, .description strong = producent/mærke, størrelse, pris, "Pris gældende 04/12 - 10/12 | før 109,00",
// "3 FOR 2", "Mix 6 for 269.-", "UDSOLGT". Produktsiden renderes i browseren og bruges ikke. Bilkas tilbudsuge er fredag–torsdag;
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
      if (per && (rec.pn || rec.t)) rec.te = dateOf(per[3], per[4]);
      if (per) rec.tf = dateOf(per[1], per[2]);
      if (vinAdd(rec)) got++;
    }
    vinLog(type + ': ' + got + ' af ' + (total || '?'));
    await vinSleep(1000);
  }
};
// Produktsiden renderes i browseren: den indlæses i en usynlig iframe (to ad gangen), og "Specifikationer" læses (div.row: span.col-4 =
// felt, div.col-8 = værdi): Vintype, Oprindelsesland, Område, Druesort, Alkoholprocent, EAN (GTIN) – plus beskrivelsen. Kun nye varer.
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinBilkaDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.__bfree = window.__bfree || [];
window.vinBilkaDetail = async function (r) {
  let f = window.__bfree.pop();
  if (!f) { f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:900px;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(f); }
  try {
    f.src = r.u.replace(/^https?:\/\/[^/]+/, '');
    let d = null, F = {};
    for (let i = 0; i < 40; i++) {
      await vinSleep(400);
      try { d = f.contentDocument; } catch (e) { d = null; }
      if (!d || !d.location || !r.u.endsWith(d.location.pathname)) continue;
      F = {}; d.querySelectorAll('div.row > span.col-4').forEach(sp => { const v = sp.nextElementSibling; if (v) F[sp.textContent.trim()] = v.textContent.replace(/\s+/g, ' ').trim(); });
      if (F['Vintype'] || F['Oprindelsesland'] || F['EAN']) break;
    }
    if (!Object.keys(F).length) return null;
    if (F['Vintype']) r.c = F['Vintype'];
    if (F['Oprindelsesland']) r.co = F['Oprindelsesland'];
    if (F['Område']) r.r = F['Område'];
    if (F['Druesort']) r.g = F['Druesort'].split(/,|\/|\bog\b|&/).map(x => x.trim()).filter(x => x && !/^blend$/i.test(x));
    if (F['Alkoholprocent']) r.a = vinNum(F['Alkoholprocent']);
    if (/^\d{13}$/.test(F['EAN'] || '')) r.gtin = F['EAN'];
    if (/^(19|20)\d\d$/.test(F['Årgang'] || '')) r.y = +F['Årgang'];
    if (F['Anbefales til']) r.f = F['Anbefales til'].split(/,\s*/);
    const h = [...d.querySelectorAll('h2, h3, h4, button, span')].find(x => /^\s*Beskrivelse\s*$/i.test(x.textContent));
    if (h) { let p = h.closest('div'); const txt = p && p.parentElement ? p.parentElement.textContent.replace(/\s+/g, ' ').replace(/^\s*Beskrivelse\s*/i, '').split(/Ingredienser|Produktdetaljer/)[0].trim() : ''; if (txt) { r.tn = txt.slice(0, 600); const w = vinWindowText(txt); if (w) r.dw = w; } }
    r.dt = 1; return r;
  } finally { f.src = 'about:blank'; window.__bfree.push(f); }
};
vinStart('bilkatogo');
