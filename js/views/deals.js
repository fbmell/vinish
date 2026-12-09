import { h, kr, empty, TYPES } from '../ui.js';
import { D, wines, deals } from '../data.js';
import { wineRow, noPrices } from '../comp.js';
export async function render(el) {
  el.dataset.title = 'Tilbud';
  const ws = await wines(); const dl = ws.length ? await deals() : [];
  el.append(h('h1', 'Virkelig gode tilbud lige nu'), h('p.lede', 'Vine, der lige nu er mindst 15 % (og mindst 20 kr.) billigere end butikkens egen normalpris og samtidig mindst 5 % billigere end den laveste normalpris i alle butikkerne. Normalpris = medianen af de priser, Vinish har set de seneste 90 dage. Samme regel som i Flasker – "før-priser" tæller ikke.'));
  if (!ws.length) { el.append(noPrices()); return; }
  if (!dl.length) { el.append(empty('Ingen virkelig gode tilbud lige nu', D.meta && D.meta.runs < 3 ? 'Vinish skal først have set priserne et par gange, før den kan kende en normalpris. Tilbuddene dukker op efter de næste opdateringer.' : 'Kig igen efter næste opdatering.')); return; }
  const types = [...new Set(dl.map(d => (D.wine[d.id] || {}).c).filter(Boolean))];
  let t = '';
  const list = h('div');
  const seg = h('div.seg', [['', 'Alle'], ...types.map(x => [x, TYPES[x]])].map(([v, txt]) => h('button' + (v === t ? '.on' : ''), { type: 'button', onclick: e => { t = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); draw(); } }, txt)));
  el.append(h('div.toolbar', h('span.muted', dl.length + ' tilbud'), seg), list);
  function draw() {
    const box = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    dl.filter(d => D.wine[d.id] && (!t || D.wine[d.id].c === t)).forEach(d => box.append(wineRow(D.wine[d.id], { price: h('div', h('s', kr(d.normal_best) + ' kr.'), h('b', kr(d.p) + ' kr.'), h('div.tiny.save', `−${Math.round(d.pct)} % · ${(D.shop[d.s] || {}).name || d.s}`), d.until ? h('div.tiny.muted', 'til ' + d.until) : null) })));
    list.replaceChildren(box);
  }
  draw();
}
