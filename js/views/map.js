import { h, kr } from '../ui.js';
import { D, wines } from '../data.js';
import { worldMap } from '../map.js';

export function counts(ws) { const c = {}; ws.forEach(w => { c['co:' + w.co] = (c['co:' + w.co] || 0) + 1; if (w.r) c['r:' + w.r] = (c['r:' + w.r] || 0) + 1; }); return c; }
export async function render(el) {
  el.dataset.title = 'Kort';
  const ws = await wines(); const c = counts(ws);
  el.append(h('h1', 'Vinens verden'), h('p.lede', 'Tryk på et land eller en region for at se druer, antal vine og mere. Prikkernes størrelse viser, hvor mange vine Vinish har derfra.'));
  el.append(await worldMap({ counts: c, height: 600, mobileRatio: 1.2, jumps: true }));
  const countries = [...D.countries].sort((a, b) => (c['co:' + b.id] || 0) - (c['co:' + a.id] || 0) || a.name.localeCompare(b.name, 'da'));
  const withW = countries.filter(co => c['co:' + co.id]), without = countries.filter(co => !c['co:' + co.id]);
  el.append(h('section.section', h('div.section-h', h('h2', 'Lande')),
    h('div.colist', withW.map(co => h('a', { href: '#/land/' + co.id }, h('b', co.name), h('span', [kr(c['co:' + co.id]) + ' vine', co.regions.length ? co.regions.length + (co.regions.length === 1 ? ' region' : ' regioner') : null].filter(Boolean).join(' · '))))),
    without.length ? h('p.small.muted', { style: { marginTop: '12px' } }, 'Ingen vine i butikkerne lige nu: ', without.map((co, i) => [i ? ', ' : '', h('a', { href: '#/land/' + co.id }, co.name)]), '.') : null));
}
