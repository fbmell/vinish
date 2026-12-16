// Uhrskov Vine – køres på https://www.uhrskov-vine.dk. Magento-kategorisiden /produkter/vin (ca. 3.800 vine, 24 pr. side, ?p=N).
// Kortet har producent (første linje), navn, varenummer (data-sku), pris pr. stk. og mængdepriser ("189,00 DKK ved 1 stk.",
// "119,00 DKK ved 6 stk."). Land/region/drue står ikke på kortet, men i produktsidens tabel (Type, Producent, Land, Område, Underområde,
// Druetype, Årgang, Alkohol). Produktsiderne hentes for varer på lager, som ikke er slået op før. Da bundtet indsættes direkte (og ikke kan
// have den lange VIN_KNOWN-liste med), huskes de opslåede varenumre i Uhrskov-sidens egen localStorage ('vinish_known') i den indbyggede browser.
// Uhrskov blokerer eksterne scripts: indsæt bundtet direkte i javascript_tool (se SCRAPING.md).
window.vinRun = async function () {
  const V = window.__vin; const seen = new Set(); let total = null;
  for (let p = 1; p <= 400; p++) {
    let d; try { d = await vinDoc('/produkter/vin?p=' + p); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    if (total == null) { const m = ((d.querySelector('.toolbar-amount') || {}).textContent || '').match(/(\d[\d.]*)\s*produkter/); total = m ? +m[1].replace(/\./g, '') : null; }
    const items = [...d.querySelectorAll('.product-item')]; let fresh = 0;
    V.prog = 'side ' + p + ' (' + seen.size + '/' + (total || '?') + ')';
    for (const it of items) {
      const a = it.querySelector('a.product-item-link'); if (!a) continue;
      const u = a.href; if (seen.has(u)) continue; seen.add(u); fresh++;
      const ps = [...a.querySelectorAll('p')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
      const t = it.textContent.replace(/\s+/g, ' ');
      const tiers = [...t.matchAll(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK\s*ved\s*(\d+)\s*stk/g)].map(m => [+m[2], vinNum(m[1])]);
      const one = tiers.find(x => x[0] === 1); const p1 = one ? one[1] : (tiers[0] && tiers[0][1]) || vinNum((t.match(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK/) || [])[1]);
      if (!(p1 > 0)) continue;
      const name = ps[1] || a.title || ps[0];
      vinAdd({ i: it.getAttribute('data-sku') || u, n: name, b: ps.length > 1 ? ps[0] : null, p: p1, t: tiers.filter(x => x[0] > 1 && x[1] < p1 - 0.01),
        s: /udsolgt|ikke på lager|midlertidigt|forventes på lager/i.test(t) ? 0 : 1, u, z: vinSize(name), y: vinYear(name), im: vinImgEl(it) });
    }
    if (!items.length || !fresh || (total && seen.size >= total)) break;
  }
  vinLog('vare: ' + seen.size + ' af ' + total);
  const LS = 'vinish_known'; let mem = []; try { mem = JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { }
  const known = new Set([...(window.VIN_KNOWN || []), ...mem]);
  const todo = V.lines.map((l, k) => [k, JSON.parse(l)]).filter(([, r]) => r.s && !known.has(r.i));
  const done = [];
  await vinPool(todo, 2, async ([k, r]) => { const d = await vinUhrskovDetail(r); if (d) { V.lines[k] = JSON.stringify(d); done.push(r.i); } }, 'produktsider');
  try { localStorage.setItem(LS, JSON.stringify([...new Set([...mem, ...done])])); } catch (e) { }
};
window.vinUhrskovDetail = async function (r) {
  const d = await vinDoc(r.u); if (!d) return null;
  const F = {}; d.querySelectorAll('table tr').forEach(tr => { const c = [...tr.children].map(x => x.textContent.replace(/\s+/g, ' ').trim()); if (c.length >= 2 && c[0] && c[1] && c[0].length < 40 && c[1] !== '-') F[c[0]] = c[1]; });
  if (F['Type']) r.c = F['Type'];
  if (F['Producent']) r.b = F['Producent'];
  if (F['Land']) r.co = F['Land'];
  const reg = [F['Område'], F['Underområde']].filter(Boolean); if (reg.length) r.r = reg.join(' > ');
  const g = F['Druetype'] || F['Druer'] || F['Druesort']; if (g) r.g = g.split(/,|\/|\bog\b|&/).map(x => x.replace(/\d+\s*%/, '').trim()).filter(Boolean);
  if (/^(19|20)\d\d$/.test(F['Årgang'] || '')) r.y = +F['Årgang'];
  if (F['Alkohol']) r.a = vinNum(F['Alkohol']);
  if (F['Størrelse'] && !r.z) r.z = vinSize(F['Størrelse']);
  const ld = [...d.querySelectorAll('script[type="application/ld+json"]')].map(x => { try { return JSON.parse(x.textContent); } catch (e) { return null; } }).find(x => x && x['@type'] === 'Product');
  if (ld && ld.description) { const w = vinWindowText(ld.description); if (w) r.dw = w; r.tn = vinText(ld.description, 600); }
  r.dt = 1; return r;
};
vinStart('uhrskov');
