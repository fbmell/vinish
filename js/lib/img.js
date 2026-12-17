// Produktbilleder (fra butikkerne – Vinish kopierer dem ikke). Ren kode uden DOM: bruges af scrape/assemble.mjs (vælger ét billede pr.
// vin til data/img.json) og af siden (vinsiden og de små billeder i vinlisterne).
// Butikker med rene flaskefotos på hvid baggrund først.
export const IMG_PREF = ['philipson', 'ks', 'hjhansen', 'theis', 'laudrup', 'supervin', 'vinoble', 'juuls', 'jyskvin', 'meny', 'vildmedvin', 'uhrskov', 'loegismose', 'osterbro', 'lieudit', 'vininvestoren', 'growerchampagne', 'andrupvin', 'megavin', 'vinmedmere', 'lbv', 'vinimondo', 'vinhuset', 'vinstorm', 'vinstunder', 'bichel', 'nemlig', 'foetex', 'bilkatogo'];
const rank = s => { const i = IMG_PREF.indexOf(s); return i < 0 ? 99 : i; };
// billedadresserne for en vins tilbud, bedste først (på lager først, så butiksrækkefølgen)
export const imgUrls = offers => [...new Set((offers || []).filter(o => o.im).sort((a, b) => ((b.st || 0) - (a.st || 0)) || rank(a.s) - rank(b.s)).map(o => o.im))];
// bed butikkens billedserver om en passende størrelse (bredde i px); ukendte servere får adressen uændret
export function sized(u, w = 480) {
  if (!u) return u;
  if (/cdn\.shopify\.com|\/cdn\/shop\//.test(u)) return u.replace(/([?&])width=\d+/i, '$1').replace(/[?&]$/, '') + (u.includes('?') ? '&' : '?') + 'width=' + w;
  if (/getimage\.ashx/i.test(u)) return u.replace(/([?&])Width=\d+/i, '$1Width=' + Math.round(w * 0.75)).replace(/([?&])Height=\d+/i, '$1Height=' + Math.round(w * 1.5));
  if (/\/wp-content\/uploads\/.*-\d+x\d+\.(jpe?g|png|webp)$/i.test(u) || w > 200) return u;
  return u;
}
