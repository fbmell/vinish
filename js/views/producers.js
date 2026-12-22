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
  // to måder at bladre på: de største producenter først (standard) eller alfabetisk med bogstavsnavigation
  let mode = 'n';
  const seg = h('div.seg', [['n', 'Flest vine'], ['az', 'A–Å']].map(([v, t]) => h('button' + (v === mode ? '.on' : ''), { type: 'button', onclick: e => { mode = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); nav.hidden = mode !== 'az'; draw(); } }, t)));
  const nav = h('div.letter-nav', { hidden: true }, letters.map(l => h('a', { href: 'javascript:void 0', onclick: () => document.getElementById('L-' + l)?.scrollIntoView({ behavior: 'smooth' }) }, l)));
  el.append(h('div.toolbar', inp, seg, h('span.muted', names.length.toLocaleString('da-DK') + ' producenter')), nav, list);
  const row = n => { const co = (Object.entries(by[n].co).sort((a, b) => b[1] - a[1])[0] || [])[0];
    return h('a.prow', { href: '#/producent/' + encodeURIComponent(n) }, h('b', n), h('span.small.muted', [`${by[n].n} ${by[n].n === 1 ? 'vin' : 'vine'}`, co ? (D.country[co] || {}).name || co : null, isFinite(by[n].min) ? 'fra ' + kr(by[n].min) + ' kr.' : null].filter(Boolean).join(' · '))); };
  let shownN = 60;
  const draw = () => {
    const q = fold(inp.value); const L = names.filter(n => !q || fold(n).includes(q));
    if (mode === 'n') {
      const S = [...L].sort((a, b) => by[b].n - by[a].n || a.localeCompare(b, 'da'));
      const more = S.length > shownN ? h('button.btn', { type: 'button', style: { margin: '14px auto', display: 'flex' }, onclick: () => { shownN += 120; draw(); } }, `Vis flere (${S.length - shownN} til)`) : null;
      list.replaceChildren(h('div.card.plist', S.slice(0, shownN).map(row)), more); return;
    }
    const groups = {}; L.forEach(n => (groups[ini(n)] = groups[ini(n)] || []).push(n));
    list.replaceChildren(...Object.entries(groups).map(([l, ns]) => h('div', { id: 'L-' + l, style: { marginBottom: '18px' } }, h('h3', l), h('div.card.plist', ns.map(row)))));
  };
  inp.oninput = () => { shownN = 60; draw(); }; draw();
}
