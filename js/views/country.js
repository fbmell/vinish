import { cellarPlaces } from './map.js';
import { h, empty, typeDot } from '../ui.js';
import { cheapFirst } from '../lib/price.js';
import { D, wines } from '../data.js';
import { worldMap } from '../map.js';
import { wineList, crumbs, likeBtns } from '../comp.js';
import { counts } from './map.js';

export async function render(el, [id]) {
  const co = D.country[id]; if (!co) { el.append(empty('Ukendt land', '')); return; }
  el.dataset.title = co.name;
  const ws = await wines(); const c = counts(ws);
  const mine = ws.filter(w => w.co === id);
  const regs = D.regions.filter(r => r.co === id);
  el.append(crumbs(['#/kort', 'Kort'], co.name),
    h('div', { style: { display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' } }, h('h1', { style: { margin: 0 } }, co.name), likeBtns('regions', 'co:' + id)),
    h('p.lede', co.text));
  el.append(h('div.split', h('div', await worldMap({ focus: id, counts: c, cellar: cellarPlaces(), height: 480, mobileRatio: 1.05 })),
    h('aside.card', h('h3', 'Vigtigste druer'), co.grapes.length ? h('div.chips', co.grapes.filter(g => D.grape[g]).map(g => h('a.chip', { href: '#/drue/' + g }, typeDot(D.grape[g].color), D.grape[g].name))) : h('p.muted', '–'),
      h('div.hr'), h('h3', 'Regioner'), regs.length ? h('div.chips', regs.map(r => h('a.chip' + (r.parent ? '' : '.wine'), { href: '#/region/' + r.id }, r.name))) : h('p.muted', 'Ingen regioner i Vinish endnu.'),
      mine.length ? [h('div.hr'), h('a.btn.sm', { href: '#/vine?co=' + id }, `Se alle ${mine.length} vine →`)] : null)));
  el.append(h('section.section', h('div.section-h', h('h2', 'Regioner')), h('div.grid.gauto', regs.filter(r => !r.parent).map(r => h('a.card', { href: '#/region/' + r.id }, h('h3', r.name), h('p.small.muted', r.text), h('div.chips', r.grapes.filter(g => D.grape[g]).slice(0, 4).map(g => h('span.chip', D.grape[g].name))))))));
  if (mine.length) el.append(h('section.section', h('div.section-h', h('h2', 'Vine fra ' + co.name)), wineList(mine.sort((a, b) => (b.s & 1) - (a.s & 1) || cheapFirst(a, b) || b.ps - a.ps), 15)));
}
