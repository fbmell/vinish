// Nemlig.com – køres på https://www.nemlig.com. Siderne er server-renderede; data ligger som JSON i <script id="ng-state">.
// Kategorisiderne /kategori/vin-og-spiritus/<type>?page=N (80 pr. side) giver titel, "Land / Region / Årgang / 0,75 l / type",
// pris, førpris (priceOriginal), kampagnelinjer ("3 stk. 200,-") og lagerstatus. Produktsiden (/produkt/<id>) giver druesort, distrikt,
// "Egnet til", tilbuddets periode (campaignLabel.campaignPeriod) og en beskrivelse, hvis første linje har det fulde navn med producent.
// Produktsiderne hentes for alle vine hver gang (tilbudsperioderne skifter ugentligt; Nemligs tilbudsuge er mandag–søndag).
// Nemlig blokerer eksterne scripts: indsæt scrape/dist/nemlig.inline.js direkte.
// Point i beskrivelsen (23/12-2026: læses linje for linje – før kunne et tal springe videre til næste anmelder):
//   94/100 point - Winewherever, Rasmus Christensen (årg. 2022)   95 point / James Suckling (årg. 2023)   94/100 Flaskehalsen (årg. 2020)
//   99/99 point - Luca Maroni (årg. 2019, 2021, 2022)             92/100 point – Mad & Monopolet: <ny linje> Årgang 2023. …
//   "94 point. Her vælter mørke kirsebær …" - Vin For Kvinder v/Dorthe Kristine (årg. 2022)   (tal og anmelder i samme linje eller linjen efter)
// Uden årgang ved anmelderen medtages tallet kun, hvis ingen anden årgang er nævnt i linjen. → [kritiker, point, 100, null, årgang]
window.nemScores = function (txt) {
  const out = [], L = String(txt || '').replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<[^>]+>|[*_#\\]/g, ' ').replace(/[“”„]/g, '"').split(/\n+/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const yrs = s => { const m = String(s || '').match(/\((?:årg\.?|årgang|vintage)\s*([^)]*)\)/i); return m ? (m[1].match(/(?:19|20)\d\d/g) || []).map(Number) : []; };
  const put = (who, v, s, next) => {
    who = who.replace(/\(.*$/, '').replace(/\s+v(?:ed|\/)\s*.*$/i, '').replace(/^[\s:"\-–\/,]+|[\s:"\-–\/,.]+$/g, '').trim(); v = parseFloat(v.replace(',', '.'));
    if (!who || who.length > 60 || !(v >= 80 && v <= 100) || /\btop\b|chart|skema|vivino|challenge|awards?\b/i.test(who.replace(/vin-?top-?10/i, ''))) return;
    let y = yrs(s); if (!y.length) { const m = String(next || '').match(/^årgang\s*((?:19|20)\d\d)/i); if (m) y = [+m[1]]; }
    if (y.length) for (const k of y) out.push([who, v, 100, null, k]); else if (!/(?:19|20)\d\d/.test(s)) out.push([who, v, 100]);
  };
  L.forEach((l, i) => {
    let m = l.match(/^"?\s*(\d{2,3}(?:[.,]5)?)\s*\+?\s*(?:\/\s*(?:100|99)\s*)?(?:points?|pts|p)?\b\.?\s*[-–\/:]?\s*(?:fra\s+)?([A-ZÆØÅ][^"]{2,90})$/i);
    if (m && /point|pts|\/\s*(?:100|99)|^"?\s*\d{2,3}\s*p\b/i.test(l.slice(0, 22)) && !/[.!?]\s+[A-ZÆØÅ]/.test(m[2].replace(/\(.*$/, '').replace(/\b(?:v|dr|st)\./gi, ''))) { put(m[2], m[1], l, L[i + 1]); return; }
    // citat med tallet forrest og anmelderen til sidst: "94 point. …" - Navn (årg. 2022)
    const q = [l, l + ' ' + (L[i + 1] || '')].map(x => x.match(/^"\s*(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*100\s*)?(?:points?|pts|p)\b([^"]*)"\s*[-–\/]\s*([A-ZÆØÅ][^"()]{2,70}(?:\([^)]*\))?)/)).find(Boolean);
    if (q && !/\d{2,3}\s*(?:\/\s*100|points?\b)/i.test(q[2])) put(q[3], q[1], q[3], null);
  });
  return out;
};
window.vinRun = async function () {
  const V = window.__vin;
  const state = async u => { const h = await (await vinFetch(u)).text(); const m = h.match(/<script id="ng-state" type="application\/json">([\s\S]*?)<\/script>/); return m ? JSON.parse(m[1]) : {}; };
  const TYPES = { roedvin: 'Rødvin', hvidvin: 'Hvidvin', rosevin: 'Rosévin', 'mousserende-vin': 'Mousserende vin', 'port-og-dessertvin': 'Dessertvin', 'bag-in-box': '' };
  const items = new Map();
  for (const [slug, type] of Object.entries(TYPES)) {
    for (let page = 1; page <= 30; page++) {
      const st = await state('/kategori/vin-og-spiritus/' + slug + (page > 1 ? '?page=' + page : ''));
      const k = Object.keys(st).find(k => k.startsWith('category-page-data')); if (!k) break;
      const rc = (st[k].b || st[k]).requestedCategory || {}; const before = items.size;
      for (const it of rc.items || []) if (it.type === 'product' && it.product && !items.has(it.product.id)) items.set(it.product.id, [it.product, type]);
      V.prog = slug + ' side ' + page + ' (' + items.size + ')';
      if (items.size === before) break;
    }
  }
  vinLog('kategorier: ' + items.size + ' varer');
  const recs = [];
  for (const [id, [p, type]] of items) {
    const parts = String(p.description || '').split('/').map(x => x.trim());
    const z = vinSize(p.description); if (z == null) continue;
    // "6 x 0,75 l" = kasse: prisen er for hele kassen – omregnes til pr. flaske, og kassen er mindste køb
    const k2 = +((String(p.description || '').match(/(\d+)\s*x\s*[\d,.]+\s*(?:l|cl)\b/i) || [])[1] || 1);
    const yp = parts.find(x => /^(19|20)\d\d$/.test(x));
    const typ = type || (parts.find(x => /vin|champagne|cava|prosecco|port|sherry/i.test(x)) || '');
    const t = [];
    for (const cl of p.campaignLines || []) {
      const m = String(cl.text || '').match(/(\d+)\s*(?:stk\.?|fl\.?|for)\s*(\d+(?:\.\d{3})*(?:[.,]\d+)?)/i);
      if (m && +m[1] > 1) t.push([+m[1] * k2, Math.round(vinNum(m[2]) / (+m[1] * k2) * 100) / 100]);
    }
    const price = p.price / 100 / k2, orig = p.priceOriginal ? p.priceOriginal / 100 / k2 : null;
    recs.push({ i: String(id), n: p.title, p: Math.round(price * 100) / 100, pn: orig && orig > price + 0.5 ? Math.round(orig * 100) / 100 : null, t: t.length ? t : null, mk: k2 > 1 ? k2 : null,
      s: p.availability && p.availability.type === 'Available' ? 1 : 0, z, y: yp ? +yp : null, c: typ,
      co: parts[0] && !/\d/.test(parts[0]) ? parts[0] : null, r: parts[1] && !/\d|vin\b/i.test(parts[1]) ? parts[1] : null,
      u: 'https://www.nemlig.com/produkt/' + (p.url || id) });
  }
  await vinPool(recs, 2, async rec => {
    const st = await state('/produkt/' + rec.i);
    const k = Object.keys(st).find(k => k.startsWith('product-detail-page-data')); if (!k) return;
    const p = ((st[k].b || st[k]) || {}).product || {};
    const F = {}; String(p.detailGeneral || '').split(/\n+/).forEach(l => { const m = l.match(/^\*\*(.+?):\*\*\s*(.+)$/); if (m) F[m[1].trim()] = m[2].trim(); });
    const vh = F['Vinhus'] || F['Producent'] || F['Brand']; if (vh) rec.b = vh;
    if (F['Fadlagring']) rec.fad = F['Fadlagring'];
    if (F['Druesort']) rec.g = F['Druesort'].split(/,|\/|\bog\b/).map(x => x.trim()).filter(Boolean);
    if (F['Region'] || F['Distrikt']) rec.r = [F['Region'], F['Distrikt']].filter(Boolean).join(' > ');
    if (F['Oprindelsesland']) rec.co = F['Oprindelsesland'];
    if (F['Egnet til']) rec.f = F['Egnet til'].split(/,\s*/);
    if (F['Tørhedsgrad']) rec.sw = F['Tørhedsgrad'];
    if (F['Alkohol-%']) rec.a = vinNum(F['Alkohol-%']);
    if (!rec.y && /^(19|20)\d\d$/.test(F['Årgang'] || '')) rec.y = +F['Årgang'];
    // Første linje af beskrivelsen: "Ca Maritta Amarone della Valpolicella DOCG" – producenten står foran titlen.
    const first = String(p.detailDescription || '').split(/\n/)[0].replace(/[*_#]/g, '').trim();
    if (first && first.length < 120) {
      const ix = first.toLowerCase().indexOf(String(rec.n).toLowerCase());
      if (ix > 1) { if (!rec.b) rec.b = first.slice(0, ix).trim().replace(/[,–-]$/, '').trim(); rec.n = first; }
      else if (ix < 0 && first.length > rec.n.length && !/[.!?]$/.test(first)) rec.n2 = first;
    }
    const w = vinWindowText(String(p.detailDescription || '')); if (w) rec.dw = w;
    const sc = nemScores(p.detailDescription); if (sc.length) rec.sc = sc; rec.scv = 1;
    rec.tn = vinText(String(p.detailDescription || '').replace(/[*_#]/g, ''), 600);
    rec.im = rec.im || vinImgOf(p);
    const per = p.campaignLabel && p.campaignLabel.campaignPeriod; if (per && per.end && (rec.pn || rec.t)) rec.te = String(per.end).slice(0, 10);
    rec.dt = 1;
  }, 'produktsider');
  recs.forEach(r => vinAdd(r));
};
vinStart('nemlig');
