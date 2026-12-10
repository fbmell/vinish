// Bichel – køres på https://bichel.dk. Produktlisterne renderes i browseren via Clerk (nøglen bruges IKKE). Vi læser brugerfladen:
// /vine.html?p=N indlæses i en usynlig iframe på Bichels egen side, og de viste kort (.product-card i produktlisten) læses med textContent.
// Kortet: navn "Cuvée, Producent", "2025 | Alm - 0,75l (75 cl)", "Stykpris ved 12 stk. 110 DKK" (+ overstreget pris), "Spar", "Udsolgt",
// anmeldelses-badges som billeder med alt "The wine advocate - 92 P." (stjerner "- 5 stjerner" er ikke point).
// "Stykpris ved N stk." med N > 1: den viste pris kræver N flasker; den overstregede pris er så enkeltprisen.
// Cloudflare kan vise en udfordring (403) – omgå den ikke, prøv igen senere.
window.vinRun = async function () {
  const V = window.__vin;
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:900px;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(f);
  const cards = () => { try { const d = f.contentDocument; const sec = d.querySelector('section.shoppen-body__products') || d; return [...sec.querySelectorAll('.product-card')]; } catch (e) { return []; } };
  const firstHref = () => { const c = cards()[0]; const a = c && c.querySelector('a[href$=".html"]'); return a ? a.getAttribute('href') : null; };
  const seen = new Set(); let prev = null;
  for (let p = 1; p <= 200; p++) {
    f.src = '/vine.html' + (p > 1 ? '?p=' + p : '');
    let ok = false;
    for (let t = 0; t < 40; t++) { await vinSleep(400); const fh = firstHref(); if (fh && fh !== prev) { ok = true; break; } }
    await vinSleep(1200);
    if (!ok) { vinLog('side ' + p + ': ingen nye kort (slut eller blokeret)'); break; }
    prev = firstHref(); let fresh = 0;
    for (const c of cards()) {
      const a = c.querySelector('a[href$=".html"]'); if (!a) continue;
      const u = a.href; if (seen.has(u)) continue; seen.add(u); fresh++;
      const t = c.textContent.replace(/\.st\d+\{[^}]*\}/g, ' ').replace(/\s+/g, ' ').trim();
      const nameEl = [...c.querySelectorAll('a[href$=".html"], h2, h3, .product-card__name, [class*="name"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).find(x => x.length > 3 && /[a-zæøå]/i.test(x));
      const name = nameEl || (t.match(/^(?:Spar \d+ DKK\s*)?(.+?)\s+(?:(?:19|20)\d\d\s*\||Alm\b|Stykpris)/) || [])[1]; if (!name) continue;
      const sp = t.match(/Stykpris ved (\d+) stk\.\s*(?:Fra\s*)?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)\s*(?:DKK|kr\.?)\s*(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)?/i);
      if (!sp) continue;
      const n = +sp[1], price = vinNum(sp[2]), strike = sp[3] ? vinNum(sp[3]) : null; if (!(price > 0)) continue;
      const rec = { i: u.replace(/^https?:\/\/[^/]+\//, '').replace(/\.html$/, ''), n: name, u, s: /udsolgt/i.test(t) ? 0 : 1 };
      if (n > 1) { rec.p = strike && strike > price ? strike : price; if (rec.p > price) rec.t = [[n, price]]; else rec.mk = n; }
      else { rec.p = price; if (strike && strike > price) rec.pn = strike; }
      const ym = t.match(/((?:19|20)\d\d)\s*\|\s*[^|]*?\(([\d.,]+)\s*cl\)/); rec.y = ym ? +ym[1] : vinYear(name); rec.z = ym ? vinNum(ym[2]) : vinSize(t);
      const ci = name.lastIndexOf(','); if (ci > 0) rec.b = name.slice(ci + 1).trim();
      const sc = []; c.querySelectorAll('.product-card__left-badge img, .badge img').forEach(im => { const m = (im.alt || im.title || '').match(/^(.*?)\s*-\s*(\d{2,3}(?:[.,]5)?)\s*P\.?\s*$/i); if (m && +m[2] >= 80 && +m[2] <= 100) sc.push([m[1].trim(), vinNum(m[2]), 100]); });
      if (sc.length) rec.sc = sc;
      vinAdd(rec);
    }
    V.prog = 'side ' + p + ' (' + V.n + ' vine)';
    if (!fresh) break;
    await vinSleep(1200);
  }
  f.remove();
};
vinStart('bichel');
