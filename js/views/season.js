// Vinish-sæsonen (#/saeson/<ÅÅÅÅ-sæson>): "Wrapped" efter hver sæson – forår, sommer, efterår, vinter. Fuld skærm, ét budskab pr. slide,
// tryk til højre/venstre (eller piletasterne) for at bladre. Sidste slide er et billede, man kan dele (canvas → PNG → telefonens deleknap).
// Bredde og opdagelser, aldrig mængde. Data: palate.seasonRecap (kun brugerens egne vurderinger og smagninger i browseren).
import { h, toast } from '../ui.js';
import { D, wines, wineName } from '../data.js';
import { price } from '../lib/price.js';
import { kr } from '../lib/norm.js';
import * as store from '../store.js';
import * as P from '../lib/palate.js';

const X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
// farver pr. sæson: accent og baggrund (også i delebilledet)
export const SEASON_COL = { vinter: ['#8fb3e0', '#0f1622', '#1b2a40'], foraar: ['#9fd08a', '#101a12', '#1f3522'], sommer: ['#f0c45e', '#1c160c', '#3a2b12'], efteraar: ['#e98a55', '#1d110c', '#3b1d14'] };
const nameOf = w => w.free ? P.freeName(w) : wineName(w);
const STARS = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const list = (a, k) => a.length <= 1 ? a.join('') : a.slice(0, k - 1).join(', ') + (a.length > k ? ` og ${a.length - k + 1} til` : ' og ' + a[Math.min(a.length, k) - 1]);

