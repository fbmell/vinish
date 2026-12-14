import { h, kr, TYPES, structBars, empty } from '../ui.js';
import { price, casePrice } from '../lib/price.js';
import { D, wines, wineName, countryName, regionName } from '../data.js';
import { dwFromRow } from '../comp.js';
import * as store from '../store.js';
export async function render(el) {
  el.dataset.title = 'Sammenlign';
  await wines();
  const S = store.get();
  el.append(h('h1', 'Sammenlign'), h('p.lede', 'Læg op til fire vine eller druer i sammenligningen med knappen "Sammenlign" på deres side.'));
  const items = S.compare.map(r => r.startsWith('w:') ? { k: 'w', o: D.wine[r.slice(2)], r } : { k: 'g', o: D.grape[r.slice(2)], r }).filter(x => x.o);
  const add = h('select.input', { style: { maxWidth: '300px' }, onchange: () => { if (add.value) { store.toggleCompare('g:' + add.value); location.reload(); } } }, h('option', { value: '' }, 'Tilføj en drue …'), [...D.grapes].sort((a, b) => a.name.localeCompare(b.name, 'da')).map(g => h('option', { value: g.id }, g.name)));
  el.append(h('div.toolbar', add, items.length ? h('button.btn.sm', { type: 'button', onclick: () => { S.compare = []; store.save(); location.reload(); } }, 'Ryd') : null));
  if (!items.length) { el.append(empty('Intet at sammenligne', 'Vælg en drue ovenfor, eller tryk "Sammenlign" på en vin.')); return; }
  const grid = h('div.card.vs.scroll-x', { style: { padding: 0 } }); grid.style.setProperty('--n', items.length); // egenskaber med -- skal sættes med setProperty
  const row = (label, f) => { grid.append(h('div.h', label)); items.forEach(it => grid.append(h('div', f(it) ?? '–'))); };
  row('', it => h('div', h('a', { href: (it.k === 'w' ? '#/vin/' : '#/drue/') + it.o.id }, h('b', it.k === 'w' ? wineName(it.o) : it.o.name)), h('div', h('button.btn.sm.ghost', { type: 'button', onclick: () => { store.toggleCompare(it.r); location.reload(); } }, 'Fjern'))));
  if (items.some(i => i.k === 'w')) {
    row('Pris pr. fl.', it => it.k === 'w' ? kr(price(it.o)) + ' kr.' + (casePrice(it.o) ? ` v/ ${it.o.pq} fl. (1 fl. ${kr(it.o.p)} kr.)` : '') : null); row('Type', it => it.k === 'w' ? TYPES[it.o.c] : (it.o.color === 'r' ? 'Rød drue' : 'Hvid drue'));
    row('Land / region', it => it.k === 'w' ? [countryName(it.o.co), regionName(it.o.r)].filter(Boolean).join(', ') : null);
    row('Druer', it => it.k === 'w' ? it.o.g.map(g => (D.grape[g] || {}).name).join(', ') : it.o.name);
    row('Kritikerscore', it => it.k === 'w' && it.o.sc ? it.o.sc + ' p' : null);
    row('Drikkevindue', it => { const d = it.k === 'w' ? dwFromRow(it.o) : null; return d ? `${d.from}–${d.to}${d.src === 'estimat' ? ' (est.)' : ''}` : null; });
  }
  const gOf = it => it.k === 'g' ? it.o : D.grape[(it.o.g || [])[0]];
  row('Struktur', it => gOf(it) ? structBars(gOf(it)) : null);
  row('Aromaer', it => gOf(it) ? gOf(it).aromas.join(', ') : null);
  row('Mad', it => gOf(it) ? gOf(it).food.join(', ') : null);
  row('Lagring', it => gOf(it) ? `${gOf(it).aging[0]}–${gOf(it).aging[1]} år` : null);
  el.append(grid, items.some(i => i.k === 'w') ? h('p.tiny.muted', 'For vine vises struktur, aromaer og mad for vinens første drue.') : null);
}
