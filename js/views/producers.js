import { h, kr, empty } from '../ui.js';
import { D, wines } from '../data.js';
import { noPrices } from '../comp.js';
import { fold } from '../lib/norm.js';
export async function render(el) {
  el.dataset.title = 'Producenter';
  const ws = await wines();
  el.append(h('h1', 'Producenter'), h('p.lede', 'Vinhuse, domæner og kooperativer bag vinene i butikkerne. Klik for at se alle deres vine, årgange og priser.'));
  if (!ws.length) { el.append(noPrices()); return; }
  const by = {}; ws.forEach(w => { if (!w.pr) return; const p = by[w.pr] = by[w.pr] || { n: 0, co: {}, min: Infinity }; p.n++; if (w.co) p.co[w.co] = (p.co[w.co] || 0) + 1; p.min = Math.min(p.min, w.p || Infinity); });
  // forbogstav: A–Å; tal og tegn samles under # til sidst
  const ini = n => { const c = fold(n).replace(/^[^a-z0-9]+/, '')[0] || '#'; return /[a-z]/.test(c) ? c.toUpperCase() : '#'; };
  const names = Object.keys(by).sort((a, b) => (ini(a) === '#') - (ini(b) === '#') || fold(a).replace(/^[^a-z0-9]+/, '').localeCompare(fold(b).replace(/^[^a-z0-9]+/, '')));
  const inp = h('input.input', { type: 'search', placeholder: 'Søg producent', style: { maxWidth: '320px' } });
  const letters = [...new Set(names.map(ini))];
  const list = h('div');
  el.append(h('div.toolbar', inp, h('span.muted', names.length + ' producenter')), h('div.letter-nav', letters.map(l => h('a', { href: 'javascript:void 0', onclick: () => document.getElementById('L-' + l)?.scrollIntoView({ behavior: 'smooth' }) }, l))), list);
  const draw = () => {
    const q = fold(inp.value); const L = names.filter(n => !q || fold(n).includes(q));
    const groups = {}; L.forEach(n => (groups[ini(n)] = groups[ini(n)] || []).push(n));
    list.replaceChildren(...Object.entries(groups).map(([l, ns]) => h('div', { id: 'L-' + l, style: { marginBottom: '18px' } }, h('h3', l), h('div.grid.gauto-s', ns.map(n => { const co = (Object.entries(by[n].co).sort((a, b) => b[1] - a[1])[0] || [])[0];
      return h('a.card', { href: '#/producent/' + encodeURIComponent(n), style: { padding: '12px 14px' } }, h('b', n), h('div.small.muted', [`${by[n].n} ${by[n].n === 1 ? 'vin' : 'vine'}`, co ? (D.country[co] || {}).name || co : null, isFinite(by[n].min) ? 'fra ' + kr(by[n].min) + ' kr.' : null].filter(Boolean).join(' · '))); })))));
  };
  inp.oninput = draw; draw();
}
