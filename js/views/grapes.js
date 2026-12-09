import { h, svgEl, structBars, typeDot } from '../ui.js';
import { D, wines } from '../data.js';
import { grapeCard } from '../comp.js';
import { setQuery } from '../app.js';
import { fold } from '../lib/norm.js';

export async function render(el, args, q) {
  el.dataset.title = 'Druer';
  const ws = await wines();
  const cnt = {}; ws.forEach(w => w.g.forEach(g => cnt[g] = (cnt[g] || 0) + 1));
  const st = { c: q.c || '', s: q.s || 'navn', t: q.t || '' };
  el.append(h('h1', 'Druer'), h('p.lede', `${D.grapes.length} vindruer med smag, struktur og slægtskab. Forældre og oprindelse kommer fra VIVC (Vitis International Variety Catalogue), som bygger på DNA-analyser. Peg på en prik i stilkortet for at se druen.`));
  const chart = h('div.card', { style: { marginTop: '18px' } });
  const list = h('div.grid.gauto', { style: { marginTop: '18px' } });
  const search = h('input.input', { type: 'search', placeholder: 'Søg drue eller synonym (fx Shiraz, Garnacha)', value: st.t, style: { maxWidth: '320px' } });
  const seg = (key, opts) => h('div.seg', opts.map(([v, t]) => h('button' + (st[key] === v ? '.on' : ''), { type: 'button', onclick: e => { st[key] = v; e.target.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); draw(); } }, t)));
  el.append(h('div.toolbar', { style: { marginTop: '20px' } }, search, h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, seg('c', [['', 'Alle'], ['r', 'Røde'], ['w', 'Hvide']]), seg('s', [['navn', 'A–Å'], ['vine', 'Flest vine'], ['krop', 'Krop'], ['syre', 'Syre'], ['tannin', 'Tannin']]))), chart, list);
  search.addEventListener('input', () => { st.t = search.value; draw(); });
  function draw() {
    setQuery({ c: st.c, s: st.s === 'navn' ? '' : st.s, t: st.t });
    const t = fold(st.t);
    let gs = D.grapes.filter(g => (!st.c || g.color === st.c) && (!t || fold(g.name + ' ' + g.syn.join(' ')).includes(t)));
    const key = { krop: 'body', syre: 'acid', tannin: 'tannin' }[st.s];
    gs.sort(st.s === 'vine' ? (a, b) => (cnt[b.id] || 0) - (cnt[a.id] || 0) || a.name.localeCompare(b.name, 'da') : key ? (a, b) => b[key] - a[key] || a.name.localeCompare(b.name, 'da') : (a, b) => a.name.localeCompare(b.name, 'da'));
    list.replaceChildren(...gs.map(g => grapeCard(g, cnt[g.id] ? h('div.small.muted', { style: { marginTop: '10px' } }, cnt[g.id] + ' vine i butikkerne') : null)));
    chart.replaceChildren(styleMap(gs));
  }
  draw();
}
// Stilkort: syre (x) mod krop (y), tannin = størrelse. Prikker spredes lidt, så de ikke dækker hinanden.
function styleMap(gs) {
  const W = 900, H = 380, m = { l: 46, r: 16, t: 16, b: 40 };
  const X = v => m.l + (v - 0.5) / 5 * (W - m.l - m.r), Y = v => H - m.b - (v - 0.5) / 5 * (H - m.t - m.b);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, style: 'width:100%;height:auto;display:block', role: 'img', 'aria-label': 'Druerne efter syre og krop' });
  for (let i = 1; i <= 5; i++) { svg.append(svgEl('line', { x1: X(i), x2: X(i), y1: m.t, y2: H - m.b, stroke: 'var(--line)' }), svgEl('line', { x1: m.l, x2: W - m.r, y1: Y(i), y2: Y(i), stroke: 'var(--line)' })); }
  svg.append(svgEl('text', { x: (W + m.l) / 2, y: H - 8, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 }, 'Syre →'), svgEl('text', { x: 14, y: (H - m.b + m.t) / 2, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13, transform: `rotate(-90 14 ${(H - m.b + m.t) / 2})` }, 'Krop →'));
  [['Let og frisk', X(4.9), Y(1), 'end'], ['Fyldig og blød', X(1.1), Y(5.2), 'start'], ['Fyldig og frisk', X(4.9), Y(5.2), 'end']].forEach(([t, x, y, a]) => svg.append(svgEl('text', { x, y, 'text-anchor': a, fill: 'var(--faint)', 'font-size': 12, 'font-style': 'italic' }, t)));
  const seen = {};
  const tip = svgEl('text', { 'font-size': 13, 'font-weight': 600, fill: 'var(--ink)', 'paint-order': 'stroke', stroke: 'var(--panel)', 'stroke-width': 4, 'pointer-events': 'none' });
  gs.forEach(g => {
    const k = g.acid + ',' + g.body; const n = seen[k] = (seen[k] || 0) + 1;
    const ang = n * 2.4, rad = n > 1 ? 9 + n * 2.2 : 0;
    const cx = X(g.acid) + Math.cos(ang) * rad, cy = Y(g.body) + Math.sin(ang) * rad;
    const a = svgEl('a', { href: '#/drue/' + g.id },
      svgEl('circle', { cx, cy, r: 4 + (g.tannin || 1) * 1.3, fill: g.color === 'r' ? 'var(--t-r)' : 'var(--t-w)', 'fill-opacity': .85, stroke: 'var(--panel)', 'stroke-width': 1.5 }, svgEl('title', {}, `${g.name} – krop ${g.body}, syre ${g.acid}${g.color === 'r' ? ', tannin ' + g.tannin : ''}`)));
    a.addEventListener('pointerenter', () => { tip.textContent = g.name; tip.setAttribute('x', cx + 10); tip.setAttribute('y', cy - 8); });
    a.addEventListener('pointerleave', () => { tip.textContent = ''; });
    svg.append(a);
  });
  svg.append(tip);
  return h('div', h('div.section-h', h('h3', { style: { margin: 0 } }, 'Stilkort'), h('div.legend', h('span', h('i.dot.t-r'), 'Rød'), h('span', h('i.dot.t-w'), 'Hvid'), h('span', 'Større prik = mere tannin'))), svg);
}
