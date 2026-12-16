import { cellarPlaces } from './map.js';
import { h, empty, typeDot } from '../ui.js';
import { cheapFirst } from '../lib/price.js';
import { D, wines } from '../data.js';
import { worldMap } from '../map.js';
import { wineList, crumbs, likeBtns } from '../comp.js';
import { counts } from './map.js';

export async function render(el, [id]) {
  const r = D.region[id]; if (!r) { el.append(empty('Ukendt region', '')); return; }
  el.dataset.title = r.name;
  const ws = await wines(); const c = counts(ws);
  const ids = new Set([id, ...(r.children || [])]);
  const mine = ws.filter(w => ids.has(w.r));
  const co = D.country[r.co]; const parent = D.region[r.parent];
  el.append(crumbs(['#/kort', 'Kort'], co ? ['#/land/' + co.id, co.name] : null, parent ? ['#/region/' + parent.id, parent.name] : null, r.name),
    h('div', { style: { display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' } }, h('h1', { style: { margin: 0 } }, r.name), likeBtns('regions', id)),
    h('p.lede', r.text));
  el.append(h('div.split', h('div', await worldMap({ focus: id, counts: c, cellar: cellarPlaces(), height: 440, mobileRatio: .95 })),
    h('aside.card', h('h3', 'Druer'), h('div.chips', r.grapes.filter(g => D.grape[g]).map(g => h('a.chip', { href: '#/drue/' + g }, typeDot(D.grape[g].color), D.grape[g].name))),
      h('div.hr'), h('div.small', h('b', 'Klima: '), r.climate), h('div.small', { style: { marginTop: '6px' } }, h('b', 'Typisk lagring: '), `${r.aging[0]}–${r.aging[1]} år for de gode vine`),
      r.aliases.length ? h('div.small.muted', { style: { marginTop: '6px' } }, h('b', 'Appellationer og navne: '), r.aliases.join(', ')) : null,
      r.children ? [h('div.hr'), h('h3', 'Underområder'), h('div.chips', r.children.map(x => h('a.chip.wine', { href: '#/region/' + x }, D.region[x].name)))] : null)));
  el.append(h('section.section', h('div.section-h', h('h2', 'Vine fra ' + r.name), mine.length ? h('a', { href: '#/vine?r=' + id }, `Alle ${mine.length} →`) : null),
    mine.length ? wineList(mine.sort((a, b) => (b.s & 1) - (a.s & 1) || cheapFirst(a, b) || b.ps - a.ps), 15) : h('p.muted', 'Ingen vine fra regionen i butikkerne endnu.')));
}
