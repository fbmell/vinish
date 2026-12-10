// Interaktivt kort (D3 + topojson fra CDN, Natural Earth via world-atlas). Lande med vin er farvede; regioner er prikker.
import { h, ICONS } from './ui.js';
import { D, load } from './data.js';
let world = null;
async function getWorld() { if (!world) { const t = await load('geo/world-50m.json'); world = window.topojson.feature(t, t.objects.countries); } return world; }
const waitD3 = () => new Promise(ok => { const t = () => window.d3 && window.topojson ? ok() : setTimeout(t, 50); t(); });

// Rektangel som punkter (undgår D3's krav til polygonernes omløbsretning)
const box = (x0, y0, x1, y1) => ({ type: 'MultiPoint', coordinates: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
// opts: {focus: 'FR' | region-id | null, height, counts: {co: n, region: n}, selected}
export async function worldMap(opts = {}) {
  await waitD3(); const d3 = window.d3;
  const geo = await getWorld();
  const W = 1000, H = opts.height || 560;
  const wrap = h('div.mapwrap');
  const svg = d3.select(wrap).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', 'Kort over vinlande og -regioner');
  const tip = h('div.maptip'); wrap.append(tip);
  const byNum = Object.fromEntries(D.countries.map(c => [c.num, c]));
  const proj = d3.geoNaturalEarth1();
  const path = d3.geoPath(proj);
  // Udgangspunkt: fokusland/-region, ellers Europa
  const focusC = opts.focus && D.country[opts.focus];
  const focusR = opts.focus && D.region[opts.focus];
  const focusCo = focusC ? focusC.id : focusR ? focusR.co : null;
  let fitTo;
  if (focusC) fitTo = { type: 'FeatureCollection', features: geo.features.filter(f => +f.id === focusC.num) };
  if (focusC && focusC.id === 'FR') fitTo = box(-5, 42, 8.5, 51.2); // uden oversøiske områder
  if (focusC && focusC.id === 'US') fitTo = box(-125, 30, -100, 49);
  if (focusC && ['NZ', 'AU', 'ZA', 'CL', 'AR'].includes(focusC.id)) fitTo = { type: 'FeatureCollection', features: geo.features.filter(f => +f.id === focusC.num) };
  if (focusR) { const r = focusR, d = r.parent ? 1.6 : 3.2; fitTo = box(r.lon - d, r.lat - d * .7, r.lon + d, r.lat + d * .7); }
  if (!fitTo) fitTo = box(-10, 35, 30, 56);
  proj.fitExtent([[20, 20], [W - 20, H - 20]], fitTo);
  if (opts.focus && fitTo.features && !fitTo.features.length) proj.fitExtent([[20, 20], [W - 20, H - 20]], { type: 'Sphere' });
  const g = svg.append('g');
  g.append('path').datum({ type: 'Sphere' }).attr('class', 'map-sea').attr('d', path);
  g.append('path').datum(d3.geoGraticule10()).attr('d', path).attr('fill', 'none').attr('stroke', 'var(--line)').attr('stroke-width', .4).attr('vector-effect', 'non-scaling-stroke');
  const counts = opts.counts || {};
  g.selectAll('path.map-land').data(geo.features).join('path')
    .attr('class', f => 'map-land' + (byNum[+f.id] ? ' wine' : '') + (focusC && +f.id === focusC.num ? ' on' : ''))
    .attr('d', path)
    .on('click', (e, f) => { const c = byNum[+f.id]; if (c) location.hash = '#/land/' + c.id; })
    .on('pointermove', (e, f) => { const c = byNum[+f.id]; if (!c) { tip.style.opacity = 0; return; } show(e, `<b>${c.name}</b><br><span class="muted">${(counts['co:' + c.id] || 0) ? counts['co:' + c.id] + ' vine · ' : ''}${c.regions.length} regioner</span>`); })
    .on('pointerleave', () => tip.style.opacity = 0);
  // Regioner (kun dem med koordinater); underregioner tegnes mindre
  const regs = D.regions.filter(r => r.lat != null);
  const pr = r => proj([r.lon, r.lat]);
  const rg = g.append('g');
  let k = 1;
  const rad = r => ((r.parent ? 3.2 : 5) + Math.min(6, Math.sqrt(counts['r:' + r.id] || 0) * .6)) / Math.sqrt(k);
  const dots = rg.selectAll('circle').data(regs).join('circle').attr('class', r => 'map-reg' + (opts.focus === r.id ? ' on' : ''))
    .style('opacity', r => focusCo && r.co !== focusCo ? .35 : null)
    .attr('cx', r => pr(r)[0]).attr('cy', r => pr(r)[1]).attr('r', rad)
    .on('click', (e, r) => { e.stopPropagation(); location.hash = '#/region/' + r.id; })
    .on('pointermove', (e, r) => show(e, `<b>${r.name}</b> <span class="muted">${(D.country[r.co] || {}).name || ''}</span><br>${r.grapes.slice(0, 4).map(x => (D.grape[x] || {}).name).filter(Boolean).join(', ')}${counts['r:' + r.id] ? '<br><span class="muted">' + counts['r:' + r.id] + ' vine</span>' : ''}`))
    .on('pointerleave', () => tip.style.opacity = 0);
  const labels = rg.selectAll('text').data(regs).join('text').attr('class', 'map-lbl').attr('x', r => pr(r)[0] + 7).attr('y', r => pr(r)[1] + 4).text(r => r.name);
  function show(e, html) { const b = wrap.getBoundingClientRect(); tip.innerHTML = html; tip.style.opacity = 1; let x = e.clientX - b.left + 14, y = e.clientY - b.top + 14; if (x + 260 > b.width) x -= 280; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
  const zoom = d3.zoom().scaleExtent([1, 40]).on('zoom', ev => {
    k = ev.transform.k; g.attr('transform', ev.transform);
    dots.attr('r', rad).attr('stroke-width', 1.2);
    labels.attr('font-size', 11 / k).attr('x', r => pr(r)[0] + 7 / k).attr('y', r => pr(r)[1] + 4 / k).attr('stroke-width', 3 / k);
    // navne, der ville overlappe et vigtigere navn, skjules (den valgte region, så overregioner, så flest vine)
    const shown = r => k > (r.parent ? 5 : 2.2) || (focusCo && r.co === focusCo && (!r.parent || focusR)) || r.id === opts.focus || (opts.focus && r.parent === opts.focus);
    const prio = r => (r.id === opts.focus ? 1e9 : 0) + (opts.focus && r.parent === opts.focus ? 1e8 : 0) + (r.parent ? 0 : 1e6) + (counts['r:' + r.id] || 0);
    const placed = [], vis = new Set();
    for (const r of regs.filter(shown).sort((a, b) => prio(b) - prio(a))) {
      const [x, y] = ev.transform.apply(pr(r)); const box = [x + 6, y - 9, x + 8 + r.name.length * 6.4, y + 5];
      if (placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) continue;
      placed.push(box); vis.add(r.id);
    }
    labels.style('display', r => vis.has(r.id) ? null : 'none');
  });
  svg.call(zoom).on('dblclick.zoom', null);
  zoom.transform(svg, d3.zoomIdentity);
  const btn = (ic, t, f) => h('button.iconbtn', { type: 'button', title: t, html: ICONS[ic], onclick: f });
  wrap.append(h('div.maptools', btn('zoomin', 'Zoom ind', () => svg.transition().call(zoom.scaleBy, 1.8)), btn('zoomout', 'Zoom ud', () => svg.transition().call(zoom.scaleBy, 1 / 1.8)), btn('reset', 'Nulstil', () => svg.transition().call(zoom.transform, d3.zoomIdentity))));
  wrap.append(h('div.maplegend', 'Farvede lande har vin i Vinish · prikker er regioner · scroll eller knib for at zoome'));
  return wrap;
}
