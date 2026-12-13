// Vinish – app-skal: router, topbar, global søgning, tema.
import { h, ICONS, LOGO } from './ui.js';
import { D, init, wines, wineName } from './data.js';
import { fold } from './lib/norm.js';
import * as store from './store.js';
import { parseQuery, matchWines, relSort } from './lib/search.js';
import { parseHash } from './nav.js';

const NAV = [['', 'Forside'], ['vine', 'Vine'], ['tilbud', 'Tilbud'], ['bedste-koeb', 'Bedste køb'], ['druer', 'Druer'], ['kort', 'Kort'], ['producenter', 'Producenter'], ['mad', 'Mad'], ['laer', 'Lær'], ['forslag', 'Forslag'], ['kaelder', 'Min kælder']];
const ROUTES = {
  '': 'home', vine: 'wines', vin: 'wine', tilbud: 'deals', druer: 'grapes', drue: 'grape', kort: 'map', land: 'country', region: 'region',
  producenter: 'producers', producent: 'producer', mad: 'food', laer: 'learn', quiz: 'quiz', kaelder: 'cellar', forslag: 'suggest', sammenlign: 'compare', butikker: 'shops', om: 'about', 'bedste-koeb': 'value', kasse: 'box', scan: 'scan', blind: 'blind'
};

