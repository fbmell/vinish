// Søgning i almindelige ord: "rødvin under 150 kr fra Italien", "champagne til nytår", "økologisk riesling", "barolo 2016" –
// og stavefejl ("rieseling", "chateuneuf"). Ren funktion af data (D), så den kan bruges af alle søgefelter og testes med node.
import { fold } from './norm.js';
import { price, cheapFirst, PRICEY } from './price.js';

const W = s => new RegExp('(?:^|\\s)(?:' + s + ')(?=\\s|$)');
const TYPE_WORDS = [
  ['r', 'rodvin|rodvine|rode|rod|red|rouge|rosso|tinto'], ['w', 'hvidvin|hvidvine|hvide|hvid|white|blanc|bianco|blanco'], ['p', 'rosevin|rosevine|rose|rosado|rosato'],
  ['s', 'mousserende|bobler|boblevin|sparkling|champagne|cava|prosecco|cremant|franciacorta|sekt|pet nat|petnat'], ['d', 'dessertvin|dessertvine|sodvin|sodvine|sod vin|isvin|icewine'],
  ['f', 'hedvin|hedvine|portvin|port|sherry|madeira'], ['o', 'orangevin|orangevine|orange vin|orange']];
// typeord, der også er et sted eller en stil og derfor også søges som tekst (champagne → region, port → portvin)
const TYPE_KEEP = new Set(['champagne', 'cava', 'prosecco', 'cremant', 'franciacorta', 'sherry', 'madeira', 'port', 'sekt', 'rouge', 'rosso', 'tinto', 'blanc', 'bianco', 'blanco', 'rosado', 'rosato']);
const CO_ADJ = { spansk: 'ES', italiensk: 'IT', fransk: 'FR', tysk: 'DE', portugisisk: 'PT', ostrigsk: 'AT', amerikansk: 'US', californisk: 'US', chilensk: 'CL', argentinsk: 'AR', australsk: 'AU', sydafrikansk: 'ZA', newzealandsk: 'NZ', ungarsk: 'HU', graesk: 'GR', dansk: 'DK', rumaensk: 'RO', bulgarsk: 'BG', georgisk: 'GE', libanesisk: 'LB', israelsk: 'IL', uruguayansk: 'UY', canadisk: 'CA', slovensk: 'SI', kroatisk: 'HR', schweizisk: 'CH', engelsk: 'GB', britisk: 'GB' };
const CO_EN = { FR: 'france', IT: 'italy italia', ES: 'spain espana', DE: 'germany deutschland', AT: 'austria', US: 'usa amerika california', AU: 'australia', NZ: 'new zealand ny zealand', ZA: 'south africa', GR: 'greece', HU: 'hungary', GB: 'england uk' };
const FOOD_WORDS = { oksekod: 'oksekod|okse|bof|boffer|steg|roastbeef|entrecote|burger|burgere', lam: 'lam|lammekolle|lammeskank|lammeculotte', vildt: 'vildt|hjort|hjortekolle|radyr|vildsvin|fasan|due', svin: 'svin|svinekod|gris|flaesk|kotelet|kotelet', fjerkrae: 'fjerkrae|kylling|kalkun|perlehone', and: 'and|andesteg|andebryst|gas', grill: 'grill|grillmad|bbq|barbecue', charcuteri: 'charcuteri|palaeg|tapas|polse|polser|skinke|salami', fisk: 'fisk|torsk|fiskefilet|rodspaette|kuller|tun', laks: 'laks|rogede laks|gravad laks', skaldyr: 'skaldyr|rejer|muslinger|osters|kammuslinger|krabbe', hummer: 'hummer|jomfruhummer|languster', sushi: 'sushi', krydret: 'krydret|thai|indisk|asiatisk|kinesisk|curry|chili|mexicansk', 'pasta-tomat': 'pasta|pizza|lasagne|tomat|tomatsauce|bolognese', svampe: 'svampe|trofler|risotto', groent: 'gront|groentsager|vegetar|vegansk mad|salat', 'ost-hard': 'ost|oste|osteanretning|hard ost|parmesan|comte', 'ost-bla': 'blaskimmel|blaskimmelost|roquefort|gorgonzola', 'ost-ged': 'gedeost|chevre', 'dessert-frugt': 'dessert|kage|frugt|frugtdessert|tarte|tærte', chokolade: 'chokolade|brownie', aperitif: 'aperitif|velkomstdrink|nytar|nytarsaften|fest|reception', julemad: 'jul|julemad|juleaften|julefrokost|flaeskesteg|risalamande' };
const STOP = new Set('vin vine en et til med og fra i der som god gode godt lidt noget nogle den det de en af pa for ved om min mit mine jeg vil gerne skal kan der er flaske flasker type slags smag gerne helst mere mest meget nok ogsa samt eller'.split(' '));
const FLAG_WORDS = [['oko', 'oko|okologisk|okologiske|organic|bio'], ['tilbud', 'tilbud|pa tilbud|nedsat|udsalg'], ['score', 'point|kritikerpoint|anmeldt|anmeldte|med point'], ['alkfri', 'alkoholfri|alkoholfrie|uden alkohol|alkoholfri vin'], ['magnum', 'magnum|magnummer'], ['halv', 'halvflaske|halvflasker|halv flaske']];
const SORT_WORDS = [['pris', 'billig|billige|billigste|billigst|budget|prisvenlig|prisvenlige'], ['score', 'bedste|top|topvin|topvine|hojeste point'], ['merpoint', 'mest for pengene|point for pengene|bedste kob|value']];

