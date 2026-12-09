import { h, kr } from '../ui.js';
import { D, wines } from '../data.js';
import { worldMap } from '../map.js';

export function counts(ws) { const c = {}; ws.forEach(w => { c['co:' + w.co] = (c['co:' + w.co] || 0) + 1; if (w.r) c['r:' + w.r] = (c['r:' + w.r] || 0) + 1; }); return c; }
export async function render(el) {
  el.dataset.title = 'Kort';
  const ws = await wines(); const c = counts(ws);
  el.append(h('h1', 'Vinens verden'), h('p.lede', 'Klik på et land eller en region. Zoom ind for at se regionernes navne. Prikkernes størrelse viser, hvor mange vine Vinish har fra regionen.'));
  el.append(await worldMap({ counts: c, height: 600 }));
  const countries = [...D.countries].sort((a, b) => (c['co:' + b.id] || 0) - (c['co:' + a.id] || 0) || a.name.localeCompare(b.name, 'da'));
  el.append(h('section.section', h('div.section-h', h('h2', 'Lande')), h('div.grid.gauto-s', countries.map(co => h('a.card', { href: '#/land/' + co.id },
    h('h3', { style: { marginBottom: '4px' } }, co.name), h('div.small.muted', [co.regions.length ? co.regions.length + ' regioner' : null, c['co:' + co.id] ? kr(c['co:' + co.id]) + ' vine' : null].filter(Boolean).join(' · ') || ' '))))));
}
