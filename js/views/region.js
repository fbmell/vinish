import { h, empty, typeDot } from '../ui.js';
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
  // fakta først (druer, klima, underområder), så kortet i fuld bredde
  el.append(h('div.card.facts',
    h('div', h('h3', 'Druer'), h('div.chips', r.grapes.filter(g => D.grape[g]).map(g => h('a.chip', { href: '#/drue/' + g }, typeDot(D.grape[g].color), D.grape[g].name)))),
    h('div', h('h3', 'Klima og lagring'), h('div.small', h('b', 'Klima: '), r.climate), h('div.small', { style: { marginTop: '4px' } }, h('b', 'Typisk lagring: '), `${r.aging[0]}–${r.aging[1]} år for de gode vine`),
      mine.length ? h('div.small', { style: { marginTop: '4px' } }, h('b', 'I butikkerne: '), h('a', { href: '#/vine?r=' + id }, `${mine.length} vine →`)) : null),
    r.children ? h('div', h('h3', 'Underområder'), h('div.chips', r.children.map(x => h('a.chip.wine', { href: '#/region/' + x }, D.region[x].name))))
      : parent ? h('div', h('h3', 'Del af'), h('div.chips', h('a.chip.wine', { href: '#/region/' + parent.id }, parent.name))) : null,
    r.aliases.length ? h('div.small.muted.facts-wide', h('b', 'Appellationer og navne: '), r.aliases.join(', ')) : null));
  el.append(h('section.section.mapsec', await worldMap({ focus: id, counts: c, height: 520, mobileRatio: 1.1 })));
  el.append(h('section.section', h('div.section-h', h('h2', 'Vine fra ' + r.name), mine.length ? h('a', { href: '#/vine?r=' + id }, `Alle ${mine.length} →`) : null),
    mine.length ? wineList(mine.sort((a, b) => (b.s & 1) - (a.s & 1) || b.ps - a.ps), 15) : h('p.muted', 'Ingen vine fra regionen i butikkerne endnu.')));
}