export async function render(el, [key]) {
  const h0 = location.hash;
  await wines();
  const today = new Date(), cur = P.seasonOf(today);
  const s = P.seasonByKey(key) || cur;
  const r = P.seasonRecap(store.get(), D, s.key);
  if (location.hash !== h0) return;
  el.dataset.title = s.label;
  if (!r) { location.replace('#/kaelder?tab=smag'); toast(`Ingen opsummering for ${s.label} – den kræver mindst ${P.SEASON_MIN} vurderede vine`); return; }
  const now = s.key === cur.key;
  if (!now) store.palFeedback('saeson:' + s.key, 'set'); // set: forsidekortet forsvinder
  const [acc, bg, bg2] = SEASON_COL[s.id];
  const ov = h('div.sip.ssn', { role: 'dialog', 'aria-modal': 'true', 'aria-label': s.din + ' på Vinish', style: { '--acc': acc, '--sbg': bg, '--sbg2': bg2 } });
  document.querySelectorAll('body > .sip').forEach(x => x.remove());
  document.body.append(ov); document.body.classList.add('sip-open');
  const off = () => { ov.remove(); document.body.classList.remove('sip-open'); document.removeEventListener('keydown', key_); };
  window.addEventListener('hashchange', off, { once: true });
  const leave = () => { if (window.__ssnFrom) { window.__ssnFrom = null; history.back(); } else location.replace('#/kaelder?tab=smag'); };

  const big = (v, t) => h('div.ssn-num', h('b', String(v)), h('span', t));
  const W = x => x.w.free ? h('b', nameOf(x.w)) : h('a', { href: '#/vin/' + x.w.id }, nameOf(x.w));
  const slides = [];
  // 1) indledning: bredden
  slides.push(() => [h('div.ssn-kick', 'Vinish · ' + s.label + (now ? ' · indtil nu' : '')), h('h1.ssn-h', `${s.din} i glasset`),
    h('div.ssn-nums', big(r.countries.length, r.countries.length === 1 ? 'land' : 'lande'), big(r.grapes.length, r.grapes.length === 1 ? 'drue' : 'druer'), r.fresh ? big(r.fresh, r.fresh === 1 ? 'nyt stempel' : 'nye stempler') : null),
    h('p.ssn-lede', now ? `Sæsonen er ikke slut endnu – her er den indtil nu. Tryk for at bladre.` : 'Tryk i højre side for at bladre, i venstre for at gå tilbage.')]);
  // 2) arketypen
  slides.push(() => [h('div.ssn-kick', 'Din sæsontype'), h('h1.ssn-h.ssn-arch', { style: { '--len': Math.max(...r.arch.name.split(' ').map(x => x.length)) } }, r.arch.name), h('p.ssn-lede.big', r.arch.why)]);
  // 3) hvor du var
  slides.push(() => [h('div.ssn-kick', 'Hvor du var'), h('h1.ssn-h', r.countries.length === 1 ? D.country[r.countries[0]].name : list(r.countries.map(c => D.country[c].name), 4)),
    r.newR.length || r.newC.length ? h('div.ssn-stamps', [...r.newR.map(x => [D.region[x].name, (D.country[D.region[x].co] || {}).name || '']), ...r.newC.filter(c => !r.newR.some(x => D.region[x].co === c)).map(c => [D.country[c].name, 'nyt land'])].slice(0, 6)
      .map(([b, t], i) => h('div.sip-stamp.pop', { style: { animationDelay: i * 0.12 + 's', transform: `rotate(${(i * 23) % 15 - 7}deg)` } }, h('b', b), h('span', t)))) : null,
    h('p.ssn-lede', r.grapes.length ? `Druerne: ${list(r.grapes.map(g => D.grape[g].name), 5)}.` + (r.newG.length ? ` Nye for dig: ${list(r.newG.map(g => D.grape[g].name), 3)}.` : '') : '')]);
  // 4) næsen
  if (r.nose || r.hit) slides.push(() => [h('div.ssn-kick', 'Din næse'), r.nose ? h('h1.ssn-h', r.nose.a) : h('h1.ssn-h', Math.round(r.hit[0] / r.hit[1] * 100) + ' %'),
    h('p.ssn-lede.big', r.nose ? `Sæsonens signaturduft – du fandt den i ${r.nose.k} af ${r.nose.n} smagninger.` : 'af de typiske dufte fandt du i duftspillet.'),
    r.nose && r.hit ? h('p.ssn-lede', `I duftspillet fandt du ${r.hit[0]} af ${r.hit[1]} typiske dufte (${Math.round(r.hit[0] / r.hit[1] * 100)} %).`) : null]);
  // 5) sæsonens vin, bedste køb og sweet spot
  slides.push(() => [h('div.ssn-kick', 'Sæsonens vin'), h('h1.ssn-h.ssn-wine', W(r.best)), h('div.ssn-stars', { 'aria-label': r.best.stars + ' stjerner' }, STARS(r.best.stars)),
    r.cheapFav && r.cheapFav !== r.best ? h('div.ssn-card', h('div.ssn-lbl', 'Bedste køb'), h('div', W(r.cheapFav), ` – ${r.cheapFav.stars} stjerner for ${kr(price(r.cheapFav.w))} kr.`)) : null,
    r.sweet ? h('div.ssn-card', h('div.ssn-lbl', 'Dit sweet spot'), h('div', r.sweet[0] === r.sweet[1] ? `Dine favoritter kostede omkring ${r.sweet[0]} kr.` : `Dine favoritter kostede ${r.sweet[0]}–${r.sweet[1]} kr.`)) : null]);
  // 6) overraskelsen
  if (r.surprise) { const x = r.surprise.x; slides.push(() => [h('div.ssn-kick', 'Sæsonens overraskelse'), h('h1.ssn-h.ssn-wine', W(x)),
    h('p.ssn-lede.big', x.w.sc ? `Kritikerne gav den ${x.w.sc} point. Du gav den ${x.stars} stjerner – mere end pointene lovede.` : `Du gav den ${x.stars} stjerner – mere end du plejer (${String(Math.round(r.avg * 10) / 10).replace('.', ',')} i snit).`)]); }
  // 7) siden sidst
  if (r.change.length) slides.push(() => [h('div.ssn-kick', 'Siden ' + r.prev.def), h('h1.ssn-h', 'Sådan har din smag flyttet sig'), h('ul.ssn-list', r.change.map(t => h('li', t)))]);
  // 8) del
  let img = null;
  slides.push(() => { const box = h('div.ssn-share');
    shareCanvas(r, now).then(c => { img = c; box.replaceChildren(h('img', { src: c.toDataURL('image/png'), alt: `${s.din}: ${r.arch.name}` })); });
    return [h('div.ssn-kick', 'Del din sæson'), box,
      h('div.ssn-btns', h('button.sip-go', { type: 'button', onclick: async e => { e.stopPropagation(); if (img) await share(img, s); } }, 'Del billedet'),
        h('a.sip-sec', { href: '#/kaelder?tab=smag', onclick: e => { e.stopPropagation(); } }, 'Se alle dine sæsoner'))]; });

  let i = 0;
  const go = d => { const n = i + d; if (n < 0) return; if (n >= slides.length) { leave(); return; } i = n; draw(); };
  function draw() {
    const body = h('div.ssn-body', { onclick: e => { if (e.target.closest('a, button')) return; const x = e.clientX / innerWidth; go(x < 0.33 ? -1 : 1); } }, ...slides[i]().filter(x => x != null && x !== false));
    ov.replaceChildren(h('div.sip-in',
      h('div.sip-top', h('button.sip-x', { type: 'button', 'aria-label': 'Luk', html: X_SVG, onclick: leave }), h('div.sip-prog.ssn-prog', slides.map((_, k) => h('i' + (k <= i ? '.on' : '')))),
        h('div.ssn-pg', `${i + 1}/${slides.length}`)),
      body,
      h('div.ssn-nav', h('button.sip-sec', { type: 'button', disabled: i === 0 || null, onclick: () => go(-1) }, '← Tilbage'), h('button.sip-sec', { type: 'button', onclick: () => go(1) }, i === slides.length - 1 ? 'Færdig' : 'Næste →'))));
    body.classList.add('in');
  }
  const key_ = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') leave(); };
  document.addEventListener('keydown', key_);
  draw();
}

