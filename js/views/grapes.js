import { h } from '../ui.js';
import { styleMap } from '../stylemap.js';
import { D, wines } from '../data.js';
import { grapeCard } from '../comp.js';
import { setQuery } from '../nav.js';
import { fold } from '../lib/norm.js';

export async function render(el, args, q) {
  el.dataset.title = 'Druer';
  const ws = await wines();
  const cnt = {}; ws.forEach(w => w.g.forEach(g => cnt[g] = (cnt[g] || 0) + 1));
  const st = { c: q.c || '', s: q.s || 'vine', t: q.t || '' }; // første gang: flest vine øverst
  el.append(h('h1', 'Druer'), h('p.lede', `${D.grapes.length} vindruer med smag, struktur og slægtskab. Forældre og oprindelse kommer fra VIVC (Vitis International Variety Catalogue), som bygger på DNA-analyser. Stilkortet viser, hvor druerne ligger i krop og friskhed – tryk på en drue for at se mere.`));
  const chart = h('div.card', { style: { marginTop: '18px' } });
  const list = h('div.grid.gauto', { style: { marginTop: '18px' } });
  const search = h('input.input', { type: 'search', placeholder: 'Søg drue eller synonym (fx Shiraz, Garnacha)', value: st.t, style: { maxWidth: '320px' } });
  const seg = (key, opts) => h('div.seg', opts.map(([v, t]) => h('button' + (st[key] === v ? '.on' : ''), { type: 'button', onclick: e => { st[key] = v; e.target.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); draw(); } }, t)));
  el.append(h('div.toolbar', { style: { marginTop: '20px' } }, search, h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, seg('c', [['', 'Alle'], ['r', 'Røde'], ['w', 'Hvide']]), seg('s', [['vine', 'Flest vine'], ['navn', 'A–Å'], ['krop', 'Krop'], ['syre', 'Syre'], ['tannin', 'Tannin']]))), chart, list);
  search.addEventListener('input', () => { st.t = search.value; draw(); });
  function draw() {
    setQuery({ c: st.c, s: st.s === 'vine' ? '' : st.s, t: st.t });
    const t = fold(st.t);
    let gs = D.grapes.filter(g => (!st.c || g.color === st.c) && (!t || fold(g.name + ' ' + g.syn.join(' ')).includes(t)));
    const key = { krop: 'body', syre: 'acid', tannin: 'tannin' }[st.s];
    gs.sort(st.s === 'vine' ? (a, b) => (cnt[b.id] || 0) - (cnt[a.id] || 0) || a.name.localeCompare(b.name, 'da') : key ? (a, b) => b[key] - a[key] || a.name.localeCompare(b.name, 'da') : (a, b) => a.name.localeCompare(b.name, 'da'));
    list.replaceChildren(...[...gs.map(g => grapeCard(g, cnt[g.id] ? h('div.small.muted', { style: { marginTop: '10px' } }, cnt[g.id] + ' vine i butikkerne') : null))].filter(x => x != null && x !== false));
    const all = D.grapes.filter(g => !st.c || g.color === st.c), hits = t ? new Set(gs.map(g => g.id)) : null;
    if (!sm) { sm = styleMap({ grapes: all, hits, cnt }); chart.replaceChildren(sm); } else sm.update({ grapes: all, hits });
  }
  let sm = null;
  draw();
}