function theme(t) {
  if (!t) t = localStorage.getItem('vinish.theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t; localStorage.setItem('vinish.theme', t);
  const b = document.querySelector('#themebtn'); if (b) b.innerHTML = t === 'dark' ? ICONS.sun : ICONS.moon;
}

function shell() {
  const search = h('input', { type: 'search', placeholder: 'Søg vin, drue, region …', 'aria-label': 'Søg', autocomplete: 'off' });
  const res = h('div.gresults', { hidden: true });
  // kassen: ikon med antal flasker
  const badge = h('span.badge');
  const boxLink = h('a.iconbtn.boxlink', { href: '#/kasse', title: 'Byg en kasse', 'aria-label': 'Byg en kasse', html: ICONS.box }, badge);
  const upd = () => { const n = store.boxCount(); badge.textContent = n > 99 ? '99+' : n; badge.hidden = !n; };
  store.onChange(upd); upd();
  const top = h('header.top', h('div.top-in',
    h('a.logo', { href: '#/', html: LOGO + '<span>Vinish</span>' }),
    h('nav.nav', NAV.map(([r, t]) => h('a', { href: '#/' + r, 'data-r': r }, t))),
    h('div.top-r', h('div.gsearch', { html: ICONS.search }, search, res),
      boxLink,
      h('button.iconbtn#themebtn', { type: 'button', title: 'Lys/mørk', onclick: () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') }))));
  const main = h('main#main');
  const foot = h('footer', h('div.in',
    h('div', h('b', 'Vinish'), ' – vin fra danske netbutikker, forklaret. Data fra butikkernes egne sider, VIVC, Wikidata og Natural Earth.'),
    h('div', h('a', { href: '#/om' }, 'Metode og kilder'), ' · ', h('a', { href: '#/butikker' }, 'Butikker og fragt'), ' · ', h('a', { href: 'https://github.com/fbmell/vinish' }, 'GitHub'))));
  document.body.replaceChildren(top, main, foot);
  globalSearch(search, res);
}

function globalSearch(inp, box) {
  let sel = -1, items = [];
  const run = async () => {
    const q0 = fold(inp.value.trim()); box.replaceChildren(); sel = -1; items = [];
    if (q0.length < 2) { box.hidden = true; return; }
    const ws = await wines();
    const P = parseQuery(inp.value, D);
    // stavefejl rettet ("rieseling" → "riesling") – også for druer og regioner
    let q = q0; for (const [a, b] of P.fixed) q = q.replace(new RegExp('\\b' + a + '\\b'), b);
    const words = q.split(/\s+/);
    if (P.chips.length > P.words.length || P.fixed.length) box.appendChild(h('div.grp', 'Søger efter: ' + P.chips.join(' · ')));
    const hit = t => words.every(w => t.includes(w));
    const grp = (title, list) => { if (!list.length) return; box.appendChild(h('div.grp', title)); list.forEach(([href, label, sub]) => { const a = h('a', { href }, h('span', label), sub ? h('span.faint.small', { style: { marginLeft: 'auto' } }, sub) : null); items.push(a); box.appendChild(a); }); };
    grp('Druer', D.grapes.filter(g => hit(fold(g.name + ' ' + g.syn.join(' ')))).slice(0, 5).map(g => ['#/drue/' + g.id, g.name, g.color === 'r' ? 'rød' : 'hvid']));
    grp('Regioner og lande', [...D.countries.filter(c => hit(fold(c.name))).map(c => ['#/land/' + c.id, c.name, 'land']), ...D.regions.filter(r => hit(fold(r.name + ' ' + r.aliases.join(' ')))).map(r => ['#/region/' + r.id, r.name, (D.country[r.co] || {}).name])].slice(0, 6));
    const rs = relSort(P); const L = matchWines(ws, P, D).sort((a, b) => ((b.s & 1) - (a.s & 1)) || rs(a, b));
    grp('Vine', L.slice(0, 8).map(w => ['#/vin/' + w.id, wineName(w), w.p ? Math.round(w.p) + ' kr.' : '']));
    if (ws.length) box.appendChild(h('a', { href: '#/vine?q=' + encodeURIComponent(inp.value.trim()) }, h('b', L.length ? `Vis alle ${L.length.toLocaleString('da-DK')} vine →` : 'Søg blandt alle vine →')));
    box.hidden = !box.children.length;
  };
  let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });
  inp.addEventListener('focus', run);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(items.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); items.forEach((a, i) => a.classList.toggle('sel', i === sel)); }
    if (e.key === 'Enter') { const a = items[sel] || (hasWinesNow() ? null : items[0]); if (a) location.hash = a.getAttribute('href'); else location.hash = '#/vine?q=' + encodeURIComponent(inp.value.trim()); box.hidden = true; inp.blur(); }
    if (e.key === 'Escape') { box.hidden = true; inp.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.gsearch')) box.hidden = true; });
  box.addEventListener('click', () => { box.hidden = true; inp.value = ''; });
}
const hasWinesNow = () => D.wines.length > 0;

let seq = 0;
async function route() {
  const my = ++seq;
  const { route, args, q } = parseHash();
  const view = ROUTES[route] || 'notfound';
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === route || (a.dataset.r === 'vine' && route === 'vin') || (a.dataset.r === 'druer' && route === 'drue') || (a.dataset.r === 'kort' && (route === 'land' || route === 'region')) || (a.dataset.r === 'producenter' && route === 'producent') || (a.dataset.r === 'laer' && (route === 'quiz' || route === 'blind'))));
  const main = document.querySelector('#main');
  try {
    const mod = await import('./views/' + view + '.js');
    if (my !== seq) return;
    const el = h('div.fade-in');
    await mod.render(el, args, q);
    if (my !== seq) return;
    main.replaceChildren(el);
    if (!q._keep) window.scrollTo(0, 0);
    document.title = (el.dataset.title ? el.dataset.title + ' · ' : '') + 'Vinish';
  } catch (e) {
    console.error(e);
    main.replaceChildren(h('div.empty', h('h3', 'Noget gik galt'), h('p', String(e.message || e))));
  }
}

async function start() {
  shell();
  theme();
  document.querySelector('#main').appendChild(h('div', h('div.skeleton', { style: { height: '260px', borderRadius: '24px' } })));
  await init();
  wines(); // hent vinindekset i baggrunden
  window.addEventListener('hashchange', route);
  route();
  // Uden net: service worker (sw.js) leverer de gemte filer; en lille linje fortæller, hvilke priser der vises
  if ('serviceWorker' in navigator && (!/^(127\.0\.0\.1|localhost)$/.test(location.hostname) || localStorage.getItem('vinish.sw'))) navigator.serviceWorker.register('sw.js').catch(() => null);
  const off = () => { let b = document.querySelector('.offline'); if (navigator.onLine) { if (b) b.remove(); return; } if (!b) { b = h('div.offline'); document.body.appendChild(b); } b.textContent = 'Uden net – Vinish viser de gemte data' + (D.meta && D.meta.updated ? ` (priser fra ${new Date(D.meta.updated + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'short' })})` : '') + '.'; };
  window.addEventListener('online', off); window.addEventListener('offline', off); off();
}
start();