let VOC = null; // ord → antal (fra vinenes søgetekst, druer, regioner, lande og søgeordene her)
function vocab(D) {
  if (VOC && VOC.n === D.wines.length) return VOC;
  const m = new Map(); const add = (t, k = 1) => { for (const x of fold(t).split(/[^a-z0-9]+/)) if (x.length >= 3) m.set(x, (m.get(x) || 0) + k); };
  for (const w of D.wines) add(w.k);
  for (const g of D.grapes) { add(g.name, 50); (g.syn || []).forEach(s => add(s, 20)); }
  for (const r of D.regions) { add(r.name, 50); (r.aliases || []).forEach(s => add(s, 20)); }
  for (const c of D.countries) add(c.name, 50);
  for (const s of [...TYPE_WORDS.map(x => x[1]), ...Object.values(FOOD_WORDS), ...FLAG_WORDS.map(x => x[1]), ...SORT_WORDS.map(x => x[1]), Object.keys(CO_ADJ).join('|'), [...STOP].join('|'), 'sod|sode|sodt|sodlig|sodlige', 'under over hojst maks max cirka omkring kroner mellem indtil']) add(s.replace(/\|/g, ' '), 100);
  VOC = { m, n: D.wines.length }; return VOC;
}
// Damerau-Levenshtein (nabobytte tæller som én fejl), stopper når afstanden overstiger max
export function dist(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const n = a.length, m = b.length; let prev2 = null, prev = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= m; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v); if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[m];
}
// Ret et ord, der ikke findes i data, til det nærmeste ord, der gør (højst 1 fejl i korte ord, 2 i lange)
// – også et ord, der kun står i ganske få vine, hvis et meget hyppigere ord ligner ("gewurtztraminer" → "gewurztraminer")
function correct(word, V) {
  if (word.length < 4 || /\d/.test(word)) return null;
  const own = V.m.get(word) || 0; if (own >= 5) return null;
  const max = word.length <= 5 ? 1 : 2; let best = null, bd = max + 1, bf = 0;
  for (const [t, f] of V.m) { if (t === word || Math.abs(t.length - word.length) > max || t[0] !== word[0] && t[1] !== word[1]) continue; if (own && f < 20 * own + 30) continue; const d = dist(word, t, own ? 1 : max); if (d < bd || (d === bd && f > bf)) { best = t; bd = d; bf = f; } }
  return bd <= (own ? 1 : max) ? best : null;
}

