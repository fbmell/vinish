// Temasider (#/tema/<id>): sæsonens spørgsmål – bobler til nytår, vin til julemaden, vingaver efter budget. Alt udvælges af
// butikkernes egne data: på lager, kassepris, tilbud, "God pris" (gp), justeret kritikerscore og merpoint.
import { h, kr } from '../ui.js';
import { price, pricey } from '../lib/price.js';
import { D, wines } from '../data.js';
import { wineList, crumbs, noPrices } from '../comp.js';
import { fold } from '../lib/norm.js';

const std = w => w.z >= 70 && w.z <= 80;
const has = (w, ...g) => g.some(x => w.g.includes(x));
const nm = (w, re) => re.test(fold(w.pr + ' ' + w.n));
// "værdi": tilbud, god pris, point for pengene, kritikerscore og hvor mange butikker der har den
const val = w => (w.dl ? w.dl / 8 : 0) + (w.gp === 1 ? 2 : 0) + (w.mp ?? 0) * 0.6 + (((w.sa ?? w.sc) || 88) - 88) * 0.35 + Math.min(w.ps || 1, 4) * 0.3 + (w.s & 2 ? 0.8 : 0);
const byVal = (a, b) => val(b) - val(a);
// højst to vine pr. producent i en liste
const spread = (L, per = 2) => { const n = {}, f = new Set(); return L.filter(w => { if (f.has(w.fid)) return false; f.add(w.fid); return (n[w.pr] = (n[w.pr] || 0) + 1) <= per; }); }; // og kun én årgang/størrelse af samme vin

export const THEMES = {
  nytaar: {
    title: 'Bobler til nytår', emoji: '🥂', season: [11, 12, 1], short: 'Champagne under 300 kr., på tilbud og mest for pengene – plus gode bobler under 150 kr.',
    lede: 'Champagne og andre bobler fra de danske netbutikker – sorteret efter tilbud, god pris og kritikerpoint for pengene. Alle priser er kassepris (flaskepris ved køb af højst 12 fl.).',
    sections: [
      ['Champagne under 300 kr.', 'Rigtig champagne til prisen – de bedste køb først.', w => w.c === 's' && w.r === 'champagne' && std(w) && price(w) <= 300],
      ['Champagne på tilbud', 'Butikkernes egne tilbud og virkelig gode tilbud lige nu.', w => w.c === 's' && w.r === 'champagne' && (w.dl || w.s & 2) && !pricey(w), (a, b) => (b.dl || 0) - (a.dl || 0) || byVal(a, b)],
      ['Mest champagne for pengene', 'Højest kritikerscore i forhold til prisen (mindst to internationale kritikere).', w => w.c === 's' && w.r === 'champagne' && w.mp != null && w.sn >= 2 && !pricey(w), (a, b) => b.mp - a.mp],
      ['Gode bobler under 150 kr.', 'Crémant, cava, franciacorta og andre bobler, der ikke er champagne.', w => w.c === 's' && w.r !== 'champagne' && std(w) && price(w) <= 150 && !w.o.includes('alkfri')],
      ['Magnum til festen', 'Stor flaske til mange gæster – og den holder boblerne bedre.', w => w.c === 's' && w.z >= 140 && w.z <= 160 && price(w) <= 2000],
      ['Bobler uden alkohol', 'Til chaufføren, børnene og alle andre.', w => w.c === 's' && w.o.includes('alkfri')],
    ],
  },
  julemad: {
    title: 'Vin til julemaden', emoji: '🎄', season: [11, 12], short: 'Til flæskesteg og and, julefrokosten, risalamande og ostebordet.',
    lede: 'Flæskesteg og and med rødkål vil have en rødvin med frugt og syre; sild og laks en frisk hvidvin; risalamande en vin, der er mindst lige så sød som desserten.',
    sections: [
      ['Til flæskesteg, and og rødkål', 'Frugt og syre: pinot noir, Bourgogne, Bordeaux, Ripasso og Amarone.', w => w.c === 'r' && std(w) && price(w) >= 80 && price(w) <= 400 && (has(w, 'pinot-noir', 'merlot', 'cabernet-sauvignon', 'nebbiolo', 'primitivo', 'gamay') || nm(w, /\b(ripasso|amarone)\b/))],
      ['Til julefrokosten', 'Sild, laks, rejer og tarteletter: riesling, grüner veltliner, chablis og sauvignon blanc.', w => w.c === 'w' && std(w) && price(w) <= 250 && (has(w, 'riesling', 'gruner-veltliner', 'sauvignon-blanc') || (has(w, 'chardonnay') && w.r === 'bourgogne'))],
      ['Til risalamande', 'Sødt og friskt: moscato d\'Asti, sauternes og tokaji.', w => (std(w) || w.z === 37.5 || w.z === 50) && (w.c === 'd' || (w.c === 's' && has(w, 'muscat'))) && w.r !== 'douro' && !nm(w, /\b(port|porto|vintage port)\b/) && price(w) <= 350],
      ['Til ostebordet og kaffen', 'Portvin og andre hedvine.', w => w.c === 'f' && price(w) <= 400],
    ],
  },
  gaver: {
    title: 'Vingaver efter budget', emoji: '🎁', season: [11, 12], short: 'Vine, der imponerer til prisen – fra under 150 kr. til 1.000 kr.',
    lede: 'Vine, der imponerer til prisen: høj kritikerscore i forhold til prisen, gerne på tilbud, og højst to fra samme producent pr. prisklasse.',
    sections: [
      ['Under 150 kr.', 'Små gaver, der smager af mere.', w => gift(w) && price(w) <= 150],
      ['150–300 kr.', 'Værtindegaven og julegaven til kollegaen.', w => gift(w) && price(w) > 150 && price(w) <= 300],
      ['300–600 kr.', 'Den store gave.', w => gift(w) && price(w) > 300 && price(w) <= 600],
      ['600–1.000 kr.', 'Til den, der har alt.', w => gift(w) && price(w) > 600 && price(w) <= 1000],
      ['Stor flaske', 'En magnum gør altid indtryk.', w => w.s & 1 && w.z >= 140 && w.z <= 160 && ['r', 'w', 's'].includes(w.c) && (w.sc || w.mp != null) && price(w) <= 1500],
    ],
  },
};
// gaveegnet: på lager, almindelig flaske, en kritiker har talt (eller god pris), ikke alkoholfri
const gift = w => std(w) && ['r', 'w', 's', 'f', 'd'].includes(w.c) && !w.o.includes('alkfri') && ((w.sa ?? w.sc ?? 0) >= 90 || (w.mp ?? -9) > 0);

