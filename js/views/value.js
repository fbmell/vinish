// Pris × kvalitet – som på champagnesiden: hver prik er en vin på lager med internationale kritikerscorer (kun dem butikkerne selv viser).
// x = laveste pris pr. 75 cl inkl. mængderabat (logaritmisk akse), y = justeret score (eller gennemsnittet). Medianlinjerne deler vinene
// i fire felter; "Bedste køb" er øverst til venstre: flere point end middel for færre penge end middel.
import { h, kr, svgEl, TYPES, empty, ICONS } from '../ui.js';
import { D, wines, deals, wineName, countryName, youngHistory } from '../data.js';
import { wineList, noPrices, qtySeg } from '../comp.js';
import { price } from '../lib/price.js';
import { needD3 } from '../lib/libs.js';
import { makeFilter } from '../filters.js';

const COL = { r: 'var(--t-r)', w: 'var(--t-w)', p: 'var(--t-p)', s: '#5f86a8', o: 'var(--t-o)', d: 'var(--t-d)', f: 'var(--t-f)' };
const unit = w => price(w) / ((w.z || 75) / 75);
const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };

export async function render(el, args, q) {
  el.dataset.title = 'Pris × kvalitet';
  needD3(); const ws = await wines();
  el.append(h('h1', 'Pris × kvalitet'),
    h('p.lede', 'Hver prik er en vin på lager med point fra internationale kritikere – kun de point, butikkerne selv viser. Jo længere op og til venstre, jo flere point for pengene. Medianlinjerne deler vinene i fire felter; "Bedste køb" er øverst til venstre.'));
  if (!ws.length) { el.append(noPrices()); return; }
  const all = ws.filter(w => w.sa && price(w) > 0 && w.z && (w.s & 1)); // vine på lager med internationale kritikerscorer
  if (!all.length) { el.append(empty('Ingen vine med kritikerscorer endnu', 'Kig igen efter næste opdatering.')); return; }

  // samme filterpanel som Vine og Tilbud; én post pr. butik med vinen på lager (så butik-filteret tæller rigtigt),
  // prisen er laveste pris pr. 75 cl ved det valgte antal flasker – den samme som prikkens x
  let adj = q.raw ? false : true, nmin = +q.n || 1;
  const dealIds = new Set((await deals()).map(d => d.id));
  const items = all.flatMap(w => (w.sh && w.sh.length ? w.sh : [[null]]).map(([s]) => ({ w, p: unit(w), s })));
  const selN = h('select.input', { 'aria-label': 'Antal kritikere', onchange: e => { nmin = +e.target.value; flt.run(); } }, [[1, 'Mindst 1 kritiker'], [2, 'Mindst 2 kritikere'], [3, 'Mindst 3 kritikere']].map(([v, l]) => h('option', { value: v, selected: v === nmin }, l)));
  const cbAdj = h('input', { type: 'checkbox', checked: adj, onchange: e => { adj = e.target.checked; flt.run(); } });
  const flt = makeFilter(q, items, () => draw(), {
    search: 'Søg blandt vinene', price: 'Pris pr. flaske (kr.)', reset: '#/bedste-koeb', noScore: true,
    extra: [{ key: 'tilbud', label: youngHistory() ? 'Prisfald' : 'Virkelig gode tilbud', test: w => dealIds.has(w.id) }],
    groups: [h('div.fgroup', h('h4', 'Kritikere'), selN, h('label.small', { style: { display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px' }, title: 'Justeret score: én høj anmeldelse må ikke veje som syv. Gennemsnittet trækkes mod det forventede for prisen, mest når der er få kritikere.' }, cbAdj, ' Justeret score'))],
    query: () => Object.assign({}, nmin > 1 ? { n: nmin } : {}, adj ? {} : { raw: 1 }) });
  const types = Object.keys(TYPES).filter(x => all.some(w => w.c === x));
  const count = h('p.small.muted');
  const chartBox = h('div.card.vq-chart');
  const tip = h('div.vq-tip', { hidden: true });
  const best = h('div');
  const main = h('div', qtySeg(), count, chartBox, best,
    h('details.small.muted', { style: { marginTop: '18px' } }, h('summary', 'Sådan er det regnet'),
      h('p', 'Prisen er den laveste stykpris pr. 75 cl blandt butikkerne med vinen på lager, for det antal flasker, du har valgt øverst (1, 6 eller 12). Scoren er gennemsnittet af de internationale kritikere (100-skala), som butikkerne selv viser for netop denne årgang. Danske medier og blogs giver tydeligt højere point og er derfor ikke med her; de står på vinens side.'),
      h('p', `Justeret score = (n · gennemsnit + ${(D.meta && D.meta.shrink_k) || 2} · forventet) / (n + ${(D.meta && D.meta.shrink_k) || 2}), hvor n er antallet af kritikere, og "forventet" er den score, vine i samme prisklasse og af samme type typisk får (en ret linje gennem alle vinene: score mod logaritmen til prisen). Én kritiker trækkes 2/3 af vejen mod det forventede, seks kun 1/4. Merpoint = justeret score − forventet.`),
      h('p', 'Filtrene gælder både prikkerne og listen, og medianlinjerne regnes ud fra de filtrerede vine – så "Bedste køb" altid er feltet øverst til venstre inden for det, du har valgt.')));
  el.append(h('div.wines-layout', flt.aside, main), tip);

  function draw() {
    const K = flt.wines(); const L = all.filter(w => K.has(w) && (w.sn || 0) >= nmin);
    const ys = w => adj ? w.sa : (w.sm || w.sa);
    count.textContent = `${kr(L.length)} af ${kr(all.length)} vine` + (L.length > 2500 ? ' – de 2.500 med flest kritikere vises' : '');
    const P = L.length > 2500 ? [...L].sort((a, b) => (b.sn || 0) - (a.sn || 0)).slice(0, 2500) : L;
    if (!P.length) { chartBox.replaceChildren(h('p.muted', { style: { padding: '24px' } }, 'Ingen vine med dette filter.')); best.replaceChildren(); return; }
    const d3 = window.d3;
    if (!d3) { draw.n = (draw.n || 0) + 1; if (draw.n < 80) setTimeout(draw, 100); else { chartBox.replaceChildren(h('p.muted', { style: { padding: '24px' } }, 'Grafen kunne ikke indlæses (den kræver forbindelse til jsdelivr.net første gang). Listen nedenfor virker.')); bestList(L, median(P.map(unit)), median(P.map(ys))); } return; }
    const W = Math.max(300, Math.min(1180, (chartBox.clientWidth || Math.min(window.innerWidth, 1200)) - 20)), H = Math.round(Math.min(600, Math.max(320, W * (W < 600 ? 1.3 : 0.55))));
    const mob = W < 600;
    const m = { l: 44, r: 12, t: 14, b: 38 };
    const xs = P.map(unit), yv = P.map(ys);
    const x0 = Math.max(20, Math.min(...xs) * 0.9), x1 = Math.max(...xs) * 1.1;
    const y0 = Math.floor(Math.max(80, Math.min(...yv) - 0.5)), y1 = Math.ceil(Math.min(100, Math.max(...yv) + 0.5));
    const sx = d3.scaleLog().domain([x0, x1]).range([m.l, W - m.r]), sy = d3.scaleLinear().domain([y0, Math.max(y0 + 1, y1)]).range([H - m.b, m.t]);
    const mx = median(xs), my = median(yv);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'vq-svg', role: 'img', 'aria-label': 'Pris mod kritikerscore' });
    const clipId = 'vqclip' + Math.random().toString(36).slice(2, 7);
    svg.append(svgEl('defs', {}, svgEl('clipPath', { id: clipId }, svgEl('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b }))));
    const bestR = svgEl('rect', { class: 'vq-best', 'clip-path': `url(#${clipId})` });
    const gridG = svgEl('g'), medG = svgEl('g', { 'clip-path': `url(#${clipId})` }), expL = svgEl('polyline', { class: 'vq-exp', 'clip-path': `url(#${clipId})` });
    const dotWrap = svgEl('g', { 'clip-path': `url(#${clipId})` }), dotG = svgEl('g'), lblG = svgEl('g', { 'clip-path': `url(#${clipId})`, class: 'vq-lbls' });
    const qG = svgEl('g');
    dotWrap.append(dotG); // prikkerne ligger på grundskalaen; zoom/træk er én transform på gruppen (hurtigt på telefoner)
    svg.append(bestR, gridG, medG, expL, dotWrap, lblG, qG,
      svgEl('text', { x: W - m.r, y: H - 4, class: 'vq-lab', 'text-anchor': 'end' }, 'Laveste pris pr. 75 cl (kr., logaritmisk)'),
      svgEl('text', { x: 12, y: m.t + 4, class: 'vq-lab', transform: `rotate(-90 12 ${m.t + 4})`, 'text-anchor': 'end' }, adj ? 'Justeret score' : 'Gennemsnit af kritikerne'));
    qG.append(svgEl('text', { x: m.l + 8, y: m.t + 16, class: 'vq-q vq-q1' }, 'Bedste køb'), svgEl('text', { x: W - m.r - 8, y: m.t + 16, class: 'vq-q', 'text-anchor': 'end' }, 'Dyrt og godt'),
      svgEl('text', { x: m.l + 8, y: H - m.b - 8, class: 'vq-q' }, 'Billigt'), svgEl('text', { x: W - m.r - 8, y: H - m.b - 8, class: 'vq-q', 'text-anchor': 'end' }, 'Dyrt for pointene'));
    const ft = flt.F.t.split(',').filter(Boolean); const f = D.meta && D.meta.reg && ((ft.length === 1 && D.meta.reg[ft[0]]) || D.meta.reg._all);
    // prikker (de bedste købs prikker øverst)
    const order = P.map((w, i) => ({ w, px: xs[i], py: yv[i] })).sort((a, b) => (a.w.mp || 0) - (b.w.mp || 0));
    const touch = window.matchMedia && matchMedia('(hover: none)').matches;
    for (const d of order) {
      d.r0 = Math.min(6, 2.4 + (d.w.sn || 1) * 0.6) * (mob ? 0.75 : 1);
      d.el = svgEl('circle', { cx: sx(d.px).toFixed(1), cy: sy(d.py).toFixed(1), r: d.r0.toFixed(2), fill: COL[d.w.c] || 'var(--muted)', class: 'vq-pt' + ((d.w.s & 1) ? '' : ' out') });
      d.el.addEventListener('mouseenter', e => { if (!touch) show(e, d.w, d.px, d.py); }); d.el.addEventListener('mouseleave', () => { if (!touch) tip.hidden = true; });
      // telefon: tryk viser vinen (med link); computer: klik åbner vinen
      d.el.addEventListener('click', e => { e.stopPropagation(); if (touch) show(e, d.w, d.px, d.py, true); else location.hash = '#/vin/' + d.w.id; });
      dotG.append(d.el);
    }
    // aksernes mærker: "pæne" priser, tyndet ud efter pladsen
    const NICE = [10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 175, 200, 250, 300, 400, 500, 600, 750, 1000, 1250, 1500, 2000, 2500, 3000, 4000, 5000, 7500, 10000, 15000, 20000, 30000, 50000];
    let T = d3.zoomIdentity;
    let lastGrow = 0, lblT = null;
    function render(t, live) {
      T = t; const zx = t.rescaleX(sx), zy = t.rescaleY(sy), k = t.k;
      const [a, b] = zx.domain(), [c, e] = zy.domain();
      // gitter og akser
      const maxT = mob ? 5 : 9; let xt = NICE.filter(v => v >= a && v <= b);
      while (xt.length > maxT) xt = xt.filter((_, i) => i % 2 === 0);
      const span = e - c, step = span > 14 ? 2 : span > 5 ? 1 : span > 2 ? .5 : .25;
      const yt = []; for (let v = Math.ceil(c / step) * step; v <= e + 1e-9; v += step) yt.push(+v.toFixed(2));
      gridG.replaceChildren(...xt.flatMap(v => [svgEl('line', { x1: zx(v), x2: zx(v), y1: m.t, y2: H - m.b, class: 'vq-grid' }), svgEl('text', { x: zx(v), y: H - m.b + 16, class: 'vq-tick', 'text-anchor': 'middle' }, v >= 1000 ? kr(v / 1000) + 'k' : String(v))]),
        ...yt.flatMap(v => [svgEl('line', { x1: m.l, x2: W - m.r, y1: zy(v), y2: zy(v), class: 'vq-grid' }), svgEl('text', { x: m.l - 6, y: zy(v) + 4, class: 'vq-tick', 'text-anchor': 'end' }, String(v).replace('.', ','))]));
      // "bedste køb"-feltet og medianlinjerne
      const bx = Math.min(zx(mx), W - m.r), by = Math.max(zy(my), m.t);
      bestR.setAttribute('x', m.l); bestR.setAttribute('y', m.t); bestR.setAttribute('width', Math.max(0, bx - m.l)); bestR.setAttribute('height', Math.max(0, by - m.t));
      medG.replaceChildren(svgEl('line', { x1: zx(mx), x2: zx(mx), y1: m.t, y2: H - m.b, class: 'vq-med' }), svgEl('line', { x1: m.l, x2: W - m.r, y1: zy(my), y2: zy(my), class: 'vq-med' }));
      qG.style.display = k > 1.6 ? 'none' : null;
      if (f && adj) expL.setAttribute('points', [a, Math.sqrt(a * b), b].map(v => `${zx(v)},${zy(f.a + f.b * Math.log(v))}`).join(' ')); else expL.removeAttribute('points');
      // prikker: samme størrelse på skærmen, lidt større når man er tæt på
      const grow = Math.min(1.8, 1 + Math.log2(k) * .22);
      dotG.setAttribute('transform', `translate(${t.x},${t.y}) scale(${k})`);
      const rk = grow / k; if (Math.abs(rk - lastGrow) / rk > .03) { lastGrow = rk; for (const d of order) d.el.setAttribute('r', (d.r0 * rk).toFixed(3)); } // radius kun, når den har ændret sig mærkbart
      for (const d of order) { d.x = zx(d.px); d.y = zy(d.py); d.r = d.r0 * grow; }
      // navne, når man er zoomet ind: flest merpoint først, uden overlap – mens man zoomer/trækker, først når bevægelsen stopper
      lblG.replaceChildren();
      clearTimeout(lblT);
      if (live) { lblT = setTimeout(() => render(T, false), 140); }
      else if (k >= 1.8) {
        const inView = order.filter(d => d.x > m.l && d.x < W - m.r && d.y > m.t && d.y < H - m.b);
        const placed = inView.map(d => [d.x - d.r, d.y - d.r, d.x + d.r, d.y + d.r]); let n = 0;
        placed.push([W - 52, 0, W, 136]); // zoomknapperne
        for (const d of [...inView].sort((p, q) => (q.w.mp || 0) - (p.w.mp || 0))) {
          if (n >= (mob ? 14 : 40)) break;
          const name = wineName(d.w); const txt = name.length > 34 ? name.slice(0, 32) + '…' : name; const w = txt.length * 5.9;
          for (const [x0b, anchor, tx] of [[d.x + d.r + 3, 'start', d.x + d.r + 3], [d.x - d.r - 3 - w, 'end', d.x - d.r - 3]]) {
            const bx2 = [x0b, d.y - 7, x0b + w, d.y + 6];
            if (bx2[0] < m.l || bx2[2] > W - m.r) continue;
            if (placed.some(q => !(bx2[2] < q[0] || bx2[0] > q[2] || bx2[3] < q[1] || bx2[1] > q[3]))) continue;
            placed.push(bx2); n++; lblG.append(svgEl('text', { x: tx, y: d.y + 4, 'text-anchor': anchor, class: 'vq-name' }, txt)); break;
          }
        }
      }
      zoomInfo.textContent = k > 1.05 ? `Zoom ${String(Math.round(k * 10) / 10).replace('.', ',')}× · ${kr(Math.round(a))}–${kr(Math.round(b))} kr. · ${String(Math.round(c * 10) / 10).replace('.', ',')}–${String(Math.round(e * 10) / 10).replace('.', ',')} point` : '';
    }
    // zoom: træk for at flytte; Ctrl/⌘ + rul, knib eller dobbeltklik for at zoome; to fingre på telefonen (én finger ruller siden)
    const hint = h('div.maphint');
    const zoom = d3.zoom().scaleExtent([1, 60]).extent([[m.l, m.t], [W - m.r, H - m.b]]).translateExtent([[m.l, m.t], [W - m.r, H - m.b]])
      .filter(ev => {
        if (ev.type === 'wheel') { if (!(ev.ctrlKey || ev.metaKey)) { hint.textContent = /Mac/.test(navigator.platform) ? 'Hold ⌘ nede og rul for at zoome' : 'Hold Ctrl nede og rul for at zoome'; hint.classList.add('show'); clearTimeout(hint.t); hint.t = setTimeout(() => hint.classList.remove('show'), 1300); return false; } return true; }
        if (ev.type === 'touchstart') return ev.touches.length >= 2;
        return !ev.button;
      })
      .on('zoom', ev => render(ev.transform, true)).on('end', () => render(T, false));
    const sel = d3.select(svg); sel.call(zoom);
    svg.addEventListener('click', () => { if (touch) tip.hidden = true; });
    const to = (px0, px1, py0, py1) => { // zoom til et område (pris og point)
      const X0 = sx(px0), X1 = sx(px1), Y0 = sy(py1), Y1 = sy(py0); const k = Math.max(1, Math.min(60, Math.min((W - m.l - m.r) / (X1 - X0), (H - m.t - m.b) / (Y1 - Y0))));
      sel.transition().duration(500).call(zoom.transform, d3.zoomIdentity.translate((W - m.l - m.r) / 2 + m.l, (H - m.t - m.b) / 2 + m.t).scale(k).translate(-(X0 + X1) / 2, -(Y0 + Y1) / 2));
    };
    const btn = (ic, ttl, fn) => h('button.iconbtn', { type: 'button', title: ttl, 'aria-label': ttl, html: ICONS[ic], onclick: fn });
    const zoomInfo = h('span.small.muted');
    const tools2 = h('div.vq-zoom', btn('zoomin', 'Zoom ind', () => sel.transition().duration(300).call(zoom.scaleBy, 1.8)), btn('zoomout', 'Zoom ud', () => sel.transition().duration(300).call(zoom.scaleBy, 1 / 1.8)), btn('reset', 'Hele grafen', () => sel.transition().duration(400).call(zoom.transform, d3.zoomIdentity)));
    // "Zoom til bedste køb": udsnittet omkring de 25 vine øverst på listen nedenfor (flest merpoint i feltet øverst til venstre)
    const top = P.filter(w => unit(w) <= mx && ys(w) >= my && (w.s & 1)).sort((a, b) => (b.mp || 0) - (a.mp || 0)).slice(0, 25);
    const bestBtn = top.length ? h('button.btn.sm', { type: 'button', onclick: () => { const ux = top.map(unit), uy = top.map(ys); to(Math.min(...ux) / 1.25, Math.max(...ux) * 1.25, Math.min(...uy) - .4, Math.max(...uy) + .4); } }, 'Zoom til bedste køb') : null;
    const stage = h('div.vq-stage', svg, tools2, hint);
    const legend = h('div.vq-legend.small', types.filter(x => P.some(w => w.c === x)).map(x => h('span', h('i', { style: { background: COL[x] } }), TYPES[x])), h('span.muted', 'Prikkens størrelse = antal kritikere · stiplet linje = forventet score for prisen'));
    const zbar = h('div.vq-zbar', bestBtn, zoomInfo, h('span.small.muted.vq-zhelp', touch ? 'To fingre zoomer og flytter · tryk på en prik' : 'Træk for at flytte · Ctrl/⌘ + rul, knib eller dobbeltklik for at zoome'));
    chartBox.replaceChildren(zbar, stage, legend);
    render(d3.zoomIdentity);
    bestList(L, mx, my);
  }
  // listen: bedste køb (over begge medianer) sorteret efter merpoint – også uden grafen
  function bestList(L, mx, my) {
    const ys = w => adj ? w.sa : (w.sm || w.sa);
    const B = L.filter(w => unit(w) <= mx && ys(w) >= my && (w.s & 1)).sort((a, b) => (b.mp || 0) - (a.mp || 0));
    best.replaceChildren(h('div.section', h('h2', 'Bedste køb'), h('p.small.muted', `Vine til højst ${kr(Math.round(mx))} kr. pr. 75 cl med mindst ${String(Math.round(my * 10) / 10).replace('.', ',')} point – sorteret efter merpoint (point mere end forventet for prisen).`), B.length ? wineList(B, 40, { mp: true }) : h('p.muted', 'Ingen af de valgte vine ligger i feltet øverst til venstre – prøv færre filtre.')));
  }
  function show(e, w, px, py, link) {
    tip.replaceChildren(...[h('b', wineName(w)), h('div.small', `${kr(Math.round(px))} kr. pr. 75 cl · ${String(py).replace('.', ',')} point (${w.sn || 1} ${w.sn === 1 ? 'kritiker' : 'kritikere'})`), w.mp != null ? h('div.small.muted', `${w.mp > 0 ? '+' : ''}${String(w.mp).replace('.', ',')} merpoint · ${countryName(w.co)}`) : null,
      link ? h('a.btn.sm.pri', { href: '#/vin/' + w.id, style: { marginTop: '8px' }, onclick: () => { tip.hidden = true; } }, 'Se vinen →') : null].filter(x => x != null && x !== false));
    tip.classList.toggle('touch', !!link);
    tip.hidden = false;
    const r = e.target.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - 280, Math.max(8, r.left + window.scrollX + 10)) + 'px'; tip.style.top = (r.top + window.scrollY - 70) + 'px';
  }
  requestAnimationFrame(() => flt.run());
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (document.body.contains(chartBox)) draw(); }, 200); });
}