export function parseQuery(q, D) {
  const P = { words: [], t: new Set(), co: null, r: null, g: null, food: null, pmin: null, pmax: null, y: null, flags: new Set(), sort: null, fixed: [], chips: [] };
  let t = ' ' + fold(q).replace(/[^a-z0-9,.\-]+/g, ' ').replace(/(\d)\.(\d{3})/g, '$1$2').replace(/\s+/g, ' ') + ' ';
  if (!t.trim()) return P;
  // stavefejl
  const V = vocab(D);
  t = ' ' + t.trim().split(' ').map(x => { if (x.includes('-') && x.split('-').every(p => p.length < 4 || V.m.has(p))) return x; const c = correct(x, V); if (c) { P.fixed.push([x, c]); return c; } return x; }).join(' ') + ' ';
  const take = re => { const m = t.match(re); if (m) t = t.replace(m[0], ' '); return m; };
  // pris
  let m;
  if ((m = take(/\b(\d{2,5})\s*(?:-|til)\s*(\d{2,5})\s*(?:kr|kroner|,-)\b/)) || (m = take(/\bmellem\s*(\d{2,5})\s*og\s*(\d{2,5})\b/))) { P.pmin = +m[1]; P.pmax = +m[2]; }
  if ((m = take(/\b(?:under|max|maks|hojst|op til|hoejst|billigere end|mindre end|indtil)\s*(\d{2,5})\s*(?:kr|kroner|,-)?\b/))) P.pmax = +m[1];
  if ((m = take(/\b(?:over|mindst|dyrere end|mere end|fra)\s*(\d{2,5})\s*(?:kr|kroner|,-)\b/)) || (m = take(/\b(?:over|mindst|dyrere end|mere end)\s*(\d{2,5})\b/))) P.pmin = +m[1];
  if ((m = take(/\b(?:omkring|cirka|ca)\s*(\d{2,5})\s*(?:kr|kroner|,-)?\b/)) || (m = take(/\b(\d{2,5})\s*(?:kr|kroner|,-)\b/))) { P.pmin = Math.round(+m[1] * 0.8); P.pmax = Math.round(+m[1] * 1.2); }
  if ((m = take(/\b(19[4-9]\d|20[0-4]\d)\b/))) P.y = +m[1];
  // sortering, flag, mad
  for (const [k, s] of SORT_WORDS) if (take(W(s))) { P.sort = P.sort || k; }
  for (const [k, s] of FLAG_WORDS) if (take(W(s))) P.flags.add(k);
  for (const [id, s] of Object.entries(FOOD_WORDS)) { if ((m = take(new RegExp('(?:^|\\s)(?:til|med|for)\\s+(?:\\S+\\s+)?(?:' + s + ')(?=\\s|$)'))) || (/^(aperitif|julemad)$/.test(id) && (m = take(new RegExp('(?:^|\\s)(?:' + s + ')(?=\\s|$)'))))) { P.food = D.foods.find(f => f.id === id) || null; if (P.food) break; } }
  // land: "fra Italien", "italiensk", "italy"
  for (const c of D.countries) { const names = [fold(c.name), ...(CO_EN[c.id] || '').split(' ').filter(Boolean)]; for (const n of names) if (take(new RegExp('(?:^|\\s)(?:fra\\s+|i\\s+)?' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)'))) { P.co = c.id; break; } if (P.co) break; }
  if (!P.co) for (const [a, id] of Object.entries(CO_ADJ)) if (take(new RegExp('(?:^|\\s)' + a + '(?:e|t)?(?=\\s|$)'))) { P.co = id; break; }
  // type
  // "sød hvidvin", "søde vine", "sødt": dessertvin (ikke hvidvin i almindelighed)
  { const mm = t.match(W('sod|sode|sodt|sodlig|sodlige')); if (mm) { t = t.replace(mm[0], ' '); P.t.add('d'); P.sweet = 1; } }
  for (const [k, s] of TYPE_WORDS) { const re = W(s); const mm = t.match(re); if (!mm) continue; if (P.sweet && (k === 'w' || k === 'r')) { t = t.replace(mm[0], ' '); continue; } P.t.add(k); const word = mm[0].trim(); if (/^portvine?$/.test(word)) t = t.replace(mm[0], ' port '); /* portvin = hedvin + "port" */ else if (!TYPE_KEEP.has(word)) t = t.replace(mm[0], ' '); }
  // region (navn eller alias, længste først) og drue – kun hele ord
  const regs = []; for (const r of D.regions) [r.name, ...(r.aliases || [])].forEach((n, i) => { const f = fold(n).replace(/[^a-z0-9]+/g, ' ').trim(); if (f.length >= 3) regs.push([f, r.id, i > 0]); });
  regs.sort((a, b) => b[0].length - a[0].length);
  // et alias for en større region ("amarone" → Veneto, "chateauneuf du pape" → Sydrhône) søges også som tekst, så kun de vine kommer med
  for (const [n, id, al] of regs) if (take(new RegExp('(?:^|\\s)(?:fra\\s+|i\\s+)?' + n + '(?=\\s|$)'))) { P.r = id; if (al && !fold(D.region[id].name).includes(n.split(' ')[0])) P.words0 = n.split(' ').filter(x => x.length >= 3); break; }
  const grs = []; for (const g of D.grapes) for (const n of [g.name, ...(g.syn || [])]) { const f = fold(n).replace(/[^a-z0-9]+/g, ' ').trim(); if (f.length >= 3) grs.push([f, g.id]); }
  [['zinfandel', 'primitivo'], ['shiraz', 'syrah'], ['pinot grigio', 'pinot-gris'], ['moscato', 'muscat']].forEach(x => D.grape[x[1]] && grs.push(x));
  grs.sort((a, b) => b[0].length - a[0].length);
  for (const [n, id] of grs) if (take(new RegExp('(?:^|\\s)' + n + '(?=\\s|$)'))) { P.g = id; break; }
  // "haut-batailley" = "haut batailley": butikkerne skriver det på begge måder
  P.words = t.trim().split(/\s+/).flatMap(w => /[a-z]-[a-z]/.test(w) ? w.split('-').filter(x => x.length > 1) : [w]).filter(w => w && !STOP.has(w) && !/^(kr|kroner|fra|i|til)$/.test(w)).concat(P.words0 || []); delete P.words0;
  // en drue uden vintype: druens farve ("pinot noir fra bourgogne" er rødvin, ikke crémant eller rosé)
  if (P.g && !P.t.size && D.grape[P.g]) { if (D.grape[P.g].color === 'r') P.t.add('r'); else { P.t.add('w'); P.t.add('d'); } }
  // champagne/cava/port: typen er sat, men ordet søges også – medmindre det er regionen
  if (P.r) P.words = P.words.filter(w => !(TYPE_KEEP.has(w) && fold((D.region[P.r] || {}).name || '').includes(w)));
  // forklaring til brugeren
  const TN = { r: 'Rødvin', w: 'Hvidvin', p: 'Rosé', s: 'Mousserende', o: 'Orange', d: 'Dessertvin', f: 'Hedvin' };
  [...P.t].filter(k => !(k === 'd' && P.t.has('w') && P.g)).forEach(k => P.chips.push(TN[k]));
  if (P.r) P.chips.push((D.region[P.r] || {}).name); else if (P.co) P.chips.push((D.country[P.co] || {}).name);
  if (P.g) P.chips.push((D.grape[P.g] || {}).name);
  if (P.food) P.chips.push('til ' + P.food.name.toLowerCase());
  if (P.pmin && P.pmax) P.chips.push(`${P.pmin}–${P.pmax} kr.`); else if (P.pmax) P.chips.push(`under ${P.pmax} kr.`); else if (P.pmin) P.chips.push(`over ${P.pmin} kr.`);
  if (P.y) P.chips.push('årgang ' + P.y);
  const FL = { oko: 'økologisk', tilbud: 'på tilbud', score: 'med kritikerpoint', alkfri: 'alkoholfri', magnum: 'magnum', halv: 'halvflaske' };
  P.flags.forEach(f => P.chips.push(FL[f]));
  if (P.sort) P.chips.push({ pris: 'billigst først', score: 'flest point først', merpoint: 'mest for pengene' }[P.sort]);
  P.words.forEach(w => P.chips.push('"' + w + '"'));
  return P;
}

// Madens point for en vin (som på Mad-siden): druer i prioriteret rækkefølge og vintyper
export function foodScore(f, w) { let s = 0; const i = f.grapes.findIndex(g => w.g.includes(g)); if (i >= 0) s += 10 - i; if (f.types.includes(w.c)) s += 4 - f.types.indexOf(w.c); return s; }
const rel = (w, words) => words.reduce((a, x) => a + (w.kn.startsWith(x) || w.kn.includes(' ' + x) ? 3 : w.kn.includes(x) ? 2 : 1), 0);

// Filtrér vinene efter en tolket søgning. extra = sidens egne filtre (vinder over det, der er læst ud af teksten).
// en region med alle dens underregioner, i alle led (Bordeaux → Médoc → Pauillac)
export function regionSet(D, id) { const out = new Set(); const add = r => { if (out.has(r)) return; out.add(r); ((D.region[r] || {}).children || []).forEach(add); }; add(id); return out; }
export function matchWines(ws, P, D, extra = {}) {
  const tset = extra.t && extra.t.size ? extra.t : P.t;
  const co = extra.co || P.co, rg = extra.r || P.r, gr = extra.g || P.g;
  const rset = rg ? regionSet(D, rg) : null;
  const pmin = extra.pmin || P.pmin, pmax = extra.pmax || P.pmax;
  const L = ws.filter(w => (!P.words.length || P.words.every(x => w.k.includes(x))) && (!tset.size || tset.has(w.c)) && (!co || w.co === co) && (!rset || rset.has(w.r)) && (!gr || w.g.includes(gr))
    && (!pmin || price(w) >= pmin) && (!pmax || price(w) <= pmax) && (!P.y || w.y === P.y)
    && (!P.flags.has('oko') || w.o.includes('oko')) && (!P.flags.has('tilbud') || w.dl || (w.s & 2)) && (!P.flags.has('score') || w.sc)
    && (!P.flags.has('alkfri') || w.o.includes('alkfri') || /alkoholfri|alcohol free|0[,.]0 ?%/.test(w.kn)) && (!P.flags.has('magnum') || w.z === 150) && (!P.flags.has('halv') || w.z === 37.5)
    && (!P.food || foodScore(P.food, w) >= 6));
  return L;
}
// Vine over 1.000 kr. pr. flaske kommer efter de andre (sjældent relevante) – medmindre man selv søger "over 1000 kr."
export function relSort(P) {
  const cf = P.pmin && P.pmin >= PRICEY ? () => 0 : cheapFirst;
  if (P.sort === 'pris') return (a, b) => price(a) - price(b);
  if (P.sort === 'score') return (a, b) => cf(a, b) || (b.sa || b.sc || 0) - (a.sa || a.sc || 0) || price(a) - price(b);
  if (P.sort === 'merpoint') return (a, b) => cf(a, b) || (b.mp ?? -99) - (a.mp ?? -99);
  if (P.food) return (a, b) => foodScore(P.food, b) - foodScore(P.food, a) || cf(a, b) || ((b.mp ?? -9) - (a.mp ?? -9)) || b.ps - a.ps;
  return (a, b) => rel(b, P.words) - rel(a, P.words) || cf(a, b) || b.ps - a.ps || price(a) - price(b);
}
