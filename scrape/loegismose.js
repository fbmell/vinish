// Løgismose – køres på https://www.loegismose.dk/kategorier/vin/23519/. Next.js: sidens egne data-filer
// (/_next/data/<build>/kategorier/vin/23519.json?page=N, 18 vine pr. side, ca. 90 sider) giver navn, pris, mængdetilbud ("pr. stk. v/6"),
// lager, én anmeldelse og ShortDescription "Årgang - Producent - 0.75l". Produktsiderne (/_next/data/<build>/produkter/<slug>/<id>.json)
// giver alt: pris, mængdetilbud, lager, land, region, distrikt, druer, alkohol, restsukker, holdbarhed, "Passer godt til", beskrivelse og alle
// anmeldelser. Kategorisiderne giver kun første side; varerne findes derfor via sitemap.xml. Søge-API'et (kræver en nøgle) bruges ALDRIG.
const LG_BUILD = () => JSON.parse(document.getElementById('__NEXT_DATA__').textContent).buildId;
const lgNum = s => { if (s == null) return null; const x = String(s).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.'); const v = parseFloat(x); return v > 0 ? v : null; };
window.vinRun = async function () {
  // Kategorisiderne leveres kun med første side fra serveren (resten hentes via et søge-API med nøgle, som Vinish ikke bruger),
  // så varerne findes i sitemap.xml, og hver vares egne data hentes (ca. 2.000 adresser, heraf ca. 1.600 vine).
  const V = window.__vin; const B = LG_BUILD();
  const t = await (await vinFetch('/sitemap.xml')).text();
  const urls = [...new Set([...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).filter(u => /\/produkter\/[^/]+\/\d+\/?$/.test(u)))];
  const FOOD = /\d+\s*-?(g|kg|ml)\b|--\d|kalender|olie|eddike|chokolade|kaffe|honning|pasta|risotto|\bris-|vingummi|lakrids|marmelade|sennep|salt|peber|krydderi|gavekort|smagning|kursus|event|billet|glas-|karaffel|proptraekker|gavekurv|kurv-|bog-|kage|slik|nodder|mandler|oliven-|tapenade|pesto|saft|juice|sirup|te-|ost-|polse|skinke|kasse|pakke/i;
  const todo = urls.filter(u => !FOOD.test(u.split('/produkter/')[1] || ''));
  vinLog('sitemap: ' + urls.length + ' varer, ' + todo.length + ' mulige vine');
  const lim = window.VIN_LIMIT ? todo.slice(0, window.VIN_LIMIT) : todo; let wine = 0, other = 0;
  await vinPool(lim, 2, async u => { const r = await lgDetail({ u }, B); if (r) { if (vinAdd(r)) wine++; } else other++; await vinSleep(300); }, 'varer');
  vinLog('vine: ' + wine + ', andre varer: ' + other);
};
// "94 & 4 stjerner" → 94; Jancis Robinson "16" → 16/20; stjerner alene og Vivino bruges ikke
function lgScore(rv) {
  const who = String(rv.Reviewer || '').trim(); if (!who || /vivino|cellartracker/i.test(who)) return null;
  const yr = ((String(rv.Description || '').replace(/<[^>]+>/g, ' ').slice(0, 60).match(/årgang\s*:?\s*((?:19|20)\d\d)/i)) || [])[1]; // "Årgang 2022" forrest i teksten: pointene gælder en anden årgang end varens
  const m = String(rv.Score || '').replace(/\s*\/\s*(?:100|20)\b/, '').match(/(\d{2,3}(?:[.,]\d)?)(?:\s*[-–\/]\s*(\d{2,3}))?/); if (!m) return null;
  const a = parseFloat(m[1].replace(',', '.')), b = m[2] ? +m[2] : null; const hi = b ? Math.max(a, b) : a, lo = b ? Math.min(a, b) : null;
  const of = hi <= 20 ? 20 : 100; if ((of === 100 && hi < 80) || (of === 20 && hi < 12)) return null;
  return yr ? [who, hi, of, lo && lo < hi ? lo : null, +yr] : lo && lo < hi ? [who, hi, of, lo] : [who, hi, of];
}
async function lgDetail(r, B) {
  const path = new URL(r.u).pathname.replace(/^\/|\/$/g, '');
  const j = await vinJSON(`/_next/data/${B}/${path}.json`); const P = (((j || {}).pageProps || {}).initialData || {}).Product; if (!P) return null;
  const nm = String(P.Name || '').trim(); if (P.Type !== 'Wine' || P.EventDetails || !nm || VIN_NOT.test(nm) || /smagekasse|kassen\b|pakke|gavekurv|smagning/i.test(nm)) return null;
  const v = (P.Variants || [])[0] || {}; const sp = v.SingleVariantPrice || {}; const p = lgNum(sp.CurrentPrice); if (!p) return null;
  Object.assign(r, { i: String(P.ProductId), n: nm, p, s: v.Stock && v.Stock.State === 'InStock' ? 1 : 0, u: location.origin + (P.RelativeUrl || '/' + path + '/') });
  const old = lgNum(sp.OldPrice); if (old && old > p + 0.01) r.pn = old;
  const tiers = [];
  for (const c of v.Campaigns || []) { const q = +((String(c.QuantityText || '').match(/(\d+)/) || [])[1] || 0), unit = lgNum(c.PricePerUnit) || (q ? lgNum(c.Price) / q : null); if (!q || !unit) continue;
    if (q > 1 && unit < r.p - 0.01) tiers.push([q, Math.round(unit * 100) / 100]); else if (q === 1 && unit < r.p - 0.01) { r.pn = r.pn || r.p; r.p = unit; } }
  if (tiers.length) r.t = tiers.sort((a, b) => a[0] - b[0]);
  r.im = vinImgOf(P.PrimaryImage) || vinImgOf(P.Images) || r.im; // {BaseUrl: "https://cdn.pim.loegismose.dk/media/…jpg"}
  const sd = String(P.ShortDescription || '').split(/\s+-\s+/).map(x => x.trim()); if (sd.length >= 3 && !/^nv$/i.test(sd[1])) r.b = sd.slice(1, -1).join(' - ');
  r.y = /^(19|20)\d\d$/.test(sd[0] || '') ? +sd[0] : vinYear(nm);
  const S = {}; for (const g of P.SpecificationGroups || []) for (const s of g.Specifications || []) S[s.Name] = (s.Values || []).map(v => String(v.Value || '').trim()).filter(Boolean);
  const one = k => (S[k] || [])[0] || null;
  if ((S['Type'] || []).some(x => /smagekasse|gave|event|tilbehør/i.test(x))) return null;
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
