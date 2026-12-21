// Megavin – køres på https://www.megavin.dk. Magento (Luma-lignende) kategorisider, 72 pr. side (?product_list_limit=72&p=N).
// Kortet: navn, land (flagets title), "Normalpris" (old-price) + pris "Ved 6 stk." (= kassepris) eller en særpris uden antal.
// Produktsiden (nye varer på lager) har tabellen Type, Årgang, Land, Region, Drue, Alkohol, Størrelse – den eneste kilde til årgang.
// Navnene har ofte en salgstekst efter " - " ("- BEDST & BILLIGST I TEST", "- Perfekt Julevin"); den fjernes.
window.vinRun = async function () {
  const V = window.__vin; const seen = new Map();
  const CATS = [['/rodvin', 'Rødvin'], ['/hvidvin', 'Hvidvin'], ['/rosevin', 'Rosé'], ['/mousserende', 'Mousserende'], ['/vine/portvine', 'Portvin'], ['/vine', null]];
  for (const [path, type] of CATS) {
    let pages = 1;
    for (let p = 1; p <= pages && p <= 60; p++) {
      let d; try { d = await vinDoc(path + '?product_list_limit=72' + (p > 1 ? '&p=' + p : '')); } catch (e) { vinLog(path + ' side ' + p + ' fejlede'); break; }
      const am = ((d.querySelector('.toolbar-amount') || {}).textContent || '').match(/af\s+(\d+)/); if (am) pages = Math.ceil(+am[1] / 72);
      V.prog = path + ' ' + p + '/' + pages;
      const arts = [...d.querySelectorAll('article')].filter(a => a.querySelector('[data-price-box]'));
      if (!arts.length) break;
      for (const a of arts) {
        const pb = a.querySelector('[data-price-box]'); const id = pb.getAttribute('data-product-id'); if (!id || seen.has(id)) continue;
        seen.set(id, [a, type]);
      }
    }
    vinLog(path + ': ' + seen.size + ' i alt');
  }
  for (const [id, [a, type]] of seen) {
    const link = a.querySelector('a.product-item-link'); if (!link) continue;
    let nm = vinText(link.textContent, 200) || ''; const u = link.href.split('#')[0];
    nm = nm.replace(/\s+-\s+(?=[^-]*$)(?:[A-ZÆØÅ&!\s\d]{4,}|.*\b(?:test|julevin|tilbud|nyhed|bedst|billigst|vinder|favorit|udsalg|fri fragt)\b.*)$/i, '').trim();
    nm = nm.replace(/\s*[-–]?\s*"([^"]*)"/g, (m, q) => /[æøå]|\.\.\.|!|\b(?:den|en|og|det|helt|rigtig|lækker|killer|namnam|oplevelse|søde|hvide)\b/i.test(q) ? '' : m).replace(/\s+[-–]\s*$/, '').trim();
    if (/bag[- ]?in[- ]?box|alkoholfri|smagekasse|smagskasse|mixkasse|valuekasse|kalender|gavekort|gaveæske|vinpakke|\bkasse med\b|\bpack\b|\d\s*x\s*\d/i.test(nm + ' ' + u)) continue;
    const amt = t => { const e = a.querySelector('[data-price-type="' + t + '"]'); return e ? +e.getAttribute('data-price-amount') : null; };
    const old = amt('oldPrice'), fin = amt('finalPrice'); const qm = ((a.querySelector('.product__special-price-tier-qty') || {}).textContent || '').match(/(\d+)\s*stk/i);
    let p = old || fin, pn = null, t = null; if (!(p > 0)) continue;
    if (old && fin && fin < old - 0.01) { if (qm && +qm[1] > 1 && +qm[1] <= 12) t = [[+qm[1], fin]]; else { p = fin; pn = old; } }
    const flag = a.querySelector('.country-of-manufacture [title]');
    const img = a.querySelector('img.product-image-photo, img.photo'); const im = img ? (img.getAttribute('data-src') || img.getAttribute('src')) : null;
    const out = /udsolgt|ikke på lager|midlertidigt/i.test(a.textContent);
    const rec = { im: im && !/placeholder/.test(im) ? im : null, i: id, n: nm, p, pn, s: out ? 0 : 1, u, c: type, co: flag ? (flag.getAttribute('title') || '').trim() || null : null, y: vinYear(nm), z: vinSize(nm) || 75 };
    if (t) rec.t = t; if (/økolog|organic|\bøko\b/i.test(nm)) rec.o = ['oko'];
    vinAdd(rec);
  }
  vinLog('varer: ' + V.n);
};
window.vinAfter = async function () {
  const V = window.__vin; const known = new Set(window.VIN_KNOWN || []); if (window.VIN_DETAILS === false) return;
  let todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i)); if (window.VIN_LIMIT) todo = todo.slice(0, window.VIN_LIMIT);
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinMegavinDetail(r); V.lines[k] = d ? JSON.stringify(d) : null; }, 'produktsider');
  V.lines = V.lines.filter(Boolean); V.n = V.lines.length;
};
window.vinMegavinDetail = async function (r) {
  const d = await vinDoc(r.u); const F = {};
  for (const tr of d.querySelectorAll('table tr')) { const c = [...tr.children].map(x => vinText(x.textContent, 200)); if (c.length >= 2 && c[0]) F[c[0]] = c[1]; }
  if (/^(19|20)\d\d$/.test(F['Årgang'] || '')) r.y = +F['Årgang'];
  if (F['Type']) r.c = F['Type']; if (/spiritus|likør|cognac|gin|rom\b|whisky/i.test(r.c || '')) return null; // vinkategorien rummer enkelte spiritusvarer
  if (F['Land']) r.co = F['Land']; if (F['Region']) r.r = F['Region'];
  if (F['Drue']) r.g = F['Drue'].split(/,|\/|\bog\b|&/).map(x => x.replace(/\d+\s*%/, '').trim()).filter(x => x && !/^(blend|diverse|andre)$/i.test(x)); if (r.g && !r.g.length) delete r.g;
  if (F['Alkohol']) r.a = vinNum(F['Alkohol']);
  const zm = (F['Størrelse'] || '').match(/([\d.,]+)\s*cl/i); if (zm) r.z = vinNum(zm[1]);
  const st = vinText((d.querySelector('.stock') || {}).textContent, 60); if (st && /udsolgt|ikke på lager/i.test(st)) r.s = 0;
  const ld = [...d.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent); } catch (e) { return null; } }).find(x => x && x['@type'] === 'Product');
  if (ld && ld.description) { const desc = vinText(String(ld.description).replace(/#html-body[^}]*\}/g, ' '), 4000) || ''; r.tn = desc.slice(0, 600); const w = vinWindowText(desc); if (w) r.dw = w; const sc = vinScoreText(vinThisVintage(desc)); if (sc.length) r.sc = sc; r.scv = 1; }
  if (ld && ld.image && !r.im) r.im = ld.image;
  r.dt = 1; return r;
};
vinStart('megavin');
