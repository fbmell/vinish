// Løgismose – køres på https://www.loegismose.dk/kategorier/vin/23519/. Next.js: sidens egne data-filer
// (/_next/data/<build>/kategorier/vin/23519.json?page=N, 18 vine pr. side, ca. 90 sider) giver navn, pris, mængdetilbud ("pr. stk. v/6"),
// lager, én anmeldelse og ShortDescription "Årgang - Producent - 0.75l". Produktsiderne (/_next/data/<build>/produkter/<slug>/<id>.json)
// giver land, region, distrikt, druer, alkohol, restsukker, holdbarhed, "Passer godt til", beskrivelse og alle anmeldelser –
// hentes for varer på lager, der ikke er kendt fra sidste kørsel (window.VIN_KNOWN). Søge-API'et (kræver en nøgle) bruges ALDRIG.
const LG_BUILD = () => JSON.parse(document.getElementById('__NEXT_DATA__').textContent).buildId;
const lgNum = s => { if (s == null) return null; const x = String(s).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.'); const v = parseFloat(x); return v > 0 ? v : null; };
window.vinRun = async function () {
  const V = window.__vin; const B = LG_BUILD(); const all = []; const seen = new Set(); let pages = 1;
  for (let p = 1; p <= Math.min(pages, 200); p++) {
    let j; try { j = await vinJSON(`/_next/data/${B}/kategorier/vin/23519.json?slug=vin&categoryId=23519&page=${p}`); } catch (e) { vinLog('side ' + p + ' fejlede'); break; }
    const ip = ((j.pageProps || {}).initialProducts || [])[0] || {}; pages = ip.TotalProductPages || pages;
    const ps = ip.Products || []; let fresh = 0;
    for (const x of ps) if (!seen.has(x.ProductId)) { seen.add(x.ProductId); all.push(x); fresh++; }
    V.prog = 'side ' + p + '/' + pages + ' (' + all.length + ')';
    if (!ps.length || !fresh) break;
  }
  vinLog('katalog: ' + all.length + ' (' + pages + ' sider)');
  const camp = {};
  for (const x of all) {
    const nm = String(x.Name || '').trim(); if (!nm || x.Type !== 'Wine' || x.EventLocationName || VIN_NOT.test(nm) || /smagekasse|kassen\b|pakke|gavekurv|smagning/i.test(nm)) continue;
    const sd = String(x.ShortDescription || '').split(/\s+-\s+/).map(s => s.trim());
    const size = sd.find(s => /^\d+([.,]\d+)?\s*l$/i.test(s)); const lit = size ? parseFloat(size.replace(',', '.')) : null;
    const yy = sd.find(s => /^(19|20)\d\d$/.test(s)); const prod = sd.length >= 3 ? sd.slice(1, -1).join(' - ') : sd.length === 2 && !size ? sd[1] : null;
    const pr = x.Pricing || {}; let p = lgNum(pr.CurrentPrice); if (!p) continue;
    const rec = { i: String(x.ProductId), n: nm, b: prod && !/^nv$/i.test(prod) ? prod : null, p, s: x.Stock && x.Stock.State === 'InStock' ? 1 : 0,
      u: location.origin + (x.RelativeUrl || ''), y: yy ? +yy : vinYear(nm), z: lit ? Math.round(lit * 1000) / 10 : vinSize(nm) || 75 };
    const c = pr.Campaign; if (c) { camp[c.CampaignType] = (camp[c.CampaignType] || 0) + 1;
      const q = +((String(c.Text || '').match(/v\/\s*(\d+)/) || [])[1] || 0), cp = lgNum(c.Price);
      if (c.CampaignType === 'CampaignTakeX' && cp) { if (q > 1 && cp < p - 0.01) rec.t = [[q, cp]]; else if (q === 1 && cp < p - 0.01) { rec.pn = p; rec.p = cp; } } }
    const rv = x.ProductReview; if (rv && rv.Reviewer) { const sc = lgScore(rv); if (sc) rec.sc = [sc]; }
    vinAdd(rec);
  }
  vinLog('kampagnetyper: ' + JSON.stringify(camp));
};
// "94 & 4 stjerner" → 94; Jancis Robinson "16" → 16/20; stjerner alene og Vivino bruges ikke
function lgScore(rv) {
  const who = String(rv.Reviewer || '').trim(); if (!who || /vivino|cellartracker/i.test(who)) return null;
  const m = String(rv.Score || '').match(/(\d{2,3}(?:[.,]\d)?)(?:\s*[-–\/]\s*(\d{2,3}))?/); if (!m) return null;
  const a = parseFloat(m[1].replace(',', '.')), b = m[2] ? +m[2] : null; const hi = b ? Math.max(a, b) : a, lo = b ? Math.min(a, b) : null;
  const of = hi <= 20 ? 20 : 100; if ((of === 100 && hi < 80) || (of === 20 && hi < 12)) return null;
  return lo && lo < hi ? [who, hi, of, lo] : [who, hi, of];
}
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []); const B = LG_BUILD();
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.i && !r._d && !r._base && r.s && !known.has(r.i));
  const lim = window.VIN_LIMIT ? todo.slice(0, window.VIN_LIMIT) : todo;
  await vinPool(lim, 2, async ([k, r]) => { const d = await lgDetail(r, B); if (d) V.lines[k] = JSON.stringify(d); await vinSleep(350); }, 'produktsider');
};
async function lgDetail(r, B) {
  const path = new URL(r.u).pathname.replace(/^\/|\/$/g, '');
  const j = await vinJSON(`/_next/data/${B}/${path}.json`); const P = (((j || {}).pageProps || {}).initialData || {}).Product; if (!P) return null;
  const S = {}; for (const g of P.SpecificationGroups || []) for (const s of g.Specifications || []) S[s.Name] = (s.Values || []).map(v => String(v.Value || '').trim()).filter(Boolean);
  const one = k => (S[k] || [])[0] || null;
  if (one('Land')) r.co = one('Land');
  const reg = [one('Region'), one('Distrikt')].filter(Boolean); if (reg.length) r.r = reg.join(' > ');
  if ((S['Druer'] || []).length) r.g = S['Druer'];
  if (one('Producent')) r.b = one('Producent');
  if (/^(19|20)\d\d$/.test(one('Årgang') || '')) r.y = +one('Årgang');
  if ((S['Type'] || []).length) { r.c = S['Type'][0]; r.cat = S['Type'].join(' > '); }
  if (one('Alkoholprocent')) r.a = lgNum(one('Alkoholprocent'));
  if (one('Restsukker')) { const v = parseFloat(String(one('Restsukker')).replace(',', '.')); if (v >= 0) r.rs = v; }
  if (one('Nettoindhold')) { const l = parseFloat(String(one('Nettoindhold')).replace(',', '.')); if (l > 0.05 && l < 20) r.z = Math.round(l * 1000) / 10; }
  if ((S['Passer godt til'] || []).length) r.f = S['Passer godt til'].join(', ');
  if (one('Forventet holdbarhed')) r.dw = one('Forventet holdbarhed');
  const pf = (S['Produktionsform'] || []).join(' '); if (/økolog|organic|biologi/i.test(pf)) r.o = ['oko']; if (/biodyn/i.test(pf)) r.o = (r.o || []).concat('bio');
  if ((S['Nøgleord'] || []).length) r.ar = S['Nøgleord'].slice(0, 8);
  const tn = vinText(P.Description, 600); if (tn) r.tn = tn;
  const sc = (P.ProductReviews || []).map(lgScore).filter(Boolean); if (sc.length) r.sc = sc;
  r.scv = 1; r.dt = 1; return r;
}
vinStart('loegismose');
