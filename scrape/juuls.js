// Juul's Vin & Spiritus – køres på https://www.juuls.dk. Vinkategorien (GroupId GROUP56, ca. 1.450 vine) hentes med sidens eget
// kald /system/data/products-with-filters?GroupId=GROUP56&PageNum=N&PageSize=200, som returnerer HTML-kort pr. vare.
// Kortet har navn, pris (evt. "310,00 DKK v/ 6 stk." + "359,00 DKK v/ 1 stk."), "Rødvin fra Italien, årgang 2025 75cl · 13% vol",
// region (data-product-list-name "Rødvine - Puglia"), smagsnoter, krop/syre/sødme (x af 5), lager og anmeldelser
// (tabel "Kritiker | 91 point" + badges som /Adwards/JamesSuckling/James-Suckling-90.png). Stjerner bruges ikke.
// Produktsiden giver ikke mere (og dens anmeldelsestabeller hører til andre varer), så den hentes ikke.
window.vinRun = async function () {
  const V = window.__vin;
  const url = p => '/system/data/products-with-filters?GroupId=GROUP56&PageNum=' + p + '&SortBy=&SortOrder=&PageSize=200&UserId=';
  const cards = []; let pages = 1;
  for (let p = 1; p <= pages && p <= 30; p++) {
    let j; try { j = await vinJSON(url(p)); } catch (e) { vinLog('side ' + p + ' fejlede'); continue; }
    pages = (j.moduleSettings && j.moduleSettings.pageCount) || pages; V.prog = 'side ' + p + '/' + pages;
    const d = new DOMParser().parseFromString((j.products || []).map(x => x.listItemHtml).join(''), 'text/html');
    cards.push(...d.querySelectorAll('.js-e-productlist-item'));
  }
  vinLog('kort: ' + cards.length);
  const num = s => vinNum(s);
  const STRUCT = { 'smag / krop / fylde': 'krop', 'syre': 'syre', 'sødme': 'sødme', 'tannin': 'tannin', 'røg': 'røg' };
  for (const c of cards) {
    const t = c.textContent.replace(/\s+/g, ' ');
    const a = c.querySelector('a[href*="/varekort/"]');
    const tiers = [...t.matchAll(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*DKK\s*v\/\s*(\d+)\s*stk/g)].map(m => [+m[2], num(m[1])]);
    let p = num(c.getAttribute('data-product-price'));
    const one = tiers.find(x => x[0] === 1); if (one) p = one[1];
    const info = t.replace(/\d\s*af\s*\d\s*(Smag \/ Krop \/ Fylde|Syre|Sødme|Tannin|Røg)/gi, ' ').match(/((?:Alkoholfri |Sød |Hvid |Rød )?(?:Rødvin|Hvidvin|Rosévin|Rosé|Mousserende Vin|Mousserende|Champagne|Cava|Prosecco|Crémant|Cremant|Franciacorta|Portvin|Sherry|Madeira|Marsala|Dessertvin|Hedvin|Orangevin|Orange Vin|Vin|Sake|Cider|Gløgg|Vermouth))\s+fra\s+([A-Za-zÆØÅæøåéè .'-]+?)\s*(?:,\s*årgang\s*(\d{1,4}))?\s*(\d+(?:[.,]\d+)?)\s*cl\s*·\s*([\d.,]+)\s*%\s*vol/i);
    const list = c.getAttribute('data-product-list-name') || '';
    const rec = { i: c.getAttribute('data-product-id'), n: c.getAttribute('data-product-name'), p, t: tiers.filter(x => x[0] > 1 && x[1] < p - 0.01),
      s: /På lager online|Få på lager/i.test(t) ? 1 : 0, u: a ? location.origin + a.getAttribute('href') : null,
      c: info ? info[1].trim() : c.getAttribute('data-product-category2'), co: info ? info[2].trim() : null, y: info && +info[3] > 1900 ? +info[3] : vinYear(c.getAttribute('data-product-name')),
      z: info ? num(info[4]) : null, a: info ? num(info[5]) : null, r: list.includes(' - ') ? list.split(' - ').slice(1).join(' - ').trim() : null, cat: c.getAttribute('data-product-category2') };
    const ar = [...c.querySelectorAll('.custom-productlist-tastenotes-entry p')].map(e => e.textContent.trim()).filter(Boolean); if (ar.length) rec.ar = ar;
    const st = {}; for (const m of t.matchAll(/(\d)\s*af\s*(\d)\s*(Smag \/ Krop \/ Fylde|Syre|Sødme|Tannin|Røg)/gi)) { const k = STRUCT[m[3].toLowerCase()]; if (k) st[k] = [+m[1], +m[2]]; }
    if (Object.keys(st).length) rec.st = st;
    const sc = [];
    c.querySelectorAll('tr').forEach(tr => { const td = tr.querySelectorAll('td'); if (td.length < 2) return; const who = td[0].textContent.replace(/\s+/g, ' ').trim(); const m = td[1].textContent.match(/(\d{2,3}(?:[.,]5)?)\s*(?:\/\s*(\d{2,3}))?\s*point/i); if (!who || !m) return; const v = num(m[1]), of = m[2] ? +m[2] : 100; if ((of === 100 && v >= 80 && v <= 100) || (of === 20 && v >= 12)) sc.push([who, v, of]); });
    const tab = new Set(sc.map(x => x[0].toLowerCase().replace(/[^a-z]/g, ''))); // badges kun for kritikere, der ikke står i tabellen
    c.querySelectorAll('img[src*="/Adwards/"], img[src*="/Awards/"]').forEach(im => { const m = im.getAttribute('src').match(/\/A[d]?wards\/([^/]+)\/[^/]*?-(\d{2,3})\.(?:png|jpe?g|webp)/i); if (m && +m[2] >= 80 && +m[2] <= 100) { const who = m[1].replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' '); if (![...tab].some(t => t.includes(who.toLowerCase().replace(/[^a-z]/g, '')) || who.toLowerCase().replace(/[^a-z]/g, '').includes(t))) sc.push([who, +m[2], 100]); } });
    if (sc.length) rec.sc = sc;
    if (!rec.i || !rec.n) continue;
    vinAdd(rec);
  }
};
vinStart('juuls');
