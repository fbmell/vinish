import { h, empty } from '../ui.js';
import { D, wines, load } from '../data.js';
import { wineList, crumbs } from '../comp.js';
import { fold } from '../lib/norm.js';
export async function render(el, [name]) {
  const ws = (await wines()).filter(w => w.pr === name);
  el.dataset.title = name;
  el.append(crumbs(['#/producenter', 'Producenter'], name), h('h1', name));
  const info = ((await load('producers.json', { producers: {} })).producers || {})[name];
  if (info && info.text) el.append(h('p.lede', info.text));
  if (!ws.length) { el.append(empty('Ingen vine', 'Producenten har ingen vine i butikkerne lige nu.')); return; }
  // Champagne: grower (dyrker selv druerne), kooperativ/grower-familie eller hus (køber druer) – fra champagne-projektets gennemgang
  if (ws.some(w => w.r === 'champagne' || w.c === 's')) {
    const CP = await load('champagne_producenter.json', []); const k = fold(name).replace(/^champagne\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const hit = (CP || []).find(x => { const n = fold(x.producent).replace(/[^a-z0-9]+/g, ' ').trim(); return n && (k.includes(n) || n.includes(k)); });
    if (hit) { const lab = /^grower$/i.test(hit.kategori) ? 'Grower – dyrker selv druerne' : /kooperativ/i.test(hit.kategori) ? 'Grower-familie eller kooperativ' : 'Champagnehus (køber også druer)';
      el.append(h('div.card.flat', { style: { margin: '0 0 18px', padding: '12px 16px' } }, h('b', lab), h('p.small.muted', { style: { margin: '4px 0 0' } }, hit.note))); }
  }
  const cos = [...new Set(ws.map(w => w.co))].map(c => (D.country[c] || {}).name).filter(Boolean);
  const regs = [...new Set(ws.map(w => w.r).filter(Boolean))];
  el.append(h('div.chips', { style: { marginBottom: '18px' } }, cos.map(c => h('span.chip', c)), regs.map(r => h('a.chip.wine', { href: '#/region/' + r }, D.region[r].name))));
  // Grupper efter familie (samme vin, flere årgange)
  const fam = {}; ws.forEach(w => (fam[w.fid] = fam[w.fid] || []).push(w));
  el.append(h('p.muted', `${ws.length} vine fordelt på ${Object.keys(fam).length} cuvéer.`), wineList(ws.sort((a, b) => a.n.localeCompare(b.n, 'da') || (b.y || 0) - (a.y || 0)), 40));
}
