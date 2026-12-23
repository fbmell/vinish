// Vin med mere – køres på https://vinmedmere.dk. ScanNet/SmartWeb: kategorisiden henter selv sin liste fra butikkens offentlige
// /json/products?field=categoryId&id=<kategori>&limit=100&page=N (samme kald som siden laver). Felter: Title (med årgang og ofte
// alkohol/cl), Prices [{Amount, PriceMin, FullPriceMin}] (Amount 6 = pris pr. flaske ved 6), MinAmount (nogle sælges kun i 6),
// Stock/Soldout, ProducerTitle, CategoryTitle (land/område), Handle, Images, productCustomReviews [{title, value: "99 POINT"}].
// "ITALIENSK RØDVIN" → land; "AMARONE DELLA VALPOLICELLA", "RHÔNE RØDVINE" → område
const VMM_ADJ = { italiensk: 'Italien', fransk: 'Frankrig', spansk: 'Spanien', portugisisk: 'Portugal', tysk: 'Tyskland', østrigsk: 'Østrig', chilensk: 'Chile', argentinsk: 'Argentina', australsk: 'Australien', sydafrikansk: 'Sydafrika', amerikansk: 'USA', californisk: 'USA', newzealandsk: 'New Zealand', 'new zealandsk': 'New Zealand', ungarsk: 'Ungarn', græsk: 'Grækenland', libanesisk: 'Libanon', dansk: 'Danmark', uruguayansk: 'Uruguay', slovensk: 'Slovenien', kroatisk: 'Kroatien', georgisk: 'Georgien', engelsk: 'England', israelsk: 'Israel', moldovisk: 'Moldova', rumænsk: 'Rumænien', bulgarsk: 'Bulgarien', canadisk: 'Canada', mexicansk: 'Mexico', libansk: 'Libanon' };
window.vinVmmPlace = function (t) {
  t = vinText(t || '', 80); if (!t) return {}; const lo = t.toLowerCase();
  const m = lo.match(/^((?:new )?[a-zæøå]+sk)e?(?=\s|$)/); if (m && VMM_ADJ[m[1]]) return { co: VMM_ADJ[m[1]] };
  if (/^(champagne|bag-in-box|nye vine|billig vin|tilbud)/i.test(lo)) return lo.startsWith('champagne') ? { co: 'Frankrig', r: 'Champagne' } : {};
  const r = t.replace(/\b(rødvine?|hvidvine?|rosévine?|vine?)\b/gi, '').replace(/\s+/g, ' ').trim(); return r ? { r: r.charAt(0) + r.slice(1).toLowerCase() } : {};
};
window.vinRun = async function () {
  const V = window.__vin; const seen = new Map();
  const CATS = [[4, 'Rødvin'], [6, 'Hvidvin'], [89, 'Rosé'], [18, 'Mousserende'], [752, 'Mousserende'], [82, 'Portvin'], [232, 'Dessertvin']];
  for (const [id, type] of CATS) {
    let total = Infinity;
    for (let p = 1; (p - 1) * 100 < total && p <= 60; p++) {
      let j; try { j = await (await vinFetch('/json/products?currencyIso=DKK&field=categoryId&filter=%7B%7D&filterGenerate=false&id=' + id + '&limit=100&orderBy=-Sold&page=' + p)).json(); } catch (e) { vinLog('kategori ' + id + ' side ' + p + ' fejlede'); break; }
      total = +j.amount || 0; V.prog = type + ' ' + p + '/' + Math.ceil(total / 100);
      for (const x of j.products || []) if (!seen.has(x.Id)) seen.set(x.Id, [x, type]);
      if (!(j.products || []).length) break;
    }
    vinLog(type + ' (' + id + '): ' + seen.size + ' i alt');
  }
  for (const [id, [x, type]] of seen) {
    let nm = vinText(x.Title, 200) || ''; if (/smagekasse|gavekort|gaveæske|gavekasse|vinpakke|\bkasse\b|smagning|alkoholfri|bag[- ]?in[- ]?box|\bbib\b|\b[235](?:[.,]\d)?\s*l(?:iter)?\b/i.test(nm) || /bag-in-box/i.test(x.CategoryTitle || '')) continue;
    const z = vinSize(nm) || 75;
    nm = nm.replace(/\s+\d{1,2}(?:[.,]\d)?\s*%/g, '').replace(/\s+\d{2,3}(?:[.,]\d)?\s*cl\.?/gi, '').replace(/\s+-\s*$/, '').trim(); // "… 2021 14 % 75 cl."
    const pr = (x.Prices || []).filter(q => q.PriceMin > 0).sort((a, b) => a.Amount - b.Amount); if (!pr.length) continue;
    const base = pr[0], p = +base.PriceMin, full = +base.FullPriceMin;
    const tiers = pr.slice(1).filter(q => q.Amount <= 12 && q.PriceMin < p - 0.01);
    const rec = { im: x.Images && x.Images[0] ? new URL(x.Images[0], location.origin).href : null, i: String(id), n: nm, b: x.ProducerTitle || null, p, pn: full > p + 0.01 ? full : null,
      s: !x.Soldout && (x.Stock > 0 || x.AllowOutOfStockPurchase) ? 1 : 0, u: new URL(x.Handle, location.origin).href, c: type,
      ...vinVmmPlace(x.CategoryTitle),
      y: vinYear(nm), z, tn: vinText(x.DescriptionList, 400), ean: x.Ean || null };
    if (tiers.length) rec.t = [[tiers[0].Amount, +tiers[0].PriceMin]];
    if (base.Amount > 1 || x.MinAmount > 1) rec.min = Math.max(base.Amount, x.MinAmount || 1); // sælges kun i hele kasser
    const al = (x.Title || '').match(/(\d{1,2}(?:[.,]\d)?)\s*%/); if (al) rec.a = vinNum(al[1]);
    const sc = []; for (const rv of x.productCustomReviews || []) { const m = String(rv.value || '').match(/^(\d{2,3}(?:[.,]5)?)\s*(?:POINT|P\b|PTS)/i); if (m && !VIN_SCORE_LIST.test(rv.title + ' ' + rv.value)) sc.push([vinText(rv.title, 60), vinNum(m[1]), 100]); }
    if (sc.length) rec.sc = sc; rec.scv = 1;
    if (/økolog|organic|\bøko\b/i.test(nm)) rec.o = ['oko'];
    vinAdd(rec);
  }
  vinLog('varer: ' + V.n);
};
// Produktsiden (kun nye varer på lager) har tabellen "PRODUCENT: / LAND: / OMRÅDE: / DRUESORTER:" (m-product-customdata) – listens
// ProducerTitle er altid tom, og mange varer ligger i mærkekategorier ("CAMPO PIANO") uden land. Siderne er ISO-8859-1 og fylder op til
// 10 MB (indlejrede billeder), så teksten læses med et regulært udtryk i stedet for DOMParser.
window.VIN_STICKY_EXTRA = ['co', 'r'];
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []); if (window.VIN_DETAILS === false) return;
  let todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i)); if (window.VIN_LIMIT) todo = todo.slice(0, window.VIN_LIMIT);
  const caps = s => s && s === s.toUpperCase() && /[A-ZÆØÅ]{3}/.test(s) ? s.toLowerCase().replace(/(^|[\s\-./&(]|(?<![\p{L}])\p{L}['’´])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/(?<=\s)(De|Du|Des|Di|Del|Della|Dei|La|Le|Les|Y|E|Et|Von|Van|Og|Da|Do|Dos)(?=\s)/g, x => x.toLowerCase()) : s;
  await vinPool(todo, 2, async ([k, r]) => {
    const res = await vinFetch(r.u); if (!res.ok) throw new Error('HTTP ' + res.status);
    const t = new TextDecoder(/utf-8/i.test(res.headers.get('content-type') || '') ? 'utf-8' : 'windows-1252').decode(await res.arrayBuffer()); const F = {};
    if (!/m-product/.test(t)) throw new Error('ikke en produktside');
    for (const m of t.matchAll(/m-product-customdata-title">\s*([^<]{2,40}?):?\s*<\/td>\s*<td[^>]*>\s*<span[^>]*>([\s\S]{0,400}?)<\/span>/g)) { const v = vinText(m[2], 200); if (v && !(m[1].toUpperCase() in F)) F[m[1].toUpperCase()] = v; }
    // "DOMAINE DE MÉNARD (FAMILIEN LAFFITT …)", "CHÂTEAU ABELYCE / E.A.R.L. …" → navnet; "KOOPERATIV" er ikke en producent
    const b = (F['PRODUCENT'] || '').replace(/\s*\([^)]*\)?/g, ' ').split(/\s\/\s|;|\s[-–]\s/)[0].replace(/\s+/g, ' ').replace(/[\s.,]+$/, '').trim();
    if (b.length > 1 && !/^(kooperativ\w*|diverse|flere|ukendt|n\/a|premium wine selection|se .*|-+)$/i.test(b)) r.b = caps(b).slice(0, 80);
    if (F['LAND']) r.co = caps(F['LAND']).replace(/^Usa$/, 'USA').replace(/^(?:Syd|Nord|Øst|Vest|Central|Midt)[a-zæøå]*[ -]?(?=(?:Italien|Spanien|Frankrig|Tyskland)$)/i, '').replace(/^italien$/, 'Italien').replace(/^Frankring$/, 'Frankrig').replace(/^Chilie$/, 'Chile').slice(0, 40);
    if (F['OMRÅDE'] && !r.r) r.r = caps(F['OMRÅDE']).split(/\s*,\s*/).join(', ').slice(0, 120);
    if (F['DRUESORTER'] && !r.g) { const g = F['DRUESORTER'].split(/,|\/|\bog\b|&|\+/i).map(x => caps(x.replace(/\d+(?:[.,]\d+)?\s*%/g, '').trim())).filter(x => x.length > 2 && x.length < 40); if (g.length) r.g = g.slice(0, 8); }
    r.dt = 1; V.lines[k] = JSON.stringify(r);
  }, 'produktsider');
};
vinStart('vinmedmere');
