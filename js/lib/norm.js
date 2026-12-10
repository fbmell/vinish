// Fælles normalisering – bruges både af siden (ES-modul) og af scrape/assemble.mjs.
export const fold = s => String(s || '').toLowerCase()
  .replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’`´]/g, '');
export const norm = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
// FNV-1a → base36, 8 tegn. Stabil id for en vin/familie.
export function hid(s) {
  let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0; h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0; h2 ^= h2 >>> 15; }
  return (h1.toString(36).padStart(7, '0') + h2.toString(36).padStart(7, '0')).slice(0, 4) + h2.toString(36).padStart(7, '0').slice(-4);
}
// Kroner: hele kroner, men med øre når prisen har det (99,95 kr.)
export const kr = (v, d) => { if (v == null || isNaN(v)) return '–'; if (d == null) d = Math.abs(Math.round(v * 100) % 100) ? 2 : 0; return Number(v).toLocaleString('da-DK', { minimumFractionDigits: d, maximumFractionDigits: d }); };
export const TYPES = { r: 'Rødvin', w: 'Hvidvin', p: 'Rosé', s: 'Mousserende', o: 'Orange', d: 'Dessertvin', f: 'Hedvin' };
// Typen ud fra butikkens tekst (kategori, navn).
export function typeOf(...txt) {
  const t = fold(txt.filter(Boolean).join(' '));
  if (/\b(portvin|port|porto|sherry|madeira|marsala|hedvin|fortified|vermouth|banyuls|maury|rivesaltes|vin doux natur\w*|pineau des charentes|tawny|lbv|fino|manzanilla|oloroso|amontillado)\b/.test(t)) return 'f';
  if (/\b(champagne|cremant|cava|prosecco|franciacorta|spumante|sekt|mousserende|sparkling|petillant|pet nat|petnat|frizzante|crémant|brut|asti)\b/.test(t)) return 's';
  if (/\b(dessertvin|dessert|sauternes|tokaji|aszu|icewine|eiswein|isvin|beerenauslese|trockenbeerenauslese|passito|vin santo|late harvest|vendange tardive|recioto|sod vin|sodvin)\b/.test(t)) return 'd';
  if (/\b(orange|orangevin|amber|ravfarvet|skin contact|skinkontakt)\b/.test(t)) return 'o';
  if (/\b(rose|rosado|rosato|rosevin)\b/.test(t)) return 'p';
  if (/\b(hvidvin|hvid|white|blanc|bianco|blanco|weisswein|weiss)\b/.test(t)) return 'w';
  if (/\b(rodvin|rod|red|rouge|rosso|tinto|rotwein|amarone|ripasso|valpolicella|barolo|barbaresco|brunello|chianti)\b/.test(t)) return 'r';
  return null;
}
