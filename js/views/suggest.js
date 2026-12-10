import { h, typeDot, TYPES, empty } from '../ui.js';
import { D, wines } from '../data.js';
import { grapeCard, wineRow } from '../comp.js';
import * as store from '../store.js';
// "Det kan jeg lide" → forslag. Signaler: tommel op/ned på druer/regioner + vurderinger (≥4 stjerner) af vine.
export async function render(el) {
  el.dataset.title = 'Forslag';
  const ws = await wines();
  el.append(h('h1', 'Det kan jeg lide'), h('p.lede', 'Markér druer, du kan lide (eller ikke kan lide). Vinish bruger også dine stjernevurderinger. Så foreslår den druer, regioner og vine, du bør smage – og forklarer hvorfor.'));
  const picker = h('div.card'); const out = h('div');
  el.append(picker, out);
  const draw = () => {
    const S = store.get();
    picker.replaceChildren(h('h3', 'Druer'), h('div.chips', [...D.grapes].sort((a, b) => a.name.localeCompare(b.name, 'da')).map(g => { const v = store.likeOf('grapes', g.id);
      return h('button.chip' + (v === 1 ? '.sel' : ''), { type: 'button', style: v === -1 ? { textDecoration: 'line-through', opacity: .6 } : null, title: 'Klik: kan lide · klik igen: kan ikke lide · klik igen: neutral', onclick: () => { store.like('grapes', g.id, v === 0 ? 1 : v === 1 ? -1 : 0); draw(); } }, typeDot(g.color), g.name); })),
      h('p.tiny.muted', { style: { marginTop: '10px', marginBottom: 0 } }, 'Klik én gang = kan lide, to gange = ikke min stil, tre gange = neutral.'));
    // Vægte
    const wG = {}; const why = {};
    for (const [g, v] of Object.entries(S.likes.grapes || {})) { wG[g] = (wG[g] || 0) + v * 2; }
    for (const [ref, r] of Object.entries(S.ratings)) { const w = D.wine[ref]; if (!w || !r.stars) continue; const v = r.stars >= 4 ? 1 : r.stars <= 2 ? -1 : 0; w.g.forEach(g => { wG[g] = (wG[g] || 0) + v; if (v > 0) (why[g] = why[g] || []).push(`du gav ${w.n} ${r.stars} stjerner`); }); }
    const liked = Object.entries(wG).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([g]) => g).filter(g => D.grape[g]);
    const disliked = new Set(Object.entries(wG).filter(([, v]) => v < 0).map(([g]) => g));
    if (!liked.length) { out.replaceChildren(h('div.section', empty('Fortæl Vinish, hvad du kan lide', 'Vælg et par druer ovenfor – eller giv stjerner til vine, du har smagt.'))); return; }
    // Druer at prøve: ligner de likede, ikke allerede likede/dislikede
    const cand = {};
    liked.forEach(g => D.grape[g].similar.forEach(([s, sim]) => { if (liked.includes(s) || disliked.has(s)) return; cand[s] = cand[s] || { s: 0, from: [] }; cand[s].s += sim * (wG[g] || 1); cand[s].from.push(D.grape[g].name); }));
    // slægtninge
    liked.forEach(g => { const G = D.grape[g]; [...(G.children || []), ...(G.parents || []).map(p => p.id).filter(Boolean)].forEach(s => { if (liked.includes(s) || disliked.has(s)) return; cand[s] = cand[s] || { s: 0, from: [] }; cand[s].s += .3; cand[s].from.push(D.grape[g].name + ' (slægt)'); }); });
    const tryG = Object.entries(cand).sort((a, b) => b[1].s - a[1].s).slice(0, 6);
    // Regioner med likede druer
    const regs = D.regions.map(r => ({ r, s: r.grapes.reduce((a, g, i) => a + (liked.includes(g) ? 1 / (i + 1) : 0), 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 8);
    // Vine: på lager, med en likede/foreslået drue, gerne med score/tilbud
    const gw = Object.fromEntries([...liked.map(g => [g, 2]), ...tryG.map(([g]) => [g, 1.4])]);
    const vw = ws.filter(w => w.s & 1 && w.g.some(g => gw[g]) && !w.g.some(g => disliked.has(g)) && !S.ratings[w.id])
      .map(w => ({ w, s: Math.max(...w.g.map(g => gw[g] || 0)) + (w.mp != null ? w.mp / 3 : 0) + (w.dl ? w.dl / 15 : 0) + Math.min(1, w.ps / 4) - Math.max(0, Math.log10(((w.pm || w.p) / ((w.z || 75) / 75)) / 250)) })).sort((a, b) => b.s - a.s).slice(0, 15);
    out.replaceChildren(
      h('div.section', h('h2', 'Druer du bør smage'), h('div.grid.gauto', tryG.map(([g, c]) => grapeCard(D.grape[g], h('div.small', { style: { marginTop: '10px', color: 'var(--wine)' } }, 'Fordi du kan lide ' + [...new Set(c.from)].slice(0, 3).join(', ')))))),
      h('div.section', h('h2', 'Regioner at udforske'), h('div.chips', regs.map(({ r }) => h('a.chip.wine', { href: '#/region/' + r.id }, r.name + ' · ' + ((D.country[r.co] || {}).name || ''))))),
      ws.length ? h('div.section', h('h2', 'Vine at prøve'), vw.length ? h('div.card', { style: { padding: 0, overflow: 'hidden' } }, vw.map(({ w }) => wineRow(w))) : h('p.muted', 'Ingen vine på lager med de druer lige nu.')) : null);
  };
  draw();
}
