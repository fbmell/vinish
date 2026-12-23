#!/usr/bin/env node
// Vinish – samler butikkernes rå data til sidens filer.
//   node scrape/assemble.mjs            (dato = i dag; VIN_DATE=2026-12-14 for en anden dato)
// Ind:  raw/in/<butik>.jsonl   – nyeste kørsel (fra scrape/ingest.mjs), flettes ind i raw/<butik>.jsonl
//       raw/<butik>.jsonl      – butikkens katalog (seneste kendte linje pr. vare, med detaljer fra tidligere kørsler)
//       raw/hist/<butik>.json  – prishistorik pr. varenummer {sku: {dato: pris}} (kun på lager, 120 dage);
//                                pris = tal (én flaske), eller [én flaske, kassepris] når mængderabat ved højst 12 fl. er billigere
//       data/pins/<butik>.json – rettelser pr. varenummer {sku: {b, n, y, z, c, co, r, g, skip, xsc: [{c: kritiker-regex, v: point, why}]}}
//       data/aliases.json      – {producer: {fra: til}, cuvee: {fra: til}} (normaliserede navne)
// Ud:   data/wines.json, data/w/<xx>.json, data/h/<xx>.json, data/deals.json, data/producers.json, data/meta.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fold, norm, hid, typeOf } from '../js/lib/norm.js';
import { parseWindow, estimate } from '../js/lib/aging.js';
import { canonAroma } from '../js/lib/aromas.js';
import { goodPrice } from '../js/lib/goodprice.js';
import { imgUrls } from '../js/lib/img.js';
import { pickFinds, dealRank, fitsQty, topValue, topShops } from '../js/lib/picks.js';
import { QTYS } from '../js/lib/price.js';
import { writePages } from './pages.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const P = (...a) => path.join(ROOT, ...a);
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const readL = f => { try { return fs.readFileSync(f, 'utf8').split('\n').filter(l => l.trim()).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; } };
const DATE = process.env.VIN_DATE || new Date().toISOString().slice(0, 10);
const YEAR = +DATE.slice(0, 4);
const dayAdd = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const CASE_MAX = 12; // "kasse": mængdepriser ved højst 12 flasker tæller som kassepris
// kassepris = laveste flaskepris ved køb af højst CASE_MAX flasker (linjens trin t: [[antal, flaskepris], …])
const caseOf = r => (r.t || []).reduce((m, [q, v]) => (q <= CASE_MAX && v > 0 && v < m.p - 0.001 ? { p: v, q } : m), { p: r.p, q: 0 });
// historikkens værdier: tal = én flaske (= kassepris), [én flaske, kassepris] ellers
const histCase = v => (Array.isArray(v) ? v[1] : v);
const topOf = L => { const m = new Map(); for (const v of L) if (v != null) m.set(v, (m.get(v) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || (String(a[0]) < String(b[0]) ? -1 : 1)).map(x => x[0])[0] ?? null; }; // hyppigste værdi
const HIST_DAYS = 120, REF_DAYS = 90, STALE_DAYS = 21, OWN_DROP = 0.20, OWN_MIN_KR = 25, MARKET_DROP = 0.10;
const log = (...a) => console.log(...a);
// "BARBARESCO RISERVA RABAJA DOCG" → "Barbaresco Riserva Rabaja DOCG": versalnavne skrives om; forkortelser og romertal bevares
const isCaps = t => { const L = String(t).replace(/[^A-Za-zÆØÅæøåÉÈÀÂÊÎÔÛÄËÏÖÜÇéèàâêîôûäëïöüç]/g, ''); return L.length >= 6 && L === L.toUpperCase(); };
const KEEP_UP = new Set('DOC DOCG IGT IGP AOC AOP DOP DO DOQ DOCA VDP VDF GG VV XO LBV NV AVA PX VORS VOS VSOP OWC II III IV VI VII VIII IX XI XII USA UK BIO CVNE DAOU KWV'.split(' '));
const LOW = new Set('di del della delle dei de du des et en sur sous aux au of and y i da do dos das von vom zu am im d'.split(' '));
function smartCase(t) {
  // ord i versaler (mindst 3 bogstaver, eller 2 ved siden af andre versalord) skrives om; forkortelser og romertal bevares
  const parts = String(t).split(/(\s+|,)/), up = w => { const b = w.replace(/[^A-Za-zÆØÅÉÈÀÂÊÎÔÛÄËÏÖÜÇ]/g, ''); return b.length >= 2 && b === b.toUpperCase() && !KEEP_UP.has(w.replace(/[^A-Za-zÆØÅÉÈÀÂÊÎÔÛÄËÏÖÜÇ0-9]/g, '')) && !(b.length <= 4 && !/[AEIOUYÆØÅÉÈÀÂÊÎÔÛÄËÏÖÜ]/.test(b)); }; /* forkortelser uden vokaler (JCB, MRG, SJR, FX) bevares */
  const words = parts.map((w, i) => ({ w, i, up: up(w) })).filter(x => !/^(\s+|,)$/.test(x.w));
  const conv = new Set(); words.forEach((x, k) => { const L = x.w.replace(/[^A-Za-zÆØÅÉÈÀÂÊÎÔÛÄËÏÖÜÇ]/g, '').length; if (x.up && (L >= 3 || (words[k - 1] && words[k - 1].up) || (words[k + 1] && words[k + 1].up))) conv.add(x.i); });
  if (!conv.size) return t;
  let first = true;
  return parts.map((w, i) => {
    if (!conv.has(i)) { if (!/^(\s+|,)$/.test(w)) first = false; return w; }
    const lw = w.toLowerCase(), f = first; first = false;
    if (/^\d+er$/.test(lw)) return lw;
    if (!f && LOW.has(lw.replace(/[^a-zæøå']/g, ''))) return lw;
    return lw.replace(/(^|[-'’(\/.])([a-zæøåéèàâêîôûäëïöüç])/g, (m, a, b) => a + b.toUpperCase());
  }).join('');
}

// ---------- vidensbase ----------
const KB = { grapes: readJ(P('data/kb/grapes.json')).grapes, regions: readJ(P('data/kb/regions.json')).regions, countries: readJ(P('data/kb/countries.json')).countries, foods: readJ(P('data/kb/foods.json')).foods };
const shopsJ = readJ(P('data/shops.json'), { shops: [] });
const SHOPS = shopsJ.shops.map(s => s.id);
const SHOP_NAMES = new Set(shopsJ.shops.flatMap(x => [x.name, x.id]).map(x => fold(String(x)).trim()));
// data/aliases.json: b = butikkens producentfelt → rigtigt navn, producer = producentnøgle → producentnøgle, word = stavefejl i vinnavne,
// soft = ord, der er overflødige hos én producent ("Yellow Label" hos Veuve Clicquot), geo = steder, der ikke er regioner i vidensbasen,
// hard = det modsatte ("Rosso di Orma" ≠ "Orma"), phrase = flere ord, der hører sammen ("Viña 25"),
// house = ejere, der nogle gange skrives foran vingårdens navn ("Gaja Ca' Marcanda"), cuvee = cuvée-nøgle → cuvée-nøgle
const aliases = Object.assign({ b: {}, producer: {}, word: {}, soft: {}, hard: {}, phrase: {}, geo: [], house: [], cuvee: {} }, readJ(P('data/aliases.json'), {}));
const B_FIX = new Map(Object.entries(aliases.b).map(([a, b]) => [norm(a), b]));
const GRAPE = Object.fromEntries(KB.grapes.map(g => [g.id, g]));
const REGION = Object.fromEntries(KB.regions.map(r => [r.id, r]));
// navn → id-opslag (normaliseret), længste først når de søges i fri tekst
const grapeNames = []; for (const g of KB.grapes) for (const n of [g.name, ...(g.syn || [])]) if (norm(n).length >= 3) grapeNames.push([norm(n), g.id]);
grapeNames.push(['zinfandel', 'primitivo'], ['moscato', 'muscat'], ['muskat', 'muscat'], ['moscatel', 'muscat'], ['shiraz', 'syrah'], ['pinot grigio', 'pinot-gris'], ['grauburgunder', 'pinot-gris'], ['weissburgunder', 'pinot-blanc'], ['tinta roriz', 'tempranillo'], ['zibibbo', 'muscat'], ['pure fume', 'sauvignon-blanc']);
// nyere svamperesistente sorter (PIWI – Danmark, Sverige, Tyskland) med et klassisk drue-navn i navnet: "Cabernet Cortis" er ikke
// Cabernet Sauvignon. De står på listen uden id, så de "spiser" teksten uden at give en drue. Cabernet Cortis og Cantor er i
// vidensbasen fra 14/12 og står derfor ikke her.
for (const n of ['cabernet carbon', 'cabernet cubin', 'cabernet dorsa', 'cabernet mitos', 'cabernet jura', 'cabernet carol', 'cabernet blanc', 'cabernet noir', 'cabernet colonjes', 'cabernet volos', 'cabernet eidos', 'cabernet dorio', 'sauvignon rytos', 'sauvignon kretos', 'sauvignon nepis', 'sauvignon cita', 'sauvignon gryn', 'merlot khorus', 'merlot kanthus', 'pinot nova', 'pinot kors', 'pinot iska', 'muscat bleu', 'riesling x sylvaner']) grapeNames.push([n, null]);
grapeNames.sort((a, b) => b[0].length - a[0].length);
const regionNames = []; for (const r of KB.regions) for (const n of [r.name, r.id.replace(/-/g, ' '), ...(r.aliases || [])]) if (norm(n).length >= 3) regionNames.push([norm(n), r.id]);
regionNames.sort((a, b) => b[0].length - a[0].length);
const CO_EXTRA = { FR: 'france frankreich francia', IT: 'italy italia italien', ES: 'spain espana spanien', PT: 'portugal', DE: 'germany deutschland tyskland', AT: 'austria osterreich ostrig', US: 'usa united states amerika california californien', AR: 'argentina', CL: 'chile', AU: 'australia australien', NZ: 'new zealand ny zealand newzealand', ZA: 'south africa sydafrika', GR: 'greece graekenland hellas', HU: 'hungary ungarn', GE: 'georgia georgien', LB: 'lebanon libanon', IL: 'israel', CH: 'switzerland schweiz', SI: 'slovenia slovenien', HR: 'croatia kroatien', DK: 'denmark danmark', GB: 'england united kingdom storbritannien uk', CA: 'canada', UY: 'uruguay', MX: 'mexico mexiko', RO: 'romania rumaenien', BG: 'bulgaria bulgarien', MD: 'moldova', TR: 'turkey tyrkiet', CN: 'china kina', JP: 'japan', CZ: 'czech tjekkiet', MK: 'macedonia makedonien nordmakedonien', UA: 'ukraine', SE: 'sweden sverige', LU: 'luxembourg luxemburg', SK: 'slovakia slovakiet', AM: 'armenia armenien', BR: 'brazil brasilien', RS: 'serbia serbien' };
const coNames = []; for (const c of KB.countries) { coNames.push([norm(c.name), c.id]); for (const x of (CO_EXTRA[c.id] || '').split(' ')) if (x) coNames.push([x, c.id]); }
coNames.push(['united states', 'US'], ['new zealand', 'NZ'], ['south africa', 'ZA'], ['ny zealand', 'NZ'], ['united kingdom', 'GB']);
coNames.sort((a, b) => b[0].length - a[0].length);
// producentnøgler er uden bindeord ("bouchard pere fils"), så teksten prøves også uden: "… Bouchard Père et Fils"
const CONN_RE = /(?<=\S)\s+(?:et|and|og|und|y|e)\s+(?=\S)/g;
const has = (hay, needle) => (' ' + hay + ' ').includes(' ' + needle + ' ') || (' ' + hay.replace(CONN_RE, ' ') + ' ').includes(' ' + needle + ' ');
const findIn = (txt, list) => { const t = norm(txt); if (!t) return null; for (const [n, id] of list) if (has(t, n)) return id; return null; };
const PIWI = new Set(['solaris', 'rondo', 'regent', 'cabernet-cortis', 'cabernet-cantor', 'leon-millot', 'johanniter', 'souvignier-gris', 'muscaris', 'hibernal', 'merzling', 'phoenix']);
const PIWI_CO = new Set(['DK', 'SE', 'NO', 'FI', 'DE', 'NL', 'BE', 'LU', 'GB', 'CH', 'AT', 'CZ', 'PL', 'FR']);
const findAll = (txt, list) => { let t = ' ' + norm(txt) + ' '; const out = []; for (const [n, id] of list) if (t.includes(' ' + n + ' ')) { if (id && !out.includes(id)) out.push(id); t = t.split(' ' + n + ' ').join(' # '); } return out; };

// ---------- kritikere ----------
// [navnemønster, visningsnavn, international?]. Kun kendte kritikere tages med (ellers fanger tekstsøgningen for meget).
const CRITICS = [
  [/parker|wine advocate|\brp\b|\bwa\b/, 'Robert Parker / Wine Advocate', 1], [/suc?kling|\bjs\b/, 'James Suckling', 1], [/wine spectator|\bws\b/, 'Wine Spectator', 1],
  [/wine enthusiast|\bwe\b/, 'Wine Enthusiast', 1], [/jancis|\bjr\b/, 'Jancis Robinson', 1], [/decanter/, 'Decanter', 1], [/vinous|galloni/, 'Vinous', 1],
  [/falstaff/, 'Falstaff', 1], [/tim atkin|atkin/, 'Tim Atkin', 1], [/dunnuck|\bjd\b/, 'Jeb Dunnuck', 1], [/halliday/, 'James Halliday', 1], [/wine spirits/, 'Wine & Spirits', 1],
  [/bettane/, 'Bettane & Desseauve', 1], [/penin/, 'Guía Peñín', 1], [/burghound|meadows/, 'Burghound', 1], [/jasper morris|inside burgundy/, 'Jasper Morris', 1], [/tanzer/, 'Stephen Tanzer', 1],
  [/andreas larsson/, 'Andreas Larsson', 1], [/del monego/, 'Markus del Monego', 1], [/luca maroni/, 'Luca Maroni', 0], [/doctor wine|doctorwine/, 'Doctor Wine', 1],
  [/neal martin/, 'Neal Martin', 1], [/lisa perrotti|perrotti brown/, 'Lisa Perrotti-Brown', 1], [/wine independent/, 'The Wine Independent', 1], [/gilbert gaillard/, 'Gilbert & Gaillard', 0],
  [/vinum/, 'Vinum', 1], [/eichelmann/, 'Eichelmann', 1], [/gault millau/, 'Gault&Millau', 1], [/descorchados/, 'Descorchados', 1], [/platter/, "Platter's", 1], [/wine orbit/, 'Wine Orbit', 1], [/bob campbell/, 'Bob Campbell', 1],
  [/mad (og |and )?monopolet/, 'Mad & Monopolet', 0], [/vert de vin/, 'Vert de Vin', 0], [/houlberg/, 'Houlberg Vin', 0], [/vin ?x?pressen|vinexpressen/, 'Vinexpressen', 0], [/dinvinguide|din vinguide/, 'DinVinGuide', 0], [/smag ?(og|&)? ?behag/, 'Smag & Behag', 0],
  [/jane anson/, 'Jane Anson', 1], [/alexandre ma\b/, 'Alexandre Ma', 1], [/quarin/, 'Jean-Marc Quarin', 1], [/jeff leve|wine cellar insider/, 'Jeff Leve (The Wine Cellar Insider)', 1], [/yves beck/, 'Yves Beck', 1],
  [/natalie maclean/, 'Natalie MacLean', 1], [/wilfred wong/, 'Wilfred Wong', 1], [/tasting panel/, 'The Tasting Panel', 1], [/wine front/, 'The Wine Front', 1], [/cannavan/, 'Tom Cannavan', 1], [/real review/, 'The Real Review', 1],
  [/van velsen/, 'Adrian van Velsen', 1], [/wine review online/, 'Wine Review Online', 1], [/drinks business/, 'The Drinks Business', 1], [/cameron douglas|cam douglas/, 'Cameron Douglas', 1], [/revista adega/, 'Revista Adega', 1],
  [/revue du vin de france|\brvf\b/, 'La Revue du Vin de France', 1], [/jeannie cho lee/, 'Jeannie Cho Lee', 1], [/jamie goode/, 'Jamie Goode', 1], [/gilman/, 'John Gilman', 1], [/vintage journal/, 'The Vintage Journal', 1],
  [/mosel fine wines/, 'Mosel Fine Wines', 1], [/wine palate/, 'The Wine Palate', 1], [/le figaro/, 'Le Figaro', 1], [/wine enthusiast/, 'Wine Enthusiast', 1],
  [/vinministeriet/, 'Vinministeriet', 0], [/langdahl/, 'René Langdahl', 0], [/madogmonopolet/, 'Mad & Monopolet', 0], [/vertdevin/, 'Vert de Vin', 0], [/forlaget smag|^(magasinet )?smag$/, 'Forlaget SMAG', 0], [/winelab/, 'Winelab.dk', 0],
  [/wineenthusiast/, 'Wine Enthusiast', 1], [/fallstaff/, 'Falstaff', 1], [/lucamaroni/, 'Luca Maroni', 0], [/wine companion|halliday/, 'James Halliday', 1], [/owen bargreen/, 'Owen Bargreen', 1], [/kissack|wine ?doctor/, 'Chris Kissack (The Wine Doctor)', 1], [/wine anorak/, 'Jamie Goode', 1], [/matthew jukes/, 'Matthew Jukes', 1], [/joanna simon/, 'Joanna Simon', 1], [/gismondi/, 'Gismondi on Wine', 1], [/veronelli/, 'Veronelli', 1],
  [/stelzer/, 'Tyson Stelzer', 1], [/juhlin/, 'Richard Juhlin', 1], [/tasting ?book/, 'Tasting Book', 1], [/bob campbell/, 'Bob Campbell', 1], [/wine independent/, 'The Wine Independent', 1], [/huon hooke|hooke/, 'Huon Hooke', 1], [/avellan/, 'Essi Avellan', 1], [/gilbert (et |og |and )?gaillard/, 'Gilbert & Gaillard', 1], [/gardini/, 'Luca Gardini', 0] /* 23/12: median 97, 1,5 point over de andre på samme vin */, [/agata/, "Ian d'Agata", 1], [/international wine report/, 'International Wine Report', 1],
  [/best italian wines/, 'Best Italian Wines', 0] /* 17/12: median 96 point på vine til 80–250 kr. mod 91–93 hos de andre internationale – vises, men tæller ikke i kritikerscoren */, [/winescritic|winecritics/, 'WinesCritic.com', 1], [/wine doctor|kissack/, 'The Wine Doctor', 1], [/vinforum/, 'Vinforum', 0], [/for the love of port/, 'For the Love of Port (Roy Hersh)', 1], [/vinoverset/, 'Vinoverset', 0], [/vinonyme/, 'Vinonyme', 0] /* dansk blog */, [/terre de vins/, 'Terre de Vins', 1], [/vivir el vino/, 'Vivir el Vino', 1], [/caillard/, 'Andrew Caillard MW', 1], [/proensa/, 'Guía Proensa', 1], [/godel/, 'Michael Godel', 1], [/intravino/, 'Intravino', 1], [/anthocyanes|castaing/, 'Yohan Castaing (Anthocyanes)', 1], [/fine wine review/, 'The Fine Wine Review', 1], [/szabo/, 'John Szabo MS', 1], [/lawrason/, 'David Lawrason', 1], [/tony wood/, 'Tony Wood', 1],
  [/o ?keefe/, "Kerin O'Keefe", 1], [/burtschy/, 'Bernard Burtschy', 1], [/janice wang/, 'Janice Wang MW', 1], [/winenews/, 'Winenews.it', 1], [/vinstyrke|bretov/, 'Vinstyrke2 (Kim Bretov)', 0],
  [/inside burgundy|jasper morris/, 'Jasper Morris (Inside Burgundy)', 1], [/jyllands ?-?posten/, 'Jyllands-Posten', 0],
  [/greg sherwood/, 'Greg Sherwood MW', 1], [/weinwisser/, 'Weinwisser', 1],
  [/wine ?align/, 'WineAlign', 1], [/sara d ?amato/, "Sara d'Amato (WineAlign)", 1], [/pekka nuikki/, 'Pekka Nuikki', 1], [/ray jordan/, 'Ray Jordan', 1], [/wine pages|winepages/, 'Tom Cannavan', 1], [/^a la carte/, 'A la Carte', 1],
  [/italian wine guy/, 'Italian Wine Guy', 0], [/raymond chan/, 'Raymond Chan', 0], [/wine maniacs/, 'Wine Maniacs', 0], [/john on wine/, 'John On Wine', 0], [/blue lifestyle/, 'Blue Lifestyle', 0], [/thomas rydberg/, 'Thomas Rydberg', 0],
  [/verema/, 'Verema', 0], [/byklum/, 'Christer Byklum', 0], [/litwar|great bordeaux wines/, 'Izak Litwar', 0], [/wine ?pilot/, 'Wine Pilot', 0], [/dorthe kristine/, 'Dorthe Kristine', 0], [/vin\W?connaisseur/, 'Vin.connaisseur', 0], [/barego/, "Barego'mad", 0], [/vinvalget/, 'Vinvalget', 0], [/vin\W?top\W?10/, 'Vin-Top-10.dk', 0], [/vv wine/, 'VV Wine', 0],
  [/vinhulen/, 'Vinhulen', 0], [/winewherever|wine wherever/, 'WineWherEver', 0], [/vinhjernen/, 'Vinhjernen', 0],
  [/flaskehalsen/, 'Flaskehalsen', 0], [/vin for kvinder/, 'Dorthe Kristine', 0], [/danishwinetaster/, 'Danish Wine Taster', 0],
  [/politiken/, 'Politiken', 0], [/berlingske/, 'Berlingske', 0], [/borsen/, 'Børsen', 0], [/jyllands posten|jp\b/, 'Jyllands-Posten', 0], [/ekstra bladet/, 'Ekstra Bladet', 0], [/\bbt\b/, 'B.T.', 0],
  [/smagsdommer/, 'Smagsdommerne', 0], [/vinbladet/, 'Vinbladet', 0], [/vinavisen/, 'Vinavisen', 0], [/dansk vinguide|vinguide/, 'Dansk Vinguide', 0], [/vinmagasinet/, 'Vinmagasinet', 0], [/gastro/, 'Gastro', 0], [/^(dagbladet )?information$/, 'Information', 0], [/weekendavisen/, 'Weekendavisen', 0],
];
// Meget gavmilde anmeldere (målt 23/12-2026 mod de andre på samme vin og mod prisen: 95+ til næsten alt, også vine til 50 kr.). De vises nederst
// med en forklaring (gm: 1) og tæller aldrig i kritikerscoren, sorteringen eller Bedste køb.
const GENEROUS = new Set(['Luca Maroni', 'Best Italian Wines', 'Italian Wine Guy', 'Luca Gardini']);
const critic = raw => { const t = norm(raw); if (/\btop\b/.test(t) && !/^vin top/.test(t)) return null; /* "Wine Spectators Top 100" er en liste, ikke point (Vin-Top-10.dk er en anmelder) */ if (/cellartracker|vivino|wine searcher|winesearcher|dwwa|wine awards?|spirits awards?|platinum|rates med|vintage chart|zarcillo|\biwc\b|\biwsc\b|concours|challenge|competition|konkurrence|medal|medalje|testvinder|guld|gold|silver|bronze|trophy/.test(t)) return null; for (const [re, name, intl] of CRITICS) if (re.test(t)) return [name, intl]; return null; };
// Samme funktion som vinScoreText i scrape/common.js – til fri tekst (sr)
function scoreText(txt) {
  if (!txt) return [];
  const t = String(txt).replace(/\s+/g, ' ').replace(/[’´`]/g, "'").replace(/(\d)\s*\++(?=\s*(?:\/|p|$|[^\d\s]|\s))/gi, '$1').replace(/\btop\s*-?\s*\d{1,3}\b(?!\s*\.?\s*dk)/gi, 'Top')
    .replace(/\b(?:op til|(?:tidligere|forrige) årgang\S*|historiske? (?:anmeldelser?|scorer?|points?))(?![\wæøå])[^.!?]{0,60}?\b\d{2,3}\s*(?:points?|pts|p)\b[^.!?]*/gi, ' ') /* point for andre årgange: "historiske anmeldelser på helt op til 100 point" */;
  const out = [], N = '(\\d{2,3}(?:[.,]5)?)(?:\\s*[-–]\\s*(\\d{2,3}(?:[.,]5)?))?\\s*(?:\\/\\s*(100|20)(?!\\d))?(?![\\d.,]*\\d|\\s*(?:%|procent|cl\\b|ml\\b|g\\b|kr\\b|år\\b|ha\\b|hl\\b|m\\b|meter|måneder|dage|°|grader))';
  const put = (who, a, b, s) => { let v = parseFloat(a.replace(',', '.')), w = b ? parseFloat(b.replace(',', '.')) : null; if (w != null && (w < v || w - v > 6)) w = null; const hi = w || v, of = s ? +s : (hi <= 20 ? 20 : 100); if (!((of === 100 && v >= 80 && hi <= 100) || (of === 20 && v >= 12 && hi <= 20))) return; who = who.trim(); out.push(w && w > v ? [who, hi, of, v] : [who, hi, of]); };
  let m; const re = new RegExp("([A-ZÆØÅ][A-Za-zÆØÅæøåéü&.'´ -]{1,40}?)\\s*[:\\-–(]?\\s*(?<![\\d.,])" + N + '\\s*(?:p\\b|points?|pts|pt\\b)?', 'g');
  // "95 point James Suckling 98 point Robert Parker" (tallet først) mod "James Suckling 95 point Robert Parker 98 point" (navnet først):
  // kæden afgøres af, hvad der står forrest, så ingen får naboens tal
  const used = new Set(); let end = -1, skip = false;
  while ((m = re.exec(t))) { const near = end >= 0 && m.index - end <= 3; if (!near) skip = /\d\s*(?:points?|pts|p\.?)\s*[,.]?\s*(?:fra|by|af|-|–)?\s*$/i.test(t.slice(Math.max(0, m.index - 24), m.index)); end = re.lastIndex; if (skip) continue; put(m[1], m[2], m[3], m[4]); used.add(m.index + m[0].indexOf(m[2], m[1].length)); }
  const re2 = new RegExp('(?<![\\d.,/-])' + N + "\\s*(?:points?|p\\.|pts)\\s*(?:fra|by|af|-|–|,)?\\s*([A-ZÆØÅ][A-Za-zÆØÅæøåé&.' -]{2,40})", 'g');
  while ((m = re2.exec(t))) if (!used.has(m.index)) put(m[4], m[1], m[2], m[3]); else re2.lastIndex = m.index + m[1].length;
  return out;
}

// ---------- normalisering af navne ----------
const PROD_PREFIX = /^(eredi|dominio|les vins|vins|chateau|ch|domaine|domaines|dom|bodegas|bodega|weingut|tenuta|tenute|cantina|cantine|azienda agricola|azienda|az agr|quinta|maison|cave|caves|vina|vinedos|fattoria|fattorie|castello|clos|champagne|famille|cellier|mas)\s+/;
const PROD_SUFFIX = /\s+(champagne|port|porto|estate winery|winery|wines|wine estate|estate|limited|vineyards|vineyard|cellars|vinicola|vinicole|viticultores|sa|srl|spa|sas|sarl|saa|ag|gmbh|kg|sl|ltd|pty|pty ltd|inc|llc|ltda|lda|scrl)$/;
const prodKey = (s, al = aliases.producer) => { const t0 = norm(s); let t = t0; for (let i = 0; i < 2; i++) t = t.replace(PROD_PREFIX, ''); if (t !== t0 || t.split(' ').length >= 4) t = t.replace(/^(de|du|des|d|di|del|della|dei|da)\s+/, ''); /* også "Del Fin del Mundo" uden "Bodega" */ /* "Château de Camensac" = "Château Camensac", "Tenuta di Biserno" = "Biserno" */ t = t.replace(/(\s+[a-z]){2,}$/, ''); /* "S.A.", "s.a.a r.l" */ for (let i = 0; i < 2; i++) t = t.replace(PROD_SUFFIX, '').trim(); t = t.replace(/^([a-z] ){1,3}(?=[a-z]{3,})/, ''); /* forbogstaver: "E. Guigal" = "Guigal", "G.H. Mumm" = "Mumm" */ if (al[t]) return al[t]; t = t.replace(CONN_RE, ' '); /* "Moët et Chandon" = "Moët & Chandon", "Taylor & Fladgate" */ return al[t] || t; };
const FILL = new Set('vin vine wine wines rodvin hvidvin rosevin mousserende cl ml l ltr liter fl flaske flasker stk magnum halvflaske oko okologisk organic bio biologico aoc aop doc docg igt igp do doca dop ava nv sa de di del della dei du des la le les el il lo los las da do the and og et y e of von vom zu x tor traekasse trakasse owc kasse trae primeur forsalg mg'.split(' '));
// gavesæt med to årgange: "Dom Pérignon Vintage 2017 & Vintage 2018 i gaveæske" → ['2017', '2018'], ellers null
const setYears = name => { const ys = [...new Set((String(name).match(/\b(?:19|20)\d{2}\b/g) || []))].sort(); return ys.length >= 2 && /\d{4}[^,]*?(?:&|\+|\bog\b|\band\b)[^,]*?\d{4}/i.test(name) ? ys : null; };
// "Blanc de Blancs" = "Blanc de Blanc" = "BdB" (og "Blanc de Noirs"); "Brut" alene er champagnens standard-dosering, så
// "… Grand Cru Brut" og "… Grand Cru" er samme vin – men Extra Brut, Brut Nature, Demi-Sec, Dosage Zéro osv. skiller stadig.
// elision: "dell'Annunziata" = "dell' Annunziata" = "Annunziata", "d'Or" = "d Ór" = "Or", "d'Asti" = "D Asti"
const ELIDE = s => String(s).replace(/\b(?:d|l|dell|dall|nell|sull|all|qu)['’´`]\s*/gi, ' ').replace(/\b(?:dell|dall|nell|sull)\s+(?=[a-zà-ü])/gi, ' ');
// "1. Cru" = "1er Cru" = "Premier Cru" = "1.er Grand Cru" (cru-ordet bliver stående, så 1er Cru ≠ landsbyvin)
const CRU1 = s => String(s).replace(/\b(?:1\s*\.?\s*(?:er|re|st)?|premiers?|premiere|primo)\s+(?=(?:grand\s+)?crus?\b)/gi, ' ');
// ord fra butikkens producentnavn, der ikke fjernes fra cuvée-navnet
const GENERIC_RAW = new Set('estate estates vineyard vineyards cellars winery grand cru classe reserve reserva riserva rouge blanc rose vin vino wine wines rosso bianco tinto blanco crianza brut'.split(' '));
const BDB = s => ELIDE(s).replace(/\bblancs?\s+des?\s+blancs?\b/gi, ' BdB ').replace(/\bblancs?\s+des?\s+noirs?\b/gi, ' BdN ');
// tal tæller normalt ikke ("75 cl", "6 fl"), men "Collection 245" ≠ "Collection 246" (Roederer), "Edition 28", "Lot 12" …
const NUM_AGE = /^(yo|yrs?|years?|year|ar|ars|aar|aars|anos|ans|jahre|anni|y|meses|mesi|mois|months?|maaneder|maneder|monate)$/; // "10 YO Tawny" ≠ "20 YO Tawny"
const NUM_KEEP = /^(collection|edition|editions|lot|batch|no|nr|release|assemblage|blend|cuvee)$/;
const DOSAGE_WORDS = new Set(['extra', 'nature', 'zero', 'pas', 'dose', 'dosage', 'sauvage', 'ultra', 'non']);
// "Brut" fjernes kun, når der er andre (hårde) ord tilbage – er "Brut" selve navnet (Ste Michelle "Brut", Dom Pérignon "Brut Champagne"), bliver det
const dropBrut = t => t.includes('brut') && !t.some(x => DOSAGE_WORDS.has(x)) && t.some(x => x !== 'brut' && !SOFT.has(x)) ? t.filter(x => x !== 'brut') : t;
// Ens skrivemåde før sammenligning (norm'et tekst): stavefejl, alder ("10 years old" = "10 yo" = "10 års"), udgaver ("174ème Édition" = "Edition 174",
// Krug også uden ordet), emballage og flaskestørrelser i navnet og butikkens reklame ("99p", "96 point …")
const PHRASE = Object.entries(aliases.phrase).map(([a, b]) => [' ' + a + ' ', ' ' + b + ' ']);
const unify = t => PHRASE.reduce((u, [a, b]) => u.replaceAll(a, b), ' ' + t + ' ').replace(/ pinot nero /g, ' pinot noir ')
  .replace(/ (\d{1,3}) (?:yo|yrs?|years?|ars?|aars?|anos|ans|jahre|anni)(?: old)? /g, ' $1yo ')
  .replace(/ (?:edizione|edicion|editie) /g, ' edition ').replace(/ edition (?:no )?(\d{1,3}) /g, ' ed$1 ').replace(/ (\d{1,3}) ?(?:eme|th|st|nd|rd) edition /g, ' ed$1 ').replace(/ (1[5-9]\d|2\d)(?:eme|th|st|nd|rd) /g, ' ed$1 ')
  .replace(/ (?:gift ?(?:box|bag)|graphic (?:gift ?)?box|gave ?aeske|inkl aeske|aeske|dbmg|ny etiket|bag in box|metusalem|nebuchadnezzar|\d*owc\d*|wood(?:en)? box|gb|copy|uden|dase)(?= )/g, ' ')
  .replace(/ \d{2,3} ?p(?:oints?)?(?: (?:wine )?(?:parker|suckling|enthusiast|spectator))?(?= )/g, ' ')
  .split(' ').filter(Boolean).map(w => (Object.hasOwn(aliases.word, w) ? aliases.word[w] : w)).join(' ');
const cuvKey = (name, pk, raw) => {
  const drop = new Set([...pk.split(' '), ...pk.split(' ').filter(t => /^[dl][^aeiouy]/.test(t) === false && /^[dl]/.test(t) && t.length > 4).map(t => t.slice(1)), ...(raw ? norm(ELIDE(raw)).replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte').split(' ').filter(t => t.length > 2 && !GENERIC_RAW.has(t)) : [])]);
  const toks0 = unify(norm(CRU1(BDB(name)).replace(/\b([A-Za-z])\.(?=[A-Za-z]\.?)/g, '$1').replace(/\b(magnum|jeroboam|halvflaske|halv flaske|half bottle)\b/gi, ' '))).replace(/\b(19|20)\d{2}\b/g, ' ').replace(/\b\d+([ ,.]\d+)?\s*(cl|ml|l|ltr|liter|%)\b/g, ' ').replace(/\b\d+\s*x\b/g, ' ').replace(/\b(owc|ocb|okc|cb|oc)\d*\b/g, ' ').replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte').split(' ').filter((w, i, all) => w && (w.length > 1 || /^\d$/.test(w)) && !FILL.has(w) && !drop.has(w) && (!/^\d+$/.test(w) || NUM_KEEP.test(all[i - 1] || '') || NUM_AGE.test(all[i + 1] || '') || (w.length === 1 && /^[a-z]{1,3}$/.test(all[i - 1] || '') && !FILL.has(all[i - 1]))));
  const toks = dropBrut(toks0);
  // Andenvine: "Le C des Carmes Haut-Brion", "Pagodes de Cos", "Le Petit Mouton de Mouton Rothschild" – ordene før "de/des/du <producent>"
  // er vinens navn (også enkeltbogstaver som "C"), så andenvinen ikke slås sammen med slottets grand vin.
  const nn = norm(String(name)).replace(/\b(19|20)\d{2}\b/g, ' ').replace(/\s+/g, ' ').trim(), pkk = pk && pk.length > 3 ? pk : null;
  if (pkk) { let i = nn.indexOf(' ' + pkk); if (i < 0 && /^(le|la|les|l) \S{3,}/.test(pkk)) i = nn.indexOf(' ' + pkk.replace(/^\S+ /, '')); /* "Château Les Carmes Haut-Brion" / "Le C des Carmes Haut-Brion": artiklen står ikke i andenvinens navn */ if (i > 0) { const before = nn.slice(0, i).trim().split(' '); const last = before[before.length - 1]; if (/^(de|des|du|d)$/.test(last) && before.length >= 2 && before.length <= 5 && /^(le|la|les|l|pagodes|carruades|pavillon|petit|petite|alter|fiefs|dame|chapelle|clarence|amiral|connetable|croix|tourelles|pensees|allees|enclos|seigneurs|benjamin|baron|reserve|segla|clos|moulin|pauillac|margaux|ch|chateau)$/.test(before[0])) { const w = before.slice(0, -1).filter(x => !/^(chateau|ch|domaine|le|la|les|il|lo)$/.test(x) || x.length === 1); if (w.length || before.length >= 3) toks.push('2nd:' + (before.slice(0, -1).filter(x => !/^(chateau|ch|domaine)$/.test(x)).join('-') || 'x')); } } }
  const k = [...new Set(toks)].sort().join(' ') || '-';
  // gavesæt med to årgange ("Dom Pérignon Vintage 2017 & Vintage 2018 i gaveæske") er ikke den enkelte flaske
  const ys = setYears(name); if (ys) return (aliases.cuvee[k] || k) + ' saet' + ys.join('');
  return aliases.cuvee[k] || k;
};
// Bløde ord: ord der må stå ekstra i én butiks navn uden at det er en anden vin (region, land, generiske typeord).
// Kvalitets- og stilord (riserva, classico, ripasso, grand, cru, villages …) er aldrig bløde.
const HARD = new Set('petit petite clos conca nebbiolo ice eis icewine eiswein rose oeil perdrix demi doux sec dulce dolce suss halbtrocken trocken feinherb riserva reserva reserve gran grand cru premier 1er villages classico superiore superieur ripasso amarone recioto nouveau novello rosado rosato vin vino jaune doux brut sec extra cremant prosecco cava brunello crianza montepulciano nobile chianti barolo barbaresco valpolicella soave sancerre chablis rioja ribera priorat douro hermitage cornas pomerol margaux pauillac sauternes tokaji vintage tawny ruby lbv fino manzanilla amontillado oloroso cream pedro ximenez blancs noirs nature zero dosage'.split(' '));
const SOFT = new Set('cuvee dom domaine dominio chateau weingut bodegas bodega tenuta maison quinta champagne sherry jerez porto port portvin wine wines vino rotwein classe aoc aop doc docg igt igp ava vdp qba qmp pdo pgi organic oko bio rouge rosso tinto blanc bianco blanco red white'.split(' '));
for (const r of KB.regions) for (const n of [r.name, ...(r.aliases || [])]) for (const t of norm(n).split(' ')) if (t.length > 2 && !HARD.has(t)) SOFT.add(t);
for (const [n] of coNames) for (const t of n.split(' ')) if (t.length > 2) SOFT.add(t);
// Druer i områdenavne ("Barbera d'Alba", "Langhe Nebbiolo", "Dolcetto d'Alba") er ikke overflødige: Terre del Barolos Barolo ≠ deres Barbera
const GRAPE_REG = grapeNames.map(([g]) => g).filter(g => !g.includes(' ') && SOFT.has(g)); for (const g of GRAPE_REG) SOFT.delete(g);
// Størrelse og årgang i selve navnet vinder over butikkens felter (VildMedVin har fx "… 2015 MAGNUM" med 75 cl i feltet)
// "Muga Reserva ½ fl.", "Cava Pupitre Brut ½", "1/2 flaske" er halvflasker – men ikke "5 ½ stjerne"; "½ ltr." = 50 cl, "1½ liter" = 150 cl (samme regler som vinSize)
const HALF_RE = /(?:^|[^\d\s]\s*)½(?! ?(?:l|ltr|liter|stjerne\w*)\b)|\b1\/2 ?(?:fl|flaske)\b/;
function sizeFromName(n) { const t = String(n || '').toLowerCase().replace(/\b(\d) ?½(?= ?(?:l|ltr|liter)\b)/g, '$1.5').replace(/(?:½|\b1\/2)(?= ?(?:l|ltr|liter)\b)/g, '0.5').replace(/\b(liter|litre)s\b|\blitre\b/g, 'liter'); if (HALF_RE.test(t)) return 37.5; let m = t.match(/(\d+(?:[.,]\d+)?)\s?(cl|ml|ltr|liter|l)\b/); if (m) { const v = parseFloat(m[1].replace(',', '.')); const cl = m[2] === 'cl' ? v : m[2] === 'ml' ? v / 10 : v * 100; if (cl >= 5 && cl <= 2000) return Math.round(cl * 10) / 10; } if (/\b(magnum|mg(?! estate))\b/.test(t)) return 150; if (/\bjeroboam\b/.test(t)) return 300; if (/\b(halvflaske|halv flaske|half bottle)\b/.test(t)) return 37.5; return null; }
// butiksspecifikke produktside-felter, der vinder over listen (samme som VIN_STICKY_EXTRA i scraperen): H.J. Hansens liste har kun URL-slugs for type/land/region
const STICKY_EXTRA = { hjhansen: ['c', 'co', 'r'], supervin: ['c'], vinmedmere: ['co', 'r'] };
const BOTTLED_RE = /\b(?<!estate )(bottled|aftappet|tappet|disgorged|d[ée]gorg[ée]e?|degorgeret|degorgement|abgef[üu]llt)(\s+(in|i|on))?\s+(19|20)\d\d\b/gi; // tappe-/degorgeringsår er ikke årgangen
function yearFromName(n) { const all = [...String(n || '').replace(BOTTLED_RE, ' ').matchAll(/(?:^|[^\d])((?:19[5-9]|20[0-4])\d)(?![\d+])/g)].map(m => +m[1]).filter(y => y <= YEAR + 1); return all.length === 1 ? all[0] : null; }
// Fjern producent, årgang, størrelse og typeord fra visningsnavnet
// Producentnavnet fjernes forrest ("Brandini Barolo …" hos Agricola Brandini), bagerst efter komma/tankestreg ("Sperss Barolo, Angelo Gaja")
// og bagerst uden komma ("Barolo Cannubi Brezza") – men ikke efter de/du/di ("Pavillon Rouge du Château Margaux"), og aldrig midt i navnet.
// Både butikkens stavemåde og kernen uden "Château/Domaine/Agricola …" og "Wines/Cellars/Estate …" prøves; et accentløst ø/é matcher.
const ACC = { a: '[aàáâäãå]', e: '[eèéêë]', i: '[iìíîï]', o: '[oòóôöõø]', u: '[uùúûü]', c: '[cç]', n: '[nñ]', y: '[yÿý]' };
const PAT = v => String(v).split('').map(ch => { const b = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); if (ACC[b]) return ACC[b]; if (/[\s-]/.test(ch)) return '[\\s\\-]+'; if (/['’´`]/.test(ch)) return "['’´`]?"; if (ch === '.') return '\\.?\\s*'; return ch.replace(/[*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
const PV_PRE = /^(château|chateau|ch\.?|domaine|domaines|dom\.|bodegas|bodega|weingut|tenuta|tenute|cantina|cantine|azienda agricola|azienda vitivinicola|azienda|agricola|societ[aà] agricola|az\. ?agr\.?|quinta|maison|cave|caves|vi[nñ]a|vi[nñ]edos|fattoria|castello|champagne|famille|cellier|podere|casa vinicola|adega|herdade)\s+/i;
const PV_SUF = /\s+(estate winery|family winery|family wines|family estate|wine company|winery|wines|wine estate|estate|vineyards|vineyard|cellars|vinicola|bodegas|s\.?r\.?l\.?|s\.?p\.?a\.?|s\.?a\.?|sas|ag|gmbh|ltd|inc|llc)$/i;
const PV_BAD = /^(rouge|blanc|rose|brut|cuvee|reserve|reserva|riserva|grand|premier|cru|classe|vin|vino|wine|tinto|blanco|bianco|rosso|rosado|selection|tradition|prestige|vintage|old|vines|alkoholfri|oko|organic|magnum|extra|sec|nature|dolce|dulce|crianza|gran|superiore|classico)$/;
const prodVariantCache = new Map();
const PRE_W = "(?:château|chateau|ch\\.|domaine|domaines|dom\\.?|bodegas?|weingut|tenuta|tenute|cantina|cantine|azienda agricola|agricola|fattorie di|fattoria|castello|quinta|maison|champagne|famille|podere|adega|herdade|cave)(?:\\s+(?:de\\s+la|de|des|du|d['’]))?";
// ord, der må stå efter producenten bagerst i navnet ("Barolo Bartolo Mascarello DOCG", "Riesling … Domaine Weinbach Magnum")
const TAIL_OK = new Set('docg doc aoc aop igt igp dop do dot magnum jeroboam halvflaske halv flaske oko okologisk organic bio biodynamisk vegan naturvin alkoholfri brut nature extra sec trocken'.split(' '));
function prodVariants(a, b) {
  const key = (a || '') + '|' + (b || ''); if (prodVariantCache.has(key)) return prodVariantCache.get(key);
  const full = new Set(), core = new Set();
  for (const n0 of [a, b]) { if (!n0) continue; const n = String(n0).replace(/\s+/g, ' ').trim(); full.add(n); let x = n; for (let i = 0; i < 2; i++) x = x.replace(PV_PRE, ''); core.add(x); core.add(x.replace(PV_SUF, '').trim()); core.add(n.replace(PV_SUF, '').trim()); }
  const ok = v => { const f = norm(v); return f.length >= 4 && !PV_BAD.test(f) && !GRAPE[f.replace(/ /g, '-')] && !grapeNames.some(([g]) => g === f) && !regionNames.some(([r]) => r === f) && !coNames.some(([c]) => c === f) && !generic(f); };
  // butikkens fulde producentnavn fjernes altid (også "Wine of USA"); kernerne kun når de er særprægede
  const L = [...new Set([...[...full].filter(v => norm(v).length >= 3), ...[...core].filter(ok)])].sort((x, y) => y.length - x.length);
  prodVariantCache.set(key, L); return L;
}
const realWords = x => norm(x).split(' ').filter(w => w.length > 1 && !FILL.has(w) && !/^\d+$/.test(w) && !/^(chateau|domaine|domaines|dom|bodegas|bodega|weingut|tenuta|tenute|cantina|agricola|fattorie|fattoria|castello|quinta|maison|famille|podere|adega|herdade|cave|winery|wines|cellars|estate)$/.test(w));
function stripProducer(t, variants) {
  let s = ' ' + t + ' ';
  const before = s; let back = 0; // er producenten fjernet BAGERST? Kun så kan der stå en rest af navnet dér
  for (const v of variants) {
    const p = PAT(v), s0 = s;
    // bagerst efter komma/tankestreg: "Sperss Barolo, Angelo Gaja", "Grauburgunder Trocken, Weingut Dönnhoff"
    s = s.replace(new RegExp('\\s*[,–—-]\\s*(?:' + PRE_W + '\\s+)?' + p + '\\s*(?:(?:docg|doc|aoc|aop|igt|igp|dop|do)\\s*)?$', 'i'), ' ');
    // bagerst efter komma, fulgt af region- eller fyldord: "PINEA Ribera Del Duero, Bodegas Pinea del Duero"
    { const mt = s.match(new RegExp('\\s*[,–—]\\s*(?:' + PRE_W + '\\s+)?' + p + '\\s+([^,]{1,40})$', 'i'));
      if (mt) { const tw = norm(mt[1]).split(' ').filter(Boolean); if (tw.length && tw.every(w => FILL.has(w) || TAIL_OK.has(w) || regionTok.has(w) || coNames.some(([c]) => c === w))) s = s.slice(0, mt.index) + ' '; } }
    if (s !== s0) back = 1;
    // forrest: "Brandini Barolo …", "Tenute Neirano Barbaresco" – ikke "Feuerheerd's …" eller "Fabre en Provence"
    s = s.replace(new RegExp('^\\s*(?:' + PRE_W + '\\s+)?' + p + "(?!['’´]?s\\b)(?![\\s-]+(?:en|de|di|du|des|del|della|y|et|e|&|and|of|von)\\s)(?=[\\s,:;'’\"–—-])", 'i'), ' ');
    // bagerst eller kun fulgt af DOCG/Magnum/Øko/region/et citeret navn – men ikke efter de/du/di
    const re = new RegExp('(?<!(?:^|\\s)(?:de|du|des|di|del|della|dei|von|of|d|da|do|dos|das|van|y|e|et|and|&|by|from|fra|af|château|chateau|domaine|weingut|bodegas?|tenuta|tenute|cantina|maison|champagne|quinta|castello|fattoria))\\s+(?:' + PRE_W + '\\s+)?' + p + '(?=(\\s.*)?$)', 'i');
    const m = s.match(re);
    if (m && m.index > 0) {
      const tail = s.slice(m.index + m[0].length).trim();
      const tw = norm(tail).split(' ').filter(Boolean);
      const quoted = /^["“'‘][^"”'’]+["”'’]$/.test(tail);
      if (!tail || quoted || tw.every(w => TAIL_OK.has(w) || FILL.has(w) || regionTok.has(w) || coNames.some(([c]) => c === w))) { s = s.slice(0, m.index) + ' ' + tail + ' '; back = 1; }
    }
  }
  // "… Dom Henri Felettig" → "… Dom Henri" efter at "Felettig" er fjernet bagerst: også præfikset (og et fornavn) ud
  if (back) s = s.replace(/(?<!(?:^|\s)(?:de|du|des|di|del|della|d|y|e|et|and|&))\s+(?:dom\.?|domaine|weingut|château|chateau|bodegas?|tenuta|tenute|fattorie di|fattoria|cantina|cantine|maison|agricola|azienda agricola)(?:\s+[A-ZÉÈ][\wéèü'’&.-]*)?\s*$/i, ' ');
  else if (s !== before) s = s.replace(/(?<!(?:^|\s)(?:de|du|des|di|del|della|d|y|e|et|and|&))\s+(?:dom\.?|domaine|weingut|château|chateau|bodegas?|tenuta|tenute|cantina|maison)\s*$/i, ' '); // "Soave Tenuta"
  return s;
}
const tidy = x => x.replace(/\(\s*\)/g, ' ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s+[-–—]\s*,/g, ',').replace(/(\s[-–—])(?:\s*[-–—](?=\s))+/g, '$1').replace(/(\s*[-–—,|/:]\s*)+$/, '').replace(/^\s*[-–—,|/:]\s*/, '').replace(/\s+/g, ' ').trim();
const noPlace = x => { const ci = x.lastIndexOf(','); if (ci > 0) { const tail = norm(x.slice(ci + 1)); if (tail && (regionNames.some(([n]) => n === tail) || coNames.some(([n]) => n === tail))) return x.slice(0, ci); } return x; }; // ", Conca del Riu Anoia", ", Mosel"
// der skal være et rigtigt ord tilbage – og en bred region/et land alene ("Tignanello, Toscana") er ikke et vinnavn, en appellation er ("Olivier Leflaive, Auxey-Duresses")
const BROAD = new Set(KB.regions.filter(r => !r.parent).flatMap(r => [norm(r.name), r.id.replace(/-/g, ' ')]));
const broad = x => { const f = norm(x); return coNames.some(([c]) => c === f) || BROAD.has(f); };
function displayName(n, prodRaw, prodName) {
  let t = ' ' + String(n).replace(/\s+/g, ' ') + ' ';
  t = t.replace(/(?:\bi\s+)?(?:\b\d+\s*(?:stk|styks?)\.?\s+)?\b(?:wooden box|wood box|graphic gift box|giftbox|gift box|gavetrækasse|gaveæske|gavekarton|gaveboks|trækasse|træ kasse|pet flaske|owc\d*)\b/gi, ' ');
  t = t.replace(/(?:\b\d ?)?½ ?(?:ltr|liter|l)\b\.?|\b1\/2 ?(?:flaske|fl)\b\.?/gi, ' '); if (HALF_RE.test(t.toLowerCase())) t = t.replace(/½(?: ?(?:flaske|fl)\b\.?)?/gi, ' '); // størrelsen vises for sig
  t = t.replace(/\b(19|20)\d{2}\b/g, ' ').replace(/\b(?:\d+\s?x\s?)?\d+(?:[.,]\d+)?\s?(?:cl|ml|ltr|liters?|litres?|l)\b\.?/gi, ' ').replace(/\b(rødvin|hvidvin|rosévin|rosevin|mousserende vin|økologisk|øko)\b/gi, ' ').replace(/\s+/g, ' ');
  // alkoholprocent i navnet ("Porto 19%", "Prosecco 11%", "- 0,0 % Alkoholfri", "Alc.<0,5%") – ikke "100% Fair Trade" eller blandinger før en drue
  t = t.replace(/[-–,]?\s*(?:alc\.?\s*)?[<≤]?\s*\b(?:[0-9]|1[0-9]|2[0-5])(?:[.,]\d{1,2})?\s?%(?:\s*vol\.?)?(?:\s*(?:alc|alk|alkohol)\b\.?)?(?=\s*$|\s*[,()-]|\s+(?:øko|økologisk|organic|alkoholfri|alkoholsvag|alcohol|non-alcoholic|sparkling|spumante|nv)\b)/gi, ' ');
  const t0 = tidy(t), A = tidy(noPlace(t0));
  if (prodRaw || prodName) {
    const V = prodVariants(prodRaw, prodName);
    for (const x of [A, t0]) { const s = tidy(noPlace(tidy(stripProducer(x, V)))); if (realWords(s).length && !(x === t0 && broad(s))) return s; }
  }
  if (!prodRaw && !prodName) return t0 || String(n).trim(); // uden producent beholdes stedet ("Pietro Rinaldi, Barolo")
  return realWords(A).length ? A : t0 || String(n).trim();
}
const PACK_B = /^(træ ?kasse|trækasse|traekasse|wooden box|owc|gaveæske|gavekasse|gavebox|gift box|bag-in-box|pet flaske|\(.*\)|l\d{5,})$/i;
// butikkens egen varegruppe (første led af r.c, foldet) – ikke vin, tilbehør, gaver, smagekasser, gløgg, sake og alkoholfri spiritus
const NOT_CAT = /^(cider|cidre|frugtvin|most|saft|juice|kombucha|te|tea|the|mousserende te|ol|beer|whisky|cognac|likor|gin|gin likor|rom|vodka|shots|grappa|spiritus|alkoholfri spiritus|ready to drink|sirup|sodavand( og lemonade)?|tonic|calvados.*|snaps|akvavit|polser og charcuteri|lakrids|skumfidus|slik|sauce|krydderi|marmelade\/syltetoj|gastronomi|gavekort|kalender|vingave|glogg|hvid glogg|sake|vintilbehor|glas|champagnesabel|plakater|smagekasser&cocktailkits|tasting-event|proxies|varige gav|ovrige varer)$/;
// smagekasser med et vinnavn ("Appassimento Favorites", "Classic Red Wines"): beskrivelsen siger, at der er flere vine i (kun varer uden årgang og druer)
const MIXED = /\b(smagekasse|mixkasse)|\b(6|seks|tre|fire|fem|tolv|12) (\S+ ){0,3}\S*(vine|vinoplevelser)\b/i;
// salgstekst i navnet: point ("100 points Supertoscaner", "- 99 p. Luca Maroni", "-95 Point Decanter"), "Testvinder", "Danmarks billigste pris" …
// – ikke Dog Point, Zero Point Five eller "Section 94"
const PT_WHO = '(?:\\s*[/,–-]?\\s*(?:(?:luca\\s+)?maroni|decanter|(?:robert\\s+)?parker|(?:james\\s+)?suckling|wine\\s+(?:enthusiast|spectator)|vinous|falstaff)\\b)?';
const SALES = [/\s*\([^()]*\b(?:testvinder|superkøb|topkøb)\b[^()]*\)/gi, /\s*[&–-]*\s*["“”]?bedste køb["“”]?\s+og\s+\d\.? stjerner.*$/gi, /\s*[–-]?\s*(?:testvinder\s+)?\d\.? stjerner i (?:jyllands-posten|politiken|børsen|berlingske).*$/gi, /\s*[–-]?\s*!?\s*top ?køb (?:fra|i) \S+\s*$/gi,
  new RegExp('\\s*(?:[–-]\\s*)?(?:(?:luca\\s+)?maroni\\s+)?(?<!\\d)(?:[89]\\d|100)(?:\\s*[-+/]\\s*(?:[89]\\d|100))?\\s*\\+?\\s*(?:points?|pts|p\\.|p)(?![\\wæøå])' + PT_WHO + '(?:\\s*["“”]?outstanding["“”]?)?', 'gi'),
  /\s*[&–-]?\s*\b(?:testvinder|danmarks billigste pris|topkvalitet til prisen|top ?køb|bedste køb|årets julevin|bedst (?:&|og) billigst(?: i test)?)\b\s*!*/gi];
const noSales = n => { let x = String(n); for (const re of SALES) x = x.replace(re, ' '); if (x === n) return n; x = x.replace(/\s+([,!])/g, '$1').replace(/!+(?=\s*(?:[-–&]|$))/g, ' ').replace(/^[\s\-–&,|]+|[\s\-–&,|]+$/g, '').replace(/\s*[-–]\s*[-–]\s*/g, ' - ').replace(/\s+/g, ' ').trim(); return norm(x).length >= 4 ? x : n; };
// altid ud, også når butikken angiver druer: pakketilbud ('Køb 5 og få 1 gratis', '(6 flasker)'), gløgg, aperitif-mærker, blandede kasser
const NOT_WINE_HARD = / - \d\d\/\d\d\/\d\d$|\b(pastis|pommeau|kirsebaerjuice|traubensaft|highball|kamilleblomst|11 ars premier cru classe finish|kob \d+ (og )?fa \d+|\d+ (flasker|fl)|\w*glogg|gloggish|sparkling cocktail|campari|aperol|aperotivo|kassen|spritz|vermouth|vermut|vertical|vertikal)\b|(19|20)\d\d\s*[-+/&]\s*(19|20)?\d\d\s*[-+/&]\s*(19|20)?\d\d\b/; // flere årgange i én pakke ("2013-2016-2018"), men ikke Vega Sicilias "Único Reserva Especial (2009, 2011, 2012)"
const NOT_WINE = /\b(whisky|whiskey|gin|vodka|rom|rum|cognac|armagnac|calvados|grappa|likor|tequila|mezcal|brandy|snaps|akvavit|ol|beer|cider|cidre|saft|vermouth|vermut|noilly prat|kvaedesaft|juice|most|sirup|glas|glass|karaffel|proptraekker|oplukker|vinkoleskab|gavekort|smagekasse|smagning|arrangement|billet|kursus|bog|chokolade|kaffe|olivenolie|eddike|vinreol|julekalender|kalender|gaveaeske|gavesaet|gaveboks|gift box|giftbox|gavekurv|blandet kasse|mixkasse|mix kasse|kasse med|smagspakke|vinpakke|pakke med|\d+ (stk|flasker|fl) (af|a)\b|mixed collection|kollektion|sparkling tea|\btea\b|kombucha|læskedrik|sodavand|tonic|pakke|pakken|\d+ ?\+ ?\d+ gratis|sampak|kassetilbud|\d{4} ?\+ ?\d{4})/;

// ---------- 1. flet nye kørsler ind ----------
fs.mkdirSync(P('raw/in'), { recursive: true }); fs.mkdirSync(P('raw/hist'), { recursive: true });
const meta0 = readJ(P('data/meta.json'), {}) || {};
let newRuns = 0; const perShop = Object.assign({}, meta0.per_shop || {});
for (const shop of SHOPS) {
  const inF = P('raw/in', shop + '.jsonl'); if (!fs.existsSync(inF)) continue;
  const fresh0 = readL(inF);
  // Rettelser fra et detaljepas (produktsider) har `_patch: 1`: de ændrer kun de felter, de har, på eksisterende varer – aldrig priser.
  const patches = fresh0.filter(r => r._patch), fresh = fresh0.filter(r => !r._patch && !r._base && !r._d && !r._same && r._rest == null && !r._gone);
  // Delta-kørsel (scrape/common.js vinDelta): nye varer som hele linjer, {_d:1,…} for ændrede felter, {_same:[…]} for uændrede.
  // Fra 11/12: {_rest:N, _gone:M} + {_gone:[…]} i stedet for _same – uændrede = grundlagets nøgler minus nye, ændrede og udgåede.
  const restH = fresh0.find(r => r._rest != null), goneK = new Set(fresh0.filter(r => Array.isArray(r._gone)).flatMap(r => r._gone));
  const deltaRun = fresh0.some(r => r._d || r._same) || !!restH, baseH = fresh0.find(r => r._base);
  if (restH && !baseH) { log(`[${shop}] delta uden grundlag – springes over`); process.exitCode = 3; continue; }
  if (restH && goneK.size !== restH._gone) { log(`[${shop}] delta mangler udgåede nøgler (${goneK.size} af ${restH._gone}) – hent alle bidder (springes over)`); process.exitCode = 3; continue; }
  const nRun = fresh.length + fresh0.filter(r => r._d).length + fresh0.filter(r => r._same).reduce((a, r) => a + r._same.length, 0) + (restH ? restH._rest : 0);
  if (nRun < 5 && !patches.length) { log(`[${shop}] kun ${nRun} linjer i raw/in – springes over`); continue; }
  const oldRows = readL(P('raw', shop + '.jsonl'));
  const old = Object.fromEntries(oldRows.map(r => [r.i || r.u, r]));
  if (deltaRun && baseH) { const od = oldRows.reduce((a, r) => r.d > a ? r.d : a, ''); if (baseH._base.n !== oldRows.length || baseH._base.d !== od) { log(`[${shop}] DELTA PASSER IKKE: browserens grundlag ${JSON.stringify(baseH._base)}, lokalt {"n":${oldRows.length},"d":"${od}"} – kør butikken igen med window.VIN_FULL = 1 (springes over)`); process.exitCode = 3; continue; } }
  const fullRun = nRun >= 5;
  // samme regler som vinMergeRec i scrape/common.js
  const STICKY = ['n', 'b', 'gtin', 'tn', 'g', 'sc', 'scv', 'dwc', 'st', 'ar', 'f', 'fad', 'cl', 'rs'].concat(STICKY_EXTRA[shop] || []);
  const mergeRec = (o, r) => { const x = Object.assign({}, o || {}, r); delete x.d; x.d = DATE; const newVint = o && r.y && o.y && r.y !== o.y; /* ny årgang på samme vare: gamle anmeldelser/vindue og detaljer droppes, så produktsiden hentes igen */ if (newVint) { for (const k of ['sc', 'scv', 'dwc', 'dw', 'dt']) if (!(k in r)) delete x[k]; } else if (o && o.dt && !r.dt) { for (const k of STICKY) if (k in o) x[k] = o[k]; x.dt = 1; } /* produktsidens detaljer (navn, producent, alle druer, alle anmeldelser …) vinder over listens kortere udgave – samme liste som VIN_STICKY i common.js */ if (r.scv) { if (r.sc) x.sc = r.sc; else delete x.sc; x.scv = r.scv; } /* scv: kørslen har læst alle varens point */ for (const k of ['p', 'pn', 'te', 't', 's', 'q', 'of']) if (!(k in r)) delete x[k];
    // flere mængdetrin fra en tidligere produktside bevares, hvis det nye (feedets) sidste trin er det samme
    if (o && o.t && r.t && o.t.length > r.t.length && r.t.length === 1 && JSON.stringify(o.t[o.t.length - 1]) === JSON.stringify(r.t[0])) x.t = o.t;
    return x; };
  let merged;
  if (!fullRun) merged = oldRows;
  else if (!deltaRun) merged = fresh.map(r => mergeRec(old[r.i || r.u], r));
  else {
    merged = fresh.map(r => mergeRec(old[r.i || r.u], r)); let miss = 0;
    for (const dl of fresh0.filter(r => r._d)) { const o = old[dl.i || dl.u]; if (!o) { miss++; continue; } const x = Object.assign({}, o); for (const [k, v] of Object.entries(dl)) if (k !== '_d' && k !== '_x') x[k] = v; for (const k of dl._x || []) delete x[k]; x.d = DATE; merged.push(x); }
    for (const sl of fresh0.filter(r => r._same)) for (const k of sl._same) { const o = old[k]; if (!o) { miss++; continue; } merged.push(Object.assign({}, o, { d: DATE })); }
    if (restH) { const done = new Set(merged.map(x => x.i || x.u)); let nr = 0; for (const o of oldRows) { const k = o.i || o.u; if (done.has(k) || goneK.has(k)) continue; merged.push(Object.assign({}, o, { d: DATE })); nr++; } if (nr !== restH._rest) log(`[${shop}] ADVARSEL: ${nr} uændrede regnet ud, browseren sagde ${restH._rest}`); }
    log(`[${shop}] delta: ${fresh.length} nye, ${fresh0.filter(r => r._d).length} ændrede, ${nRun - fresh.length - fresh0.filter(r => r._d).length} uændrede` + (miss ? `, ${miss} nøgler ukendte lokalt` : ''));
  }
  // en afbrudt hentning må ikke slette halvdelen af butikken (K&S 23/12: 988 af 1.798 varer). Er faldet rigtigt: VIN_DROP_OK=<butik>
  if (fullRun && oldRows.length >= 50 && merged.length < oldRows.length * 0.8 && !(process.env.VIN_DROP_OK || '').split(',').includes(shop)) { log(`[${shop}] ADVARSEL: kun ${merged.length} varer mod ${oldRows.length} før – kørslen er IKKE brugt. Hent butikken igen (eller VIN_DROP_OK=${shop})`); fs.renameSync(inF, P('raw/in', shop + '.afvist.jsonl')); continue; }
  if (patches.length) {
    const byK = new Map(merged.map(x => [x.i || x.u, x])); let hit = 0;
    for (const pt of patches) { const x = byK.get(pt.i || pt.u); if (!x) continue; hit++; for (const [k, v] of Object.entries(pt)) if (k !== '_patch' && !['p', 'pn', 't', 's', 'q', 'te', 'tf', 'd'].includes(k) && v != null && v !== '' && !(Array.isArray(v) && !v.length)) x[k] = v; }
    log(`[${shop}] detaljer fra produktsider: ${hit} af ${patches.length} rettelser brugt`);
  }
  merged.forEach(r => fixUnits(shop, r));
  fs.writeFileSync(P('raw', shop + '.jsonl'), merged.map(r => JSON.stringify(r)).join('\n') + '\n');
  if (!fullRun) { fs.renameSync(inF, P('raw/in', shop + '.done.jsonl')); continue; }
  const H = readJ(P('raw/hist', shop + '.json'), {});
  // skiftet flaske- eller kassestørrelse (føtex 14/12: kassepris 510 kr. → 85 kr. pr. flaske): den gamle historik kan ikke sammenlignes
  let nReset = 0; for (const r of merged) { const k = r.i || r.u, o = old[k]; if (o && H[k] && ((o.z || 0) !== (r.z || 0) || (o.mk || 0) !== (r.mk || 0))) { delete H[k]; nReset++; } }
  if (nReset) log(`[${shop}] prishistorik nulstillet for ${nReset} varer med ny flaske-/kassestørrelse`);
  for (const r0 of merged) if (r0.s && r0.p > 0) { const r = memberPrice(shop, r0); const c = caseOf(r).p; (H[r.i || r.u] = H[r.i || r.u] || {})[DATE] = c < r.p - 0.001 ? [r.p, Math.round(c * 100) / 100] : r.p; }
  const cutoff = dayAdd(DATE, -HIST_DAYS);
  for (const k of Object.keys(H)) { for (const d of Object.keys(H[k])) if (d < cutoff) delete H[k][d]; if (!Object.keys(H[k]).length) delete H[k]; }
  fs.writeFileSync(P('raw/hist', shop + '.json'), '{\n' + Object.keys(H).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(H[k])).join(',\n') + '\n}\n');
  fs.renameSync(inF, P('raw/in', shop + '.done.jsonl'));
  newRuns++; log(`[${shop}] flettet: ${merged.length} varer (${oldRows.length} før)`);
}

// forkerte enheder fra butikken: føtex skriver "12 l" på en kasse med 4 bag-in-box à 3 l (prisen er for alle fire), Bilka "750 cl" på en flaske til 49 kr.
function fixUnits(shop, r) {
  if (shop === 'foetex' && r.z === 1200 && r.p > 0) { for (const k of ['p', 'pn', 'reg', 'mb']) if (r[k] > 0) r[k] = Math.round(r[k] / 4 * 100) / 100; if (r.t) delete r.t; r.z = 300; r.mk = 4; }
  if (r.z === 750 && r.p < 500) r.z = 75;
}

// Medlemspris som butikkens pris (shops.json: member.default – Vininvestoren, brugerens valg 17/12): p = medlemsprisen, reg = den
// almindelige pris; førprisen (pn) gælder den almindelige pris og bruges ikke (ellers lignede medlemsprisen et udsalg).
function memberPrice(shop, r) {
  const m = ((shopsJ.shops || []).find(x => x.id === shop) || {}).member; if (!m || !m.default || !(r.mb > 0) || !(r.mb < r.p)) return r;
  return Object.assign({}, r, { reg: r.p, p: r.mb, mbr: 1, pn: null, t: null });
}
// ---------- 2. læs alle butikkers katalog ----------
const BRANDS = readJ(P('scrape/brands.json'), { brands: [] }).brands.map(x => Object.assign(x, { keys: (x.m || [x.b]).map(k => k[0] === '^' ? '^' + norm(k.slice(1)) : norm(k)) }));
let nBrand = 0, nBrandCo = 0;
const recs = [];
for (const shop of SHOPS) {
  const rows = readL(P('raw', shop + '.jsonl')); if (!rows.length) continue;
  const pins = readJ(P('data/pins', shop + '.json'), {});
  const date = rows.reduce((a, r) => r.d > a ? r.d : a, '');
  const stale = date < dayAdd(DATE, -STALE_DAYS);
  if (stale) log(`[${shop}] data fra ${date} er for gamle – vises ikke`);
  let n = 0, drop = 0;
  for (const r0 of rows) {
    const pin = pins[r0.i] || pins[r0.u]; if (pin && pin.skip) { drop++; continue; }
    const r = memberPrice(shop, Object.assign({}, r0, pin || {}, { shop }));
    if (pin && pin.xsc && r.sc) r.sc = r.sc.filter(x => !pin.xsc.some(q => new RegExp(q.c, 'i').test(x[0]) && (q.v == null || +x[1] === q.v))); // scorer, butikken viser forkert ("Top 100" læst som 100 point, grand vin'ens point på andenvinen …)
    if (stale) continue;
    if (!r.r && r.b2 && r.b2.includes(',')) r.r = r.b2.split(',').slice(1).map(x => x.trim()).filter(Boolean).join(' > '); // Bichel: "Producent: Rainer Sauer, Franken"
    if (r.n && /<\/?[a-z][^>]*>/i.test(r.n)) r.n = r.n.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim(); // "<bolditalic>…</bolditalic>" (Nemlig)
    if (!(r.p > 15 && r.p < 200000) || !r.n) { drop++; continue; }
    if (!r.y && !(r.g && r.g.length) && !yearFromName(r.n) && MIXED.test(String(r.tn || '').slice(0, 220))) { drop++; continue; }
    r.n = noSales(r.n);
    if (NOT_WINE.test(fold(r.n)) && !(r.g && r.g.length)) { drop++; continue; }
    if (NOT_WINE_HARD.test(fold(r.n)) || r.b === 'Muri' || /^blandet kasse$/i.test(r.b || '')) { drop++; continue; } // Muri: alkoholfri drikke af bær og kefir
    if (r.c && NOT_CAT.test(fold(String(r.c).split(',')[0].trim()))) { drop++; continue; }
    if (/primeur/i.test(r.n + ' ' + (r.u || ''))) { r.ep = 1; r.n = r.n.replace(/\ben[ -]primeur\b\s*[:\-–]?\s*/ig, '').trim(); }
    cleanB(r); brandOf(r);
    recs.push(r); n++;
  }
  perShop[shop] = Object.assign(perShop[shop] || {}, { date, n, dropped: drop });
}
log(`${recs.length} varer fra ${new Set(recs.map(r => r.shop)).size} butikker`);

// ---------- 3. berig: land, region, druer, type, størrelse, producent ----------
// Butikken har ingen producent: kendte mærker i varenavnet (scrape/brands.json). Kender vi mærkets land, og butikken ikke skriver et, bruges det også.
function brandOf(r) {
  const nm = norm(r.n), b0 = r.b ? norm(r.b) : '', coS = findIn(r.co || '', coNames);
  let best = null, len = 0;
  for (const x of BRANDS) {
    if (coS && x.co && coS !== x.co) continue;
    if (b0) { if (x.co && !r.co && (x.keys.includes(b0) || norm(x.b) === b0)) { best = x; break; } continue; }
    if (x.not && has(nm, x.not)) continue;
    for (const k of x.keys) { const s = k[0] === '^' ? k.slice(1) : k; if (s.length > len && (k[0] === '^' ? (nm + ' ').startsWith(s + ' ') : (' ' + nm + ' ').includes(' ' + s + ' '))) { best = x; len = s.length; } }
  }
  if (!best) return;
  if (!r.b) { r.b = best.b; r.bBrand = 1; if (r.s) nBrand++; }
  if (!r.co && best.co && !findIn(r.r || '', regionNames)) { r.co = KB.countries.find(c => c.id === best.co).name; if (r.s) nBrandCo++; }
}
// producentfeltet renses, FØR producentlisten bygges (emballage, størrelser, lotnumre og årgange er ikke producenter)
function cleanB(r) {
  if (!r.b && r.shop !== 'vinoble') return;
  if (!r.b) r.b = '';
  let b = String(r.b).replace(/^\s*((?:øko|oko|bio|økologisk|graphic box|gift box|gaveæske|gavebox|i gaveæske|magnum|jeroboam|halv flaske|træ ?kasse|trækasse|\d+ puttonyos|\d+(?:[.,]\d+)?\s*%)\s+)+/i, '').trim();
  // "SEPTEMBRE Edouard Delaunay", "GRAND CRU Edouard Delaunay": cuvéenavn med versaler foran producenten (Vinoble)
  // – men ikke initialer som "G.H. Martel" eller "E. Guigal" (og kun hos Vinoble, hvor navnene er bygget sådan)
  if (r.shop === 'vinoble') b = b.replace(/^(?:(?![A-ZÆØÅÉ]\.)[A-ZÆØÅÉÈ0-9'’.&-]{2,}\s+)+(?=[A-ZÆØÅÉ][a-zæøåéèüöä])/, '');
  b = b.replace(/^[\d,.]+\s*(cl|ml|l|ltr|liter)\b\.?\s*(-\s*)?/i, '').replace(/\s*-\s*[\d,.]+\s*(cl|ml|l|ltr|liter)\b\.?$/i, '').replace(/\s+l\d{5,}$/i, '').replace(/\s+(pet flaske|bag-in-box)$/i, '').trim();
  // "Navn 2016 - 37,5 cl" delt ved kommaet: producentfeltet er så navnets første del, ikke en producent
  if (/\d$/.test(b) && String(r.n).includes(b + ',')) b = '';
  if (/\b(19|20)\d\d\b/.test(b) && String(r.n).startsWith(b)) b = '';
  if (!b || PACK_B.test(b) || b.length < 2 || /^(grand cru|premier cru|1er cru|grand cru classe|cru classe|reserva|riserva|gran reserva|brut|extra brut|doc|docg|aoc)$/i.test(b)) b = r.b2 ? String(r.b2).split(',')[0].trim() : '';
  if (b && /^[\d,.]+\s*(cl|ml|l|ltr|liter)\b/i.test(b)) b = '';
  b = b.replace(/<[^>]*>/g, ' ').replace(/^[\s"“”'‘’«»]+|[\s"“”'‘’«»]+$/g, '').replace(/\s+/g, ' ').trim(); // HTML-rester og anførselstegn
  if (b && /^(the|oko|okologisk|bio|vin|wine|igt|doc|docg|aoc|alkoholfri)$/.test(fold(b))) b = '';
  // "Domaine Talmard Bourgogne", "Domaine Leflaive Puligny-Montrachet": et sted til sidst i producentfeltet er ikke en del af navnet
  if (b) { const ps = b.split(/\s+/); if (ps.length >= 3 && !/^(de|du|des|la|le|les|di|del|della|d'|von|y|i)$/i.test(ps[ps.length - 2])) { const last = norm(ps[ps.length - 1]); if (last.length > 3 && (regionNames.some(([n]) => n === last) || coNames.some(([n]) => n === last))) b = ps.slice(0, -1).join(' '); } }
  // butikkens eget navn som producent ("Laudrup Vin"): brug producenten i navnet, hvis den kan findes – ellers butikkens eget mærke
  if (b && SHOP_NAMES.has(fold(b))) { r.bShop = b; b = ''; }
  // Vinoble: "CUVÉE MED VERSALER Producent, Område" – står der et område efter kommaet, er producenten ordene før kommaet
  if (r.shop === 'vinoble') {
    // Vinoble: "CUVÉE MED VERSALER [Mark], Producent[, Område][ Wooden box]" – producenten er det SIDSTE led med små bogstaver, som ikke er
    // et sted, en stil, emballage eller en betegnelse ("IGP Terre Siciliane"); vinmarker ("Poissenot", "La Chapelle") står før producenten
    const isPlace = t => { const x = norm(String(t).replace(/^st\.? /i, 'saint ')); return !!x && (regionNames.some(([n]) => x === n || x.startsWith(n + ' ')) || coNames.some(([n]) => x === n || x.startsWith(n + ' '))); };
    let found = '';
    for (const part0 of String(r.n).split(',')) {
      const part = part0.replace(/\s*\b(wooden box|wood box|giftbox|gift box|trækasse|træ kasse|pet flaske|gaveæske|owc)\b.*$/i, '').trim();
      const m = part.match(/^(?:[A-ZÆØÅÉÈÀÂÊÎÔÛÄËÏÖÜÇ0-9'’.&\/()-]+\s+)*([A-ZÆØÅÉ][a-zæøåéèüöäàâêîôûç'’.][^,]*)$/); if (!m) continue;
      const cand = m[1].trim();
      if (isPlace(cand) || /^(brut|extra|demi|sec|doux|nature|rosé|rose|blanc|rouge|alkoholfri|øko|oko|bio|limited|edition|pays|terres?|côtes?|cotes?|coteaux|vin de|vino|colli|valle?)\b/i.test(cand) || grapeNames.some(([n]) => n === norm(cand)) || /\b(dop|doc|docg|igt|igp|aoc|aop)$/i.test(cand)) continue;
      found = cand;
    }
    // "CHATEAU COUTET CUVEE ØKO Les Demoiselles": slottet i versaler er producenten, ikke cuvéen med små bogstaver
    if (found && /^(CHATEAU|CHÂTEAU|CH\.)\s/.test(String(r.n)) && !/^(domaine|château|chateau|maison|vignobles?)\b/i.test(found)) { found = ''; b = ''; }
    if (found) b = found; else if (b && (isPlace(b) || /^(brut|extra|demi|sec|doux|nature)\b/i.test(b) || PACK_B.test(b))) b = '';
  }
  { const f = B_FIX.get(norm(b)); if (f != null) b = f; }
  r.b = b || undefined;
}
// Philipson og MENY skriver nogle producenter som "X - Y": "Upr - Champagne Le Mesnil Grand Cru" (andre butikker: "Le Mesnil"),
// "Sassicaia - San Guido" ("Tenuta San Guido"), "Salon - Delamotte" (to huse). Vælg den side, som andre butikker kender som
// producent (evt. uden "Grand Cru"/"Premier Cru"); kender de begge, den der står i vinens navn. Ellers bliver navnet stående.
{
  const plain = new Map(); // prodKey → {navn: antal} for producentnavne uden " - "
  for (const r of recs) if (r.b && !/\s-\s/.test(r.b)) { const k = prodKey(r.b); if (!k) continue; const m = plain.get(k) || {}; m[r.b.trim()] = (m[r.b.trim()] || 0) + 1; plain.set(k, m); }
  const best = k => Object.entries(plain.get(k)).sort((a, b) => b[1] - a[1])[0][0];
  const known = side => { const k = prodKey(side); if (k && plain.has(k)) return k; const k2 = k && k.replace(/\s+(grand cru|premier cru|1er cru)$/, ''); return k2 && k2 !== k && plain.has(k2) ? k2 : null; };
  let nDash = 0;
  for (const r of recs) {
    if (!r.b || !/\s-\s/.test(r.b)) continue;
    const ks = r.b.split(/\s+-\s+/).map(known).filter(Boolean); if (!ks.length) continue;
    const nm = ' ' + norm(r.n) + ' ', pick = ks.length === 1 ? ks[0] : (x => x.length === 1 ? x[0] : null)(ks.filter(k => nm.includes(' ' + k + ' ')));
    if (pick) { r.b = best(pick); nDash++; }
  }
  if (nDash) log(`producentnavne med " - ": ${nDash} varer fik den producent, andre butikker bruger`);
}
const knownProd = new Map(); // prodKey → {navn: antal}
for (const r of recs) if (r.b && norm(r.b).length >= 2 && !/^(diverse|ukendt|unknown|vinish|philipson)$/i.test(norm(r.b))) { const k = prodKey(r.b); if (!k) continue; const m = knownProd.get(k) || {}; m[r.b.trim()] = (m[r.b.trim()] || 0) + 1; knownProd.set(k, m); }
// en producentnøgle bruges kun til at gætte producenten i andre butikkers navne, hvis den er særpræget:
// ikke kun klassifikations-/typeord ("grand cru", "rose"), og et enkelt ord må ikke indgå i et regionsnavn ("pape" i Châteauneuf-du-Pape)
const regionTok = new Set(regionNames.flatMap(([n]) => n.split(' ')));
const generic = k => k.split(' ').every(w => HARD.has(w) || SOFT.has(w) || FILL.has(w) || /^(winery|wines?|estate|vineyards?|cellars?|cave|caves|weingut|cantina|bodega|bodegas|domaine|chateau|maison|tenuta|grand|cru|classe|premier)$/.test(w));
const prodList = [...knownProd.keys()].filter(k => k.length >= 4 && !GRAPE[k.replace(/ /g, '-')] && !regionNames.some(([n]) => n === k) && !coNames.some(([n]) => n === k) && !generic(k) && !(k.indexOf(' ') < 0 && regionTok.has(k))).sort((a, b) => b.length - a.length);
// til søgning i fri tekst: også producentens aliasnavne ("Carmes Haut-Brion" → Les Carmes Haut-Brion) og navnet uden forreste artikel
// ("Le C des Carmes Haut-Brion" indeholder ikke "les carmes haut brion")
const prodSearch = (() => { const L = prodList.map(k => [k, k]), keys = new Set(prodList);
  for (const [from, to] of Object.entries(aliases.producer || {})) if (keys.has(to) && from.length >= 6 && from.includes(' ')) L.push([from, to]);
  for (const k of prodList) { const m = k.match(/^(le|la|les|l|il|lo|los|el) (\S+ \S.*)$/); if (m && m[2].length >= 8 && !keys.has(m[2])) L.push([m[2], k]); }
  return L.sort((a, b) => b[0].length - a[0].length); })();
const prodDisplay = k => { const m = knownProd.get(k); return m ? Object.entries(m).sort((a, b) => (prodKey(b[0], {}) === k) - (prodKey(a[0], {}) === k) || b[1] - a[1])[0][0] : null; };
const PP_STOP = /^(rouge|blanc|rose|brut|cuvee|reserve|reserva|riserva|grand|premier|cru|classe|magnum|vin|vino|wine|igp|aoc|aop|doc|docg|igt|pavillon|carruades|petit|petite|second|alter|clarence|chapelle|dame|fiefs|pagodes|tourelles|connetable|benjamin|cuvee|selection|vieilles|vignes|tradition|prestige|blanc de blancs|extra|demi|sec|nature|vintage|old|vines?)$/;
function prefixProducer(name) {
  const toks = String(name).replace(/[,()]/g, ' , ').split(/\s+/).filter(Boolean);
  if (!toks.length || !/^(château|chateau|domaine|bodegas|bodega|weingut|tenuta|cantina|quinta|maison|fattoria|castello)$/i.test(toks[0])) return null;
  if (toks[0] === toks[0].toUpperCase()) return null; // versalnavne klares andetsteds
  const out = [toks[0]]; let n = 0;
  for (let i = 1; i < toks.length && n < 3; i++) {
    const w = toks[i]; if (w === ',') break;
    if (/^(de|du|des|la|le|les|di|del|della|dei|d'|l'|von|van|el|los|y|i)$/i.test(w)) { out.push(w); continue; }
    if (!/^[A-ZÆØÅÉÈÂÊÎÔÛÄËÏÖÜÇ]/.test(w)) break;
    const t = norm(w);
    if (n > 0 && (HARD.has(t) || PP_STOP.test(t) || regionNames.some(([r]) => r === t) || coNames.some(([r]) => r === t) || grapeNames.some(([r]) => r === t))) break;
    out.push(w); n++;
  }
  while (out.length > 1 && /^(de|du|des|la|le|les|di|del|della|dei|d'|l'|von|van|el|los|y|i)$/i.test(out[out.length - 1])) out.pop();
  return n ? out.join(' ') : null;
}
function guessProducer(name) {
  const t = norm(name);
  // Navnet begynder med "Château …", "Domaine …" osv.: producenten er de ord, der følger. En kendt producent længere inde i navnet
  // ("Château Saint-Georges Côte Pavie" ≠ Château Pavie) må ikke vinde – kun en kendt producent, som står lige efter præfikset.
  const pre = t.match(/^(chateau|domaine|bodegas|bodega|weingut|tenuta|cantina|quinta|maison|fattoria|castello|champagne|clos)\s+(.+)$/);
  if (pre) { const rest = prodKey(t); for (const k of prodList) if (rest === k || rest.startsWith(k + ' ')) return k; }
  else for (const [x, k] of prodSearch) if (has(t, x)) return k;
  // Versalnavne (Vinoble): "CHATEAU TROTTE VIEILLE 1er …" – to ord efter CHATEAU, medmindre det andet er et typeord ("CHATEAU COUTET CUVEE")
  const up = String(name).match(/^(?:CHATEAU|CHÂTEAU)\s+([A-ZÆØÅÉÈ'’-]{2,})(?:\s+([A-ZÆØÅÉÈ'’-]{2,}))?/);
  if (up) return prodKey('chateau ' + up[1] + (up[2] && !/^(CUVEE|CUVÉE|ØKO|OKO|BIO|ROUGE|BLANC|ROSE|ROSÉ|GRAND|CRU|PREMIER|SECOND|VIN|MAGNUM|BORDEAUX|SAINT|ST|POMEROL|MARGAUX|PAUILLAC|MEDOC|MÉDOC|GRAVES|SAUTERNES|LALANDE|FRONSAC|CASTILLON|BLAYE|AOC|AOP|SUPERIEUR|SUPÉRIEUR)$/.test(up[2]) ? ' ' + up[2] : ''));
  // "Château Trotte Vieille Saint-Émilion …", "Château Pontet-Canet 2015": ordene med stort begyndelsesbogstav efter præfikset (højst 3),
  // til et sted, en drue, et type-/kvalitetsord, et andenvinsord, et årstal eller et komma
  const pp = prefixProducer(name); if (pp) return prodKey(pp);
  // "Château X …", "Domaine de la Y …": præfiks + 1–3 ord
  const m = t.match(/^(chateau|domaine|bodegas|bodega|weingut|tenuta|cantina|quinta|maison|fattoria|castello|champagne|clos)\s+((?:(?:de|du|des|la|le|les|di|del|della|dei|von|el|los)\s+){0,2}[a-z0-9]+)/);
  if (m) {
    // "Domaine Louis Latour", "Château Pape Clément": efter et fornavn (eller "pape") tages også næste ord med
    const w2 = t.slice(m.index + m[0].length).trim().split(' ')[0];
    if (w2 && /\b(louis|jean|pierre|henri|paul|michel|marc|francois|jacques|andre|georges|charles|joseph|rene|alain|bernard|claude|daniel|gerard|philippe|roger|guy|maurice|lucien|albert|emile|marcel|robert|antoine|nicolas|olivier|patrick|christian|thierry|vincent|jean marc|jean louis|pape|saint|sainte|st|ste)$/.test(m[2]) && !HARD.has(w2) && !SOFT.has(w2) && !FILL.has(w2) && !/^\d/.test(w2)) return prodKey(m[0] + ' ' + w2);
    return prodKey(m[0]);
  }
  // "Les Trois Frères Rosé Château Aspras", "Meursault Les Narvaux Domaine Quentin Jeannot": præfiks længere inde (sidste forekomst)
  const all = [...String(name).matchAll(/(?:^|\s)(?=(?:Domaine|Château|Chateau|Bodegas|Tenuta|Castello|Weingut|Quinta|Maison|Cantina|Fattoria)\s+\S)/g)];
  if (all.length) { const pp2 = prefixProducer(String(name).slice(all[all.length - 1].index).trim()); const k = pp2 && prodKey(pp2); if (k && k.length >= 3 && !generic(k) && !regionNames.some(([n]) => n === k)) return k; }
  return null;
}
// Land/region fra butikkens beskrivelse, når navn og felter intet siger (især supermarkederne, ca. 40 % uden land): de to første sætninger
// siger det næsten altid – "en spansk rødvin", "rødvin fra Italien", "fra Bordeaux i Frankrig", "fra Puglia", "Monterrei-regionen".
const CO_ADJ = [['spansk', 'ES'], ['italiensk', 'IT'], ['fransk', 'FR'], ['tysk', 'DE'], ['portugisisk', 'PT'], ['østrigsk', 'AT'], ['amerikansk', 'US'], ['californisk', 'US'],
  ['chilensk', 'CL'], ['argentinsk', 'AR'], ['australsk', 'AU'], ['sydafrikansk', 'ZA'], ['newzealandsk', 'NZ'], ['new zealandsk', 'NZ'], ['ungarsk', 'HU'], ['græsk', 'GR'], ['dansk', 'DK'],
  ['rumænsk', 'RO'], ['bulgarsk', 'BG'], ['moldovisk', 'MD'], ['georgisk', 'GE'], ['libanesisk', 'LB'], ['israelsk', 'IL'], ['uruguayansk', 'UY'], ['canadisk', 'CA'], ['slovensk', 'SI'],
  ['kroatisk', 'HR'], ['schweizisk', 'CH'], ['engelsk', 'GB'], ['britisk', 'GB'], ['tjekkisk', 'CZ'], ['ukrainsk', 'UA'], ['nordmakedonsk', 'MK'], ['makedonsk', 'MK'], ['svensk', 'SE'], ['luxembourgsk', 'LU'], ['luxemborgsk', 'LU']];
const CO_ADJ_RE = new RegExp('\\b(' + CO_ADJ.map(x => x[0]).join('|') + ')e?\\s+(?:[a-zæøåé-]+\\s+){0,2}?(rødvin|hvidvin|rosévin|rosé|vin|mousserende|bobler|cava|prosecco|crémant|dessertvin|hedvin|portvin|klassiker)', 'i');
function placeFromText(tn) {
  // kun om vinen selv: "Om producenten …" (ofte limet på uden mellemrum) siger, hvor huset ligger – ikke nødvendigvis hvor druerne er fra
  const t = String(tn || '').split(/Om producenten/i)[0].split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 400); if (!t) return {};
  let co = null, reg = null, at = 1e9;
  const a = t.match(CO_ADJ_RE); if (a) { co = CO_ADJ.find(x => x[0] === a[1].toLowerCase().replace(/\s+/g, ' ').replace(/^new zealandsk$/, 'new zealandsk'))?.[1] || null; at = a.index; }
  // "fra X", "i X", "X-regionen", "regionen X" – X med stort begyndelsesbogstav (højst tre ord, fx "Ribera del Duero")
  const caps = [...t.matchAll(/\b(?:fra|i|regionen|området|distriktet)\s+((?:[A-ZÆØÅÉ][\wæøåéèêüöäàâç'’.-]*)(?:\s+(?:del|de|di|du|des|la|le|do|da|dos|d'|[A-ZÆØÅÉ][\wæøåéèêüöäàâç'’.-]*)){0,3})/g), ...t.matchAll(/\b([A-ZÆØÅÉ][\wæøåéèêüöäàâç'’.-]*(?:\s+[A-ZÆØÅÉ][\wæøåéèêüöäàâç'’.-]*){0,2})-(?:regionen|området|distriktet|dalen)\b/g)].sort((x, y) => x.index - y.index);
  for (const m of caps) {
    const c2 = coNames.find(([n]) => norm(m[1]) === n || norm(m[1]).startsWith(n + ' '))?.[1];
    if (c2 && !co) { co = c2; at = Math.min(at, m.index); continue; }
    if (!reg && !/\b(ikke|aldrig|behøver|modsætning|frem for|i stedet for)\b[^.]{0,40}$/i.test(t.slice(Math.max(0, m.index - 45), m.index))) { const r2 = findIn(m[1], regionNames); if (r2 && (!co || REGION[r2].co === co)) reg = r2; } // "behøver ikke altid komme fra Marlborough"
  }
  if (reg && !co) co = REGION[reg].co;
  if (reg && co && REGION[reg].co !== co) reg = null;
  return { co, reg };
}
// hele beskrivelsen: kun når ét land er nævnt om vinen ("fransk rødvin", "fra Spanien", "Alsace, Frankrig") – nævnes flere, tomt
let coLate = 0;
function coFromLongText(tn) {
  const t = String(tn).split(/Om producenten/i)[0], S = new Set();
  for (const m of t.matchAll(new RegExp(CO_ADJ_RE.source, 'gi'))) { const c = CO_ADJ.find(x => x[0] === m[1].toLowerCase().replace(/\s+/g, ' ')); if (c) S.add(c[1]); }
  for (const m of t.matchAll(/(?:\b(?:fra|i)\s+(?:det\s+)?(?:(?:nord|syd|øst|vest|central)(?:lige|østlige|vestlige)?\s+)?|,\s*)(?:Syd|Nord|Øst|Vest|Midt)?([A-ZØ][a-zæøå]+(?: Zealand)?)\b/g)) { const c = coNames.find(([n]) => n === norm(m[1]))?.[1]; if (c && c !== 'DK') S.add(c); }
  return S.size === 1 ? [...S][0] : null;
}
const unknownRegions = {}; // butikkernes regionsfelter uden match i vidensbasen (varer på lager) – logges, så nye regioner kan tilføjes
const wines = new Map(); // id → vin
let whiteFix = 0, grapeFix = 0;
const infos = [];
for (const r of recs) {
  const text = [r.n, r.r, r.co, r.cat].filter(Boolean).join(' ');
  // druer
  let g = []; for (const x of [].concat(r.g || [])) for (const id of findAll(String(x).replace(/\d+\s*%/g, ' '), grapeNames)) if (!g.includes(id)) g.push(id);
  if (!g.length) g = findAll(r.n, grapeNames).slice(0, 3);
  // ellers druer nævnt i butikkens beskrivelse – kun i sætninger, der handler om druerne ("lavet på", "drue", "%", "blend")
  if (!g.length && (r.tn || r.gs)) { const ss = [r.tn, r.gs].filter(Boolean).join(' ').split(/(?<=[.!?])\s+/).filter(x => /drue|lavet (på|af)|\d\s*%|blend|cuvée af|100 ?%|grape|vinificeret|består af/i.test(x)); for (const x of ss) for (const id of findAll(x, grapeNames)) if (!g.includes(id) && g.length < 3) g.push(id); if (g.length) r.gtxt = 1; }
  // region (mest specifikke) og land
  // regioner i et andet land end butikkens springes over ("Californien > Central Valley" er ikke Chiles centraldal); står der en
  // underregion i navnet ("Rhône" + "Crozes-Hermitage"), vinder den
  const coShop = findIn(r.co || '', coNames), okCo = id => !coShop || REGION[id].co === coShop;
  const under = (a, b) => { for (let x = REGION[a] && REGION[a].parent, k = 0; x && k < 5; x = REGION[x] && REGION[x].parent, k++) if (x === b) return true; return false; };
  let reg = null; for (const part of String(r.r || '').split(/\s*(?:>|,|\/|\|)\s*/).reverse()) { const x = findIn(part, regionNames); if (x && okCo(x)) { reg = x; break; } }
  const regN = findIn(r.n, regionNames);
  if (regN && okCo(regN) && (!reg || under(regN, reg))) reg = regN;
  let co = findIn(r.co || '', coNames) || (reg && REGION[reg].co) || findIn(r.r || '', coNames) || null;
  if (reg && co && REGION[reg].co !== co) reg = null; // regionsnavnet passer ikke til landet (fx "Margaux" i et argentinsk navn)
  let coTxt = 0, regTxt = 0; // fra beskrivelsen: tæller mindre end butikkernes egne felter, når flere butikker har vinen
  if ((!co || !reg) && r.tn && !r.co) { const tx = placeFromText(r.tn); if (!co && tx.co) { co = tx.co; coTxt = 1; } if (!reg && tx.reg && (!co || REGION[tx.reg].co === co)) { reg = tx.reg; regTxt = 1; } }
  // stadig intet land: et sted i landefeltet ("Mallorca"), landet i navnet ("…, Moldova", "Frisk italiensk hvidvin") eller længere nede i beskrivelsen
  if (!co) {
    const rc = findIn(r.co || '', regionNames), a = String(r.n).match(CO_ADJ_RE), adj = m => CO_ADJ.find(x => x[0] === m[1].toLowerCase().replace(/\s+/g, ' '))?.[1] || null;
    if (rc) { co = REGION[rc].co; if (!reg) reg = rc; }
    else { co = findIn(r.n, coNames) || (a && adj(a)) || findIn([].concat(r.cat || []).join(' '), coNames) || null; if (!co && r.tn) { co = coFromLongText(r.tn); if (co) coTxt = 1; } }
    if (co) coLate++;
  }
  if (!reg && r.r && r.s) { const k = (co || '?') + ': ' + String(r.r).split(/\s*(?:>|,|\/|\|)\s*/).filter(Boolean).slice(0, 2).join(' > '); unknownRegions[k] = (unknownRegions[k] || 0) + 1; }
  // de nordiske/svamperesistente druer (Solaris, Rondo, Cabernet Cortis …) kun på vine fra lande, hvor de dyrkes: MENY skriver
  // fx "Cabernet Cortis" som ekstra drue på californisk Chardonnay og Langhe Nebbiolo
  if (co && !PIWI_CO.has(co) && g.some(x => PIWI.has(x))) g = g.filter(x => !PIWI.has(x));
  // type
  if (r.c) { r.c = String(r.c).replace(/^(sødme|syre|røg|tannin)\s+/i, ''); const m = r.c.match(/((?:alkoholfri |sød |hvid |rød )?(?:rødvin|hvidvin|rosévin|rosé|mousserende vin|mousserende|champagne|cava|prosecco|crémant|portvin|sherry|madeira|dessertvin|hedvin|orangevin|orange vin|vin))\s*$/i); if (m && r.shop === 'juuls') r.c = m[1]; }
  const nT = String(r.n).replace(/\b(white|red|black|orange) label\b|\bcheval blanc\b|\brosso & bianco\b/gi, ' '); // Casanova di Neris Brunello "White Label" er ikke en hvidvin
  let c = typeOf(r.c, r.cat, nT) || typeOf(r.c) || null;
  if (!c && /kirsebær/i.test(r.c || '')) c = 'd'; // Frederiksdal hos Juul's
  if (!c && /\b(guiraud|climens|coteaux du layon|auslese|carcavelos)\b/.test(norm(r.n))) c = /carcavelos/i.test(r.n) ? 'f' : 'd'; // Juul's "Øvrige Vine" har ingen type
  if (!c && reg === 'champagne') c = 's';
  if (!c && g.length) { const cols = g.map(x => GRAPE[x].color); c = cols.every(x => x === 'w') ? 'w' : cols.some(x => x === 'r') ? 'r' : null; }
  if (c === 'r' && /\b(chardonnay|riesling|sauvignon blanc|gruner veltliner|pinot gris|pinot grigio)\b/.test(norm(r.n)) && !/\b(noir|nero|rouge|rosso|tinto|red|shiraz|syrah|merlot|cabernet|malbec|zinfandel)\b/.test(norm(r.n))) { c = 'w'; whiteFix++; } // butikken har lagt en Chardonnay under rødvin
  // rødvin med kun hvide druer er en fejl i butikkens drueliste (Philipson: "100% Chardonnay" på Charmes-Chambertin) – brug navnet eller Pinot Noir i Bourgogne
  if (c === 'r' && g.length && g.every(x => GRAPE[x].color === 'w')) { const gn = findAll(r.n, grapeNames).filter(x => GRAPE[x].color === 'r'); g = gn.length ? gn.slice(0, 3) : reg && (reg === 'bourgogne' || under(reg, 'bourgogne')) ? ['pinot-noir'] : []; grapeFix++; }
  const alcfree = /alkoholfri|alcohol free|alkoholfrei|0[,.]0 ?%|\b0 ?%/.test(fold(text));
  if (!c && !g.length && !reg && !co) continue; // næppe vin
  // ældre kørsler læste "Demi-Sec"/"Demi-Muid" som halvflaske (37,5 cl) – det ignoreres
  const zShop = r.z === 37.5 && /\bdemi\b/i.test(r.n) && !/37[,.]5|halv|half|1\/2|demi[- ]bouteille/i.test(r.n) ? null : r.z;
  const z = sizeFromName(r.n) || zShop || (/\bbag ?in ?box|\bbib\b/i.test(r.n) ? 300 : 75);
  const y = yearFromName(r.n) || r.y || null;
  // producent
  let pk = r.b ? prodKey(r.b) : guessProducer(r.n);
  if (!pk && r.bShop) { r.b = r.bShop; pk = prodKey(r.b); } // butikkens eget mærke (fx K&S' husvine)
  // Butikkens producentfelt kan være for kort ("Château Haut-Brion" for "Château Les Carmes Haut-Brion"): står der en længere kendt
  // producent i starten af navnet, som ender på butikkens producent, vinder navnet.
  if (r.b && pk) { const g2 = guessProducer(r.n); if (g2 && g2 !== pk && g2.endsWith(' ' + pk) && norm(r.n).includes(g2)) pk = g2; }
  if (pk && !knownProd.has(pk) && r.b) knownProd.set(pk, { [r.b]: 1 });
  const prRaw = r.b || (pk && (prodDisplay(pk) || null));
  let prName = pk ? (prodDisplay(pk) || titleFrom(r.n, pk)) : '';
  infos.push({ r, g, reg, co, c, z, y, pk, prRaw, prName, ck: cuvKey(r.n, pk || '', prRaw), alcfree, coTxt, regTxt });
}
// Vine uden producent (ca. 400 på lager): (1) producenten efter sidste komma ("Barolo Brunate, F. Rinaldi DOCG"), (2) beskrivelsen
// nævner den ("skabt af Scotto Vineyards", "Om producenten Bergström …") – kun hvis navnet ligner en producent, er kendt fra andre
// butikker eller står i varenavnet, (3) et mærke, der står forrest i mindst to forskellige vine uden producent ("Buttler the Bear …").
{
  const NOTP = /^(oko|okologisk|organic|bio|magnum|alkoholfri|brut|extra|sec|rose|blanc|rouge|tinto|blanco|bianco|rosso|reserva|riserva|crianza|gran|vintage|tawny|ruby|fino|halvflaske|sparkling|dry|sweet|medium|cuvee|selection|classico|superiore|docg|doc|aoc|aop|igt|igp|do|dop|ava|vin|vino|wine|red|white|limited edition|special edition|single vineyard|old vines?|vieilles vignes|grand cru|premier cru|1er cru|light bottle|sherry|port|portvin|champagne|cava|prosecco|cremant)$/;
  const isPlace = f => regionNames.some(([r]) => r === f) || coNames.some(([c]) => c === f) || grapeNames.some(([g]) => g === f);
  const weak = w => FILL.has(w) || SOFT.has(w) || HARD.has(w) || regionTok.has(w) || NOTP.test(w) || grapeNames.some(([g]) => g === w) || coNames.some(([c]) => c === w);
  const CONN = /^(de|di|du|des|del|della|la|le|von|van|y|et|e|&|and|og|of|d)$/;
  const PLACE_X = /^(carneros|los carneros|monterey|monterey county|sonoma coast|russian river|santa barbara|santa rita hills|paso robles|central coast|willamette|alto aldige|south eastern australia|vin de france|igp|vdf)$/; // steder, der ikke er regioner i vidensbasen
  // "Oregon El Pino Club" → "El Pino Club", "Manincor Alto Adige ØKO" → "Manincor", "Rioja Bodega Tobia" → "Bodega Tobia"
  const trimWeak = raw => { let T = String(raw).replace(/\s+(docg|doc|aoc|aop|igt|igp|dop|do|ava)\b.*$/i, '').replace(/\.\s.*$/, '').replace(/[.,;:'’"]+$/, '').trim().split(/\s+/);
    const w = i => norm(T[i]); const placeAt = (i, n) => { const f = norm(T.slice(i, i + n).join(' ')); return isPlace(f) || PLACE_X.test(f) || (i > 0 && (NOTP.test(f) || FILL.has(f))); };
    for (let k = 0; k < 6 && T.length; k++) { let cut = 0; for (let n = 3; n >= 1; n--) if (T.length > n && placeAt(T.length - n, n)) { T = T.slice(0, -n); cut = 1; break; } if (!cut && T.length && CONN.test(w(T.length - 1))) { T.pop(); cut = 1; } if (!cut) break; }
    for (let k = 0; k < 6 && T.length; k++) { let cut = 0; for (let n = 3; n >= 1; n--) if (T.length > n && placeAt(0, n)) { T = T.slice(n); cut = 1; break; } if (!cut) break; }
    return T.join(' '); };
  const okProd = (raw0, strict) => {
    // ingen type-, stil- eller druord ("Brut Millesime Champagne Venoge", "Tempranillo Viñas Exclusivas", "Désire de Rosé"), og alle ord
    // undtagen småord med stort ("Mélodie en C", "Elevate Your Velt of Taste" har for mange ord)
    if (strict) { const R = String(raw0).replace(/\s+(docg|doc|aoc|aop|igt|igp|dop|do|ava)\b.*$/i, '').split(/\s+/).filter(Boolean); const RF = R.map(norm);
      if (RF.some(w => !CONN.test(w) && !PRODISH.test(w) && (HARD.has(w) || grapeNames.some(([g]) => g === w) || /^(rosat|rosado|rosato|vinas|vinos|vides|exclusivas|millesime)$/.test(w)))) return null;
      if (R.some((x, i) => !CONN.test(RF[i]) && /^[a-zæøåéè]/.test(x)) || (R.length > 3 && !PRODISH.test(raw0))) return null; }
    const t = trimWeak(raw0); const f = norm(t); const F = f.split(' ');
    if (!f || f.length < 3 || /\d/.test(t) || isPlace(f) || PLACE_X.test(f) || NOTP.test(f) || generic(f) || F.length > 5 || !/^[A-ZÆØÅÉÈÀÂÁÍÓÚÜÖÄ]/.test(t)) return null;
    if (F.every(weak) || /\b(county|valley|hills|coast|ridge|mountain|river|bay)\b/.test(f)) return null;
    return t;
  };
  const PRODISH = /\b(vineyards?|winery|wines|bodegas?|domaine|ch[aâ]teau|weingut|tenuta|cantina|estate|cellars|quinta|famil(y|ie|ia)|vignobles?|maison|azienda|adega|herdade|wine company)\b/i;
  const CAPSEQ = "((?:[A-ZÆØÅÉ][\\w'’.&-]+)(?:\\s+(?:&|og|de|di|del|du|la|le|von|y|[A-ZÆØÅÉ][\\w'’.&-]+)){0,3})";
  const TXT1 = new RegExp("\\b(?:skabt|lavet|produceret|fremstillet|vinificeret|udviklet)\\s+(?:af|hos)\\s+(?:(?:den|det)\\s+\\S+\\s+)?(?:(?:producenten|vinhuset|vingården|vinproducenten|familien|huset)\\s+)?" + CAPSEQ);
  const TXT2 = new RegExp("\\b(?:producenten|vinhuset|vingården|vinproducenten)\\s+" + CAPSEQ);
  const TXT3 = new RegExp("Om producenten\\s*" + CAPSEQ);
  let n1 = 0, n2 = 0, n3 = 0; const ex = [];
  const setP = (x, raw, how) => { raw = isCaps(raw) ? smartCase(raw) : raw; const pk = prodKey(raw); if (!pk || pk.length < 3 || generic(pk)) return false; x.pk = pk; x.prRaw = raw; x.prName = prodDisplay(pk) || raw; x.ck = cuvKey(x.r.n, pk, raw); x.pguess = how; if (!knownProd.has(pk)) knownProd.set(pk, { [raw]: 1 }); if (ex.length < 400) ex.push(how + ': ' + raw + '  ←  ' + x.r.n); return true; };
  for (const x of infos) {
    if (x.pk) continue;
    const nm = String(x.r.n).replace(/\b(19|20)\d{2}\b/g, ' ').replace(/\s+/g, ' ').trim();
    const ci = nm.lastIndexOf(',');
    if (ci > 0) { const raw = okProd(nm.slice(ci + 1).trim(), true); if (raw && setP(x, raw, 'komma')) { n1++; continue; } }
    const tn = String(x.r.tn || '');
    for (const re of [TXT1, TXT2, TXT3]) {
      const m = tn.match(re); if (!m) continue;
      const raw = okProd(m[1], true); if (!raw) continue;
      const k = prodKey(raw), inName = norm(nm).includes(norm(raw).split(' ')[0]);
      if ((PRODISH.test(raw) || knownProd.has(k) || inName) && setP(x, raw, 'tekst')) { n2++; break; }
    }
  }
  // mærker forrest i navnet: det korteste forreste ordstykke, hvorefter navnene deler sig ("Bachelder" | Pinot …, Chardonnay …;
  // "Graf Hardegg" | Pinot …, Grüner …) – mindst to forskellige vine uden producent
  const BRAND_STOP = /^(light|bella|simply|aromatic|mas|due|sea|il|la|le|el|les|los|the|my|vino|vin|wine|casa|villa|terra|terre|cuvee|grand|grande|gran|old|new|vieux|petit|petite|premium|reserve|selection|special|classic|original|signature|black|white|red|gold|silver|blue|green|pink|royal|noble|private|family|estate|collection|limited|edition|sweet|dry|fresh|fruity|smooth|organic|natural|alkoholfri|alcohol|free|zero|sparkling)$/;
  const FIRSTW = /^(louis|peter|michel|maria|franco|jean|pierre|paul|marc|jacques|andre|henri|charles|joseph|antonio|giovanni|giuseppe|luigi|francesco|juan|jose|pedro|carlos|miguel|manuel|john|james|david|richard|robert|william|thomas|hans|karl|josef|georg|graf|baron|conde|marques|marchese|vina|famille|familia|schloss|weingut|domaine|chateau|bodegas|tenuta|cantina|quinta|maison|clos|dr|prof|removed|pico|galia|tator|austo|pita|octava|laurent|berncasteler|bernkasteler)$/;
  const toks = x => String(x.r.n).replace(/\b(19|20)\d{2}\b/g, ' ').replace(/[,()"“”]/g, ' ').split(/\s+/).filter(Boolean);
  const nxt = new Map();
  for (const x of infos) if (!x.pk) { const T = toks(x); for (let L = 1; L <= 3 && L < T.length; L++) { const k = norm(T.slice(0, L).join(' ')); if (!nxt.has(k)) nxt.set(k, { names: new Set(), next: new Set() }); const e = nxt.get(k); e.names.add(norm(x.r.n)); e.next.add(norm(T[L])); } }
  for (const x of infos) if (!x.pk) {
    const T = toks(x);
    for (let L = 1; L <= 3 && L < T.length; L++) {
      const raw = T.slice(0, L).join(' '), f = norm(raw), F = f.split(' '), e = nxt.get(f);
      if (!e || e.names.size < 2) break;
      if (e.next.size < 2) continue; // navnene fortsætter ens: mærket er længere
      if (CONN.test(F[F.length - 1])) continue; // "Peter & …"
      if (L === 1 && (FIRSTW.test(F[0]) || (/er$/.test(F[0]) && (x.co === 'DE' || x.co === 'AT')))) continue; // "Louis …", "Graf …", "Berncasteler …": et ord mere
      if (weak(F[F.length - 1]) || weak(F[0]) || BRAND_STOP.test(F[0]) || (L === 1 && f.length < 4) || F.some(w => /^(pinot|proprietary|pineau)$/.test(w)) || !okProd(raw, true)) break;
      if (setP(x, raw, 'mærke')) n3++;
      break;
    }
  }
  // kendte producenter inde i navnet ("Becker Pinot Gris Froehn Grand Cru" → Becker, "Hillside Select Shafer Vineyards" → Shafer):
  // producenten skal have mindst to vine hos butikker, der selv angiver den; ét ord kun, hvis det er langt og hverken region, drue,
  // land eller et fyldord; det længste træf vinder (uafgjort mellem to producenter → ingen); landet skal passe, når begge kendes
  let n4 = 0;
  { const P2 = new Map();
    for (const x of infos) if (x.pk && !x.pguess) { const e = P2.get(x.pk) || { n: 0, co: {} }; e.n++; if (x.co) e.co[x.co] = (e.co[x.co] || 0) + 1; P2.set(x.pk, e); }
    const byFirst = new Map();
    for (const [k, e] of P2) {
      if (e.n < 1 || generic(k)) continue; const K = k.split(' ');
      if (K.length === 1 && (k.length < 6 || weak(k) || FIRSTW.test(k) || BRAND_STOP.test(k) || /^(marquis|marques|marchese|baron|barone|comte|conte|conde|vicomte|duca|duque|principe|prince|signore)$/.test(k))) continue;
      if (K.every(w => weak(w))) continue;
      if (!byFirst.has(K[0])) byFirst.set(K[0], []); byFirst.get(K[0]).push([k, e, K]);
    }
    for (const x of infos) if (!x.pk) {
      const T = norm(String(x.r.n)).split(' '); let best = null, tie = false;
      for (let i = 0; i < T.length; i++) for (const [k, e, K] of byFirst.get(T[i]) || []) {
        if (T.slice(i, i + K.length).join(' ') !== k) continue; const sc = K.length * 100 + k.length;
        if (!best || sc > best.sc) { best = { k, e, sc }; tie = false; } else if (sc === best.sc && k !== best.k) tie = true;
      }
      if (!best || tie) continue;
      const topCo = Object.entries(best.e.co).sort((a, b) => b[1] - a[1])[0]; if (x.co && topCo && topCo[0] !== x.co) continue;
      if (setP(x, prodDisplay(best.k) || best.k, 'kendt')) { n4++; if (process.env.VIN_DEBUG) ex.push('kendt\t' + x.r.n + '\t' + best.k); }
    }
  }
  log(`mærketabellen (brands.json): producent til ${nBrand} varer på lager, land til ${nBrandCo}; land fundet sent (navn/beskrivelse) til ${coLate}`);
  log(`producent fundet for vine uden: ${n1} efter komma, ${n2} fra beskrivelsen, ${n3} som mærke forrest, ${n4} som kendt producent i navnet`);
  if (process.env.VIN_DEBUG) fs.writeFileSync((process.env.TEMP || '/tmp') + '/pguess.txt', ex.join('\n'));
}
// Afskårne producentnavne i butikkens felt ("Les Gravières de Mar...", "Cantine Pellegrino 1..."): den eneste kendte producent, hvis nøgle
// begynder med den afskårne nøgle (sidste ord er et halvt ord), overtager vinen.
{ const pks = [...new Set(infos.map(x => x.pk).filter(Boolean))]; let n = 0;
  for (const x of infos) {
    if (!x.pk || !/(\.\.\.|…)\s*$/.test(String(x.r.b || x.prRaw || ''))) continue;
    const c = pks.filter(k => k !== x.pk && k.length > x.pk.length && k.startsWith(x.pk)); if (c.length !== 1) continue;
    x.pk = c[0]; x.prName = prodDisplay(c[0]) || x.prName; x.prRaw = x.prName; x.ck = cuvKey(x.r.n, c[0]); n++;
  }
  log(`afskårne producentnavne rettet: ${n}`);
}
// ---------- Samme vin under to producenter ----------
// Butikkerne deler producent og vin forskelligt ("Château Beauregard | Ducasse Blanc Graves" = "Château Beauregard Ducasse | Blanc Graves",
// "Dominio de | Pingus"), udelader producenten ("Shafer Vineyards Hillside Select") eller skriver den med tilføjelser ("Dampt Frères" =
// "Vignoble Dampt Frères"). Er ordene i producent + navn tilsammen de samme (bløde ord må mangle i det ene), er det samme vin, og den får den
// producent, flest butikker bruger. Står butikkens producent slet ikke i varenavnet, og passer hele varenavnet på en vin hos en anden
// producent, som nævnes i det ("Château Guiraud | Château Grand Tayac Margaux"), vinder navnet.
const GRAPE1 = new Set(grapeNames.map(([g]) => g).filter(g => !g.includes(' '))), GRAPE2 = grapeNames.map(([g]) => g.split(' ')).filter(g => g.length > 1);
const GRAPEW = new Set([...GRAPE1, ...'cabernet sauvignon franc pinot noir gris grigio meunier gruner veltliner touriga nacional tinta negra'.split(' ')]);
const GEO = new Set(aliases.geo.flatMap(x => norm(x).split(' ')));
const PGEN = new Set('chateau ch domaine domaines dom bodegas bodega weingut schlossweingut tenuta tenute cantina cantine azienda agricola quinta maison cave caves vina vinas vinedos vineyard vineyards viticultores fattoria castello champagne famille familie cellier winery estate estates wines wine cellars family vigneron vignerons vignoble vignobles fils pere freres fratelli port porto vinhos vini vintners company collective beverages co casa podere poderi bioweine biowein marchesi marchese grupo vinicola societa societe'.split(' '));
const PLAINX = new Set('selection tradition prestige spatlese auslese kabinett smaragd federspiel vendange tardive vieilles vignes old vines special limited edition estate premium natur natural colheita solera millesime millesimato royal imperial collection signature dry sweet semi medium light white red pink sparkling still free alkoholfri alcohol non alcoholic brut nature oro gold black fine finest amabile frizzante spumante passito appassimento orange brachetto birbet perriere perrieres castillo bel air governo vigna ried clos les petit petite'.split(' '));
const plainW = t => HARD.has(t) || SOFT.has(t) || FILL.has(t) || PGEN.has(t) || PLAINX.has(t) || regionTok.has(t) || GRAPEW.has(t) || GEO.has(t) || /^(ed)?\d/.test(t) || t.length < 3;
const HOUSE = new Set(aliases.house);
for (const x of infos) x.ct = /\bmoscato d ?asti\b/.test(norm(x.r.n)) ? 's' : (x.c || '?'); // Moscato d'Asti er dessertvin i den ene butik og mousserende i den anden
const dupLog = [];
{
  const sig = (x, withB) => { let T = cuvKey((withB && x.r.b ? x.r.b + ' ' : '') + x.r.n, '', null).split(' ').filter(t => t !== '-' && !(PGEN.has(t) && !(t === 'casa' && / la casa /.test(' ' + norm(x.r.n) + ' ')))); T.push(...x.ck.split(' ').filter(t => t.startsWith('2nd:'))); if (T.some(t => HOUSE.has(t)) && T.some(t => !HOUSE.has(t) && !plainW(t))) T = T.filter(t => !HOUSE.has(t)); return [...new Set(T)]; };
  const chain = id => { const out = []; for (let r = id, k = 0; r && REGION[r] && k < 6; r = REGION[r].parent, k++) out.push(r); return out; };
  // farveord siger ikke mere end typen ("Muga Blanco" = "Muga Rioja" på hvidvin), og et overordnet område ikke mere end det nærmere ("Bolgheri, Toscana") – undtagen i Bourgogne, hvor "Bourgogne Rouge" er en anden vin end Mercurey
  const COLW = { w: new Set(['blanc', 'blanco', 'bianco', 'white']), r: new Set(['rouge', 'rosso', 'tinto', 'red']) }, regW = id => norm(REGION[id].name).split(' ');
  const idle = x => { const own = new Set(x.reg ? regW(x.reg) : []); return new Set([...(COLW[x.ct] || []), ...(x.reg && !chain(x.reg).includes('bourgogne') ? chain(x.reg).slice(1).flatMap(regW).filter(t => !own.has(t)) : [])]); };
  const split = (T, x) => ({ hard: T.filter(t => !SOFT.has(t) && !(/^(rioja|priorat|douro)$/.test(t) && x.reg && regW(x.reg).includes(t))).sort().join(' '), soft: new Set((I => T.filter(t => SOFT.has(t) && !I.has(t)))(idle(x))), ok: T.some(t => !plainW(t)) });
  const sub = (A, B) => [...A].every(t => B.has(t)), compat = (A, B) => sub(A, B) || sub(B, A);
  const stat = new Map(); // pk → {shops, n, reg}
  for (const x of infos) if (x.pk) { const e = stat.get(x.pk) || { shops: new Set(), n: 0, reg: {} }; if (x.r.b && !x.pguess) { e.shops.add(x.r.shop); e.n++; } if (x.reg) e.reg[x.reg] = (e.reg[x.reg] || 0) + 1; stat.set(x.pk, e); }
  const topReg = pk => { const e = Object.entries((stat.get(pk) || { reg: {} }).reg).sort((a, b) => b[1] - a[1])[0]; return e ? e[0] : null; };
  const near = (a, b) => !a || !b || chain(a).includes(b) || chain(b).includes(a);
  const groups = new Map(); // hårde ord|type → [{soft, co, L}]
  const put = (x, ct) => { const g = groups.get(x.sg.hard + '|' + ct) || []; const e = g.find(e => compat(e.soft, x.sg.soft) && (!e.co || !x.co || e.co === x.co)); if (e) { e.L.push(x); x.sg.soft.forEach(t => e.soft.add(t)); e.co = e.co || x.co; } else { g.push({ soft: new Set(x.sg.soft), co: x.co, L: [x] }); groups.set(x.sg.hard + '|' + ct, g); } };
  for (const x of infos) x.sg = split(sig(x, true), x);
  const byShown = [...infos].filter(x => x.sg.ok && !setYears(x.r.n)).sort((a, b) => b.sg.soft.size - a.sg.soft.size);
  for (const x of byShown) if (x.ct !== '?') put(x, x.ct);
  const typesOf = new Map(); for (const k of groups.keys()) { const i = k.lastIndexOf('|'), h = k.slice(0, i); if (!typesOf.has(h)) typesOf.set(h, []); typesOf.get(h).push(k.slice(i + 1)); }
  for (const x of byShown) if (x.ct === '?') { const t = typesOf.get(x.sg.hard) || []; put(x, t.length === 1 ? t[0] : '?'); }
  const setPk = (x, pk, ck, how) => { if (x.pk === pk && x.ck === ck) return false; if (x.pk !== pk) { dupLog.push(`${how}\t${x.r.shop}\t${x.prName || '–'} → ${prodDisplay(pk)}\t${x.r.n}`); const T = new Set([...pk.split(' '), ...PGEN]); if (x.prRaw && !norm(x.prRaw).split(' ').every(t => T.has(t) || FILL.has(t))) x.prRaw = null; x.pk = pk; x.prName = prodDisplay(pk) || x.prName; } x.ck = ck; return true; };
  let n1 = 0, n2 = 0;
  const okO = (x, o, N) => o.r.shop !== x.r.shop && o.pk && o.pk !== x.pk && prodDisplay(o.pk) && near(x.reg, o.reg) && near(x.reg, topReg(o.pk)) && ((x.reg && o.reg) || [...N].some(t => !o.pk.split(' ').includes(t))) && o.pk.split(' ').some(t => !plainW(t)) && o.pk.split(' ').every(t => N.has(t) || PGEN.has(t) || FILL.has(t));
  // Producenternes egne ord skal stå hos begge: "Château Haut-Batailley" ≠ "Château Batailley", "Roche de Bellene" ≠ "Domaine de Bellene"
  const textOf = x => ' ' + unify(norm((x.r.b || '') + ' ' + ELIDE(x.r.n)).replace(/\b(st|ste)\b/g, m => m === 'st' ? 'saint' : 'sainte')).replace(/\bgrands? (?:vin de|vin|crus?)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ') + ' ';
  const coreW = pk => pk.replace(/\bst\b/g, 'saint').split(' ').filter(t => t.length > 1 && !PGEN.has(t) && !FILL.has(t) && !HOUSE.has(t));
  const inText = (pk, T) => coreW(pk).every(t => T.includes(' ' + t + ' '));
  for (const g of groups.values()) for (const e of g) {
    let rest = e.L;
    while (rest.length > 1) {
      const pks = [...new Set(rest.map(x => x.pk).filter(Boolean))]; if (!pks.length || (pks.length === 1 && rest.every(x => x.pk) && new Set(rest.map(x => x.ck)).size === 1)) break;
      const reg = topOf(rest.map(x => x.reg)), extra = k => k.split(' ').filter(t => plainW(t) && !PGEN.has(t) && !FILL.has(t) && pks.some(o => o !== k && !o.split(' ').includes(t))).length;
      const best = pks.map(k => ({ k, bad: extra(k) + (k.split(' ').every(t => plainW(t)) ? 5 : 0) + (k.split(' ').every(t => HOUSE.has(t)) ? 3 : 0), far: near(topReg(k), reg) ? 0 : 1, s: stat.get(k).shops.size, n: stat.get(k).n })).sort((a, b) => a.bad - b.bad || a.far - b.far || b.s - a.s || b.n - a.n || b.k.length - a.k.length || (a.k < b.k ? -1 : 1))[0].k;
      const B = rest.filter(x => x.pk === best), BT = B.map(textOf), ck = [...new Set(B.map(x => x.ck))].sort((a, b) => a.split(' ').length - b.split(' ').length || (a < b ? -1 : 1))[0], next = [];
      for (const x of rest) { if (x.pk !== best && !(inText(best, textOf(x)) && (!x.pk || BT.some(T => inText(x.pk, T))))) { next.push(x); continue; } if (setPk(x, best, ck, 'ens ord')) n1++; }
      rest = next;
    }
  }
  for (const x of infos) {
    if (!x.r.b || !x.pk) continue; const nt = sig(x, false), N = new Set(nt), bt = cuvKey(x.r.b, '', null).split(' ').filter(t => t !== '-' && !plainW(t)); if (!bt.length || bt.some(t => N.has(t))) continue;
    const q = split(nt, x); if (!q.ok) continue;
    if ((groups.get(x.sg.hard + '|' + x.ct) || []).some(e => e.L.includes(x) && e.L.some(o => o.r.shop !== x.r.shop && o.pk === x.pk))) continue; // en anden butik har samme vin under samme producent
    const hits = (x.ct === '?' ? typesOf.get(q.hard) || [] : [x.ct]).flatMap(ct => groups.get(q.hard + '|' + ct) || []).filter(e => compat(e.soft, q.soft) && (!e.co || !x.co || e.co === x.co) && e.L.some(o => okO(x, o, N)));
    if (hits.length !== 1) continue; const o = hits[0].L.find(o => okO(x, o, N)); if (setPk(x, o.pk, o.ck, 'forkert producent')) n2++;
  }
  log(`hvide druer under rødvin rettet: ${whiteFix}`);
  log(`samme ord i producent + navn: ${n1} varer samlet, ${n2} med forkert producentfelt rettet`);
  // Bordeaux: et slot laver ét hovedvin pr. type, så klassifikationen er overflødig ("5. Cru Classé" = "5. Cru Pauillac" = "Grand Cru Classé" = "Cru Bourgeois")
  const CLASS = new Set('grand grande cru crus classe classes gcc 1er premier 2eme 3eme 4eme 5eme 2e 3e 4e 5e bourgeois exceptionnel'.split(' ')); let n3 = 0;
  const isSlot = new Map(); for (const x of infos) if (x.pk && !isSlot.has(x.pk)) isSlot.set(x.pk, /^(ch[aâ]teau|ch\.|domaine de chevalier)/i.test(prodDisplay(x.pk) || x.prName || '') && chain(topReg(x.pk)).includes('bordeaux'));
  const slotType = new Map(); for (const x of infos) if (x.pk && x.c && isSlot.get(x.pk) && chain(x.reg).includes('bordeaux')) slotType.set(x.pk, [...(slotType.get(x.pk) || []), x.c]);
  for (const x of infos) if (x.pk && isSlot.get(x.pk) && x.ck !== '-') { const t = x.ck.split(' '), u = t.filter(w => !CLASS.has(w)); if (u.length < t.length) { x.ck = u.join(' ') || '-'; n3++; if (!x.c && !/\bblanc\b/.test(norm(x.r.n))) { const m = topOf(slotType.get(x.pk) || []); if (m) x.c = x.ct = m; } } }
  log(`Bordeaux-klassifikation fjernet fra nøglen: ${n3} varer`);
}
// Cuvée-klynger pr. producent: to navne er samme vin, hvis det ene navns ord er en delmængde af det andets, og de ekstra ord
// alle er bløde (region, land, generiske ord) – og typen er den samme. "Blanc de Blancs" = "Blanc de Blancs, Champagne",
// men "Barolo" ≠ "Barbaresco" og "Barolo" ≠ "Barolo Bussia".
// Producentens eget område: har (næsten) alle en producents varer samme region, er områdets navn overflødigt i vinnavnet –
// "Flor de Pingus Ribera del Duero" = "Flor de Pingus", "Mouton Rothschild … Pauillac" = "Mouton Rothschild …"
const QUAL = new Set('villages classico superiore superieur grand grands cru crus premier riserva reserva reserve gran crianza classe ripasso amarone recioto vendange tardive selection spatlese auslese kabinett'.split(' '));
const homeTok = new Map(); // pk → Set af ord fra regionens (og overregionernes) navne
{ const regCount = new Map();
  for (const x of infos) if (x.pk && x.reg) { const m = regCount.get(x.pk) || {}; m[x.reg] = (m[x.reg] || 0) + 1; regCount.set(x.pk, m); }
  const toksOf = id => { const out = new Set(); for (let r = REGION[id]; r; r = r.parent && REGION[r.parent]) for (const n of [r.name, ...(r.aliases || [])]) for (const t of norm(n).split(' ')) if (t.length > 2 && !QUAL.has(t)) out.add(t); return out; };
  // kvalitetsord i områdenavne ("Côtes du Rhône Villages", "Chianti Classico Riserva") er aldrig overflødige
  for (const [pk, m] of regCount) { const tot = Object.values(m).reduce((a, b) => a + b, 0), [top, n] = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; if (tot >= 2 && n / tot >= 0.8) homeTok.set(pk, toksOf(top)); }
}
const softOf = new Map(Object.entries(aliases.soft).map(([k, v]) => [k, new Set(v.split(' '))]));
const hardOf = new Map(Object.entries(aliases.hard).map(([k, v]) => [k, new Set(v.split(' '))])), NOTSOFT = new Set(['petit', 'petite', 'clos', 'conca', ...GRAPE_REG]);
const softFor = (pk, t) => !NOTSOFT.has(t) && !(hardOf.get(pk) || new Set()).has(t) && (SOFT.has(t) || t === 'cantina' || t === 'cantine' || (homeTok.get(pk) || new Set()).has(t) || (softOf.get(pk) || new Set()).has(t));
const canon = new Map(); // pk|type|ck → kanonisk ck
const allClusters = new Map(); // pk|type → klynger
{ const byP = new Map();
  for (const x of infos) if (x.pk) { const k = x.pk + '|' + x.ct; const m = byP.get(k) || new Map(); m.set(x.ck, (m.get(x.ck) || 0) + 1); byP.set(k, m); }
  let merged = 0;
  for (const [k, m] of byP) {
    const keys = [...m.keys()].sort((a, b) => a.split(' ').length - b.split(' ').length || m.get(b) - m.get(a));
    const clusters = []; // {k, set}
    for (const ck of keys) {
      const S = new Set(ck === '-' ? [] : ck.split(' '));
      let best = null;
      for (const C of clusters) { const small = C.set.size <= S.size ? C.set : S, big = small === C.set ? S : C.set;
        if (![...small].every(t => big.has(t))) continue; const extra = [...big].filter(t => !small.has(t));
        const pk0 = k.slice(0, k.lastIndexOf('|'));
        if (!extra.length || !extra.every(t => softFor(pk0, t) || (t === 'brut' && ![...big].some(x => DOSAGE_WORDS.has(x))))) continue; // "Brut" alene er standard-doseringen if (!small.size && extra.length > 2) continue;
        // tomt navn (producenten alene, fx "Barbaresco" hos Produttori del Barbaresco) må ikke slås sammen med en drue ("Langhe Nebbiolo")
        if (!small.size && (extra.some(t => GRAPE1.has(t)) || GRAPE2.some(g => g.every(t => extra.includes(t))))) continue;
        if (!best || C.set.size > best.set.size) best = C; }
      if (best) { canon.set(k + '|' + ck, best.k); merged++; } else clusters.push({ k: ck, set: S });
    }
    allClusters.set(k, clusters);
  }
  // Forsigtig udvidelse: (1) stavefejl – ét ord afviger med ét bogstav ("Pressonier" = "Pressonnier"), (2) det ene navn har kun drue, sted, "Vigna",
  // "Superiore" o.l. ekstra ("Galatrona" = "Galatrona Merlot"). Kun når ingen butik har begge, når de har en årgang og størrelse til fælles med
  // nogenlunde samme pris, og når der kun er én mulig modpart – ellers er det forskellige vine ("Estate" ≠ "Estate Merlot", "Estate Malbec").
  { const SAFE = new Set('vigna vineyard vineyards single monopole monopol cellars vegan natur natural gutswein qualitatswein vdp dac ried county valley coast district hills highlands mountains region'.split(' ')), NEEDS = new Set('superiore superieur classico villages'.split(' '));
    const cinf = new Map(); for (const x of infos) if (x.pk) { const kk = x.pk + '|' + x.ct, c0 = canon.get(kk + '|' + x.ck) || x.ck, k = kk + '|' + c0, e = cinf.get(k) || { shops: new Set(), yz: new Map(), n: 0 }; e.shops.add(x.r.shop); e.n++; const q = (x.y || 0) + '|' + x.z; if (!e.yz.has(q)) e.yz.set(q, []); e.yz.get(q).push(x.r.p); cinf.set(k, e); }
    const near1 = (a, b) => { if (a === b || Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5 || /\d|:/.test(a + b)) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let p = a.length - 1, q = b.length - 1; while (p >= i && q >= i && a[p] === b[q]) { p--; q--; } return p - i <= 0 && q - i <= 0; };
    const kendt = t => HARD.has(t) || SOFT.has(t) || GRAPEW.has(t); let ns = 0, nu = 0;
    const seen = (a, b) => { if ([...a.shops].some(s => b.shops.has(s))) return false; for (const [q, P1] of a.yz) { const P2 = b.yz.get(q); if (P2 && P1.some(p => P2.some(r => Math.max(p, r) / Math.min(p, r) <= 1.5))) return true; } return false; };
    for (const [k, clusters] of allClusters) {
      const pk0 = k.slice(0, k.lastIndexOf('|')), pkW = new Set(pk0.split(' ')), inf = C => cinf.get(k + '|' + C.k);
      const join = (A, B) => { const [to, from] = inf(A).n >= inf(B).n ? [A, B] : [B, A]; for (const [kk, v] of canon) if (v === from.k && kk.startsWith(k + '|')) canon.set(kk, to.k); canon.set(k + '|' + from.k, to.k); const a = inf(to), b = inf(from); b.shops.forEach(s => a.shops.add(s)); a.n += b.n; for (const [q, P] of b.yz) a.yz.set(q, [...(a.yz.get(q) || []), ...P]); clusters.splice(clusters.indexOf(from), 1); };
      for (let i = 0; i < clusters.length; i++) for (let j = clusters.length - 1; j > i; j--) { const A = clusters[i], B = clusters[j]; if (!A || !B || !inf(A) || !inf(B)) continue;
        const a = [...A.set].filter(t => !B.set.has(t)), b = [...B.set].filter(t => !A.set.has(t)); const a1 = a.filter(t => !softFor(pk0, t)), b1 = b.filter(t => !softFor(pk0, t));
        if (a1.length !== 1 || b1.length !== 1 || a.length + b.length > 3 || !near1(a1[0], b1[0]) || (kendt(a1[0]) && kendt(b1[0])) || !seen(inf(A), inf(B))) continue;
        dupLog.push(`stavefejl\t${k}\t${A.k}\t${B.k}`); join(A, B); ns++; if (clusters[i] !== A) { i--; break; } }
      const cand = []; const own = C => [...C.set].some(t => !plainW(t) && !pkW.has(t));
      for (const A of clusters) for (const B of clusters) { if (A === B || A.set.size >= B.set.size || ![...A.set].every(t => B.set.has(t)) || !inf(A) || !inf(B)) continue; const E = [...B.set].filter(t => !A.set.has(t));
        if (!E.every(t => softFor(pk0, t) || GEO.has(t) || SAFE.has(t) || ((GRAPEW.has(t) || NEEDS.has(t)) && own(A)))) continue; if (!A.set.size) continue;
        cand.push([A, B]); }
      const nA = new Map(), nB = new Map(); for (const [A, B] of cand) { nA.set(A, (nA.get(A) || 0) + 1); nB.set(B, (nB.get(B) || 0) + 1); }
      for (const [A, B] of cand) if (nA.get(A) === 1 && nB.get(B) === 1 && clusters.includes(A) && clusters.includes(B) && seen(inf(A), inf(B))) { dupLog.push(`udvidet\t${k}\t${A.k}\t${B.k}`); join(A, B); nu++; }
    }
    log(`cuvée-navne med stavefejl samlet: ${ns}, med overflødige ord: ${nu}`);
    if (process.env.VIN_DUPLOG) fs.writeFileSync(process.env.VIN_DUPLOG, dupLog.join('\n'));
  }
  // Varer uden type (Uhrskov oplyser ingen) må gå i en typet gruppe for samme producent, når præcis én type har et foreneligt navn:
  // Uhrskovs "Sassicaia 2019 Tenuta San Guido, Bolgheri, Toscana" = "Sassicaia" (rødvin) hos de andre.
  let mq = 0;
  for (const [k, clusters] of allClusters) {
    if (!k.endsWith('|?')) continue; const pk = k.slice(0, -2);
    for (const C of clusters) {
      const hits = [];
      for (const [k2, L] of allClusters) { if (k2 === k || !k2.startsWith(pk + '|') || k2.slice(pk.length + 1).includes('|')) continue;
        for (const D of L) { const small = D.set.size <= C.set.size ? D.set : C.set, big = small === D.set ? C.set : D.set;
          if (![...small].every(t => big.has(t))) continue; const extra = [...big].filter(t => !small.has(t));
          if (extra.length && !extra.every(t => softFor(pk, t) || (t === 'brut' && ![...big].some(x => DOSAGE_WORDS.has(x))))) continue;
          if (!small.size && (extra.length > 2 || extra.some(t => GRAPE1.has(t)))) continue;
          hits.push([k2, D]); } }
      if (process.env.VIN_DEBUG && new RegExp(process.env.VIN_DEBUG, 'i').test(pk)) log('DEBUG?', k, C.k, JSON.stringify(hits.map(h => h[0] + ':' + h[1].k)), JSON.stringify([...allClusters].filter(([kk]) => kk.startsWith(pk + '|')).map(([kk, L]) => kk + '=' + L.map(x => x.k).join('/'))));
      const types = new Set(hits.map(h => h[0])); if (types.size !== 1) continue;
      const best = hits.sort((a, b) => b[1].set.size - a[1].set.size)[0][1];
      // alle navne i ?-klyngen følger med
      for (const [ck2, to] of [[C.k, C.k], ...[...canon].filter(([kk, v]) => kk.startsWith(k + '|') && v === C.k).map(([kk]) => [kk.slice(k.length + 1), C.k])]) { canon.set(k + '|' + ck2, best.k); mq++; }
    }
  }
  log(`cuvée-navne slået sammen (kun bløde ekstra-ord): ${merged}; uden type → typet: ${mq}`);
}
if (process.env.VIN_DEBUG) { const re = new RegExp(process.env.VIN_DEBUG, 'i'); for (const x of infos) if (re.test(x.r.n)) log('DEBUG', x.r.shop, JSON.stringify(x.r.n), 'pk=' + x.pk, 'ck=' + x.ck, 'c=' + x.c, 'y=' + x.y, 'z=' + x.z, '→', (x.pk && canon.get(x.pk + '|' + x.ct + '|' + x.ck)) || x.ck); }
for (const x of infos) {
  const { r, g, reg, co, c, z, y, pk, prRaw, alcfree, coTxt, regTxt } = x; let { prName } = x;
  const ck = (pk && canon.get(pk + '|' + x.ct + '|' + x.ck)) || x.ck;
  const key = `${pk || ''}|${ck}|${y || 0}|${z}`;
  const fid = hid(`${pk || ''}|${ck}`), id = hid(key);
  let w = wines.get(id);
  if (!w) { w = { id, fid, pk, pr: prName, names: [], y, z, cs: {}, co: {}, r: {}, g: {}, offers: [], scores: [], recs: [], flags: new Set() }; wines.set(id, w); }
  w.names.push(displayName(r.n, prRaw, prName));
  if (c) w.cs[c] = (w.cs[c] || 0) + 1; if (co) w.co[co] = (w.co[co] || 0) + (coTxt ? 0.4 : 1); if (reg) w.r[reg] = (w.r[reg] || 0) + (regTxt ? 0.4 : 1); g.forEach(x => w.g[x] = (w.g[x] || 0) + 1);
  const ft = fold([r.n, ...(r.o || [])].join(' '));
  if (/\b(oko|okologisk|organic|biologico|biologique|bio)\b/.test(ft)) w.flags.add('oko');
  if (/biodynami/.test(ft)) w.flags.add('bio');
  if (/naturvin|natural wine|vin nature/.test(ft)) w.flags.add('natur');
  if (/vegan/.test(ft)) w.flags.add('vegan');
  if (alcfree) w.flags.add('alkfri');
  w.recs.push(r);
}
// samme visningsnavn for en producent overalt (det hyppigste, helst ikke i versaler) – ellers deles producentsiden op
{
  const best = {}; for (const x of infos) if (x.pk && x.prName) { const m = best[x.pk] = best[x.pk] || {}; m[x.prName] = (m[x.prName] || 0) + 1; }
  const legal = t => /\b(s\.?\s?a\.?|s\.?\s?l\.?|s\.?r\.?l\.?|s\.?p\.?a\.?|ltd|pty|gmbh|inc|llc|ltda|lda|sarl|s\.a\.a)\.?\s*(r\.?\s?l\.?)?$/i.test(t.trim());
  const pick = m => Object.entries(m).sort((a, b) => (legal(a[0]) - legal(b[0])) || (/[a-zæøåéè]/.test(b[0]) - /[a-zæøåéè]/.test(a[0])) || b[1] - a[1] || b[0].length - a[0].length)[0][0];
  const stripLegal = t => { const x = t.replace(/[\s,]+(s\.?\s?a\.?\s?a\.?\s?r\.?\s?l\.?|s\.?\s?a\.?|s\.?\s?l\.?|s\.?r\.?l\.?|s\.?p\.?a\.?|ltd\.?|pty\.?( ltd\.?)?|gmbh|inc\.?|llc|ltda\.?|lda\.?|sarl)$/i, '').trim(); return x.length >= 3 ? x : t; };
  for (const w of wines.values()) if (w.pk && best[w.pk]) w.pr = smartCase(stripLegal(pick(best[w.pk])));
}
// det viste navn: det hyppigste, helst ikke i versaler (Vinoble), ellers omskrevet fra versaler – og uden producentnavnet, som det vises
// (kan være en anden stavemåde end butikkens: "Barbera d'Alba, Scarzello")
function shownName(w) {
  const nmCount = {}; w.names.forEach(n => nmCount[n] = (nmCount[n] || 0) + 1);
  let n = smartCase(Object.entries(nmCount).sort((a, b) => (isCaps(a[0]) - isCaps(b[0])) || b[1] - a[1] || a[0].length - b[0].length)[0][0]);
  // størrelsen vises for sig ("150 cl"): "Magnum" ud af navnet, når flasken er en magnum (og dobbeltmagnum/jeroboam, halvflaske)
  { const SZ = w.z >= 140 && w.z <= 160 ? 'magnum' : w.z >= 290 && w.z <= 310 ? '(?:double|dobbelt)[\\s-]*magnum|jeroboam' : w.z >= 35 && w.z <= 38 ? 'halv[\\s-]?flaske|½[\\s-]*(?:fl\\.?|flaske)|half[\\s-]bottle|demi[\\s-]bouteille' : null;
    if (SZ) { const t = tidy(n.replace(new RegExp('\\s*\\((?:' + SZ + ')\\)', 'gi'), ' ').replace(new RegExp('(^|[\\s,–-]+)(?:' + SZ + ')\\b\\.?(?=$|[\\s,–-])', 'gi'), ' ')); if (t && realWords(t).length) n = t; } }
  if (w.pr) { const s2 = tidy(noPlace(tidy(stripProducer(n, prodVariants(w.pr, null))))); if (process.env.VIN_DBG && n.includes(process.env.VIN_DBG)) log('DBG', JSON.stringify({ n, pr: w.pr, V: prodVariants(w.pr, null), s2, rw: realWords(s2), broad: broad(s2) })); if (s2 !== n && realWords(s2).length && !broad(s2)) n = s2;
    // cuvéen hedder som producenten ("PINEA Ribera Del Duero, Bodegas Pinea del Duero"): så kun producentdelen efter kommaet ud
    else if (s2 !== n) { const ci = n.lastIndexOf(','); if (ci > 0) { const tail = norm(n.slice(ci + 1)); if (prodVariants(w.pr, null).some(v => { const nv = norm(v); return nv && tail.includes(nv); })) { const s3 = tidy(n.slice(0, ci)); if (realWords(s3).length) n = s3; } } } }
  // gentagelser lige efter hinanden: "Saint-Estèphe Saint-Estèphe", "Bricco Asili Bricco Asili", "Rouge Rouge", "Øko Øko" – men ikke
  // "Walla Walla" eller "Giné Giné" (enkeltord kun, når det er region-, farve- eller fyldord, og ikke når det dobbelte er et regionnavn)
  n = n.replace(/(^|[\s,])([\p{L}'’.-]{3,}(?:\s[\p{L}'’.-]+){0,3})(?:\s*,)?\s+\2(?=$|[\s,])(?=(?:[\s,]+([\p{L}'’.-]+))?)/giu, (m, a, b, nx, off, str) => {
    const t = norm(b); if (!t) return m;
    // "Hospices de Beaune, Beaune 1er Cru", "Castillo de Jumilla, Jumilla Tinto": det første er en del af et navn
    if (/(?:^|\s)(?:de|du|des|di|del|della|dei|von|of)\s*$/i.test(str.slice(0, off) + a)) return m; const dbl = t + ' ' + t, nxt = nx ? t + ' ' + norm(nx) : null;
    // "Domaine Anderson, Anderson Valley": det andet ord hører til et regionnavn
    if (regionNames.some(([rn]) => rn.includes(dbl) || (nxt && (rn === nxt || rn.startsWith(nxt + ' ')))) || (w.pr && norm(w.pr).includes(dbl))) return m;
    return b.includes(' ') || SOFT.has(t) || regionTok.has(t) || TAIL_OK.has(t) || /^(rouge|blanc|rosso|bianco|rose|classico|oko|bio)$/.test(t) ? a + b : m;
  });
  return n;
}
// Samme vin under to producent- eller cuvée-nøgler ("Bodegas Aalto PS 2022" hos én butik, "AALTO PS 2022 Bodegas Aalto" hos en anden):
// vine med samme viste producent, type, årgang og størrelse og de samme "hårde" ord i det viste navn slås sammen, når de bløde ord
// (region, land, "blanc") ikke strides – det ene navns bløde ord skal være en delmængde af det andets ("Sancerre Silex" = "Sancerre Blanc
// Silex", men "Bourgogne Rouge Vieilles Vignes" ≠ "Mercurey Rouge Vieilles Vignes" og "Bonnes Mares Grand Cru" ≠ "Clos de Vougeot Grand Cru").
// Uden hårde ord skal alle ord være ens. Kun vine fra forskellige butikker slås sammen; familierne (alle årgange) samles under den største.
// Gamle id'er følger med via data/moved.json (samme butiksvare).
{
  const typeOf = w => { const e = Object.entries(w.cs).sort((a, b) => b[1] - a[1]); return e.length ? e[0][0] : '?'; };
  const sub = (A, B) => [...A].every(t => B.has(t));
  const compat = (A, B) => sub(A, B) || sub(B, A);
  const info = new Map(); // w → {k, soft}
  for (const w of wines.values()) {
    if (!w.pr || w.recs.some(r => setYears(r.n))) continue; const all0 = [...new Set(norm(BDB(shownName(w))).split(' ').filter(t => t && !FILL.has(t)))], all = dropBrut(all0); if (!all.length) continue; // samme regler som cuvKey: BdB, "Brut" alene
    const hard = all.filter(t => !SOFT.has(t)).sort(), soft = new Set(all.filter(t => SOFT.has(t)));
    info.set(w, { k: norm(w.pr) + '|' + typeOf(w) + '|' + (hard.length ? 'h:' + hard.join(' ') : 'a:' + all.sort().join(' ')), soft: hard.length ? soft : new Set() });
  }
  // familier: pr. nøgle en liste af repræsentanter {fid, soft, n}; hver familie går til den første forenelige (den største først)
  const famN = {}; for (const w of wines.values()) famN[w.fid] = (famN[w.fid] || 0) + 1;
  const famSoft = new Map(); // fid → {k, soft (foreningsmængde)}
  for (const [w, x] of info) { const f = famSoft.get(w.fid); if (!f) famSoft.set(w.fid, { k: x.k, soft: new Set(x.soft), bad: false }); else if (f.k !== x.k) f.bad = true; else x.soft.forEach(t => f.soft.add(t)); }
  const reps = new Map(); const fidTo = new Map(); let nf = 0;
  for (const [fid, f] of [...famSoft].sort((a, b) => famN[b[0]] - famN[a[0]] || (a[0] < b[0] ? -1 : 1))) {
    if (f.bad) continue; const L = reps.get(f.k) || []; const r = L.find(r => compat(r.soft, f.soft));
    if (r) { fidTo.set(fid, r.fid); nf++; } else { L.push({ fid, soft: f.soft }); reps.set(f.k, L); }
  }
  // årgange: samme nøgle, årgang og størrelse, forenelige bløde ord, ingen fælles butik
  const byKey = new Map(); let nw = 0;
  const shopsOf = x => new Set(x.recs.map(r => r.shop));
  for (const w of [...wines.values()].sort((a, b) => b.recs.length - a.recs.length || (a.id < b.id ? -1 : 1))) {
    const x = info.get(w); if (!x) continue; const kk = x.k + '|' + (w.y || 0) + '|' + w.z; const L = byKey.get(kk) || [];
    const sw = shopsOf(w); const t = L.find(t => compat(info.get(t).soft, x.soft) && ![...sw].some(s => shopsOf(t).has(s)));
    if (t) {
      t.names.push(...w.names); t.recs.push(...w.recs); for (const f of w.flags) t.flags.add(f);
      for (const fld of ['cs', 'co', 'r', 'g']) for (const [a, v] of Object.entries(w[fld])) t[fld][a] = (t[fld][a] || 0) + v;
      x.soft.forEach(s2 => info.get(t).soft.add(s2)); wines.delete(w.id); nw++;
    } else { L.push(w); byKey.set(kk, L); }
  }
  for (const w of wines.values()) if (fidTo.has(w.fid)) w.fid = fidTo.get(w.fid);
  log(`samme viste navn hos samme producent: ${nw} vine slået sammen, ${nf} familier samlet`);
}
function titleFrom(name, pk) { // producentnavn fra varenavnet med butikkens stavemåde
  const toks = String(name).split(/\s+/); const want = pk.split(' ').length;
  for (let i = 0; i < toks.length; i++) for (let j = i + want; j <= Math.min(toks.length, i + want + 3); j++) { const s = toks.slice(i, j).join(' '); if (prodKey(s) === pk) return s.replace(/[,.-]+$/, ''); }
  return pk.replace(/\b\w/g, c => c.toUpperCase());
}
const top = o => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]); return e.length ? e[0][0] : null; };

// ---------- 4. tilbud, priser, scorer, drikkevindue ----------
const HIST = Object.fromEntries(SHOPS.map(s => [s, readJ(P('raw/hist', s + '.json'), {})]));
const medianOf = a => { const v = [...a].sort((x, y) => x - y); const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const foodIdx = KB.foods.map(f => [f.id, f.name, [f.name, ...f.name.split(/,| og /), f.id.replace(/-/g, ' ')].map(x => fold(x).trim()).filter(x => x.length > 2)]);
const FOOD_WORDS = { oksekod: ['oksekod', 'bof', 'steak', 'roastbeef', 'kod', 'rodt kod', 'kalv'], lam: ['lam'], vildt: ['vildt', 'hjort', 'and', 'fasan', 'dadyr', 'vildsvin', 'hare'], svin: ['svin', 'flaesk', 'mortbrad'], fjerkrae: ['kylling', 'fjerkrae', 'kalkun', 'hvidt kod', 'perlhone'], and: ['and', 'gas', 'andesteg'], grill: ['grill', 'bbq', 'barbecue'], charcuteri: ['palaeg', 'charcuteri', 'skinke', 'salami', 'tapas', 'antipasti'], fisk: ['fisk', 'torsk', 'rodspaette', 'kuller', 'helleflynder'], laks: ['laks', 'tun', 'fed fisk', 'orred'], skaldyr: ['skaldyr', 'osters', 'rejer', 'muslinger', 'kammusling'], hummer: ['hummer', 'krebs', 'jomfruhummer'], sushi: ['sushi', 'asiatisk', 'thai', 'kinesisk'], krydret: ['krydret', 'karry', 'chili', 'indisk', 'mexicansk'], 'pasta-tomat': ['pasta', 'pizza', 'tomat', 'lasagne', 'risotto'], svampe: ['svampe', 'trofler', 'trofel', 'kantareller'], groent: ['groent', 'salat', 'vegetar', 'asparges'], 'ost-hard': ['ost', 'lagrede oste', 'parmesan', 'hard ost', 'oste'], 'ost-bla': ['blaskimmel', 'roquefort', 'gorgonzola'], 'ost-ged': ['gedeost', 'chevre'], 'dessert-frugt': ['dessert', 'frugt', 'kage', 'tærte', 'taerte'], chokolade: ['chokolade'], aperitif: ['aperitif', 'snacks', 'velkomst', 'alene', 'nodder'], julemad: ['julemad', 'flaeskesteg', 'risalamande', 'juleand', 'julefrokost'] };
const foodName = Object.fromEntries(KB.foods.map(f => [f.id, f.name]));
function foodsOf(txt) { const t = ' ' + norm(txt) + ' '; const out = []; for (const [id, ws] of Object.entries(FOOD_WORDS)) if (ws.some(w => t.includes(' ' + norm(w) + ' ') || t.includes(' ' + norm(w) + 'et ') || t.includes(' ' + norm(w) + 'er '))) out.push(foodName[id]); return out.slice(0, 6); }
const AROMAS = [...new Set(KB.grapes.flatMap(g => g.aromas))].sort((a, b) => b.length - a.length);
function tasteOf(txt) { const t = ' ' + norm(txt) + ' '; return AROMAS.filter(a => norm(a).length > 2 && new RegExp(' ' + norm(a) + '(e|er|et|ne|s)? ').test(t)).slice(0, 8); }

const FREE_TEXT_SC = new Set(['laudrup', 'vinoble']);
// region → type → drue, hvor appellationsreglerne giver én drue pr. farve (Bourgognes crus og villages, Chablis, Barolo, Brunello …).
// `not`: navne, hvor reglen ikke gælder (Bouzeron er Aligoté, Passetoutgrain og Coteaux Bourguignons er blandinger, sherry med PX/moscatel).
const BURG_NOT = /aligote|bouzeron|passe ?tout ?grain|coteaux bourguignons|gamay|cremant/;
const APP_GRAPE = {
  chablis: { w: { g: 'chardonnay', not: BURG_NOT } }, 'cote-de-nuits': { r: { g: 'pinot-noir', not: BURG_NOT }, w: { g: 'chardonnay', not: BURG_NOT } },
  'cote-de-beaune': { r: { g: 'pinot-noir', not: BURG_NOT }, w: { g: 'chardonnay', not: BURG_NOT } }, 'cote-chalonnaise': { r: { g: 'pinot-noir', not: BURG_NOT }, w: { g: 'chardonnay', not: BURG_NOT } },
  maconnais: { w: { g: 'chardonnay', not: BURG_NOT } }, bourgogne: { r: { g: 'pinot-noir', not: BURG_NOT }, w: { g: 'chardonnay', not: BURG_NOT } }, beaujolais: { r: { g: 'gamay' } }, barolo: { r: { g: 'nebbiolo' } }, barbaresco: { r: { g: 'nebbiolo' } },
  montalcino: { r: { g: 'sangiovese', not: /sant ?antimo/ } }, chianti: { r: { g: 'sangiovese' } }, vouvray: { w: { g: 'chenin-blanc' }, s: { g: 'chenin-blanc' } },
  muscadet: { w: { g: 'melon-de-bourgogne' } }, sancerre: { w: { g: 'sauvignon-blanc', not: /pouilly sur loire|chasselas/ }, r: { g: 'pinot-noir' }, p: { g: 'pinot-noir', not: /reuilly/ } }, chinon: { r: { g: 'cabernet-franc' } },
  'ribera-del-duero': { r: { g: 'tempranillo' } }, toro: { r: { g: 'tempranillo' } }, 'rias-baixas': { w: { g: 'albarino', not: /galici|ribeiro|valdeorras|monterrei|ribeira sacra|treixadura|godello|loureiro/ } }, rueda: { w: { g: 'verdejo', not: /sauvignon/ } },
  etna: { r: { g: 'nerello-mascalese' } }, 'montilla-moriles': { f: { g: 'pedro-ximenez', not: /moscatel/ }, w: { g: 'pedro-ximenez' } },
  madeira: { f: { g: 'tinta-negra', not: /terrantez|bastardo|moscatel|malvasia|malmsey|sercial|verdelho|bual|boal/ } }, jerez: { f: { g: 'palomino', not: /pedro|ximenez|\bpx\b|moscatel|cream|medium|dulce|sweet/ } },
};
const DEAL_SEEN = 3, DEAL_SPAN = 21, dayGap = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const YOUNG = dayGap(((meta0.days && meta0.days[0]) || meta0.updated || DATE), DATE) < DEAL_SPAN; let dealsThin = 0; // samme grænse som youngHistory() i js/data.js
const deals = []; const sales = []; const weekly = []; const finds = []; const BL = { g: {}, r: {}, t: {}, gr: {}, ex: [] };
const SUPER = new Set(shopsJ.shops.filter(x => x.offer_week).map(x => x.id)); /* supermarkeder med ugentlige tilbud */ const unknownCritics = {}; const rows = []; const W = {}; const Hh = {}; const prodInfo = {};
const prodCo = {}; for (const w of wines.values()) { const c0 = top(w.co); if (w.pk && c0) { const m = prodCo[w.pk] = prodCo[w.pk] || {}; m[c0] = (m[c0] || 0) + 1; } }
// Ingen region fra butikkerne: producentens region, hvis mindst 80 % af producentens andre vine med region ligger der (eller i en
// underregion) – mindst 3 vine. Den mest specifikke region, der opfylder det, vælges ("Dr. Pauly-Bergweiler" → Mosel, "Graham's" → Douro).
const prodRegs = {}; for (const w of wines.values()) { const r0 = top(w.r); if (w.pk && r0) { const m = prodRegs[w.pk] = prodRegs[w.pk] || {}; m[r0] = (m[r0] || 0) + 1; } }
const regUp = id => { const out = []; for (let x = id, k = 0; x && REGION[x] && k < 6; x = REGION[x].parent, k++) out.push(x); return out; };
const prodReg = {}; for (const [pk, m] of Object.entries(prodRegs)) {
  const n = Object.values(m).reduce((a, b) => a + b, 0); if (n < 3) continue;
  const cov = {}; for (const [r0, c] of Object.entries(m)) for (const x of regUp(r0)) cov[x] = (cov[x] || 0) + c;
  const ok = Object.entries(cov).filter(([, c]) => c >= 0.8 * n).sort((a, b) => regUp(b[0]).length - regUp(a[0]).length || b[1] - a[1]);
  if (ok.length) prodReg[pk] = ok[0][0];
}
let regByProd = 0;
const prodType = {}; for (const w of wines.values()) { const c = top(w.cs); if (w.pk && c) { const o = prodType[w.pk] = prodType[w.pk] || {}; o[c] = (o[c] || 0) + 1; } }
for (const w of wines.values()) {
  let reg = top(w.r), co = top(w.co), c = top(w.cs);
  // ingen type fra butikkerne: regionens druer, hvis de alle har samme farve (Barbaresco → rød, Chablis → hvid)
  if (!c && reg && REGION[reg].grapes && REGION[reg].grapes.length) { const cols = new Set(REGION[reg].grapes.map(x => GRAPE[x] && GRAPE[x].color)); if (cols.size === 1) { const k = [...cols][0]; if (k === 'r' || k === 'w') c = k; } }
  if (!c && w.pk && prodType[w.pk]) { const e = Object.entries(prodType[w.pk]); if (e.length === 1 && e[0][1] >= 2) c = e[0][0]; }
  // intet land fra butikkerne: producentens land, hvis mindst 80 % af producentens andre vine med land er derfra (Bichel, supermarkeder)
  if (!co && w.pk && prodCo[w.pk]) { const e = Object.entries(prodCo[w.pk]).sort((a, b) => b[1] - a[1]); const n = e.reduce((a, x) => a + x[1], 0); if (e[0][1] >= 0.8 * n) co = e[0][0]; }
  if (!reg && w.pk && prodReg[w.pk] && (!co || REGION[prodReg[w.pk]].co === co)) { reg = prodReg[w.pk]; co = co || REGION[reg].co; regByProd++; }
  const g = Object.entries(w.g).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 5);
  // ingen butik nævner druerne: brug appellationens drue, hvor reglerne (næsten) kun tillader én pr. farve – flaget 'gapp' vises på siden
  if (!g.length && reg && APP_GRAPE[reg] && APP_GRAPE[reg][c]) { const nm = fold(w.names.join(' ')); const a = APP_GRAPE[reg][c]; if (!(a.not && a.not.test(nm))) { g.push(a.g); w.flags.add('gapp'); } }
  if (!g.length && reg === 'champagne' && /blanc de blancs/.test(fold(w.names.join(' ')))) { g.push('chardonnay'); w.flags.add('gapp'); }
  const n = shownName(w);
  // tilbud fra hver butik (billigste linje pr. butik)
  const byShop = {};
  for (const r of w.recs) { const o = byShop[r.shop]; if (!o || (r.s && !o.st) || (!!r.s === !!o.st && r.p < o.p)) byShop[r.shop] = { s: r.shop, p: r.p, t: r.t && r.t.length ? r.t : undefined, st: r.s ? 1 : 0, u: r.u, nm: r.n, d: r.d, pn: r.pn && r.pn > r.p ? r.pn : undefined, te: r.te || undefined, tf: r.tf || undefined, of: r.of ? 1 : undefined, mk: r.mk > 1 ? r.mk : undefined, ep: r.ep || undefined, mb: !r.mbr && r.mb && r.mb < r.p ? r.mb : undefined, mbr: r.mbr || undefined, reg: r.reg || undefined, im: r.im || undefined, sku: r.i || r.u }; }
  const offers = Object.values(byShop);
  const inStock = offers.filter(o => o.st && !o.ep);
  const p = Math.min(...(inStock.length ? inStock : offers).map(o => o.p));
  // Ugens fund: én butik er markant billigere end den næstbilligste (begge på lager) – 20–55 % og mindst 30 kr.
  // Over 55 % er oftest to forskellige varer, der er matchet sammen, eller en fejl i en butik.
  // sammenlignet på kasseprisen (flaskepris ved højst 12 fl.), som er den pris, siden viser
  if (inStock.length >= 2) { const cp = o => (o.t || []).filter(([q, v]) => q <= CASE_MAX && v < o.p).reduce((m, [q, v]) => (v < m.p ? { s: o.s, p: v, q } : m), { s: o.s, p: o.p }); const so = inStock.map(cp).sort((a, b) => a.p - b.p); const [a, b2] = so; const gap = b2.p - a.p, pct = gap / b2.p;
    if (pct >= 0.2 && pct <= 0.55 && gap >= 30 && a.p >= 60 && a.s !== b2.s) finds.push({ id: w.id, s: a.s, p: a.p, q: a.q, next: b2.p, nq: b2.q, ns: b2.s, pct: Math.round(pct * 1000) / 10, n: inStock.length }); }
  // laveste stykpris inkl. mængderabat blandt butikker med varen på lager (champagne-reglen); pq = antal flasker, det kræver
  // kun op til en kasse (12 fl.): "pris ved 6 stk." er den pris, folk køber til – 24 eller 60 flasker er ikke en almindelig kasse
  let pm = p, pq = 1; for (const o of (inStock.length ? inStock : offers)) for (const [q, v] of [[1, o.p], ...(o.t || [])]) if (q <= CASE_MAX && (v < pm - 0.001 || (Math.abs(v - pm) < 0.001 && q < pq))) { pm = v; pq = q; }
  // pris ved højst 6 flasker (prisvalget 1/6/12 på siden) – gemmes kun, når den er en anden end kasseprisen
  let p6 = p, q6 = 1; for (const o of (inStock.length ? inStock : offers)) for (const [q, v] of o.t || []) if (q <= 6 && (v < p6 - 0.001 || (Math.abs(v - p6) < 0.001 && q < q6))) { p6 = v; q6 = q; }
  const pAt = (o, n) => { let m = o.p; for (const [q, v] of o.t || []) if (q <= n && v < m) m = v; return Math.round(m * 100) / 100; };
  // historik og normalpriser
  const hist = {}; const normal = {}, seenHist = {};
  for (const o of offers) {
    const hh = HIST[o.s][o.sku]; if (!hh) continue;
    // siden viser kasseprisen, så historikken og normalprisen er også kasseprisen
    const cut = dayAdd(DATE, -HIST_DAYS); hist[o.s] = Object.fromEntries(Object.entries(hh).filter(([d]) => d >= cut).sort().map(([d, v]) => [d, histCase(v)]));
    // normalprisen: før butikkens SENESTE indhentning (ikke dagens dato – butikkerne hentes ikke alle samme dag, og den seneste pris må ikke indgå i sin egen normalpris)
    const sd = (perShop[o.s] || {}).date || DATE;
    let vals = Object.entries(hh).filter(([d]) => d < sd && d >= dayAdd(sd, -REF_DAYS)).map(([, v]) => histCase(v));
    // et igangværende kampagnetilbud (førpris eller slutdato) må ikke indgå i sin egen normalpris: Bilka/føtex/Nemlig hentes flere gange i samme
    // tilbudsuge, og så ville søndagens tilbudspris trække torsdagens "normalpris" ned (17/12: føtex 20 → 7 virkelig gode tilbud)
    if ((o.pn > o.p || o.te) && vals.length) { const cur = caseOf(o).p; vals = vals.filter(v => Math.abs(v - cur) > cur * 0.015); }
    if (vals.length) { normal[o.s] = Math.round(medianOf(vals) * 100) / 100; seenHist[o.s] = { vals, from: Object.keys(hh).sort()[0] }; }
  }
  let dl = 0;
  if (Object.keys(normal).length && inStock.length) {
    // på kassepris (laveste flaskepris ved højst 12 fl.) – samme pris, som siden viser, og som normalprisen er regnet på
    const bestNormal = Math.min(...Object.values(normal)); const cs = inStock.map(o => ({ o, ...caseOf(o) })).sort((a, b) => a.p - b.p); const cheapest = cs[0].p;
    for (const { o, p: cpv, q } of cs) {
      const own = normal[o.s]; if (own == null || cpv > cheapest + 0.5) continue;
      if (cpv > own * (1 - OWN_DROP) || own - cpv < OWN_MIN_KR || cpv > bestNormal * (1 - MARKET_DROP)) continue;
      // Den højere pris skal være set mindst DEAL_SEEN gange (ellers er "normalprisen" bare én tilfældig pris) – og når Vinish selv har
      // DEAL_SPAN dages historik, skal vinen også være fulgt så længe. Indtil da viser siden listen som "prisfald", ikke "virkelig gode tilbud".
      const sh = seenHist[o.s], seen = sh.vals.filter(v => v >= cpv * 1.15).length;
      if (seen < DEAL_SEEN || (!YOUNG && dayGap(sh.from, (perShop[o.s] || {}).date || DATE) < DEAL_SPAN)) { dealsThin++; continue; }
      const pct = Math.round((1 - cpv / bestNormal) * 1000) / 10; dl = pct;
      deals.push({ id: w.id, seen, s: o.s, p: cpv, q: q || undefined, p1: q ? o.p : undefined, normal_here: own, normal_best: bestNormal, pct }); break;
    }
  }
  // butikkens egne tilbud: førpris mindst 15 % og 20 kr. over prisen, og prisen er den laveste på lager
  let onSale = false; // giver bit 2 i s ("på tilbud" i søgningen) sammen med historik-tilbuddene
  if (inStock.length) { const best = inStock.reduce((a, o) => o.p < a.p ? o : a); if (best.pn && best.pn - best.p >= OWN_MIN_KR && best.p <= best.pn * (1 - OWN_DROP) && (!best.te || best.te >= DATE)) onSale = sales.push({ id: w.id, s: best.s, p: best.p, before: best.pn, pct: Math.round((1 - best.p / best.pn) * 1000) / 10, te: best.te || undefined, others: inStock.length - 1 }); }
  // supermarkedernes ugetilbud: førpris eller mængdetilbud ("3 for 2", "Mix 6 for 269"), der ikke er udløbet
  for (const o of inStock) {
    if (!SUPER.has(o.s) || (o.te && o.te < DATE)) continue;
    if (o.of) onSale = true; // "Skarp pris"/"Bilka-avisen" uden førpris: tilbud, men uden procent
    const tier = (o.t || []).reduce((a, x) => (!a || x[1] < a[1]) ? x : a, null);
    if (!(o.pn > o.p + 0.5) && !(tier && tier[1] < o.p - 0.5)) continue;
    const unit = tier && tier[1] < o.p ? tier[1] : o.p, ref = o.pn && o.pn > o.p ? o.pn : o.p;
    onSale = true; weekly.push({ id: w.id, s: o.s, p: o.p, pn: o.pn, t: tier || undefined, unit, pct: Math.round((1 - unit / ref) * 1000) / 10, te: o.te, tf: o.tf, mk: o.mk });
  }
  // kritikerscorer (kun dem butikkerne selv viser)
  const sc = new Map();
  for (const r of w.recs) {
    const raw = [...(r.sc || []), ...[].concat(r.sr || []).flatMap(scoreText)].filter(x => !(FREE_TEXT_SC.has(r.shop) && !r.scv)); // fritekst-point kun fra en kørsel, der skærer tidligere årgange fra (scv)
    for (const [cr, v, of, lo, yr] of raw) {
      if (yr && yr !== w.y) continue; // scoren gælder en anden årgang
      if (!(v > 0) || v > (of || 100) || (!of || of === 100) && v < 80) continue; // under 80 på 100-skala = stjerner/andet, ikke point
      const k = critic(cr); if (!k) { unknownCritics[cr] = (unknownCritics[cr] || 0) + 1; continue; }
      const hi = +v, mid = lo && lo < hi ? (lo + hi) / 2 : hi; // spænd som 94/95 → midtpunkt
      const key = k[0]; const e = sc.get(key) || { c: key, all: [], intl: k[1] ? 1 : undefined }; e.all.push({ v: mid, lo: lo && lo < hi ? +lo : undefined, hi: lo && lo < hi ? hi : undefined, of: of && of !== 100 ? of : undefined, s: r.shop }); sc.set(key, e);
    }
  }
  // Samme kritiker med flere tal (fx Juul's badge 100 og tabel 94): det hyppigste tal, ved lighed det laveste
  for (const e of sc.values()) { const cnt = new Map(); for (const x of e.all) cnt.set(x.v, (cnt.get(x.v) || 0) + 1); const best = [...cnt.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]; const x = e.all.find(y => y.v === best); Object.assign(e, x); if (cnt.size > 1) e.var = [...cnt.keys()].sort((a, b) => a - b); delete e.all; }
  for (const e of sc.values()) if (GENEROUS.has(e.c)) e.gm = 1;
  const scores = [...sc.values()].sort((a, b) => (a.gm || 0) - (b.gm || 0) || (b.intl || 0) - (a.intl || 0) || (b.v / (b.of || 100)) - (a.v / (a.of || 100)));
  const intl100 = scores.filter(s => s.intl && !s.of).map(s => s.v);
  // drikkevindue: butikkens tekst, ellers estimat
  let dw = null;
  const est = c ? estimate({ type: c, grapes: g.map(x => GRAPE[x]), region: reg ? REGION[reg] : null, name: w.names.join(' ') + ' ' + w.recs.map(r => [r.r, r.cl].filter(Boolean).join(' ')).join(' '), price: p, vintage: w.y }, YEAR) : null;
  for (const r of w.recs) for (const [a, b, who, yr] of r.dwc || []) {
    if (dw || !w.y || (yr && yr !== w.y)) continue;
    const from = a || w.y + 1, to = b || (est ? Math.max(est.to, from + 3) : from + 8);
    if (to >= from && to - from < 60 && from >= w.y) dw = { from, to, peak: null, src: 'kritiker', c: who, s: r.shop, txt: b ? null : 'Kritikeren angiver kun et startår; slutåret er et estimat' };
  }
  if (!dw) for (const r of w.recs) { const x = parseWindow(r.dw, w.y, YEAR); if (x && (!w.y || x.to >= w.y)) { dw = { from: x.from, to: x.to, peak: null, src: 'butik', s: r.shop, txt: String(r.dw).slice(0, 160) }; break; } }
  if (!dw && est) dw = est;
  // tekster
  const tnR = w.recs.find(r => r.tn && r.tn.length > 40);
  const fR = w.recs.find(r => r.f);
  const food = fR ? foodsOf(fR.f) : (tnR ? foodsOf(tnR.tn) : []);
  const arR = w.recs.find(r => r.ar && r.ar.length);
  const taste = arR ? arR.ar.slice(0, 10) : tnR ? tasteOf(tnR.tn) : [];
  // Blindsmagning (data/blind.json): butikkens egne dufte (ikke ord fundet i beskrivelsen) tælles pr. drue og type – vine med højst to
  // druer, delt ligeligt – og pr. region og type; desuden hvilke regioner hver drue kommer fra (alle vine, første drue).
  if (arR && c) { const A = [...new Set(arR.ar.map(canonAroma).filter(Boolean))]; if (A.length >= 2) {
    const add = (M, k, wt) => { const e = M[k] = M[k] || { n: 0, a: {} }; e.n += wt; for (const x of A) e.a[x] = (e.a[x] || 0) + wt; };
    if (g.length && g.length <= 2) g.forEach(x => add(BL.g, x + '|' + c, 1 / g.length));
    if (reg) add(BL.r, reg + '|' + c, 1);
    add(BL.t, c, 1);
    // øvelser til blindsmagningen: vine på lager med én drue, region og mindst fire dufte
    if (g.length === 1 && reg && A.length >= 4 && w.recs.some(r => r.s) && ['r', 'w', 'p', 's', 'o'].includes(c)) BL.ex.push(w.id); } }
  if (g.length && c) { const m = BL.gr[g[0] + '|' + c] = BL.gr[g[0] + '|' + c] || {}; m[reg || '_'] = (m[reg || '_'] || 0) + 1; }
  const stR = w.recs.find(r => r.st && Object.keys(r.st).length);
  const fadR = w.recs.find(r => r.fad); const rsR = w.recs.find(r => r.rs != null); const clR = w.recs.find(r => r.cl);
  const a = (w.recs.find(r => r.a > 3 && r.a < 25) || {}).a;
  const flags = [...w.flags];
  { const b = [...inStock].sort((x, y) => caseOf(x).p - caseOf(y).p)[0]; if (b && b.mbr) flags.push('mbr'); } // den laveste pris er en medlemspris (Vininvestoren)
  let s = (inStock.length ? 1 : 0) | (dl || onSale ? 2 : 0) | (offers.some(o => o.t && o.t.length) ? 4 : 0);
  rows.push({ _m: intl100.length ? intl100.reduce((a, b) => a + b, 0) / intl100.length : null, _n: intl100.length, id: w.id, fid: w.fid, n, pr: w.pr, y: w.y || 0, z: w.z, c, co, r: reg, g, p, pm: pm < p - 0.001 ? Math.round(pm * 100) / 100 : 0, pq: pm < p - 0.001 ? pq : 0, p6: p6 > pm + 0.001 ? Math.round(p6 * 100) / 100 : 0, q6: p6 > pm + 0.001 ? q6 : 0, ps: offers.length, s, sc: intl100.length ? Math.round(intl100.reduce((a, b) => a + b, 0) / intl100.length) : null, dw: dw ? [dw.from, dw.to, dw.src === 'butik' ? 'b' : dw.src === 'kritiker' ? 'k' : 'e'] : null, o: flags, dl, gp: goodPrice(offers, hist, DATE).k,
    // butikker med vinen på lager og deres kassepris (butiksfilteret på Vine): [butik, pris], billigste først
    sh: inStock.map(o => [o.s, Math.round(caseOf(o).p * 100) / 100]).sort((a, b) => a[1] - b[1]),
    // samme butikker til prisvalget: [butik, pris for én flaske, pris ved højst 6] – kun når flere butikker har vinen, og prisen afhænger af antallet
    sx: inStock.length > 1 && inStock.some(o => pAt(o, 1) > pAt(o, CASE_MAX) + 0.001) ? inStock.map(o => [o.s, pAt(o, 1), pAt(o, 6)]) : 0 });
  const sh = w.fid.slice(0, 2);
  (W[sh] = W[sh] || {})[w.id] = { fid: w.fid, pr: w.pr, n, y: w.y, z: w.z, offers: offers.map(({ sku, ...o }) => o), scores: scores.length ? scores : undefined, dw: dw || undefined, food: food.length ? food : undefined, food_txt: fR ? String(fR.f).slice(0, 200) : undefined, taste: taste.length ? taste : undefined, taste_s: arR ? arR.shop : undefined, st: stR ? stR.st : undefined, st_s: stR ? stR.shop : undefined, fad: fadR ? fadR.fad : undefined, rs: rsR ? rsR.rs : undefined, cl: clR ? clR.cl : undefined, tn: tnR ? tnR.tn : undefined, tn_s: tnR ? tnR.shop : undefined, a, flags: flags.length ? flags : undefined };
  if (Object.keys(hist).length) (Hh[sh] = Hh[sh] || {})[w.id] = hist;
  if (w.pr) { const pi = prodInfo[w.pr] = prodInfo[w.pr] || { n: 0, co: {}, r: {} }; pi.n++; if (co) pi.co[co] = (pi.co[co] || 0) + 1; if (reg) pi.r[reg] = (pi.r[reg] || 0) + 1; }
}

// ---------- 5. skriv filer ----------
const producers = [...new Set(rows.map(r => r.pr))].sort((a, b) => a.localeCompare(b, 'da'));
const pIdx = Object.fromEntries(producers.map((p, i) => [p, i]));
// Justeret score (fra champagne-projektet): én høj anmeldelse må ikke veje som syv.
// sa = (n·gennemsnit + K·forventet(pris)) / (n + K), K = 2, forventet = a + b·ln(stykpris) (regression pr. type over vine med
// internationale kritikere, 100-skala). mp ("merpoint") = sa − forventet(pris): mest point for pengene.
const SHRINK_K = 2, REG = {};
{ const fit = L => { const xs = L.map(r => Math.log((r.pm || r.p) / (r.z / 75))), ys = L.map(r => r._m); const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length; const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0); const b = sxx ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx : 0; return { a: my - b * mx, b, n: L.length }; };
  const scored = rows.filter(r => r._m != null && (r.pm || r.p) > 0);
  REG._all = fit(scored); for (const t of new Set(scored.map(r => r.c))) { const L = scored.filter(r => r.c === t); if (L.length >= 80) REG[t] = fit(L); }
  for (const r of rows) { if (r._m == null) continue; const f = REG[r.c] || REG._all; const prior = f.a + f.b * Math.log((r.pm || r.p) / (r.z / 75)); r.sa = Math.round((r._n * r._m + SHRINK_K * prior) / (r._n + SHRINK_K) * 10) / 10; r.sm = Math.round(r._m * 10) / 10; r.mp = Math.round((r.sa - prior) * 10) / 10; r.sn = r._n; }
  for (const r of rows) { delete r._m; delete r._n; }
  log('justeret score: ' + Object.entries(REG).map(([k, f]) => `${k} a=${f.a.toFixed(1)} b=${f.b.toFixed(2)} n=${f.n}`).join(', '));
}
const COLS = ['id', 'fs', 'fn', 'n', 'pr', 'y', 'z', 'c', 'co', 'r', 'g', 'p', 'pm', 'pq', 'p6', 'q6', 'ps', 's', 'sc', 'sm', 'sa', 'sn', 'mp', 'dw', 'o', 'dl', 'gp', 'sh', 'sx'];
// Billeder til vinlisterne (data/img.json – hentes af siden EFTER listen er vist, så wines.json ikke bliver tungere): ét billede pr. vin
// (bedste butik, js/lib/img.js), adressen gemt uden butikkens fælles præfiks: {s:[butikker], p:[præfiks pr. butik], w:{id:[butiksindeks, rest]}}
{
  const pick = {};
  for (const sh of Object.keys(W)) for (const [id, x] of Object.entries(W[sh])) { if (!x.offers.some(o => o.st)) continue; /* kun vine på lager – udsolgte viser silhuetten i listerne */ const u = imgUrls(x.offers)[0]; if (u) pick[id] = [x.offers.find(o => o.im === u).s, u]; }
  const byS = {}; for (const [s, u] of Object.values(pick)) (byS[s] = byS[s] || []).push(u);
  const S = Object.keys(byS).sort(), pre = S.map(s => { let p = byS[s][0]; for (const u of byS[s]) { let k = 0; while (k < p.length && k < u.length && p[k] === u[k]) k++; p = p.slice(0, k); if (!p) break; } return p; });
  const out = { v: 1, s: S, p: pre, w: {} };
  for (const id of Object.keys(pick).sort()) { const [s, u] = pick[id], k = S.indexOf(s); out.w[id] = [k, u.slice(pre[k].length)]; }
  fs.writeFileSync(P('data/img.json'), JSON.stringify(out));
  log(`billeder: ${Object.keys(out.w).length} vine (data/img.json ${Math.round(fs.statSync(P('data/img.json')).size / 1000)} kB)`);
}
rows.sort((a, b) => a.pr.localeCompare(b.pr, 'da') || a.n.localeCompare(b.n, 'da') || b.y - a.y);
const shopsUsed = [...new Set(recs.map(r => r.shop))];
// Vinindekset gemmes kolonnevis (ens værdier ligger ved siden af hinanden og pakker bedre) og i to filer: wines.json = på lager (den,
// alle sider henter) og sold.json = udsolgte (kun vinsiden, kælderen og andre, der har brug for dem). fid = fs (skår) + fn (nummer).
const famNo = new Map(); for (const r of rows) if (!famNo.has(r.fid)) famNo.set(r.fid, famNo.size);
const cell = (r, k) => (k === 'fs' ? r.fid.slice(0, 2) : k === 'fn' ? famNo.get(r.fid) : k === 'pr' ? pIdx[r.pr] : k === 'sh' ? (r.sh || []).flatMap(([s, p]) => [SHOPS.indexOf(s), p]) : k === 'sx' ? (r.sx ? r.sx.flatMap(([s, a, b]) => [SHOPS.indexOf(s), a, b]) : 0) : (Array.isArray(r[k]) && !r[k].length ? 0 : r[k] ?? 0));
const table = L => ({ v: 2, updated: DATE, n: L.length, cols: COLS, shopIdx: SHOPS, data: COLS.map(k => L.map(r => cell(r, k))) });
// én linje pr. kolonne, så git kan se, hvilke kolonner der er ændret
const writeCols = (f, { data, ...o }) => fs.writeFileSync(P(f), JSON.stringify(o).slice(0, -1) + ',"data":[\n' + data.map(c => JSON.stringify(c)).join(',\n') + '\n]}\n');
writeCols('data/wines.json', { ...table(rows.filter(r => r.s & 1)), producers, shops: shopsUsed });
writeCols('data/sold.json', table(rows.filter(r => !(r.s & 1))));
// Flyttede vine: når bedre matchning giver en vin et nyt id, peger data/moved.json fra det gamle id til det nye (via samme butiksvare,
// shop|adresse), så brugerens kælder, vurderinger, ønskeliste og gamle links følger med. VIN_PREV_W = mappe med ældre data/w (genopbygning).
{
  const prevDir = process.env.VIN_PREV_W || P('data/w'); const oldOf = new Map(); // shop|u → gammelt id
  if (fs.existsSync(prevDir)) for (const f of fs.readdirSync(prevDir)) { if (!f.endsWith('.json')) continue; const o = readJ(path.join(prevDir, f), {}); for (const [id, w] of Object.entries(o || {})) for (const of of w.offers || []) if (of.u) oldOf.set(of.s + '|' + of.u, id); }
  const newIds = new Set(rows.map(r => r.id)), votes = {};
  for (const [sh, o] of Object.entries(W)) for (const [id, w] of Object.entries(o)) for (const of of w.offers) { const old = oldOf.get(of.s + '|' + of.u); if (old && old !== id && !newIds.has(old)) { const v = votes[old] = votes[old] || {}; v[id] = (v[id] || 0) + 1; } }
  const mv = (readJ(P('data/moved.json'), null) || {}).map || {};
  for (const [old, v] of Object.entries(votes)) mv[old] = Object.entries(v).sort((a, b) => b[1] - a[1])[0][0];
  for (const k of Object.keys(mv)) { let t = mv[k], n = 0; while (mv[t] && n++ < 10) t = mv[t]; if (newIds.has(k) || !newIds.has(t)) delete mv[k]; else mv[k] = t; } // kæder løses; vine, der er tilbage eller helt væk, fjernes
  fs.writeFileSync(P('data/moved.json'), JSON.stringify({ updated: DATE, map: mv }));
  log(`flyttede vin-id'er: ${Object.keys(votes).length} nye, ${Object.keys(mv).length} i alt`);
}
for (const dir of ['w', 'h']) { fs.mkdirSync(P('data', dir), { recursive: true }); for (const f of fs.readdirSync(P('data', dir))) fs.unlinkSync(P('data', dir, f)); }
for (const [sh, o] of Object.entries(W)) fs.writeFileSync(P('data/w', sh + '.json'), JSON.stringify(o));
for (const [sh, o] of Object.entries(Hh)) fs.writeFileSync(P('data/h', sh + '.json'), JSON.stringify(o));
deals.sort((a, b) => b.pct - a.pct);
// data/id/<xx>.json: samme indeks (på lager og udsolgte), skåret efter vin-id'ets to første tegn, så en vinside, der åbnes direkte, kan finde
// sin vin i en lille fil i stedet for at vente på hele wines.json (js/data.js: findWine)
{
  const by = {}; for (const r of rows) (by[r.id.slice(0, 2)] = by[r.id.slice(0, 2)] || []).push(r);
  fs.rmSync(P('data/id'), { recursive: true, force: true }); fs.mkdirSync(P('data/id'), { recursive: true });
  for (const [k, L] of Object.entries(by)) { const pn = [...new Set(L.map(r => r.pr))], t = table(L); t.data[COLS.indexOf('pr')] = L.map(r => pn.indexOf(r.pr)); fs.writeFileSync(P('data/id', k + '.json'), JSON.stringify({ ...t, producers: pn }) + '\n'); }
}
// data/home.json: alt, hvad forsiden viser først (Ugens fund, prisfald, mest point for pengene, flest butikker) – ca. 100 vine med billeder,
// så forsiden ikke venter på hele vinindekset. Kandidaterne er rigelige, fordi prisvalget (1/6/12 flasker) kan sortere nogle fra.
{
  const RW = Object.fromEntries(rows.map(r => [r.id, r])), use = new Set(), cand = {};
  const all = (L, f) => { const m = new Map(); for (const q of QTYS) for (const x of f(L.filter(d => fitsQty(d, q)))) m.set(x.id, x); return [...m.values()]; };
  cand.finds = all(finds, L => pickFinds(L, RW, 8));
  cand.deals = all(deals.filter(d => (RW[d.id].pm || RW[d.id].p) <= 1000), L => [...L].sort((a, b) => dealRank(b, RW[b.id]) - dealRank(a, RW[a.id])).slice(0, 8));
  for (const x of [...cand.finds, ...cand.deals, ...topValue(rows, 20), ...topShops(rows, 14)]) use.add(x.id);
  const L = rows.filter(r => use.has(r.id)), img = {}, pn = [...new Set(L.map(r => r.pr))];
  for (const r of L) { const u = imgUrls(W[r.fid.slice(0, 2)][r.id].offers)[0]; if (u) img[r.id] = u; }
  const t = table(L); t.data[COLS.indexOf('pr')] = L.map(r => pn.indexOf(r.pr));
  fs.writeFileSync(P('data/home.json'), JSON.stringify({ ...t, producers: pn, ...cand, img }) + '\n');
  log(`forsiden: ${L.length} vine (data/home.json ${Math.round(fs.statSync(P('data/home.json')).size / 1000)} kB)`);
}
sales.sort((a, b) => b.pct - a.pct);
fs.writeFileSync(P('data/deals.json'), JSON.stringify({ updated: DATE, rule: 'På kassepris (laveste flaskepris ved højst 12 fl.): mindst 20 % og 25 kr. under butikkens normalpris (median 90 dage) og mindst 10 % under laveste normalpris i alle butikker; den højere pris set mindst 3 gange', deals, sales_rule: 'Butikkens egen førpris: mindst 15 % og 20 kr. over prisen, og prisen er den laveste blandt butikker med varen på lager', sales: sales.slice(0, 400), weekly_rule: 'Supermarkedernes egne tilbud (førpris eller mængdetilbud) på vine på lager, som ikke er udløbet', weekly: weekly.sort((a, b) => b.pct - a.pct).slice(0, 1500), finds_rule: 'Én butik er 20–55 % (mindst 30 kr.) billigere end den næstbilligste butik med vinen på lager', finds: finds.sort((a, b) => b.pct - a.pct).slice(0, 400) }, null, 0) + '\n');
const uc = Object.entries(unknownCritics).sort((a, b) => b[1] - a[1]).slice(0, 40); if (uc.length) log('ukendte kritikere/kilder (bruges ikke): ' + uc.map(([k, v]) => k + ' ×' + v).join(', '));
log('regioner uden match (butikkens felt, på lager): ' + Object.entries(unknownRegions).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, n]) => k + ' ×' + n).join(', '));
{ const trim = M => Object.fromEntries(Object.entries(M).filter(([, e]) => e.n >= 3).map(([k, e]) => [k, { n: Math.round(e.n * 10) / 10, a: Object.fromEntries(Object.entries(e.a).sort((x, y) => y[1] - x[1]).slice(0, 45).map(([a, v]) => [a, Math.round(v * 10) / 10])) }]));
  const gr = Object.fromEntries(Object.entries(BL.gr).map(([k, m]) => [k, Object.fromEntries(Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 15))]));
  fs.writeFileSync(P('data/blind.json'), JSON.stringify({ updated: DATE, g: trim(BL.g), r: trim(BL.r), t: trim(BL.t), gr, ex: BL.ex }) + '\n');
  log(`blindsmagning: ${Object.keys(BL.g).length} drue/type- og ${Object.keys(BL.r).length} region/type-profiler (vine med butikkens dufte: ${Object.values(BL.t).reduce((a, e) => a + e.n, 0)}, øvelser: ${BL.ex.length})`); }
// Stregkoder (EAN/GTIN) → vin-id til "Scan stregkoden" på siden: K&S, Supervin og føtex oplyser dem. EAN-13 som 13 cifre (UPC-A får et 0 foran).
{ const G = {}; let n = 0, dup = 0;
  const normG = g => { let x = String(g || '').replace(/\D/g, ''); if (x.length === 14 && x[0] === '0') x = x.slice(1); if (x.length === 12) x = '0' + x; return /^\d{8}$|^\d{13}$/.test(x) && !/^0+$/.test(x) ? x : null; };
  for (const w of wines.values()) for (const r of w.recs) { const g = normG(r.gtin); if (!g) continue; if (G[g] && G[g] !== w.id) { dup++; continue; } if (!G[g]) n++; G[g] = w.id; }
  fs.writeFileSync(P('data/gtin.json'), JSON.stringify({ updated: DATE, map: G }) + '\n');
  log(`stregkoder: ${n} (${dup} pegede på to vine – den første beholdes)`); }
fs.writeFileSync(P('data/producers.json'), JSON.stringify({ updated: DATE, producers: Object.fromEntries(Object.entries(prodInfo).map(([k, v]) => [k, { n: v.n, co: top(v.co), r: top(v.r) }])) }) + '\n');
for (const s of shopsUsed) perShop[s].wines = rows.filter(r => W[r.fid.slice(0, 2)][r.id].offers.some(o => o.s === s)).length;
const meta = { updated: rows.length ? DATE : (meta0.updated || null), build: new Date().toISOString().slice(0, 16).replace(/[-:T]/g, ''), /* siden bruger build som ?v= for alle datafiler */ shops: shopsUsed.length, wines: rows.length, families: new Set(rows.map(r => r.fid)).size, producers: producers.length, in_stock: rows.filter(r => r.s & 1).length, deals: deals.length, sales: sales.length, weekly: weekly.length, critic_dw: rows.filter(r => r.dw && r.dw[2] === 'k').length, shop_dw: rows.filter(r => r.dw && r.dw[2] === 'b').length, estimated_dw: rows.filter(r => r.dw && r.dw[2] === 'e').length,
  reg: Object.fromEntries(Object.entries(typeof REG !== 'undefined' ? REG : {}).map(([k, f]) => [k, { a: Math.round(f.a * 100) / 100, b: Math.round(f.b * 1000) / 1000, n: f.n }])), shrink_k: SHRINK_K,
  runs: (meta0.runs || 0) + (newRuns ? 1 : 0), price_days: [...new Set([...((meta0.days && meta0.days.length) ? meta0.days : (meta0.updated ? [meta0.updated] : [])), ...(newRuns ? [DATE] : [])])].length, days: [...new Set([...((meta0.days && meta0.days.length) ? meta0.days : (meta0.updated ? [meta0.updated] : [])), ...(newRuns ? [DATE] : [])])].sort().slice(-60), per_shop: perShop };
fs.writeFileSync(P('data/meta.json'), JSON.stringify(meta, null, 1) + '\n');
{ const J = f => readJ(P('data/kb/' + f + '.json'), {})[f]; const n = writePages({ root: P('.'), date: DATE, rows, W, kb: { grapes: J('grapes'), regions: J('regions'), countries: J('countries') }, shops: shopsJ.shops });
  log(`sider til søgemaskiner: ${Object.entries(n).map(([k, v]) => v + ' ' + k).join(', ')}`); }
log(`region fra producentens andre vine: ${regByProd}`); log(`ugens fund (prisforskel mellem butikker): ${finds.length}`);
log(`${rows.length} vine (${meta.families} cuvéer, ${producers.length} producenter), ${meta.in_stock} på lager, ${deals.length} tilbud (${dealsThin} droppet: for lidt prishistorik), ${Object.keys(W).length} skår`);
const multi = rows.filter(r => r.ps > 1).length; log(`${multi} vine findes i mere end én butik`);
