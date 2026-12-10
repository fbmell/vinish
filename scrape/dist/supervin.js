// Genereret af scrape/build.py – ret i scrape/common.js og scrape/supervin.js
window.VIN_TERMS = ["Cabernet Sauvignon", "Cabernet", "Merlot", "Merlot Noir", "Cabernet Franc", "Bouchet", "Breton", "Petit Verdot", "Malbec", "Auxerrois", "Carmenère", "Grande Vidure", "Pinot Noir", "Spätburgunder", "Pinot Nero", "Blauburgunder", "Gamay", "Gamay Noir", "Syrah", "Shiraz", "Grenache", "Garnacha", "Cannonau", "Garnatxa", "Mourvèdre", "Monastrell", "Mataro", "Carignan", "Cariñena", "Mazuelo", "Carignano", "Cinsault", "Cinsaut", "Tempranillo", "Tinta Roriz", "Aragonez", "Tinto Fino", "Sangiovese", "Brunello", "Prugnolo Gentile", "Morellino", "Nebbiolo", "Spanna", "Chiavennasca", "Barbera", "Dolcetto", "Montepulciano", "Primitivo", "Zinfandel", "Crljenak Kaštelanski", "Tribidrag", "Nero d'Avola", "Calabrese", "Aglianico", "Corvina", "Corvina Veronese", "Lagrein", "Negroamaro", "Touriga Nacional", "Baga", "Pinotage", "Zweigelt", "Rotburger", "Blaufränkisch", "Lemberger", "Kékfrankos", "Saperavi", "Tannat", "Harriague", "Mencía", "Jaen", "Bobal", "Nerello Mascalese", "Grignolino", "Frappato", "Schiava", "Vernatsch", "Trollinger", "Xinomavro", "Agiorgitiko", "St. George", "Pinot Meunier", "Meunier", "Schwarzriesling", "Chardonnay", "Sauvignon Blanc", "Fumé Blanc", "Muskat-Silvaner", "Riesling", "Rheinriesling", "Weißer Riesling", "Chenin Blanc", "Steen", "Pineau de la Loire", "Sémillon", "Semillon", "Viognier", "Gewürztraminer", "Traminer Aromatico", "Roter Traminer", "Pinot Gris", "Pinot Grigio", "Grauburgunder", "Ruländer", "Pinot Blanc", "Weißburgunder", "Pinot Bianco", "Grüner Veltliner", "Grüner", "Weißgipfler", "Albariño", "Alvarinho", "Verdejo", "Godello", "Gouveio", "Viura", "Macabeo", "Macabeu", "Xarel·lo", "Xarello", "Pansa Blanca", "Parellada", "Muscat", "Moscato", "Moscatel", "Muskateller", "Furmint", "Trebbiano", "Ugni Blanc", "Trebbiano Toscano", "Vermentino", "Rolle", "Pigato", "Garganega", "Fiano", "Greco", "Greco Bianco", "Cortese", "Arneis", "Glera", "Prosecco", "Assyrtiko", "Torrontés", "Melon de Bourgogne", "Muscadet", "Melon", "Aligoté", "Marsanne", "Roussanne", "Müller-Thurgau", "Rivaner", "Silvaner", "Sylvaner", "Scheurebe", "Palomino", "Listán", "Palomino Fino", "Pedro Ximénez", "Picpoul", "Piquepoul Blanc", "Colombard", "Petit Manseng", "Savagnin", "Traminer", "Encruzado", "Loureiro", "Gros Manseng", "Moschofilero", "Rkatsiteli", "Bordeaux", "Médoc", "Pauillac", "Margaux", "Saint-Julien", "Saint-Estèphe", "Pessac-Léognan", "Saint-Émilion", "Pomerol", "Sauternes", "Bourgogne", "Chablis", "Côte de Nuits", "Côte de Beaune", "Côte Chalonnaise", "Mâconnais", "Beaujolais", "Champagne", "Alsace", "Loire", "Sancerre & Pouilly-Fumé", "Vouvray & Montlouis", "Chinon & Bourgueil", "Nordrhône", "Sydrhône", "Languedoc-Roussillon", "Provence", "Sydvestfrankrig", "Jura", "Savoie", "Piemonte", "Barolo", "Barbaresco", "Toscana", "Chianti", "Montalcino", "Veneto", "Trentino-Alto Adige", "Friuli", "Abruzzo", "Puglia", "Campania", "Sicilien", "Etna", "Sardinien", "Lombardiet", "Marche & Umbrien", "Rioja", "Ribera del Duero", "Toro", "Rueda", "Rías Baixas", "Bierzo & Ribeira Sacra", "Priorat", "Penedès & Cava", "Jerez (Sherry)", "La Mancha & Valencia", "Navarra & Aragón", "Douro", "Vinho Verde", "Dão", "Bairrada", "Alentejo", "Mosel", "Rheingau", "Pfalz & Rheinhessen", "Baden & Franken", "Wachau & Kamptal", "Burgenland", "Tokaj", "Grækenland", "Georgien", "Napa Valley", "Sonoma", "Californien", "Oregon & Washington", "Mendoza", "Salta", "Chiles centraldal", "Chiles kystdale", "Barossa", "McLaren Vale", "Coonawarra & Clare", "Margaret River", "Victoria & Tasmanien", "Hunter Valley", "Marlborough", "Central Otago", "Hawke's Bay", "Stellenbosch", "Swartland", "Sydafrikas sydkyst", "England", "Danmark", "Libanon", "Israel", "Schweiz", "Slovenien & Kroatien", "Uruguay", "Canada", "Frankrig", "Italien", "Spanien", "Portugal", "Tyskland", "Østrig", "Ungarn", "USA", "Argentina", "Chile", "Australien", "New Zealand", "Sydafrika", "Storbritannien", "Slovenien", "Kroatien", "Moldova", "Rumænien", "Bulgarien", "Luxembourg", "Mexico", "Brasilien", "Kina", "Japan", "Tyrkiet", "Cypern", "Marokko", "rødvin", "hvidvin", "rosé", "cava", "crémant", "mousserende", "portvin", "sherry", "madeira", "dessertvin", "orange", "naturvin", "økologisk", "magnum", "halvflaske", "bag in box", "château", "domaine", "bodega", "tenuta", "weingut", "quinta"];
window.VIN_KNOWN = [];
// Vinish – fælles kode for scraperne. Køres i den indbyggede browser på butikkens egen side (javascript_tool).
window.vinAfter = null; // sættes af scrapere med et efterfølgende detaljepas
// build.py sætter window.VIN_TERMS (søgeord fra vidensbasen) og window.PINS foran og butikkens scraper bagefter.
// Resultatet ligger i window.__vin = {status, shop, n, lines: [JSON-linjer], log: []}; hent det i bidder med vinChunk(i).
window.vinSleep = ms => new Promise(r => setTimeout(r, ms));
// Når browserpanelet er skjult, drosler Chrome/Electron setTimeout på siden kraftigt (op til ét vågn pr. minut).
// Timere i en Web Worker rammes ikke, så pausen ligger dér, hvis siden tillader workers (ellers den almindelige).
try {
  const wk = new Worker(URL.createObjectURL(new Blob(['onmessage = e => setTimeout(() => postMessage(e.data.id), e.data.ms)'], { type: 'text/javascript' })));
  const waits = new Map(); let n = 0; wk.onmessage = e => { const r = waits.get(e.data); waits.delete(e.data); if (r) r(); };
  wk.onerror = () => { window.vinSleep = ms => new Promise(r => setTimeout(r, ms)); for (const r of waits.values()) r(); };
  window.vinSleep = ms => new Promise(r => { const id = ++n; waits.set(id, r); wk.postMessage({ id, ms }); });
} catch (e) { }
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
window.vinNum = s => { if (s == null) return null; if (typeof s === 'number') return s; if (/^\s*-?\d+(\.\d{1,2}|\.\d{4,})?\s*$/.test(String(s))) return parseFloat(s); const m = String(s).replace(/\s/g, '').match(/-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d+(?:[.,]\d+)?/); /* "1319,40" må ikke blive 131 */ if (!m) return null; let x = m[0]; if (/,\d+$/.test(x)) x = x.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}$/.test(x) && !/\.\d{1,2}$/.test(x)) x = x.replace(/\./g, ''); return parseFloat(x); };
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
  window.vinRun().then(() => window.vinAfter ? window.vinAfter() : null).then(() => { window.__vin.status = 'færdig'; }).catch(e => { window.__vin.status = 'FEJL ' + e; console.error(e); });
  return 'startet ' + shop;
};
// Status (kort) – til at følge med under kørslen.
window.vinStatus = () => { const V = window.__vin; return V ? `${V.shop}: ${V.status}, ${V.n} varer${V.prog ? ', ' + V.prog : ''}${V.log.length ? ' | ' + V.log.slice(-3).join(' | ') : ''}` : 'ikke startet'; };
// Resultat i bidder på højst 180.000 tegn, polstret til 200.000, så værktøjssvaret gemmes som fil (VINISHDATA-tricket fra Flaskers
// FLASKERDATA). Enhedsbroen afkorter svar over ca. 258.000 tegn – derfor ikke Flaskers 330.000.
window.vinChunk = function (i, size = 180000) {
  const V = window.__vin; const chunks = []; let cur = [], len = 0;
  for (const l of V.lines) { if (len + l.length > size && cur.length) { chunks.push(cur); cur = []; len = 0; } cur.push(l); len += l.length + 1; }
  if (cur.length) chunks.push(cur);
  const c = chunks[i] || [];
  const body = c.join('\n'); return `VINISHDATA_${V.shop}_${i + 1}_af_${chunks.length}\n` + body + '\nVINISHDATA_END\n' + 'x'.repeat(Math.max(0, 200000 - body.length));
};
// Kør fn over items med n samtidige "arbejdere" (hver holder VIN_PAUSE mellem sine forespørgsler via vinFetch).
window.vinPool = async function (items, n, fn, label) {
  const V = window.__vin; let next = 0, done = 0;
  const worker = async () => { while (next < items.length) { const i = next++; try { await fn(items[i], i); } catch (e) { vinLog('fejl ' + (label || '') + ' ' + i + ': ' + String(e).slice(0, 80)); } done++; if (V) V.prog = (label || 'varer') + ' ' + done + '/' + items.length; } };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
};
// Sætning om drikkevindue/lagring i en beskrivelse (tolkes af parseWindow i assemble). Kræver et årstal eller "N år".
window.vinWindowText = function (txt) {
  if (!txt) return null;
  for (const s of String(txt).replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/)) {
    if (/(drikkevindue|drikkeklar|drikkes (nu|fra|frem|allerede|over)|kan (med fordel )?(drikkes|gemmes|lagres)|lagringspotentiale|gemmes i|lagres i|holde sig|best from|drink (now|from|\d)|drinking window|fra (19|20)\d\d (til|-))/i.test(s) && /((19|20)\d\d|\d+\s*(år|years))/i.test(s)) return s.slice(0, 220);
  }
  return null;
};
// Kritikerens drikkevindue i et citat: "Best from 2026 through 2042", "Drink 2025-2035", "Drink now through 2030", "Drinking window 2024 – 2040".
window.vinCriticWindow = function (q) {
  const t = String(q || '');
  let m = t.match(/best (?:from|after) ((?:19|20)\d\d)\s*(?:through|to|until|-|–)\s*((?:19|20)\d\d)/i) || t.match(/drink(?:ing window)?:?\s*((?:19|20)\d\d)\s*(?:-|–|to|through)\s*((?:19|20)\d\d)/i) || t.match(/drink (?:it )?(?:from|between) ((?:19|20)\d\d)\s*(?:-|–|to|through|and)\s*((?:19|20)\d\d)/i);
  if (m) return [+m[1], +m[2]];
  m = t.match(/drink(?:ing)? now\s*(?:-|–|to|through|until)\s*((?:19|20)\d\d)/i) || t.match(/best now\s*(?:-|–|to|through)\s*((?:19|20)\d\d)/i);
  if (m) return [0, +m[1]]; // 0 = "nu" (sættes til kørselsåret i assemble)
  m = t.match(/best (?:after|from) ((?:19|20)\d\d)/i); if (m) return [+m[1], null];
  return null;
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
// Tekst før et afsnit om andre årgange ("Anmeldt i tidligere årgange", "Tidligere årgange", "Previous vintages") – point derefter gælder ikke denne vin.
window.vinThisVintage = t => String(t || '').split(/anmeldt i tidligere årgang|tidligere årgang|forrige årgang|previous vintage|other vintages/i)[0];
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

// ---------- detaljepas: rettelser til eksisterende varer ----------
// Henter butikkens nuværende katalog fra Vinish (raw/<butik>.jsonl på Pages), kører butikkens detaljefunktion (produktsiden) for
// varer på lager uden detaljer (dt) og lægger rettelser ud som {_patch: 1, i, …felter}. assemble.mjs fletter dem ind uden at røre priserne.
window.VIN_PATCH_KEYS = ['b', 'b2', 'g', 'r', 'co', 'y', 'a', 'c', 'dw', 'dwc', 'sc', 'scv', 'f', 'ar', 'st', 'fad', 'cl', 'rs', 'tn', 'gtin', 'ep', 'z', 'o', 'sw'];
window.vinPatchRun = function (shop, detail, opt = {}) {
  window.__vin = { status: 'kører', shop, n: 0, lines: [], seen: new Set(), log: [], started: new Date().toISOString() };
  const V = window.__vin;
  (async () => {
    let rows = opt.rows;
    if (!rows) { const txt = await (await fetch('https://fbmell.github.io/vinish/raw/' + shop + '.jsonl?v=' + Date.now())).text(); rows = txt.split('\n').filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l)); }
    const todo = rows.filter(opt.filter || (r => r.s && !r.dt));
    vinLog('detaljer for ' + todo.length + ' af ' + rows.length + ' varer');
    await vinPool(todo, opt.n || 2, async r => {
      const d = await detail(Object.assign({}, r)); if (!d) return;
      const out = { _patch: 1, i: r.i, u: r.u };
      for (const k of VIN_PATCH_KEYS) if (d[k] != null && d[k] !== '' && !(Array.isArray(d[k]) && !d[k].length)) out[k] = d[k];
      out.dt = 1; V.lines.push(JSON.stringify(out)); V.n = V.lines.length;
    }, 'detaljer');
  })().then(() => { V.status = 'færdig'; }).catch(e => { V.status = 'FEJL ' + e; });
  return 'startet detaljer ' + shop;
};

