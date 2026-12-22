// Rigtige HTML-sider til søgemaskiner og delte links: /drue/<id>/, /region/<id>/, /land/<id>/ og /vin/<navn>/ (vine i mindst PAGE_SHOPS
// butikker) + sitemap.xml. Selve appen ligger bag # i adressen, som Google ikke ser. Kaldes af assemble.mjs, så siderne altid følger
// priserne; mapperne skrives forfra hver gang (rør dem ikke i hånden). Kun Vinish' egne tekster og fakta – ikke butikkernes beskrivelser.
import fs from 'node:fs'; import path from 'node:path';
import { fold, kr, TYPES } from '../js/lib/norm.js';
const PAGE_SHOPS = 3, SITE = 'https://vinish.dk', MARK = '<!-- skrevet af scrape/pages.mjs -->';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => fold(s).replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
const cp = w => w.pm || w.p;
const LV = ['', 'lav', 'lav til middel', 'middel', 'middel til høj', 'høj'], BODY = ['', 'let', 'let til middel', 'middel', 'middel til fyldig', 'fyldig'];

export function writePages({ root, date, rows, W, kb, shops }) {
  const G = kb.grapes, R = kb.regions, C = kb.countries, by = L => Object.fromEntries(L.map(x => [x.id, x])), g1 = by(G), r1 = by(R), c1 = by(C), sh = by(shops);
  const day = new Date(date + 'T12:00').toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' });
  for (const d of ['drue', 'region', 'land', 'vin']) { // kun mapper, denne fil selv har skrevet
    const p = path.join(root, d); if (!fs.existsSync(p)) continue;
    for (const x of fs.readdirSync(p)) { const f = path.join(p, x, 'index.html'); if (fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(MARK)) fs.rmSync(path.join(p, x), { recursive: true }); }
  }
  const urls = ['/'];
  const page = (url, { title, desc, h1, app, body, ld, crumb }) => {
    const u = SITE + url, dir = path.join(root, url); fs.mkdirSync(dir, { recursive: true }); urls.push(url);
    fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="da">
<head>
${MARK}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${u}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Vinish"><meta property="og:locale" content="da_DK">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${SITE}/img/og.jpg">
<link rel="icon" href="/img/icon-192.png">
<link rel="stylesheet" href="/css/vinish.css?v=1">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body class="static">
<header class="top"><div class="top-in"><a class="logo" href="/">Vinish</a><nav class="snav"><a href="/#/vine">Find vin</a><a href="/#/tilbud">Tilbud</a><a href="/#/druer">Druer</a><a href="/#/kort">Kort</a></nav></div></header>
<main>
<div class="crumbs"><a href="/">Vinish</a>${crumb.map(([h, t]) => `<span>›</span>${h ? `<a href="${h}">${esc(t)}</a>` : esc(t)}`).join('')}</div>
<h1>${esc(h1)}</h1>
${body}
<p><a class="btn pri" href="/#${app}">Åbn på Vinish – søg, sammenlign og gem</a></p>
</main>
<footer><div class="in"><div><b>Vinish</b> – vin fra danske netbutikker, forklaret. Priser hentet ${day} fra butikkernes egne sider; de kan have ændret sig.</div><div><a href="/#/om">Metode og kilder</a></div></div></footer>
</body>
</html>
`);
  };
  const name = w => { const a = fold(w.pr), b = fold(w.n); return (w.pr && b !== a && !b.startsWith(a + ' ') ? w.pr + ' ' : '') + w.n + (w.y ? ' ' + w.y : '') + (w.z !== 75 ? ` (${String(w.z).replace('.', ',')} cl)` : ''); };
  const live = rows.filter(w => w.s & 1);
  // vinsiderne: én adresse pr. navn (årgang og størrelse er med i navnet)
  const wineUrl = new Map(), taken = new Set();
  for (const w of [...live].sort((a, b) => (b.sh || []).length - (a.sh || []).length || (a.id < b.id ? -1 : 1))) { if ((w.sh || []).length < PAGE_SHOPS) continue; const s = slug(name(w)); if (!s || taken.has(s)) continue; taken.add(s); wineUrl.set(w.id, `/vin/${s}/`); }
  const href = w => wineUrl.get(w.id) || '/#/vin/' + w.id;
  const price = w => `${kr(cp(w))} kr.${w.pm ? ` <span class="tiny muted">pr. fl. ved ${w.pq}</span>` : ''}`;
  const table = L => `<div class="card scroll-x" style="padding:0"><table class="tbl"><thead><tr><th>Vin</th><th>Type</th><th class="r">Laveste pris</th><th class="r">Butikker</th></tr></thead><tbody>${L.map(w => `<tr><td><a href="${href(w)}">${esc(name(w))}</a></td><td class="muted">${TYPES[w.c] || ''}</td><td class="r num">${price(w)}</td><td class="r">${(w.sh || []).length}</td></tr>`).join('')}</tbody></table></div>`;
  // de vine, flest butikker har, først; højst to pr. producent; vine over 1.000 kr. er ikke med
  const best = (L, n = 20) => { const per = {}, fam = new Set(); return [...L].filter(w => cp(w) <= 1000).sort((a, b) => (b.sh || []).length - (a.sh || []).length || (b.sc || 0) - (a.sc || 0) || cp(a) - cp(b) || (a.id < b.id ? -1 : 1)).filter(w => !fam.has(w.fid) && fam.add(w.fid) && (per[w.pr] = (per[w.pr] || 0) + 1) <= 2).slice(0, n); };
  const med = L => { const s = L.filter(w => w.z === 75).map(cp).sort((a, b) => a - b); return s.length ? Math.round(s[s.length >> 1]) : null; };
  const list = (L, u) => L.map(x => `<a class="chip" href="${u}${x.id}/">${esc(x.name)}</a>`).join(' ');
  const stock = (L, what) => { const m = med(L); return L.length ? `<p>Vinish følger lige nu <b>${kr(L.length)} ${L.length === 1 ? 'vin' : 'vine'}</b> ${what} på lager i danske netbutikker${m ? `. Halvdelen koster under ${kr(m)} kr. pr. flaske` : ''}.</p>` : ''; };
  const wR = {}, wC = {}, wG = {}; const up = id => { const o = []; for (let x = id, k = 0; x && r1[x] && k < 6; x = r1[x].parent, k++) o.push(x); return o; };
  for (const w of live) { for (const x of up(w.r)) (wR[x] = wR[x] || []).push(w); if (w.co) (wC[w.co] = wC[w.co] || []).push(w); for (const x of w.g || []) (wG[x] = wG[x] || []).push(w); }
  const okG = new Set(G.filter(g => (wG[g.id] || []).length >= 3 || g.text).map(g => g.id)), okR = new Set(R.filter(r => (wR[r.id] || []).length >= 3).map(r => r.id)), okC = new Set(C.filter(c => (wC[c.id] || []).length >= 3).map(c => c.id));
  const grapes = ids => (ids || []).filter(x => okG.has(x)).map(x => g1[x]), regs = ids => (ids || []).filter(x => okR.has(x)).map(x => r1[x]);

  for (const g of G) { if (!okG.has(g.id)) continue; const L = wG[g.id] || [], sim = grapes((g.similar || []).map(x => x[0])).slice(0, 6), rc = {}; for (const w of L) if (w.r) rc[w.r] = (rc[w.r] || 0) + 1;
    const top = regs(Object.entries(rc).sort((a, b) => b[1] - a[1]).map(x => x[0])).slice(0, 8);
    page(`/drue/${g.id}/`, { title: `${g.name}: smag, mad og priser – Vinish`, desc: `${g.name} smager typisk af ${(g.aromas || []).slice(0, 4).join(', ')}. Se hvad den passer til, og hvad vinene koster i danske butikker.`, h1: g.name, app: '/drue/' + g.id, crumb: [['/#/druer', 'Druer'], [null, g.name]],
      body: `<p class="lede">${esc(g.text)}</p>
<p>${g.color === 'r' ? 'Rød' : 'Hvid'} drue${g.origin ? ` fra ${esc(g.origin)}` : ''}. Kroppen er ${BODY[g.body]}, syren ${LV[g.acid]}${g.color === 'r' && g.tannin ? ` og tanninen ${LV[g.tannin]}` : ''}.${(g.syn || []).length ? ` Kaldes også ${esc(g.syn.slice(0, 5).join(', '))}.` : ''}</p>
<h2>Smager af</h2><p class="chips">${(g.aromas || []).map(a => `<span class="chip gold">${esc(a)}</span>`).join(' ')}</p>
<h2>Passer til</h2><p class="chips">${(g.food || []).map(a => `<span class="chip">${esc(a)}</span>`).join(' ')}</p>
${(g.parents || []).length ? `<h2>Slægt</h2><p>Forældre: ${esc(g.parents.map(p => p.name).join(' × '))} (kilde: VIVC).</p>` : ''}
${L.length ? `<h2>Vine med ${esc(g.name)} i danske butikker</h2>${stock(L, 'med druen')}${table(best(L))}` : ''}
${top.length ? `<h2>Regioner</h2><p class="chips">${list(top, '/region/')}</p>` : ''}${sim.length ? `<h2>Druer i samme stil</h2><p class="chips">${list(sim, '/drue/')}</p>` : ''}` }); }
  for (const r of R) { if (!okR.has(r.id)) continue; const L = wR[r.id], co = c1[r.co], ch = regs(R.filter(x => x.parent === r.id).map(x => x.id)), pa = r.parent && okR.has(r.parent) ? r1[r.parent] : null;
    page(`/region/${r.id}/`, { title: `Vin fra ${r.name}: druer, stil og priser – Vinish`, desc: `${r.name}${co ? ' i ' + co.name : ''}: ${r.text}`.slice(0, 155), h1: `Vin fra ${r.name}`, app: '/region/' + r.id, crumb: [co ? [okC.has(co.id) ? `/land/${co.id.toLowerCase()}/` : null, co.name] : null, pa ? [`/region/${pa.id}/`, pa.name] : null, [null, r.name]].filter(Boolean),
      body: `<p class="lede">${esc(r.text)}</p>${r.climate ? `<p>Klima: ${esc(r.climate)}.${r.aging ? ` Vinene kan typisk gemmes ${r.aging[0]}–${r.aging[1]} år.` : ''}</p>` : ''}
${grapes(r.grapes).length ? `<h2>Druer</h2><p class="chips">${list(grapes(r.grapes), '/drue/')}</p>` : ''}
<h2>Vine fra ${esc(r.name)} i danske butikker</h2>${stock(L, 'herfra')}${table(best(L))}
${ch.length ? `<h2>Områder</h2><p class="chips">${list(ch, '/region/')}</p>` : ''}` }); }
  for (const c of C) { if (!okC.has(c.id)) continue; const L = wC[c.id], ch = regs(R.filter(x => x.co === c.id && !x.parent).map(x => x.id));
    page(`/land/${c.id.toLowerCase()}/`, { title: `Vin fra ${c.name}: regioner, druer og priser – Vinish`, desc: String(c.text || `Vin fra ${c.name} i danske netbutikker.`).slice(0, 155), h1: `Vin fra ${c.name}`, app: '/land/' + c.id, crumb: [['/#/kort', 'Lande'], [null, c.name]],
      body: `<p class="lede">${esc(c.text)}</p>${ch.length ? `<h2>Regioner</h2><p class="chips">${list(ch, '/region/')}</p>` : ''}
${grapes(c.grapes).length ? `<h2>Druer</h2><p class="chips">${list(grapes(c.grapes), '/drue/')}</p>` : ''}
<h2>Vine fra ${esc(c.name)} i danske butikker</h2>${stock(L, 'herfra')}${table(best(L))}` }); }
  for (const w of live) { const u = wineUrl.get(w.id); if (!u) continue; const d = W[w.fid.slice(0, 2)][w.id], N = name(w), O = d.offers.filter(o => o.st && !o.ep).sort((a, b) => a.p - b.p), r = r1[w.r], co = c1[w.co], P = O.map(o => o.p);
    const intl = (d.scores || []).filter(s => s.intl && !s.of && !s.gm);
    page(u, { title: `${N}: pris i ${O.length} butikker – Vinish`, desc: `${N}${r ? ' fra ' + r.name : ''}: sammenlign prisen i ${O.length} danske butikker. Fra ${kr(P[0])} kr. for én flaske${w.pm ? `, ${kr(w.pm)} kr. pr. flaske ved ${w.pq}` : ''}.`, h1: N, app: '/vin/' + w.id, crumb: [co && okC.has(co.id) ? [`/land/${co.id.toLowerCase()}/`, co.name] : null, r && okR.has(r.id) ? [`/region/${r.id}/`, r.name] : null, [null, N]].filter(Boolean),
      ld: { '@context': 'https://schema.org', '@type': 'Product', name: N, category: TYPES[w.c], ...(w.pr ? { brand: { '@type': 'Brand', name: w.pr } } : {}), offers: { '@type': 'AggregateOffer', priceCurrency: 'DKK', lowPrice: Math.min(...P), highPrice: Math.max(...P), offerCount: O.length } },
      body: `<p class="lede">${[TYPES[w.c], r ? 'fra ' + esc(r.name) : null, co ? 'i ' + esc(co.name) : null].filter(Boolean).join(' ')}. Fra ${kr(P[0])} kr. for én flaske${w.pm ? ` og ${kr(w.pm)} kr. pr. flaske ved køb af ${w.pq}` : ''}.</p>
<h2>Priser i danske butikker</h2><div class="card scroll-x" style="padding:0"><table class="tbl"><thead><tr><th>Butik</th><th class="r">1 flaske</th><th>Mængdepris pr. flaske</th></tr></thead><tbody>${O.map(o => `<tr><td><a href="${esc(o.u)}" rel="nofollow noopener">${esc((sh[o.s] || {}).name || o.s)}</a>${o.mbr ? ' <span class="tiny muted">(medlemspris)</span>' : ''}</td><td class="r num">${kr(o.p)} kr.</td><td class="muted">${(o.t || []).map(([n, p]) => `${kr(p)} kr. ved ${n}`).join(', ') || '–'}</td></tr>`).join('')}</tbody></table></div>
${grapes(w.g).length ? `<h2>Druer</h2><p class="chips">${list(grapes(w.g), '/drue/')}</p>` : ''}
${intl.length ? `<h2>Kritikerpoint, som butikkerne oplyser</h2><p>${intl.slice(0, 6).map(s => `${esc(s.c)}: <b>${String(s.v).replace('.', ',')}</b>`).join(' · ')}</p>` : ''}
${d.dw && d.dw.from ? `<h2>Hvornår skal den drikkes?</h2><p>${d.dw.from}–${d.dw.to}${d.dw.src === 'estimat' ? ' (Vinish’ estimat ud fra drue, region og årgang)' : ''}.</p>` : ''}` }); }
  fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${date}</lastmod></url>`).join('\n') + '\n</urlset>\n');
  return { drue: okG.size, region: okR.size, land: okC.size, vin: wineUrl.size };
}
