import { h, empty } from '../ui.js';
import { D, wines, load } from '../data.js';
import { wineList, crumbs } from '../comp.js';
export async function render(el, [name]) {
  const ws = (await wines()).filter(w => w.pr === name);
  el.dataset.title = name;
  el.append(crumbs(['#/producenter', 'Producenter'], name), h('h1', name));
  const info = ((await load('producers.json', { producers: {} })).producers || {})[name];
  if (info && info.text) el.append(h('p.lede', info.text));
  if (!ws.length) { el.append(empty('Ingen vine', 'Producenten har ingen vine i butikkerne lige nu.')); return; }
  const cos = [...new Set(ws.map(w => w.co))].map(c => (D.country[c] || {}).name).filter(Boolean);
  const regs = [...new Set(ws.map(w => w.r).filter(Boolean))];
  el.append(h('div.chips', { style: { marginBottom: '18px' } }, cos.map(c => h('span.chip', c)), regs.map(r => h('a.chip.wine', { href: '#/region/' + r }, D.region[r].name))));
  // Grupper efter familie (samme vin, flere årgange)
  const fam = {}; ws.forEach(w => (fam[w.fid] = fam[w.fid] || []).push(w));
  el.append(h('p.muted', `${ws.length} vine fordelt på ${Object.keys(fam).length} cuvéer.`), wineList(ws.sort((a, b) => a.n.localeCompare(b.n, 'da') || (b.y || 0) - (a.y || 0)), 40));
}