// Supervin – køres på https://www.supervin.dk. Kataloget søges med Algolia fra browseren; den nøgle bruger vi IKKE.
// I stedet læses selve brugerfladen (som champagne-projektet): hver kategoriside (?Products_dk%5Bpage%5D=N, 48 vine) indlæses i en
// usynlig iframe på Supervins egen side, og de viste kort (app-search-page-results article) læses med textContent.
// Kortet: navn (p.product-title a), land (flag-ikonets alt), anmeldelser (app-product-compact-rating: "96 Point" + kritiker;
// "95+ Point", "92-94 Point"; stjerner, "røde glas" og "⭐ 4,2" er ikke point), priser "1 fl. pr. stk. 209,95 DKK" og
// "6 fl. pr. stk. 89,95 DKK", "Udsolgt". Listen viser ikke, om en score gælder en tidligere årgang (data har is_previous_vintage).
window.vinRun = async function () {
  const V = window.__vin;
  const CATS = window.VIN_CATS || [['rodvin', 'Rødvin'], ['hvidvin', 'Hvidvin'], ['mousserende-vin', 'Mousserende'], ['rosevin', 'Rosévin'], ['portvin', 'Portvin'], ['dessertvin', 'Dessertvin'], ['sherry-hedvin', 'Hedvin'], ['orangevin', 'Orangevin']];
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:900px;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(f);
  const arts = () => { try { return [...f.contentDocument.querySelectorAll('app-search-page-results article')]; } catch (e) { return []; } };
  const firstHref = () => { const a = arts()[0]; const l = a && a.querySelector('p.product-title a'); return l ? l.getAttribute('href') : null; };
  const seen = new Set();
  for (const [slug, type] of CATS) {
    let pages = 1, prev = null;
    for (let p = 0; p < pages && p < 200; p++) {
      f.src = '/vin/' + slug + (p ? '?Products_dk%5Bpage%5D=' + (p + 1) : '');
      let ok = false;
      for (let t = 0; t < 40; t++) { await vinSleep(400); const fh = firstHref(); if (fh && fh !== prev && arts().length) { ok = true; break; } }
      await vinSleep(900);
      if (!ok) { vinLog(slug + ' side ' + (p + 1) + ': ingen nye kort'); break; }
      if (p === 0) { const m = ((f.contentDocument.body.textContent || '').match(/(\d[\d.]*)\s*produkter fundet/) || [])[1]; if (m) pages = Math.ceil(+m.replace(/\./g, '') / 48); }
      prev = firstHref(); V.prog = slug + ' ' + (p + 1) + '/' + pages + ' (' + V.n + ' vine)';
      for (const art of arts()) {
        const a = art.querySelector('p.product-title a'); if (!a) continue;
        const href = a.getAttribute('href'); if (seen.has(href)) continue; seen.add(href);
        const name = a.textContent.replace(/\s+/g, ' ').trim(); const t = art.textContent.replace(/\s+/g, ' ');
        const tiers = [...t.matchAll(/(\d+)\s*fl\.\s*pr\.\s*stk\.\s*(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK/g)].map(m => [+m[1], vinNum(m[2])]);
        const one = tiers.find(x => x[0] === 1); const p1 = one ? one[1] : tiers.length ? Math.max(...tiers.map(x => x[1])) : null;
        if (!(p1 > 0)) continue;
        const sc = [];
        art.querySelectorAll('app-product-compact-rating').forEach(r => {
          const pts = ((r.querySelector('app-product-compact-rating-points') || {}).title || '').trim(); const who = ((r.querySelector('span') || {}).textContent || '').replace(/\s+/g, ' ').trim();
          const m = pts.match(/^(\d{2,3})(?:\s*[-–]\s*(\d{2,3}))?\+?\s*Point$/i); if (!m || !who) return;
          if (m[2]) sc.push([who, +m[2], 100, +m[1]]); else sc.push([who, +m[1], 100]);
        });
        const flag = art.querySelector('app-product-tags img');
        vinAdd({ i: href.replace(/^\//, ''), n: name, p: p1, t: tiers.filter(x => x[0] > 1 && x[1] < p1 - 0.01), s: /udsolgt/i.test(t) ? 0 : 1, u: location.origin + href,
          c: type, co: flag ? flag.alt : null, y: vinYear(name), z: vinSize(name) || (/magnum/i.test(name) ? 150 : null), sc });
      }
      await vinSleep(1200);
    }
  }
  f.remove();
  // Produktsiden for nye varer på lager: Angular-siden har alle felter som JSON i <script id="ng-state"> (query-getPageInfo → product.meta).
  const known = new Set(window.VIN_KNOWN || []);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinSupervinDetail(r); if (d) V.lines[k] = JSON.stringify(d); }, 'produktsider');
};
window.vinSupervinDetail = async function (r) {
  const h = await (await vinFetch(r.u)).text();
  const m = h.match(/<script id="ng-state" type="application\/json">([\s\S]*?)<\/script>/); if (!m) return null;
  const st = JSON.parse(m[1]); const k = Object.keys(st).find(x => x.startsWith('query-getPageInfo')); if (!k) return null;
  const p = (((st[k].data || {}).getPageInfo || {}).pageData || {}).product; if (!p || !p.meta) return null;
  const M = p.meta; const t = x => x && x.title && !/^øvrige$/i.test(x.title) ? x.title : null;
  if (M.producer && M.producer.title) r.b = M.producer.title;
  const g = (M.grapesV2 || []).map(x => x.title).filter(Boolean); if (g.length) r.g = g;
  if (t(M.countryEnt)) r.co = t(M.countryEnt);
  const reg = [t(M.areaEnt), t(M.districtEnt)].filter(Boolean); if (reg.length) r.r = reg.join(' > ');
  if (/^(19|20)\d\d$/.test(String(M.vintage || ''))) r.y = +M.vintage;
  if (M.alcohol) r.a = vinNum(M.alcohol);
  if (M.productSubType) r.c = M.productSubType;
  if (M.savingPotential) r.dw = 'Lagring ' + String(M.savingPotential).replace(/^\+\s*/, '');
  const sc = (M.ratings || []).filter(x => !x.isPreviousVintage && x.rating >= 80 && x.rating <= 100 && x.name).map(x => [String(x.name).replace(/\s+/g, ' ').trim(), +x.rating, 100, null, r.y || null]);
  if (sc.length) r.sc = sc;
  const f = (M.foods || []).map(x => x.label).filter(Boolean); if (f.length) r.f = f;
  const ar = (M.tastingNotes || []).map(x => x.title).filter(Boolean); if (ar.length) r.ar = ar;
  const stx = {}; if (M.powerValue) stx['krop'] = [+M.powerValue, 5]; if (M.sweetnessValue) stx['sødme'] = [+M.sweetnessValue, 5]; if (M.wineBodyValue) stx['tannin'] = [+M.wineBodyValue, 5];
  if (Object.keys(stx).length) r.st = stx;
  if ((M.barrelTypes || []).length) r.fad = M.barrelTypes.map(x => x.title).join(', ');
  if (p.isEnPrimeur) r.ep = 1;
  if (p.vismaSku && /^\d{13}$/.test(p.vismaSku)) r.gtin = p.vismaSku;
  const tn = vinText(p.tastingNotesDescription || p.shortText, 600); if (tn) r.tn = tn;
  r.dt = 1; return r;
};
vinStart('supervin');
