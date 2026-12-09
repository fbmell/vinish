// Genereret af scrape/build.py – ret i scrape/common.js og scrape/philipson.js
window.VIN_TERMS = ["Cabernet Sauvignon", "Cabernet", "Merlot", "Merlot Noir", "Cabernet Franc", "Bouchet", "Breton", "Petit Verdot", "Malbec", "Auxerrois", "Carmenère", "Grande Vidure", "Pinot Noir", "Spätburgunder", "Pinot Nero", "Blauburgunder", "Gamay", "Gamay Noir", "Syrah", "Shiraz", "Grenache", "Garnacha", "Cannonau", "Garnatxa", "Mourvèdre", "Monastrell", "Mataro", "Carignan", "Cariñena", "Mazuelo", "Carignano", "Cinsault", "Cinsaut", "Tempranillo", "Tinta Roriz", "Aragonez", "Tinto Fino", "Sangiovese", "Brunello", "Prugnolo Gentile", "Morellino", "Nebbiolo", "Spanna", "Chiavennasca", "Barbera", "Dolcetto", "Montepulciano", "Primitivo", "Zinfandel", "Crljenak Kaštelanski", "Tribidrag", "Nero d'Avola", "Calabrese", "Aglianico", "Corvina", "Corvina Veronese", "Lagrein", "Negroamaro", "Touriga Nacional", "Baga", "Pinotage", "Zweigelt", "Rotburger", "Blaufränkisch", "Lemberger", "Kékfrankos", "Saperavi", "Tannat", "Harriague", "Mencía", "Jaen", "Bobal", "Nerello Mascalese", "Grignolino", "Frappato", "Schiava", "Vernatsch", "Trollinger", "Xinomavro", "Agiorgitiko", "St. George", "Pinot Meunier", "Meunier", "Schwarzriesling", "Chardonnay", "Sauvignon Blanc", "Fumé Blanc", "Muskat-Silvaner", "Riesling", "Rheinriesling", "Weißer Riesling", "Chenin Blanc", "Steen", "Pineau de la Loire", "Sémillon", "Semillon", "Viognier", "Gewürztraminer", "Traminer Aromatico", "Roter Traminer", "Pinot Gris", "Pinot Grigio", "Grauburgunder", "Ruländer", "Pinot Blanc", "Weißburgunder", "Pinot Bianco", "Grüner Veltliner", "Grüner", "Weißgipfler", "Albariño", "Alvarinho", "Verdejo", "Godello", "Gouveio", "Viura", "Macabeo", "Macabeu", "Xarel·lo", "Xarello", "Pansa Blanca", "Parellada", "Muscat", "Moscato", "Moscatel", "Muskateller", "Furmint", "Trebbiano", "Ugni Blanc", "Trebbiano Toscano", "Vermentino", "Rolle", "Pigato", "Garganega", "Fiano", "Greco", "Greco Bianco", "Cortese", "Arneis", "Glera", "Prosecco", "Assyrtiko", "Torrontés", "Melon de Bourgogne", "Muscadet", "Melon", "Aligoté", "Marsanne", "Roussanne", "Müller-Thurgau", "Rivaner", "Silvaner", "Sylvaner", "Scheurebe", "Palomino", "Listán", "Palomino Fino", "Pedro Ximénez", "Picpoul", "Piquepoul Blanc", "Colombard", "Petit Manseng", "Savagnin", "Traminer", "Encruzado", "Loureiro", "Gros Manseng", "Moschofilero", "Rkatsiteli", "Bordeaux", "Médoc", "Pauillac", "Margaux", "Saint-Julien", "Saint-Estèphe", "Pessac-Léognan", "Saint-Émilion", "Pomerol", "Sauternes", "Bourgogne", "Chablis", "Côte de Nuits", "Côte de Beaune", "Côte Chalonnaise", "Mâconnais", "Beaujolais", "Champagne", "Alsace", "Loire", "Sancerre & Pouilly-Fumé", "Vouvray & Montlouis", "Chinon & Bourgueil", "Nordrhône", "Sydrhône", "Languedoc-Roussillon", "Provence", "Sydvestfrankrig", "Jura", "Savoie", "Piemonte", "Barolo", "Barbaresco", "Toscana", "Chianti", "Montalcino", "Veneto", "Trentino-Alto Adige", "Friuli", "Abruzzo", "Puglia", "Campania", "Sicilien", "Etna", "Sardinien", "Lombardiet", "Marche & Umbrien", "Rioja", "Ribera del Duero", "Toro", "Rueda", "Rías Baixas", "Bierzo & Ribeira Sacra", "Priorat", "Penedès & Cava", "Jerez (Sherry)", "La Mancha & Valencia", "Navarra & Aragón", "Douro", "Vinho Verde", "Dão", "Bairrada", "Alentejo", "Mosel", "Rheingau", "Pfalz & Rheinhessen", "Baden & Franken", "Wachau & Kamptal", "Burgenland", "Tokaj", "Grækenland", "Georgien", "Napa Valley", "Sonoma", "Californien", "Oregon & Washington", "Mendoza", "Salta", "Chiles centraldal", "Chiles kystdale", "Barossa", "McLaren Vale", "Coonawarra & Clare", "Margaret River", "Victoria & Tasmanien", "Hunter Valley", "Marlborough", "Central Otago", "Hawke's Bay", "Stellenbosch", "Swartland", "Sydafrikas sydkyst", "England", "Danmark", "Libanon", "Israel", "Schweiz", "Slovenien & Kroatien", "Uruguay", "Canada", "Frankrig", "Italien", "Spanien", "Portugal", "Tyskland", "Østrig", "Ungarn", "USA", "Argentina", "Chile", "Australien", "New Zealand", "Sydafrika", "Storbritannien", "Slovenien", "Kroatien", "Moldova", "Rumænien", "Bulgarien", "Luxembourg", "Mexico", "Brasilien", "Kina", "Japan", "Tyrkiet", "Cypern", "Marokko", "rødvin", "hvidvin", "rosé", "cava", "crémant", "mousserende", "portvin", "sherry", "madeira", "dessertvin", "orange", "naturvin", "økologisk", "magnum", "halvflaske", "bag in box", "château", "domaine", "bodega", "tenuta", "weingut", "quinta"];
window.VIN_KNOWN = [];
// Vinish – fælles kode for scraperne. Køres i den indbyggede browser på butikkens egen side (javascript_tool).
// build.py sætter window.VIN_TERMS (søgeord fra vidensbasen) og window.PINS foran og butikkens scraper bagefter.
// Resultatet ligger i window.__vin = {status, shop, n, lines: [JSON-linjer], log: []}; hent det i bidder med vinChunk(i).
window.vinSleep = ms => new Promise(r => setTimeout(r, ms));
window.VIN_PAUSE = window.VIN_PAUSE || 350; // ms mellem forespørgsler – skån butikken
// fetch med pause og nye forsøg ved 429/5xx.
window.vinFetch = async function (u, opt) {
  for (let i = 0; i < 5; i++) {
    await vinSleep(VIN_PAUSE);
    try { const r = await fetch(u, Object.assign({ credentials: 'same-origin' }, opt)); if (r.status !== 429 && r.status < 500) return r; } catch (e) { }
    await vinSleep(1500 * (i + 1));
  }
  return fetch(u, opt);
};
window.vinJSON = async function (u, opt) {
  for (let i = 0; i < 3; i++) { try { const r = await vinFetch(u, opt); return JSON.parse((await r.text()).trim()); } catch (e) { await vinSleep(2000 * (i + 1)); } }
  throw new Error('JSON fejlede: ' + u);
};
window.vinDoc = async u => new DOMParser().parseFromString(await (await vinFetch(u)).text(), 'text/html');
// Størrelse i cl ud fra tekst ("75 cl", "0,75 l", "750 ml", "1,5 ltr", "Magnum").
window.vinSize = function (raw) {
  const t = String(raw || '').toLowerCase();
  let m = t.match(/(\d+(?:[.,]\d+)?)\s?(cl|ml|ltr|liter|l)\b/);
  if (!m) { if (/\bmagnum\b/.test(t)) return 150; if (/\bjeroboam\b/.test(t)) return 300; if (/\bhalv ?flaske|half bottle|demi\b/.test(t)) return 37.5; return null; }
  const v = parseFloat(m[1].replace(',', '.')); const u = m[2];
  const cl = u === 'cl' ? v : u === 'ml' ? v / 10 : v * 100;
  return cl >= 5 && cl <= 2000 ? Math.round(cl * 10) / 10 : null;
};
window.vinYear = function (raw) {
  const t = String(raw || '');
  if (/\b(nv|n\.v\.|non[- ]vintage|uden årgang)\b/i.test(t)) return null;
  const all = [...t.matchAll(/(?:^|[^\d])((?:19[5-9]|20[0-4])\d)(?!\d)/g)].map(m => +m[1]).filter(y => y <= new Date().getFullYear() + 1);
  return all.length ? all[all.length - 1] : null;
};
window.vinNum = s => { if (s == null) return null; if (typeof s === 'number') return s; const m = String(s).replace(/\s/g, '').match(/-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:[.,]\d+)?/); if (!m) return null; let x = m[0]; if (/,\d+$/.test(x)) x = x.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}$/.test(x) && !/\.\d{1,2}$/.test(x)) x = x.replace(/\./g, ''); return parseFloat(x); };
window.vinText = (html, max = 600) => { if (!html) return null; const d = document.createElement('div'); d.innerHTML = String(html); const t = d.textContent.replace(/\s+/g, ' ').trim(); return t ? t.slice(0, max) : null; };
// Ikke-vin: spiritus, øl, tilbehør, gaver med glas osv. (assemble.mjs filtrerer igen)
window.VIN_NOT = /\b(whisky|whiskey|gin|vodka|rom|rum|cognac|armagnac|calvados|grappa|likør|likoer|tequila|mezcal|brandy|snaps|akvavit|øl|oel|beer|cider|glas|glass|karaffel|proptrækker|oplukker|vinkøleskab|gavekort|smagekasse|smagning|arrangement|event|billet|kursus|bog|chokolade|kaffe|te |olivenolie|eddike|vinholder|vinreol|kasse med|blandet kasse|mix kasse|julekalender|kalender)\b/i;
window.vinAdd = function (rec) {
  const V = window.__vin;
  if (!rec || !rec.n || rec.p == null || !(rec.p > 0)) return false;
  const key = rec.i || rec.u; if (V.seen.has(key)) return false; V.seen.add(key);
  for (const k of Object.keys(rec)) if (rec[k] == null || rec[k] === '' || (Array.isArray(rec[k]) && !rec[k].length)) delete rec[k];
  if (rec.i && /^\d{12,}$/.test(String(rec.i))) rec.i = '~' + BigInt(rec.i).toString(36); // lange tal sløres ellers
  rec.n = String(rec.n).replace(/\s+/g, ' ').trim();
  V.lines.push(JSON.stringify(rec)); V.n = V.lines.length; return true;
};
window.vinLog = m => { (window.__vin.log = window.__vin.log || []).push(m); };
// Start: window.vinRun skal være defineret af butikkens scraper.
window.vinStart = function (shop) {
  window.__vin = { status: 'kører', shop, n: 0, lines: [], seen: new Set(), log: [], started: new Date().toISOString() };
  window.vinRun().then(() => { window.__vin.status = 'færdig'; }).catch(e => { window.__vin.status = 'FEJL ' + e; console.error(e); });
  return 'startet ' + shop;
};
// Status (kort) – til at følge med under kørslen.
window.vinStatus = () => { const V = window.__vin; return V ? `${V.shop}: ${V.status}, ${V.n} varer${V.prog ? ', ' + V.prog : ''}${V.log.length ? ' | ' + V.log.slice(-3).join(' | ') : ''}` : 'ikke startet'; };
// Resultat i bidder på ca. 200.000 tegn, pakket ind så værktøjssvaret gemmes som fil (VINISHDATA-tricket fra Flaskers FLASKERDATA).
window.vinChunk = function (i, size = 200000) {
  const V = window.__vin; const chunks = []; let cur = [], len = 0;
  for (const l of V.lines) { if (len + l.length > size && cur.length) { chunks.push(cur); cur = []; len = 0; } cur.push(l); len += l.length + 1; }
  if (cur.length) chunks.push(cur);
  const c = chunks[i] || [];
  return `VINISHDATA_${V.shop}_${i + 1}_af_${chunks.length}\n` + c.join('\n') + '\nVINISHDATA_END\n' + 'x'.repeat(Math.max(0, 330000 - len));
};
// Opdagelse: vis rå data for at tilpasse en scraper (fx de felter, et JSON-endpoint returnerer).
window.vinPeek = async (u, n = 3000) => { const t = await (await fetch(u)).text(); return t.slice(0, n); };
// Specifikationer fra en produktside: par af etiket → værdi fra tabeller, definitionslister og "Etiket: værdi"-linjer.
window.vinSpecs = function (doc) {
  const out = {}; const put = (k, v) => { k = String(k || '').replace(/\s+/g, ' ').replace(/[:：]\s*$/, '').trim(); v = String(v || '').replace(/\s+/g, ' ').trim(); if (k && v && k.length < 40 && v.length < 400 && !out[k]) out[k] = v; };
  doc.querySelectorAll('tr').forEach(tr => { const c = tr.querySelectorAll('th,td'); if (c.length === 2) put(c[0].textContent, c[1].textContent); });
  doc.querySelectorAll('dt').forEach(dt => { const dd = dt.nextElementSibling; if (dd && dd.tagName === 'DD') put(dt.textContent, dd.textContent); });
  doc.querySelectorAll('li, p, div').forEach(e => { if (e.children.length > 3) return; const t = e.textContent.replace(/\s+/g, ' ').trim(); const m = t.match(/^([A-Za-zÆØÅæøåé /-]{3,30}):\s*(.{1,200})$/); if (m) put(m[1], m[2]); });
  // to søskende-elementer: <span class=label>Land</span><span>Frankrig</span>
  doc.querySelectorAll('[class*="label"],[class*="Label"],[class*="name"],[class*="title"]').forEach(e => { const n = e.nextElementSibling; if (n && e.children.length === 0 && n.children.length < 3 && e.textContent.trim().length < 30) put(e.textContent, n.textContent); });
  return out;
};
// schema.org Product fra JSON-LD
window.vinLD = function (doc) {
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) { try { const j = JSON.parse(s.textContent); for (const x of [].concat(j['@graph'] || j)) if (x && /Product/.test(x['@type'])) return x; } catch (e) { } }
  return null;
};
// Etiketter/attributkoder → rå felter. Virker både på danske etiketter fra produktsider og engelske attributkoder fra JSON.
window.VIN_MAP = [
  ['co', /^(land|country|oprindelsesland|country_of_origin|herkomst)$/i],
  ['r', /^(region|område|omraade|distrikt|district|appellation|underregion|subregion|sub_region|wine_region|vinregion|appelation|klassifikation|classification)$/i],
  ['g', /^(drue|druer|druesort|druesorter|grape|grapes|grape_variety|grape_varieties|druetype|druesammensætning|variety|varietal)$/i],
  ['y', /^(årgang|aargang|vintage|year)$/i],
  ['b', /^(producent|producer|vinhus|vingård|vingaard|winery|chateau|château|domaine|brand|mærke|maerke|manufacturer)$/i],
  ['z', /^(flaskestørrelse|flaskestoerrelse|størrelse|stoerrelse|indhold|volumen|volume|bottle_size|bottlesize|size|nettoindhold)$/i],
  ['a', /^(alkohol|alkoholprocent|alcohol|alc|abv|alkohol %|alkoholindhold)$/i],
  ['c', /^(type|vintype|farve|wine_type|winetype|kategori|category|vinkategori|color|colour)$/i],
  ['f', /^(passer til|serveres til|mad|food|food_pairing|foodpairing|serveringsforslag|velegnet til|anbefales til)$/i],
  ['dw', /^(drikkevindue|lagring|lagringspotentiale|holdbarhed|drikkeklar|drink window|drinking window|kan lagres|lagringsevne|drikkes)$/i],
  ['sr', /^(anmeldelser|point|score|scores|rating|ratings|anmeldelse|reviews|kritikere|presse)$/i],
  ['tn', /^(smagsnote|smagsnoter|beskrivelse|description|tasting notes|tasting_note|smag)$/i],
  ['o', /^(økologi|økologisk|oekologisk|organic|certificering|bæredygtighed)$/i],
];
window.vinMapFields = function (obj, rec = {}) {
  for (const [k, v0] of Object.entries(obj || {})) {
    const v = Array.isArray(v0) ? v0.join(', ') : (v0 && typeof v0 === 'object') ? (v0.value ?? v0.label ?? v0.name ?? '') : v0;
    if (v == null || v === '') continue;
    const hit = VIN_MAP.find(([, re]) => re.test(String(k).trim()));
    if (!hit) continue; const f = hit[0];
    if (f === 'g') rec.g = rec.g || String(v).split(/\s*(?:,|\/|&| og |\+|;)\s*/).filter(Boolean);
    else if (f === 'y') rec.y = rec.y || vinYear(v);
    else if (f === 'z') rec.z = rec.z || vinSize(String(v).match(/\d/) && !/[a-z]/i.test(String(v)) ? v + ' cl' : v);
    else if (f === 'a') rec.a = rec.a || vinNum(v);
    else if (f === 'sr') rec.sr = (rec.sr || []).concat(String(v).slice(0, 400));
    else if (f === 'o') { if (/øko|oeko|organic|bio/i.test(v)) rec.o = [...new Set([...(rec.o || []), 'oko'])]; }
    else if (f === 'tn') rec.tn = rec.tn || vinText(v);
    else if (!rec[f]) rec[f] = String(v).slice(0, 300);
  }
  return rec;
};
// Kritikerscorer i fri tekst: "James Suckling 94 point", "Wine Spectator: 92", "94 p. Robert Parker", "17/20 Jancis Robinson".
window.vinScoreText = function (txt) {
  if (!txt) return [];
  const t = String(txt).replace(/\s+/g, ' ');
  const out = [];
  const re = /([A-ZÆØÅ][A-Za-zÆØÅæøåéü&.'´ -]{1,40}?)\s*[:\-–(]?\s*(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*(100|20))?\s*(?:p\b|point|pts|pt\b|points)?/g;
  let m; while ((m = re.exec(t))) { const v = parseFloat(m[2].replace(',', '.')); const of = m[3] ? +m[3] : (v <= 20 ? 20 : 100); if ((of === 100 && v >= 80 && v <= 100) || (of === 20 && v >= 12 && v <= 20)) out.push([m[1].trim(), v, of]); }
  const re2 = /(\d{2,3})\s*(?:\/\s*100)?\s*(?:point|p\.|pts)\s*(?:fra|by|af|-|–)?\s*([A-ZÆØÅ][A-Za-zÆØÅæøåé&.' -]{2,40})/g;
  while ((m = re2.exec(t))) { const v = +m[1]; if (v >= 80 && v <= 100) out.push([m[2].trim(), v, 100]); }
  return out;
};

// Philipson Wine – køres på https://philipsonwine.com. Søgesiden henter produkter fra et JSON-feed
// (Default.aspx?…&feed=true&feedtype=productListOnly), som vi kalder med søgeord fra vidensbasen (druer, regioner, lande, typer)
// og bladrer igennem (PageNum). Detaljer (land, region, drue, producent, anmeldelser, drikkevindue) læses fra produktsiden –
// kun for varer, der ikke allerede er i Vinish (window.VIN_KNOWN), så ugentlige kørsler er hurtige.
window.vinRun = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []);
  const found = new Map();
  const feed = (q, page) => '/Default.aspx?Search=' + encodeURIComponent(q) + '&ID=6301&DefaultSortValues=SpBottleSizePriority,SpCalculatedPrice&DefaultSortDirections=ASC,ASC&DoNotShowVariantsAsSingleProducts=True&feed=true&redirect=false&HideDefaultFacets=True&feedtype=productListOnly&PageSize=48&PageNum=' + page;
  const terms = window.VIN_ONLY_TERMS || VIN_TERMS;
  let ti = 0;
  for (const q of terms) {
    ti++; V.prog = `søgning ${ti}/${terms.length} (${found.size} varer)`;
    for (let page = 1; page <= 30; page++) {
      let j; try { j = await vinJSON(feed(q, page)); } catch (e) { break; }
      const ps = []; for (const c of (j[0] && j[0].ProductsContainer) || []) for (const p of c.Product || []) ps.push(p);
      if (!found.size && ps[0]) vinLog('feed-felter: ' + Object.keys(ps[0]).join(','));
      let fresh = 0; for (const p of ps) if (!found.has(p.productId)) { found.set(p.productId, p); fresh++; }
      if (ps.length < 48 || !fresh) break;
    }
  }
  let k = 0;
  for (const [pid, p] of found) {
    k++; V.prog = `varer ${k}/${found.size}`;
    let g = {}; try { g = JSON.parse(p.googleImpression || '{}'); } catch (e) { }
    const unit = +p.priceDouble || +g.unitprice || +g.price;
    const km = (p.quantityDescription || '').match(/v\/\s*(\d+)/);
    const kolli = km ? +km[1] : 1;
    const t = kolli > 1 && g.price && g.price < unit ? [[kolli, +g.price]] : null;
    const rec = { i: String(pid), n: p.name, b: g.brand || p.manufacturer || p.brand, p: unit, t, s: !p.outOfStock && +(p.stockLevel || 0) > 0 ? 1 : 0, q: +(p.stockLevel || 0) || null,
      z: g.bottleSize ? +g.bottleSize : vinSize(p.quantityDescription || p.name), y: vinYear(p.name), u: 'https://philipsonwine.com' + p.link, cat: g.category || p.category };
    vinMapFields(p, rec);
    if (VIN_NOT.test(p.name) && !/vin|wine|champagne/i.test(rec.cat || '')) continue;
    if (!known.has(String(pid)) && window.VIN_DETAILS !== false) {
      try {
        const d = await vinDoc(rec.u);
        const ld = vinLD(d); const sp = vinSpecs(d);
        vinMapFields(sp, rec);
        if (ld) { rec.b = rec.b || (ld.brand && (ld.brand.name || ld.brand)); rec.tn = rec.tn || vinText(ld.description); }
        const rev = [...d.querySelectorAll('[class*="review" i],[class*="anmeld" i],[class*="rating" i],[id*="review" i]')].map(e => e.textContent).join(' ');
        const sc = vinScoreText(rev); if (sc.length) rec.sc = sc;
        if (!rec.f) { const m = (d.body.textContent || '').replace(/\s+/g, ' ').match(/(?:Passer til|Serveres til|Velegnet til)[:\s]+([^.]{3,160})/i); if (m) rec.f = m[1]; }
        if (!rec.dw) { const m = (d.body.textContent || '').replace(/\s+/g, ' ').match(/(?:Drikkevindue|Lagringspotentiale|Drikkes|Kan lagres)[:\s]+([^.]{3,80})/i); if (m) rec.dw = m[1]; }
      } catch (e) { vinLog('side fejlede: ' + rec.u); }
    }
    vinAdd(rec);
  }
};
vinStart('philipson');
