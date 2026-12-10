// Pris × kvalitet – som på champagnesiden: hver prik er en vin på lager med internationale kritikerscorer (kun dem butikkerne selv viser).
// x = laveste pris pr. 75 cl inkl. mængderabat (logaritmisk akse), y = justeret score (eller gennemsnittet). Medianlinjerne deler vinene
// i fire felter; "Bedste køb" er øverst til venstre: flere point end middel for færre penge end middel.
import { h, kr, svgEl, TYPES, empty } from '../ui.js';
import { D, wines, wineName, countryName } from '../data.js';
import { wineList, noPrices } from '../comp.js';

const COL = { r: 'var(--t-r)', w: 'var(--t-w)', p: 'var(--t-p)', s: '#5f86a8', o: 'var(--t-o)', d: 'var(--t-d)', f: 'var(--t-f)' };
const unit = w => (w.pm || w.p) / ((w.z || 75) / 75);
const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };

export async function render(el, args, q) {
  el.dataset.title = 'Pris × kvalitet';
  const ws = await wines();
  el.append(h('h1', 'Pris × kvalitet'),
    h('p.lede', 'Hver prik er en vin på lager med point fra internationale kritikere – kun de point, butikkerne selv viser. Jo længere op og til venstre, jo flere point for pengene. Medianlinjerne deler vinene i fire felter; "Bedste køb" er øverst til venstre.'));
  if (!ws.length) { el.append(noPrices()); return; }
  const all = ws.filter(w => w.sa && (w.pm || w.p) > 0 && w.z);
  if (!all.length) { el.append(empty('Ingen vine med kritikerscorer endnu', 'Kig igen efter næste opdatering.')); return; }

  let t = q.type || '', co = q.land || '', stock = q.alle ? false : true, adj = q.raw ? false : true, maxP = +q.max || 0, nmin = +q.n || 1;
  const types = Object.keys(TYPES).filter(x => all.some(w => w.c === x));
  const seg = h('div.seg', [['', 'Alle'], ...types.map(x => [x, TYPES[x]])].map(([v, txt]) => h('button' + (v === t ? '.on' : ''), { type: 'button', onclick: e => { t = v; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); draw(); } }, txt)));
  const cos = [...new Set(all.map(w => w.co).filter(Boolean))].sort((a, b) => countryName(a).localeCompare(countryName(b), 'da'));
  const selCo = h('select', { 'aria-label': 'Land', onchange: e => { co = e.target.value; draw(); } }, h('option', { value: '' }, 'Alle lande'), cos.map(c => h('option', { value: c, selected: c === co }, countryName(c))));
  const selP = h('select', { 'aria-label': 'Pris', onchange: e => { maxP = +e.target.value; draw(); } }, [[0, 'Alle priser'], [100, 'Under 100 kr.'], [200, 'Under 200 kr.'], [300, 'Under 300 kr.'], [500, 'Under 500 kr.'], [1000, 'Under 1.000 kr.']].map(([v, l]) => h('option', { value: v, selected: v === maxP }, l)));
  const selN = h('select', { 'aria-label': 'Antal kritikere', onchange: e => { nmin = +e.target.value; draw(); } }, [[1, 'Mindst 1 kritiker'], [2, 'Mindst 2 kritikere'], [3, 'Mindst 3 kritikere']].map(([v, l]) => h('option', { value: v, selected: v === nmin }, l)));
  const cbStock = h('input', { type: 'checkbox', checked: stock, onchange: e => { stock = e.target.checked; draw(); } });
  const cbAdj = h('input', { type: 'checkbox', checked: adj, onchange: e => { adj = e.target.checked; draw(); } });
  const tools = h('div.toolbar.vq-tools', seg, selCo, selP, selN, h('label.small', cbStock, ' Kun på lager'), h('label.small', { title: 'Justeret score: én høj anmeldelse må ikke veje som syv. Gennemsnittet trækkes mod det forventede for prisen, mest når der er få kritikere.' }, cbAdj, ' Justeret score'));
  const count = h('p.small.muted');
  const chartBox = h('div.card.vq-chart');
  const tip = h('div.vq-tip', { hidden: true });
  const best = h('div');
  el.append(tools, count, chartBox, best,
    h('details.small.muted', { style: { marginTop: '18px' } }, h('summary', 'Sådan er det regnet'),
      h('p', 'Prisen er den laveste stykpris pr. 75 cl blandt butikkerne med vinen på lager, inklusive mængderabat (fx prisen ved 6 flasker). Scoren er gennemsnittet af de internationale kritikere (100-skala), som butikkerne selv viser for netop denne årgang. Danske medier og blogs giver tydeligt højere point og er derfor ikke med her; de står på vinens side.'),
      h('p', `Justeret score = (n · gennemsnit + ${(D.meta && D.meta.shrink_k) || 2} · forventet) / (n + ${(D.meta && D.meta.shrink_k) || 2}), hvor n er antallet af kritikere, og "forventet" er den score, vine i samme prisklasse og af samme type typisk får (en ret linje gennem alle vinene: score mod logaritmen til prisen). Én kritiker trækkes 2/3 af vejen mod det forventede, seks kun 1/4. Merpoint = justeret score − forventet.`)));
  el.append(tip);

  function draw() {
    const L = all.filter(w => (!t || w.c === t) && (!co || w.co === co) && (!stock || (w.s & 1)) && (!maxP || unit(w) <= maxP) && (w.sn || 0) >= nmin);
    const ys = w => adj ? w.sa : (w.sm || w.sa);
    count.textContent = `${kr(L.length)} vine` + (L.length > 2500 ? ' – de 2.500 med flest kritikere vises' : '');
    const P = L.length > 2500 ? [...L].sort((a, b) => (b.sn || 0) - (a.sn || 0)).slice(0, 2500) : L;
    if (!P.length) { chartBox.replaceChildren(h('p.muted', { style: { padding: '24px' } }, 'Ingen vine med dette filter.')); best.replaceChildren(); return; }
    const W = Math.max(300, Math.min(1100, (chartBox.clientWidth || Math.min(window.innerWidth, 1200)) - 20)), H = Math.round(Math.min(560, Math.max(300, W * (W < 600 ? 0.95 : 0.55))));
    const m = { l: 44, r: 12, t: 14, b: 38 };
    const xs = P.map(unit), yv = P.map(ys);
    const x0 = Math.max(20, Math.min(...xs) * 0.9), x1 = Math.max(...xs) * 1.1;
    const y0 = Math.floor(Math.max(80, Math.min(...yv) - 0.5)), y1 = Math.ceil(Math.min(100, Math.max(...yv) + 0.5));
    const X = v => m.l + (Math.log(v) - Math.log(x0)) / (Math.log(x1) - Math.log(x0)) * (W - m.l - m.r);
    const Y = v => H - m.b - (v - y0) / Math.max(1, y1 - y0) * (H - m.t - m.b);
    const mx = median(xs), my = median(yv);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vq-svg', role: 'img', 'aria-label': 'Pris mod kritikerscore' });
    // felter
    svg.append(svgEl('rect', { x: m.l, y: m.t, width: X(mx) - m.l, height: Y(my) - m.t, class: 'vq-best' }));
    // akser og gitter
    const ticks = (W < 600 ? [50, 100, 200, 500, 1000, 2000, 5000, 20000] : [25, 50, 75, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 10000, 20000]).filter(v => v >= x0 && v <= x1);
    for (const v of ticks) svg.append(svgEl('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, class: 'vq-grid' }), svgEl('text', { x: X(v), y: H - m.b + 16, class: 'vq-tick', 'text-anchor': 'middle' }, v >= 1000 ? kr(v / 1000) + 'k' : String(v)));
    for (let v = y0; v <= y1; v++) if ((y1 - y0) <= 12 || v % 2 === 0) svg.append(svgEl('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: 'vq-grid' }), svgEl('text', { x: m.l - 6, y: Y(v) + 4, class: 'vq-tick', 'text-anchor': 'end' }, String(v)));
    svg.append(svgEl('text', { x: W - m.r, y: H - 4, class: 'vq-lab', 'text-anchor': 'end' }, 'Laveste pris pr. 75 cl (kr., logaritmisk)'),
      svgEl('text', { x: 12, y: m.t + 4, class: 'vq-lab', transform: `rotate(-90 12 ${m.t + 4})`, 'text-anchor': 'end' }, adj ? 'Justeret score' : 'Gennemsnit af kritikerne'));
    // medianlinjer
    svg.append(svgEl('line', { x1: X(mx), x2: X(mx), y1: m.t, y2: H - m.b, class: 'vq-med' }), svgEl('line', { x1: m.l, x2: W - m.r, y1: Y(my), y2: Y(my), class: 'vq-med' }));
    svg.append(svgEl('text', { x: m.l + 8, y: m.t + 16, class: 'vq-q vq-q1' }, 'Bedste køb'), svgEl('text', { x: W - m.r - 8, y: m.t + 16, class: 'vq-q', 'text-anchor': 'end' }, 'Dyrt og godt'),
      svgEl('text', { x: m.l + 8, y: H - m.b - 8, class: 'vq-q' }, 'Billigt'), svgEl('text', { x: W - m.r - 8, y: H - m.b - 8, class: 'vq-q', 'text-anchor': 'end' }, 'Dyrt for pointene'));
    // forventet score for prisen (typens linje, ellers alle vines)
    const f = D.meta && D.meta.reg && (D.meta.reg[t] || D.meta.reg._all);
    if (f && adj) { const pts = [x0, Math.sqrt(x0 * x1), x1].map(v => `${X(v)},${Y(Math.max(y0, Math.min(y1, f.a + f.b * Math.log(v))))}`).join(' '); svg.append(svgEl('polyline', { points: pts, class: 'vq-exp' })); }
    // prikker (de bedste købs prikker øverst)
    const g = svgEl('g');
    const order = P.map((w, i) => [w, xs[i], yv[i]]).sort((a, b) => (a[0].mp || 0) - (b[0].mp || 0));
    for (const [w, px, py] of order) {
      const c = svgEl('circle', { cx: X(px).toFixed(1), cy: Y(py).toFixed(1), r: (Math.min(6, 2.4 + (w.sn || 1) * 0.6) * (W < 600 ? 0.6 : 1)).toFixed(1), fill: COL[w.c] || 'var(--muted)', class: 'vq-pt' + ((w.s & 1) ? '' : ' out') });
      c.addEventListener('mouseenter', e => show(e, w, px, py)); c.addEventListener('mouseleave', () => { tip.hidden = true; });
      c.addEventListener('click', () => { location.hash = '#/vin/' + w.id; });
      g.append(c);
    }
    svg.append(g);
    const legend = h('div.vq-legend.small', types.filter(x => P.some(w => w.c === x)).map(x => h('span', h('i', { style: { background: COL[x] } }), TYPES[x])), h('span.muted', 'Prikkens størrelse = antal kritikere · stiplet linje = forventet score for prisen'));
    chartBox.replaceChildren(svg, legend);
    // listen: bedste køb (over begge medianer) sorteret efter merpoint
    const B = L.filter(w => unit(w) <= mx && ys(w) >= my && (w.s & 1)).sort((a, b) => (b.mp || 0) - (a.mp || 0));
    best.replaceChildren(h('div.section', h('h2', 'Bedste køb'), h('p.small.muted', `Vine til højst ${kr(Math.round(mx))} kr. pr. 75 cl med mindst ${String(Math.round(my * 10) / 10).replace('.', ',')} point – sorteret efter merpoint (point mere end forventet for prisen).`), wineList(B, 40, { mp: true })));
  }
  function show(e, w, px, py) {
    tip.replaceChildren(h('b', wineName(w)), h('div.small', `${kr(Math.round(px))} kr. pr. 75 cl · ${String(py).replace('.', ',')} point (${w.sn || 1} ${w.sn === 1 ? 'kritiker' : 'kritikere'})`), w.mp != null ? h('div.small.muted', `${w.mp > 0 ? '+' : ''}${String(w.mp).replace('.', ',')} merpoint · ${countryName(w.co)}`) : null);
    tip.hidden = false;
    const r = e.target.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - 280, Math.max(8, r.left + window.scrollX + 10)) + 'px'; tip.style.top = (r.top + window.scrollY - 70) + 'px';
  }
  requestAnimationFrame(() => draw());
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (document.body.contains(chartBox)) draw(); }, 200); });
}
