// Vinish – app-skal: router, topbar, global søgning, tema.
import { BOX } from './features.js';
import { h, ICONS, LOGO, toast } from './ui.js';
import { D, init, wines, allWines, wineName, warmWine } from './data.js';
import { fold } from './lib/norm.js';
import * as store from './store.js';
import { parseQuery, matchWines, relSort } from './lib/search.js';
import { parseHash } from './nav.js';
import * as inst from './install.js';
import * as sync from './sync.js';

// Menuen: fem faste punkter (på mobil i bunden af skærmen), hver med sine undersider i rækken under toppen. more = sider, der hører til
// punktet uden at stå i rækken; [rute]: 'underside', der er markeret, når man står på ruten.
const NAV = [
  { r: '', t: 'Hjem', ic: 'home', sub: [] },
  { r: 'vine', t: 'Find vin', ic: 'search', sub: [['vine', 'Alle vine'], ['tilbud', 'Tilbud'], ['bedste-koeb', 'Bedste køb'], ['mad', 'Mad og vin'], ['forslag', 'Til dig'], ['tema', 'Temaer'], ['producenter', 'Producenter']], more: { vin: 'vine', scan: 'vine', producent: 'producenter', butikker: '', sammenlign: '', delt: '' } },
  { r: 'smagning', t: 'Smag', ic: 'glass', sub: [['smagning', 'Smag en vin'], ['dagens', 'Dagens gæt'], ['blind', 'Blindsmagning'], ['rum', 'Smag sammen']], more: { smag: 'smagning' } },
  { r: 'kaelder', t: 'Min vin', ic: 'cellar', sub: [['kaelder', 'Min kælder'], ['venner', 'Venner']], more: { ven: 'venner', eftersmag: '', saeson: '' } },
  { r: 'laer', t: 'Lær', ic: 'book', sub: [['laer', 'Forløb'], ['druer', 'Druer'], ['kort', 'Regioner og kort'], ['quiz', 'Quiz']], more: { drue: 'druer', land: 'kort', region: 'kort' } },
];
const ROUTES = {
  '': 'home', vine: 'wines', vin: 'wine', tilbud: 'deals', druer: 'grapes', drue: 'grape', kort: 'map', land: 'country', region: 'region',
  producenter: 'producers', producent: 'producer', mad: 'food', laer: 'learn', quiz: 'quiz', kaelder: 'cellar', forslag: 'suggest', sammenlign: 'compare', butikker: 'shops', om: 'about', 'bedste-koeb': 'value', kasse: 'box', scan: 'scan', blind: 'blind', tema: 'theme', delt: 'shared', dagens: 'daily', smag: 'sip', eftersmag: 'season', saeson: 'season', venner: 'friends', ven: 'friend', rum: 'room', smagning: 'taste'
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
  // ønskelisten: hjerte med antal vine (prisvagten – forsiden viser, hvad der er blevet billigere siden sidst)
  const hbadge = h('span.badge');
  const wishLink = h('a.iconbtn.boxlink', { href: '#/kaelder?tab=oenskeliste', title: 'Min ønskeliste (prisvagt)', 'aria-label': 'Min ønskeliste', html: ICONS.heart }, hbadge);
  const updW = () => { const n = store.get().wish.length; hbadge.textContent = n > 99 ? '99+' : n; hbadge.hidden = !n; };
  store.onChange(updW); updW();
  const top = h('header.top', h('div.top-in',
    h('a.logo', { href: '#/', html: LOGO + '<span>Vinish</span>' }),
    h('nav.nav', { 'aria-label': 'Hovedmenu' }, NAV.map(n => h('a', { href: '#/' + n.r, 'data-r': n.r }, n.t))),
    h('div.top-r', h('div.gsearch', { html: ICONS.search }, search, res),
      wishLink, BOX ? boxLink : null,
      h('button.iconbtn#themebtn', { type: 'button', title: 'Lys/mørk', onclick: () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') }))), h('nav.subnav', { 'aria-label': 'Undersider', hidden: true }));
  const bar = h('nav.bbar', { 'aria-label': 'Hovedmenu' }, NAV.map(n => h('a', { href: '#/' + n.r, 'data-r': n.r }, h('span', { html: ICONS[n.ic] }), n.t)));
  const main = h('main#main');
  const foot = h('footer', h('div.in',
    h('div', h('b', 'Vinish'), ' – vin fra danske netbutikker, forklaret. Data fra butikkernes egne sider, VIVC, Wikidata og Natural Earth.'),
    h('div', h('a', { href: '#/om' }, 'Metode og kilder'), ' · ', h('a', { href: '#/butikker' }, 'Butikker og fragt'), ' · ', h('a', { href: 'https://github.com/fbmell/vinish' }, 'GitHub'), ' · ', h('a.themelink', { href: 'javascript:void 0', onclick: () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') }, 'Lyst/mørkt'), ' ', inst.installLink())));
  document.body.replaceChildren(top, main, foot, bar);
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
    box.style.setProperty('--gtop', Math.round(inp.getBoundingClientRect().bottom + 6) + 'px');
    box.hidden = !box.children.length;
  };
  let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });
  inp.addEventListener('focus', () => { run(); wines().then(() => allWines()).then(() => { if (document.activeElement === inp) run(); }).catch(() => { }); }); // de udsolgte kommer med i søgningen
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(items.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); items.forEach((a, i) => a.classList.toggle('sel', i === sel)); }
    if (e.key === 'Enter') { const a = items[sel] || (hasWinesNow() ? null : items[0]); if (a) location.hash = a.getAttribute('href'); else location.hash = '#/vine?q=' + encodeURIComponent(inp.value.trim()); box.hidden = true; inp.blur(); }
    if (e.key === 'Escape') { box.hidden = true; inp.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.gsearch')) box.hidden = true; });
  box.addEventListener('click', () => { box.hidden = true; inp.value = ''; });
}
const hasWinesNow = () => D.wines.length > 0;

function markNav(route) {
  const S = NAV.find(n => n.r === route || n.sub.some(x => x[0] === route) || (n.more && route in n.more));
  document.querySelectorAll('.nav a, .bbar a').forEach(a => { const on = !!S && a.dataset.r === S.r; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const bar = document.querySelector('.subnav'), cur = S && S.more && route in S.more ? S.more[route] : route;
  bar.hidden = !S || !S.sub.length; if (bar.hidden) return;
  if (bar.dataset.s !== S.r) { bar.dataset.s = S.r; bar.replaceChildren(h('div.subnav-in', S.sub.map(([r, t]) => h('a', { href: '#/' + r, 'data-r': r }, t)))); }
  bar.querySelectorAll('a').forEach(a => { const on = a.dataset.r === cur; a.classList.toggle('on', on); if (on) { const p = a.parentNode; p.scrollLeft = Math.max(0, a.offsetLeft - p.clientWidth / 2 + a.offsetWidth / 2); } });
}
let seq = 0;
async function route(stay) { // stay = tegn siden igen samme sted (prisvalget)
  const my = ++seq;
  const { route, args, q } = parseHash();
  if (route === 'kasse' && !BOX) { location.replace('#/'); return; }
  const view = ROUTES[route] || 'notfound';
  markNav(route);
  const main = document.querySelector('#main');
  try {
    const mod = await import('./views/' + view + '.js');
    if (my !== seq) return;
    const el = h('div.fade-in');
    await mod.render(el, args, q);
    if (my !== seq) return;
    main.replaceChildren(el);
    if (stay !== true && !q._keep) window.scrollTo(0, 0);
    document.title = (el.dataset.title ? el.dataset.title + ' · ' : '') + 'Vinish';
  } catch (e) {
    console.error(e);
    main.replaceChildren(h('div.empty', h('h3', 'Noget gik galt'), h('p', String(e.message || e))));
  }
}

// Flytningen til vinish.dk (14/12 2026). GitHub sender fbmell.github.io/vinish videre, men den gemte offline-kopi
// (service worker) blev hængende på den gamle adresse – den henter dog stadig nye programfiler gennem videresendelsen,
// så denne kode kører dér. Brugerens data (kælder, noter, vurderinger, ønskeliste) følger adressen i browseren, så de
// sendes med i adressens #-del, som aldrig sendes til en server, og flettes ind på vinish.dk. Kun Vinish' egen
// offline-kopi og egne nøgler røres (Flasker og champagnesiden bor på samme github.io-adresse).
const HOME = 'https://vinish.dk/';
async function moveHome() {
  if (location.hostname !== 'fbmell.github.io') return false;
  const ls = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const data = ls('vinish.moved') ? '' : ls('vinish.v1'), th = ls('vinish.theme');
  try { for (const r of await navigator.serviceWorker.getRegistrations()) if (/\/vinish\/$/.test(r.scope)) await r.unregister(); } catch (e) { }
  try { for (const k of await caches.keys()) if (k.startsWith('vinish-')) await caches.delete(k); } catch (e) { }
  try { if (data) localStorage.setItem('vinish.moved', '1'); } catch (e) { }
  const to = location.hash.length > 1 ? location.hash.slice(1) : '/';
  location.replace(HOME + '#flyt' + (data && data.length < 1.5e6 ? '=' + encodeURIComponent(data) : '') + (th ? '&tema=' + th : '') + '&til=' + encodeURIComponent(to));
  return true;
}
function arrive() {
  const m = location.hash.match(/^#flyt(?:=([^&]*))?(?:&tema=([a-z]*))?(?:&til=(.*))?$/); if (!m) return;
  history.replaceState(null, '', location.pathname + '#' + (m[3] ? decodeURIComponent(m[3]) : '/')); // dataene ud af adressen med det samme
  try { if (m[2] && !localStorage.getItem('vinish.theme')) localStorage.setItem('vinish.theme', m[2]); } catch (e) { }
  if (!m[1]) return;
  try { store.importJSON(decodeURIComponent(m[1]), 'merge'); setTimeout(() => toast('Vinish bor nu på vinish.dk – dine data er flyttet med.', 6000), 600); }
  catch (e) { setTimeout(() => toast('Dine data kunne ikke flyttes automatisk. Har du en eksport-fil, kan du indlæse den under Min kælder.', 9000), 600); }
}

// Link fra en anden enhed: #synk=<kode> → spørg, forbind og vis Min kælder → Eksport og import. Koden står kun i #-delen
// (sendes aldrig til GitHub Pages) og fjernes fra adressen med det samme.
function syncArrive() {
  const m = location.hash.match(/^#synk=([a-z0-9-]+)$/i); if (!m) return false;
  history.replaceState(null, '', location.pathname + '#/kaelder?tab=data'); route();
  const c = sync.clean(m[1]), cur = sync.status();
  if (!sync.enabled) { toast('Synkronisering er ikke slået til på Vinish endnu.', 6000); return true; }
  if (!sync.validCode(c) || cur.code === c) return true;
  setTimeout(() => {
    if (!confirm('Forbind denne enhed med synkoden?\n\nDine data her (kælder, vurderinger, noter, ønskeliste og likes) flettes sammen med dataene fra den anden enhed.' + (cur.on ? '\n\nDenne enhed bruger i dag en anden synkode – den slås fra.' : ''))) return;
    sync.turnOn(c).then(() => { route(); const s = sync.status(); toast(s.err ? 'Kunne ikke synkronisere: ' + s.err : 'Forbundet – dine data er synkroniseret.', 6000); });
  }, 300);
  return true;
}

async function start() {
  if (await moveHome()) return;
  arrive();
  inst.init();
  shell();
  theme();
  document.querySelector('#main').appendChild(h('div', h('div.skeleton', { style: { height: '260px', borderRadius: '24px' } })));
  { const { route: r, args } = parseHash(); if (r === 'vin' && args[0]) { warmWine(args[0]).catch(() => { }); import('./views/wine.js').catch(() => { }); } } // et delt link til en vin
  await init();
  window.addEventListener('hashchange', () => { if (!syncArrive()) route(); });
  window.addEventListener('vinish:antal', () => route(true)); // prisvalget 1/6/12 flasker
  if (!syncArrive()) await route();
  sync.start();
  setTimeout(() => wines(), 1200); // hent vinindekset i baggrunden, når den første side er vist (søgning og næste side er så klar)
  setTimeout(() => { try { if (localStorage.getItem('vinish.rum')) import('./room.js').then(m => m.sweep()).catch(() => { }); } catch (e) { } }, 6000); // slet glemte "Smag sammen"-rum
  // Uden net: service worker (sw.js) leverer de gemte filer; en lille linje fortæller, hvilke priser der vises
  if ('serviceWorker' in navigator && (!/^(127\.0\.0\.1|localhost)$/.test(location.hostname) || localStorage.getItem('vinish.sw'))) navigator.serviceWorker.register('sw.js').catch(() => null);
  const off = () => { let b = document.querySelector('.offline'); if (navigator.onLine) { if (b) b.remove(); return; } if (!b) { b = h('div.offline'); document.body.appendChild(b); } b.textContent = 'Uden net – Vinish viser de gemte data' + (D.meta && D.meta.updated ? ` (priser fra ${new Date(D.meta.updated + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'short' })})` : '') + '.'; };
  window.addEventListener('online', off); window.addEventListener('offline', off); off();
}
start();