export async function render(el, [id]) {
  const ws = await wines();
  const T = THEMES[id];
  if (!T) { // oversigt
    el.dataset.title = 'Temaer';
    el.append(h('h1', 'Temaer'), h('p.lede', 'Sæsonens spørgsmål – besvaret med vinene fra butikkerne.'), themeCards());
    return;
  }
  el.dataset.title = T.title;
  el.append(crumbs(['#/tema', 'Temaer'], T.title), h('h1', T.emoji + ' ' + T.title), h('p.lede', T.lede));
  if (!ws.length) { el.append(noPrices()); return; }
  const live = ws.filter(w => w.s & 1);
  const nav = h('div.chips', { style: { margin: '4px 0 8px' } });
  el.append(nav);
  T.sections.forEach(([title, sub, f, sort], i) => {
    const L = spread(live.filter(f).sort(sort || byVal));
    if (!L.length) return;
    const aid = 'sek' + i;
    nav.append(h('a.chip', { href: 'javascript:void 0', onclick: () => document.getElementById(aid).scrollIntoView({ behavior: 'smooth', block: 'start' }) }, title));
    el.append(h('section.section', { id: aid }, h('div.section-h', h('h2', title), h('span.muted.small', L.length + ' vine')), h('p.small.muted', { style: { marginTop: '-6px' } }, sub), wineList(L, 8)));
  });
  el.append(h('div.section', h('p.small.muted', 'Andre temaer: ', Object.entries(THEMES).filter(([k]) => k !== id).map(([k, t], i) => [i ? ' · ' : '', h('a', { href: '#/tema/' + k }, t.title)]))));
}
// kort til forsiden og oversigten – i sæsonen (måned) først
export function themeCards(onlySeason) {
  const m = new Date().getMonth() + 1;
  const L = Object.entries(THEMES).filter(([, t]) => !onlySeason || t.season.includes(m));
  if (!L.length) return null;
  return h('div.grid.g3', L.map(([k, t]) => h('a.card.theme-card', { href: '#/tema/' + k }, h('div.theme-emoji', t.emoji), h('h3', { style: { margin: '6px 0 4px' } }, t.title), h('p.muted.small', { style: { margin: 0 } }, t.short))));
}
