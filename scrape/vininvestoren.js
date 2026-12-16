// Vininvestoren – køres på https://vininvestoren.dk. Shopify: /products.json?limit=250 (varianter = årgange, pris og lager pr. årgang)
// + kollektionssiden /collections/all?page=N (20 pr. side): land, region, drue og MEDLEMSPRISEN ("Medlemspris: 91,91 kr").
// Medlemsprisen gælder kun for medlemmer af vinklubben (betalt medlemskab) – den gemmes særskilt i `mb` og er ikke butikkens pris (p).
window.vinRun = async function () {
  const V = window.__vin; const all = [];
  for (let p = 1; p <= 40; p++) {
    let j; try { j = await vinJSON('/products.json?limit=250&page=' + p); } catch (e) { vinLog('side ' + p + ' fejlede'); break; }
    const ps = j.products || []; all.push(...ps); V.prog = 'side ' + p + ' (' + all.length + ')'; if (ps.length < 250) break;
  }
  vinLog('katalog: ' + all.length);
  const card = {};
  for (let p = 1; p <= 60; p++) {
    let d; try { d = await vinDoc('/collections/all?page=' + p); } catch (e) { vinLog('kollektion ' + p + ' fejlede'); break; }
    const cs = [...d.querySelectorAll('li.grid__item')].filter(c => c.querySelector('a[href*="/products/"]')); let fresh = 0;
    for (const c of cs) {
      const hd = (c.querySelector('a[href*="/products/"]').getAttribute('href').match(/\/products\/([^/?#]+)/) || [])[1]; if (!hd || card[hd]) continue; fresh++;
      const spans = [...c.querySelectorAll('span')].filter(e => !e.children.length && !e.closest('.visually-hidden') && !/visually-hidden/.test(e.className)).map(e => e.textContent.trim()).filter(Boolean);
      const place = spans.find(x => /^[A-ZÆØÅ][^,]{2,30},\s*\S/.test(x) && !/kr\b/.test(x));
      const pi = spans.indexOf(place);
      const mp = (c.querySelector('.product-card__member-price-promo') || {}).textContent || '';
      const pr = (c.querySelector('.product-card__price') || {}).textContent || '';
      card[hd] = { co: place ? place.split(',')[0].trim() : null, r: place ? place.split(',').slice(1).join(',').trim() : null, g: pi > 0 ? spans[pi - 1] : null, mb: vinNum((mp.match(/([\d.]+,\d{2})/) || [])[1]), p: vinNum((pr.match(/([\d.]+,\d{2})/) || [])[1]) };
    }
    V.prog = 'kollektion ' + p + ' (' + Object.keys(card).length + ')';
    if (!cs.length || !fresh) break;
  }
  vinLog('kort: ' + Object.keys(card).length + ', med medlemspris: ' + Object.values(card).filter(x => x.mb).length);
  const types = {};
  for (const p of all) {
    const type = p.product_type || ''; types[type] = (types[type] || 0) + 1;
    if (/smag|gave|kursus|event|billet|tilbehør|glas|spiritus/i.test(type) || /smagskasse|smagekasse|gavekort|arrangement|vinbar/i.test(p.title)) continue;
    const cd = card[p.handle] || {};
    for (const v of p.variants || []) {
      const price = +v.price; if (!(price > 0)) continue;
      const vt = v.title && v.title !== 'Default Title' ? v.title : '';
      const nm = p.title + (vt && !p.title.includes(vt) ? ' ' + vt : ''); // "Nicolas Francois 2012" + årgangen 2012
      const rec = { im: vinImgOf(v.featured_image) || vinImgOf(p.images), i: '~' + BigInt(v.id).toString(36), n: nm, b: p.vendor || null, p: price, pn: +v.compare_at_price > price + 0.01 ? +v.compare_at_price : null, s: v.available ? 1 : 0,
        u: location.origin + '/products/' + p.handle + (p.variants.length > 1 ? '?variant=' + v.id : ''), c: type || null, z: vinSize(nm + ' ' + vt) || 75, y: vinYear(vt) || vinYear(p.title),
        tn: vinText(p.body_html, 600), co: cd.co || null, r: cd.r || null, g: cd.g && !/blend$/i.test(cd.g) ? cd.g.split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean) : null };
      if (/blend$/i.test(cd.g || '')) rec.g = [cd.g.replace(/\s*blend$/i, '')];
      // medlemsprisen står kun for den viste årgang; andre årgange med samme pris får samme medlemspris
      if (cd.mb && cd.mb < price - 0.01 && (!cd.p || Math.abs(cd.p - price) < 0.01)) rec.mb = cd.mb;
      if ((p.tags || []).some(t => /økolog|organic/i.test(t)) || /naturvin/i.test(type)) rec.o = ['oko'];
      const sc = vinScoreText(vinThisVintage(vinText(p.body_html, 8000))); if (sc.length) rec.sc = sc; rec.scv = 1;
      const w = vinWindowText(vinText(p.body_html, 5000)); if (w) rec.dw = w;
      rec.dt = 1; vinAdd(rec);
    }
  }
  vinLog('typer: ' + Object.entries(types).map(([k, v]) => k + ' ' + v).join(', '));
};
vinStart('vininvestoren');
