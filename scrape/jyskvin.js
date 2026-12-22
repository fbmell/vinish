// Jysk Vin – køres på https://www.jyskvin.dk (OpenCart). Kategorisiderne som HTML: /roedvin?products_per_page=90&sorts=p.price-ASC&page=N
// (page tælles fra 0). Kortet (a.entity-teaser--product, id "model_<varenr>"): navn med årgang, "Producent, Land", priser "49,95 DKK v/12 stk."
// og "85,00 DKK v/1 stk.". Produktsiden (nye varer på lager): Land, Område, Producent, Årgang, Drue, Alkohol, Flaskestørrelse og alle mængdetrin.
const JV_CATS = [['roedvin', 'Rødvin'], ['hvidvin', 'Hvidvin'], ['rosevin', 'Rosévin'], ['mousserende-vin', 'Mousserende'], ['champagne', 'Mousserende'], ['portvin', 'Portvin'], ['dessertvin', 'Dessertvin'], ['oekologisk-vin', null]];
window.vinRun = async function () {
  const V = window.__vin; const seen = {};
  for (const [slug, type] of JV_CATS) {
    for (let p = 0; p < 40; p++) {
      let d; try { d = await vinDoc('/' + slug + '?products_per_page=90&sorts=p.price-ASC&page=' + p); } catch (e) { vinLog(slug + ' side ' + p + ' fejlede'); break; }
      const A = [...d.querySelectorAll('a.entity-teaser--product')]; V.prog = slug + ' side ' + (p + 1) + ' (' + V.n + ')';
      for (const a of A) {
        const id = (a.id || '').replace(/^model_/, '') || a.getAttribute('href'); if (seen[id]) { if (slug === 'oekologisk-vin') seen[id].o = ['oko']; continue; }
        const nm = ((a.querySelector('.entity-teaser__heading__title') || {}).textContent || '').replace(/\s+/g, ' ').trim();
        const sub = ((a.querySelector('.entity-teaser__subheading__title') || {}).textContent || '').replace(/\s+/g, ' ').trim();
        const pr = [...a.querySelectorAll('.entity-teaser__price')].map(e => { const t = e.textContent.replace(/\s+/g, ' '); const m = t.match(/([\d.]+,\d{2})\s*DKK\s*v\/\s*(\d+)/i); return m ? [+m[2], vinNum(m[1])] : null; }).filter(Boolean);
        const one = pr.find(x => x[0] === 1), tiers = pr.filter(x => x[0] > 1 && x[0] <= 24 && one && x[1] < one[1] - 0.01);
        const old = a.querySelector('s, del, .entity-teaser__price--old, [class*="before"]');
        if (!one || !nm) continue;
        if (slug === 'oekologisk-vin') continue; // kun som mærke på varer fra de andre kategorier
        const t = a.textContent.replace(/\s+/g, ' ');
        const ci = sub.lastIndexOf(',');
        const rec = { im: vinImgEl(a), i: id, n: nm, b: ci > 0 ? sub.slice(0, ci).trim() : sub || null, co: ci > 0 ? sub.slice(ci + 1).trim() : null, p: one[1], t: tiers.length ? tiers : null,
          pn: old ? vinNum((old.textContent.match(/([\d.]+,\d{2})/) || [])[1]) : null, s: /udsolgt|ikke på lager/i.test(t) ? 0 : 1, u: a.href, c: type, y: vinYear(nm), z: vinSize(nm) || 75 };
        if (rec.pn && !(rec.pn > rec.p + 0.01)) delete rec.pn;
        if (a.querySelector('img[src*="organic"], img[src*="oeko"]')) rec.o = ['oko'];
        if (vinAdd(rec)) seen[id] = rec;
      }
      const tot = d.body.textContent.match(/Side (\d+) af (\d+)/); if (!A.length || (tot && +tot[1] >= +tot[2])) break;
    }
  }
  // økologi-kategorien: mærk varerne (de er allerede tilføjet fra typekategorierne)
  for (const [k, l] of V.lines.entries()) { const r = JSON.parse(l); if (seen[r.i] && seen[r.i].o && !r.o) { r.o = ['oko']; V.lines[k] = JSON.stringify(r); } }
  vinLog('katalog: ' + V.n);
};
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinJyskDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinJyskDetail = async function (r) {
  const d = await vinDoc(r.u); d.querySelectorAll('script,style').forEach(s => s.remove());
  const h1 = ((d.querySelector('h1') || {}).textContent || '').replace(/\s+/g, ' ').trim(); if (h1 && h1.length > 3 && h1 !== r.b && /\.\.\.|…/.test(r.n)) { r.n = h1; r.z = vinSize(h1.replace(/½\s*fl\.?/i, '37,5 cl')) || r.z; } // kortets navn er afkortet ("1er Grand Cru...")
  const F = {}; d.querySelectorAll('li, tr, dl, div').forEach(e => { if (e.children.length > 4) return; const t = e.textContent.replace(/\s+/g, ' ').trim(); const m = t.match(/^(Land|Område|Producent|Årgang|Drue|Alkohol|Flaskestørrelse)\s+(.{1,120})$/); if (m && !F[m[1]]) F[m[1]] = m[2].trim(); });
  if (F['Land']) r.co = F['Land']; if (F['Område']) r.r = F['Område']; if (F['Producent']) r.b = F['Producent'];
  if (/^(19|20)\d\d$/.test(F['Årgang'] || '')) r.y = +F['Årgang'];
  // flere druer står som links uden mellemrum ("SyrahViognier"): del ved stort bogstav efter lille
  if (F['Drue']) r.g = F['Drue'].replace(/(?<=[a-zà-ÿ])(?=[A-ZÀ-Ý])/g, ', ').split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean);
  if (F['Alkohol']) r.a = vinNum(F['Alkohol']);
  if (F['Flaskestørrelse']) r.z = vinSize(F['Flaskestørrelse']) || r.z;
  const pt = [...d.querySelectorAll('[class*=price]')].map(e => e.textContent.replace(/\s+/g, ' ')).find(t => /v\. 1 stk/.test(t) && /v\. \d+ stk.*v\. \d+ stk/.test(t));
  if (pt) { const all = [...pt.matchAll(/([\d.]+,\d{2})\s*v\.\s*(\d+)\s*stk/g)].map(m => [+m[2], vinNum(m[1])]); const one = all.find(x => x[0] === 1); const tt = all.filter(x => x[0] > 1 && x[0] <= 24 && one && x[1] < one[1] - 0.01); const uniq = [...new Map(tt.map(x => [x[0], x])).values()].sort((a, b) => a[0] - b[0]); if (uniq.length) r.t = uniq; }
  const desc = ((d.querySelector('.product-description, [class*="description"], #tab-description') || d.body).textContent || '').replace(/\s+/g, ' ').slice(0, 6000);
  if (desc.length > 80) r.tn = desc.slice(0, 600);
  const w = vinWindowText(desc); if (w) r.dw = w;
  const rv = [...d.querySelectorAll('.entity-list--review')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(x => /\d{2}\s*\+*\s*point/i.test(x));
  const sc = vinScoreText([...new Set(rv)].join('. ')); if (sc.length) r.sc = sc; r.scv = 1;
  r.dt = 1; return r;
};
vinStart('jyskvin');
