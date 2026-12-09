// Drikkevindue: læs butikkens tekst, eller lav et regelbaseret estimat.
// Bruges af scrape/assemble.mjs (til wines.json) og af siden (egne flasker i kælderen).
import { fold } from './norm.js';

// Butikkens/producentens egen tekst → {from, to} (årstal). Returnerer null, hvis teksten ikke kan tolkes.
export function parseWindow(txt, vintage, now = new Date().getFullYear()) {
  if (!txt) return null;
  const t = fold(txt);
  let m = t.match(/\b(19|20)(\d{2})\s*(?:-|–|til|to|\/)\s*(19|20)(\d{2})\b/);
  if (m) { const a = +(m[1] + m[2]), b = +(m[3] + m[4]); if (b >= a && b - a < 80) return { from: a, to: b }; }
  m = t.match(/(?:nu|now)\s*(?:-|–|og frem til|frem til|til|to)\s*(19|20)(\d{2})/);
  if (m) return { from: now, to: +(m[1] + m[2]) };
  m = t.match(/(?:frem til|indtil|until|op til)\s*(19|20)(\d{2})/);
  if (m) return { from: now, to: +(m[1] + m[2]) };
  m = t.match(/(\d{1,2})\s*(?:-|–|til)\s*(\d{1,2})\s*ar/);
  if (m && vintage) return { from: vintage + +m[1], to: vintage + +m[2], note: 'lagring ' + m[1] + '–' + m[2] + ' år' };
  m = t.match(/(?:lagring|lagringspotentiale|holdbarhed|kan lagres|gemmes)[^0-9]{0,25}(\d{1,2})\s*ar/);
  if (m && vintage) return { from: Math.max(vintage + 1, now), to: vintage + +m[1] };
  if (/drikkeklar|drik nu|klar til at drikke|ready to drink|drikkes nu/.test(t)) return { from: now, to: now + 2, note: 'drikkeklar' };
  return null;
}

const LEVEL = [ // [mønster, faktor, begrundelse, min. år før klar]
  [/\b(grand cru|gran selezione)\b/, 1.15, 'Grand Cru / Gran Selezione', 0],
  [/\b(premier cru|1er cru)\b/, 1.05, 'Premier Cru', 0],
  [/\bgran reserva\b/, 1.15, 'Gran Reserva (lang lagring før salg)', 0],
  [/\breserva\b/, 1.0, 'Reserva', 0],
  [/\briserva\b/, 1.05, 'Riserva', 0],
  [/\bcrianza\b/, 0.75, 'Crianza', 0],
  [/\b(gg|grosses gewachs|grosse lage)\b/, 1.1, 'Grosses Gewächs', 0],
  [/\b(trockenbeerenauslese|tba|beerenauslese|eiswein|icewine)\b/, 1.6, 'Sød prædikatvin – lagrer meget længe', 0],
  [/\bauslese\b/, 1.3, 'Auslese', 0],
  [/\bspatlese\b/, 1.1, 'Spätlese', 0],
  [/\bkabinett\b/, 0.9, 'Kabinett', 0],
  [/\b(barolo|brunello|taurasi)\b/, 1.2, 'Lagringsdygtig appellation', 6],
  [/\b(barbaresco|amarone|hermitage|cote rotie|pauillac|margaux|saint julien|saint estephe|pomerol|chateauneuf)\b/, 1.1, 'Lagringsdygtig appellation', 4],
  [/\b(vin de france|vino da tavola|vino rosso|table wine|house|husets)\b/, 0.6, 'Bordvin', 0],
  [/\b(nouveau|novello)\b/, 0.15, 'Nouveau – drikkes straks', 0],
  [/\b(vintage port|vintage porto)\b/, 2.0, 'Vintage port', 8],
  [/\b(tawny|ruby|lbv|late bottled)\b/, 0.3, 'Port, der er klar ved salg', 0],
  [/\b(fino|manzanilla)\b/, 0.15, 'Fino/manzanilla – drikkes frisk', 0],
];
const TYPE_BASE = { r: [5, 0.25], w: [3, 0.1], p: [1.5, 0], s: [3, 0], o: [4, 0.1], d: [12, 0.1], f: [8, 0] }; // [grundpotentiale år, andel før klar]
function priceFactor(p) { if (!p) return [0.7, 'ukendt pris']; if (p < 80) return [0.4, 'under 80 kr.: typisk en vin til at drikke ung']; if (p < 150) return [0.6, '80–150 kr.']; if (p < 300) return [0.8, '150–300 kr.']; if (p < 600) return [0.95, '300–600 kr.']; return [1.05, 'over 600 kr.: typisk en ambitiøs vin']; }