// ---------- delebilledet: 1080×1350 (4:5, passer i de fleste apps) ----------
export async function shareCanvas(r, now) {
  const s = r.s, [acc, bg, bg2] = SEASON_COL[s.id];
  try { await Promise.all([document.fonts.load('600 110px Fraunces'), document.fonts.load('500 36px Inter'), document.fonts.load('600 26px Inter')]); } catch (e) { }
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, bg2); g.addColorStop(1, bg); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.globalAlpha = 0.18; x.fillStyle = acc; x.beginPath(); x.arc(930, 170, 260, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
  const SERIF = 'Fraunces, Georgia, serif', SANS = 'Inter, system-ui, sans-serif';
  const fit = (t, font, max) => { x.font = font; if (x.measureText(t).width <= max) return t; while (t.length > 1 && x.measureText(t + '…').width > max) t = t.slice(0, -1); return t.trimEnd() + '…'; };
  const wrap = (t, font, max, lines) => { x.font = font; const out = []; let line = ''; for (const w of t.split(' ')) { const tt = line ? line + ' ' + w : w; if (x.measureText(tt).width > max && line) { out.push(line); line = w; } else line = tt; } if (line) out.push(line);
    if (out.length > lines) { out.length = lines; out[lines - 1] = fit(out[lines - 1] + ' …', font, max); } return out; };
  const M = 84, Wd = 1080 - 2 * M;
  x.fillStyle = acc; x.font = `600 26px ${SANS}`; x.letterSpacing = '6px'; x.fillText('VINISH', M, 118); x.letterSpacing = '0px';
  x.fillStyle = 'rgba(255,255,255,.7)'; x.font = `500 30px ${SANS}`; x.textAlign = 'right'; x.fillText(s.label + (now ? ' · indtil nu' : ''), 1080 - M, 118); x.textAlign = 'left';
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `500 46px ${SERIF}`; x.fillText(`${s.din} i glasset`, M, 250);
  let y = 250; x.fillStyle = acc;
  for (const l of wrap(r.arch.name, `600 112px ${SERIF}`, Wd, 2)) { y += 120; x.font = `600 112px ${SERIF}`; x.fillText(l, M, y); }
  x.fillStyle = 'rgba(255,255,255,.88)'; y += 26;
  for (const l of wrap(r.arch.why, `400 34px ${SANS}`, Wd, 3)) { y += 48; x.font = `400 34px ${SANS}`; x.fillText(l, M, y); }
  y += 54; x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(M, y); x.lineTo(1080 - M, y); x.stroke();
  const rows = [['Druer', list(r.grapes.map(gg => D.grape[gg].name), 3)], ['Lande', list(r.countries.map(cc => D.country[cc].name), 4)],
    r.fresh ? ['Nye stempler', list([...r.newR.map(id => D.region[id].name), ...r.newC.filter(cc => !r.newR.some(id => D.region[id].co === cc)).map(cc => D.country[cc].name)], 3)] : null,
    r.nose ? ['Signaturduft', r.nose.a] : null, ['Sæsonens vin', nameOf(r.best.w) + '  ' + STARS(r.best.stars)]].filter(Boolean);
  for (const [k, v] of rows) { if (y > 1180) break; y += 62; x.fillStyle = 'rgba(255,255,255,.55)'; x.font = `600 22px ${SANS}`; x.letterSpacing = '3px'; x.fillText(k.toUpperCase(), M, y); x.letterSpacing = '0px';
    y += 46; x.fillStyle = '#fff'; x.fillText(fit(v, `500 38px ${SANS}`, Wd), M, y); }
  x.fillStyle = acc; x.font = `600 30px ${SANS}`; x.fillText('vinish.dk', M, 1270);
  x.fillStyle = 'rgba(255,255,255,.5)'; x.font = `400 24px ${SANS}`; x.textAlign = 'right'; x.fillText('priser, druer og din smag', 1080 - M, 1270); x.textAlign = 'left';
  return c;
}
async function share(c, s) {
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) return;
  const file = new File([blob], `vinish-${s.key}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `${s.din} på Vinish` }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = h('a', { href: URL.createObjectURL(blob), download: file.name }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Billedet er gemt i dine overførsler');
}
