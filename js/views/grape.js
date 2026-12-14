import { h, svgEl, structBars, typeDot, empty } from '../ui.js';
import { cheapFirst } from '../lib/price.js';
import { D, wines } from '../data.js';
import { wineList, crumbs, likeBtns, grapeCard } from '../comp.js';
import * as store from '../store.js';

export async function render(el, [id]) {
  const g = D.grape[id];
  if (!g) { el.append(empty('Ukendt drue', 'Druen findes ikke i Vinish.')); return; }
  el.dataset.title = g.name;
  const ws = (await wines()).filter(w => w.g.includes(id));
  const regs = D.regions.filter(r => r.grapes.includes(id));
  el.append(crumbs(['#/druer', 'Druer'], g.name));
  el.append(h('div.split',
    h('div',
      h('div', { style: { display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' } }, typeDot(g.color), h('h1', { style: { margin: 0 } }, g.name), likeBtns('grapes', id)),
      g.syn.length ? h('p.muted', 'Også kaldt ' + g.syn.join(', ')) : null,
      h('p.lede', g.text),
      h('h3', 'Typisk smag'), h('div.aroma-cloud', g.aromas.map(a => h('span', a))),
      h('h3', { style: { marginTop: '22px' } }, 'Passer til'), h('div.chips', g.food.map(f => h('span.chip', f))),
      h('div.section', h('div.section-h', h('h2', 'Slægtskab')), tree(g), pedigreeText(g)),
      g.siblings ? h('div.section', h('h3', 'Halvsøskende'), h('p.muted.small', 'Druer, der deler en kendt forælder med ' + g.name + ' (ifølge VIVC).'), h('div.chips', g.siblings.map(s => h('a.chip', { href: '#/drue/' + s }, D.grape[s].name)))) : null,
      h('div.section', h('div.section-h', h('h2', 'Ligner i stil')), h('p.muted.small', 'Beregnet ud fra krop, syre, tannin og fælles aromaer. Kan du lide ' + g.name + ', så prøv:'),
        h('div.grid.gauto.hscroll', g.similar.slice(0, 6).map(([sid, s]) => grapeCard(D.grape[sid], h('div.small.muted', { style: { marginTop: '10px' } }, 'Lighed ', h('span.sim-meter', h('i', { style: { width: Math.round(s * 100) + '%' } })), ' ', Math.round(s * 100) + ' %'))))),
      h('div.section', h('div.section-h', h('h2', `Vine med ${g.name}`), ws.length ? h('a', { href: '#/vine?g=' + id }, `Alle ${ws.length} →`) : null),
        ws.length ? wineList(ws.sort((a, b) => (b.s & 1) - (a.s & 1) || cheapFirst(a, b) || b.ps - a.ps), 12) : h('p.muted', 'Ingen vine med druen i butikkerne endnu.'))),
    h('aside', { class: 'card', style: { position: 'sticky', top: '80px' } },
      h('h3', 'Struktur'), structBars(g),
      h('div.hr'), h('div.small', h('b', 'Lagring: '), `gode eksempler ${g.aging[0]}–${g.aging[1]} år`),
      h('div.small', { style: { marginTop: '6px' } }, h('b', 'Oprindelse: '), g.origin + (g.vivc && g.vivc.origin && !g.origin.includes(g.vivc.origin) ? ` (VIVC: ${g.vivc.origin})` : '')),
      g.vivc ? h('div.small', { style: { marginTop: '6px' } }, h('b', 'VIVC: '), h('a', { href: `https://www.vivc.de/index.php?r=passport%2Fview&id=${g.vivc.id}`, target: '_blank', rel: 'noopener' }, `${g.vivc.prime} (nr. ${g.vivc.id})`), g.vivc.synonyms ? ` · ${g.vivc.synonyms} synonymer` : '') : null,
      g.wiki_da || g.wiki_en ? h('div.small', { style: { marginTop: '6px' } }, h('b', 'Wikipedia: '), g.wiki_da ? h('a', { href: g.wiki_da, target: '_blank', rel: 'noopener' }, 'dansk') : null, g.wiki_da && g.wiki_en ? ' · ' : '', g.wiki_en ? h('a', { href: g.wiki_en, target: '_blank', rel: 'noopener' }, 'engelsk') : null) : null,
      regs.length ? [h('div.hr'), h('h3', 'Regioner'), h('div.chips', regs.map(r => h('a.chip', { href: '#/region/' + r.id }, r.name)))] : null,
      h('div.hr'), h('button.btn.sm', { type: 'button', onclick: () => { store.toggleCompare('g:' + id); location.hash = '#/sammenlign'; } }, 'Sammenlign med en anden drue'))));
}
function pedigreeText(g) {
  if (!g.vivc) return null;
  const p = g.parents;
  if (!p) return h('p.small.muted', g.parents_note || `VIVC angiver ingen kendte forældre for ${g.name}.`);
  const how = g.vivc.pedigree === 'dna' ? 'bekræftet med DNA-markører' : 'som angivet af forædleren/litteraturen';
  return h('p.small.muted', `Ifølge VIVC er ${g.name} en krydsning af ${p.map(x => x.name).join(' og ')} (${how})${g.vivc.year ? ', krydset ' + g.vivc.year : ''}. "Ukendt" betyder, at den ene forælder ikke er fundet.`);
}
// Slægtstræ: bedsteforældre → forældre → druen → afkom
function tree(g) {
  const bw = 150, bh = 40;
  const rows = [];
  const gp = (g.parents || []).map(p => (p.parents || []).length ? p.parents : []);
  const hasGP = gp.some(x => x.length);
  if (hasGP) rows.push(gp.flatMap((l, pi) => l.map(n => ({ name: n, sub: 'bedsteforælder', pi, id: (D.grapes.find(x => x.name === n || (x.vivc && x.vivc.prime === n)) || {}).id }))));
  if (g.parents) rows.push(g.parents.map(p => ({ name: p.name, sub: p.origin || '', id: p.id })));
  rows.push([{ name: g.name, me: true, sub: g.vivc ? g.vivc.origin || '' : '' }]);
  if (g.children) rows.push(g.children.map(c => ({ name: D.grape[c].name, id: c, sub: 'afkom' })));
  const H = rows.length * 86 + 10;
  // bredden efter den længste række: så bliver teksten læselig på mobil (kortet kan rulles til siden, når der er mange bedsteforældre/afkom)
  const W = Math.max(hasGP ? 720 : 380, Math.max(...rows.map(r => r.length)) * 170 + 40); // bedsteforældre ligger parvis over hver forælder
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Slægtstræ for ' + g.name });
  Object.assign(svg.style, { maxWidth: Math.round(W * 1.15) + 'px', minWidth: Math.round(Math.min(W, 640) * .85) + 'px', margin: '0 auto' });
  const pos = rows.map((r, ri) => r.map((n, i) => ({ ...n, x: W / 2 + (i - (r.length - 1) / 2) * 170, y: 20 + ri * 86 + bh / 2 })));
  if (hasGP) { // forældre spredt ud, bedsteforældre centreret over deres eget barn
    const pr = pos[1]; pr.forEach((n, i) => n.x = pr.length === 2 ? W * (i ? 0.75 : 0.25) : W / 2);
    pos[0].forEach(n => { const sib = pos[0].filter(m => m.pi === n.pi); const j = sib.indexOf(n); n.x = pr[n.pi].x + (j - (sib.length - 1) / 2) * 170; });
  }
  const edge = (a, b) => svg.append(svgEl('path', { class: 'edge', d: `M${a.x},${a.y + bh / 2} C${a.x},${(a.y + b.y) / 2} ${b.x},${(a.y + b.y) / 2} ${b.x},${b.y - bh / 2}` }));
  pos.forEach((r, ri) => { if (!ri) return; const prev = pos[ri - 1]; r.forEach((n, i) => {
    if (n.me) prev.forEach(p => edge(p, n));
    else if (rows[ri][0] && rows[ri - 1][0] && rows[ri - 1][0].pi != null) prev.filter(p => p.pi === i).forEach(p => edge(p, n));
    else if (prev.length === 1 && prev[0].me) edge(prev[0], n);
  }); });
  if (!g.parents && !g.children) svg.setAttribute('viewBox', `0 0 ${W} 90`);
  pos.flat().forEach(n => {
    const lbl = n.name.length > 22 ? n.name.slice(0, 21) + '…' : n.name;
    const node = svgEl('g', { class: 'node' + (n.me ? ' me' : '') + (n.id ? ' link' : ''), transform: `translate(${n.x - bw / 2},${n.y - bh / 2})` },
      svgEl('rect', { width: bw, height: bh, rx: 10 }), svgEl('text', { x: bw / 2, y: n.sub ? 17 : 25, 'text-anchor': 'middle' }, lbl), n.sub ? svgEl('text', { x: bw / 2, y: 31, 'text-anchor': 'middle', class: 'sub' }, n.sub) : null, svgEl('title', {}, n.name));
    if (n.id && !n.me) node.addEventListener('click', () => location.hash = '#/drue/' + n.id);
    svg.append(node);
  });
  const card = h('div.card.tree', svg);
  requestAnimationFrame(() => { card.scrollLeft = (card.scrollWidth - card.clientWidth) / 2; }); // bredt træ på mobil: start i midten
  return card;
}