// w = {type, grapes:[grape-objekter], region: region-objekt, name, price, vintage}
export function estimate(w, now = new Date().getFullYear()) {
  const why = [];
  const type = w.type || 'r';
  const [baseP, readyShare] = TYPE_BASE[type] || TYPE_BASE.r;
  let pot = baseP; why.push(`Grundværdi for ${{ r: 'rødvin', w: 'hvidvin', p: 'rosé', s: 'mousserende', o: 'orange vin', d: 'dessertvin', f: 'hedvin' }[type] || 'vin'}: ${baseP} år`);
  const gs = (w.grapes || []).filter(g => g && g.aging);
  if (gs.length && type !== 'p') { const gmax = Math.max(...gs.map(g => g.aging[1])); const gAvg = gs.reduce((a, g) => a + (g.aging[0] + g.aging[1]) / 2, 0) / gs.length; const v = (gmax + gAvg) / 2; pot = (pot + v) / 2; why.push(`Drue: ${gs.map(g => g.name).join(', ')} (gode eksempler ${gs.map(g => g.aging.join('–')).join(', ')} år)`); }
  if (w.region && w.region.aging && type !== 'p') { const ra = (w.region.aging[0] + w.region.aging[1]) / 2; pot = (pot * 2 + ra) / 3; why.push(`Region: ${w.region.name} (typisk ${w.region.aging.join('–')} år)`); }
  let minReady = 0;
  const t = fold(w.name || '');
  for (const [re, f, txt, mr] of LEVEL) if (re.test(t)) { pot *= f; minReady = Math.max(minReady, mr); why.push(`${txt}: × ${String(f).replace('.', ',')}`); break; }
  const [pf, ptxt] = priceFactor(w.price); pot *= pf; why.push(`Pris ${ptxt}: × ${String(pf).replace('.', ',')}`);
  if (type === 'p') pot = Math.min(Math.max(pot, 2), 4); // rosé: 2–4 år
  if (type === 's' && !w.vintage) pot = Math.min(pot, 3);
  pot = Math.max(1, Math.round(pot));
  if (!w.vintage) {
    why.push('Uden årgang: regnet fra i år');
    return { from: now, to: now + Math.max(1, Math.round(pot / 3)), peak: null, src: 'estimat', why };
  }
  const y = w.vintage;
  const tan = gs.length ? Math.max(...gs.map(g => g.tannin || 3)) : 3;
  const share = type === 'r' ? (tan >= 5 ? 0.35 : tan >= 4 ? 0.3 : 0.2) : readyShare;
  const from = y + Math.max(minReady, Math.round(pot * share), type === 'r' ? 1 : 0);
  const to = y + pot;
  const peak = pot >= 6 ? [y + Math.round(pot * 0.4), y + Math.round(pot * 0.75)] : null;
  return { from, to: Math.max(to, from + 1), peak, src: 'estimat', why };
}

export function status(dw, now = new Date().getFullYear()) {
  if (!dw) return null;
  if (now < dw.from) return { k: 'gem', txt: `Gem til ${dw.from}` };
  if (now > dw.to) return { k: 'over', txt: 'Bør drikkes nu (forbi vinduet)' };
  if (dw.peak && now >= dw.peak[0] && now <= dw.peak[1]) return { k: 'top', txt: 'På sit højeste' };
  if (dw.to - now <= 1) return { k: 'snart', txt: `Drik inden ${dw.to + 1}` };
  return { k: 'klar', txt: 'Klar til at drikke' };
}
