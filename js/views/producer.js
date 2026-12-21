import { h, empty, kr, bottle, typeDot, TYPES } from '../ui.js';
import { price } from '../lib/price.js';
import { D, allWines, load } from '../data.js';
import { wineList, crumbs } from '../comp.js';
import { fold } from '../lib/norm.js';
export async function render(el, [name]) {
  const ws = (await allWines()).filter(w => w.pr === name);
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
  // Pr. cuvée (standard): én række pr. vin med årgangene som knapper – i stedet for 93 rækker med næsten samme navn
  let mode = 'cuv';
  const box = h('div');
  const seg = h('div.seg', [['cuv', 'Pr. cuvée'], ['all', 'Alle vine']].map(([v, t]) => h('button' + (v === mode ? '.on' : ''), { type: 'button', onclick: e => { mode = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); draw(); } }, t)));
  el.append(h('div.toolbar', h('span.muted', `${ws.length} vine fordelt på ${Object.keys(fam).length} cuvéer`), seg), box);
  const unit = w => price(w) / ((w.z || 75) / 75);
  function draw() {
    if (mode === 'all') { box.replaceChildren(wineList([...ws].sort((a, b) => a.n.localeCompare(b.n, 'da') || (b.y || 0) - (a.y || 0)), 40)); return; }
    const groups = Object.values(fam).map(L => L.sort((a, b) => ((b.s & 1) - (a.s & 1)) || (b.y || 0) - (a.y || 0) || (a.z || 75) - (b.z || 75)));
    groups.sort((a, b) => ((b[0].s & 1) - (a[0].s & 1)) || b.length - a.length || a[0].n.localeCompare(b[0].n, 'da'));
    box.replaceChildren(...[h('div.card.cuvlist', groups.map(L => {
      const rep = L[0], inS = L.filter(w => w.s & 1), min = Math.min(...(inS.length ? inS : L).map(w => price(w) || Infinity));
      const sc = Math.max(0, ...L.map(w => w.sc || 0));
      const chips = [...L].sort((a, b) => (b.y || 0) - (a.y || 0) || (a.z || 75) - (b.z || 75)).map(w => h('a.chip.vchip' + (w.s & 1 ? '' : '.out'), { href: '#/vin/' + w.id, title: (w.s & 1 ? '' : 'Udsolgt · ') + (w.sc ? w.sc + ' point' : '') },
        h('b', w.y || 'NV'), w.z && w.z !== 75 ? ' · ' + String(w.z).replace('.', ',') + ' cl' : '', w.p ? ' · ' + kr(price(w)) + ' kr.' : ''));
      return h('div.cuv', h('a.cuv-h', { href: '#/vin/' + rep.id }, bottle(rep.c),
        h('div', h('div.nm', rep.n), h('div.small.muted.mt', typeDot(rep.c), [TYPES[rep.c], rep.r && D.region[rep.r] ? D.region[rep.r].name : null].filter(Boolean).join(' · '), sc ? h('span.chip.gold', { style: { marginLeft: '6px' } }, 'op til ' + sc + ' p') : null)),
        h('div.price', isFinite(min) ? [h('span.tiny.muted', 'fra '), h('b', kr(min) + ' kr.')] : h('span.muted', '–'), h('div.tiny.muted', `${L.length} ${L.length === 1 ? 'udgave' : 'udgaver'}${inS.length < L.length ? ` · ${inS.length} på lager` : ''}`))),
        L.length > 1 ? h('div.chips.vchips', chips) : null);
    }))].filter(x => x != null && x !== false));
  }
  draw();
}
