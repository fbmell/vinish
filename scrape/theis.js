// Theis Vine – køres på https://www.theis-vine.dk. Shopify: den offentlige /products.json?limit=250&page=N (hele kataloget, ca. 10 sider).
// Hver årgang er en variant ("1 / 2021"); alt andet står i produktets tags, pr. årgang eller pr. varenummer (sku):
//   [Vintage:2021]breadcrumb:Rødvin / Italien / Piemonte / Barolo, [Vintage:2021]grape:Nebbiolo, [Vintage:2021]volume:number:75,
//   [Vintage:2021]before_price:number:999.95 (førpris), [Vintage:2021]ep:boolean:true (en primeur), [Vintage:2021]productionmethod:Økologisk,
//   qb_2021_3_899.95_999.95_100.00 (mængdepris: 3 stk. à 899,95), <sku>_bulk_sale_only_1 + <sku>_bulk_size_6 (kun hele kasser),
//   <sku>_review_Robert Parker_90-92_0-100 / _review_Jancis Robinson_17.5_0-20 (kritikere for netop den årgang; stjerner og Vivino bruges ikke).
// Ingen produktsider nødvendige.
window.vinRun = async function () {
  const V = window.__vin; const all = [];
  for (let p = 1; p <= 40; p++) {
    let j; try { j = await vinJSON('/products.json?limit=250&page=' + p); } catch (e) { vinLog('side ' + p + ' fejlede'); break; }
    const ps = j.products || []; V.prog = 'side ' + p + ' (' + (all.length + ps.length) + ')';
    all.push(...ps); if (ps.length < 250) break;
  }
  vinLog('katalog: ' + all.length);
  const WINE = /^(rødvin|hvidvin|rosévin|mousserende|portvin|dessertvin|hedvin|sherry|madeira|sød vin)$/i;
  const types = {}; let n = 0;
  for (const p of all) {
    const type = (p.product_type || '').trim(); types[type] = (types[type] || 0) + 1;
    if (!WINE.test(type) || /smagekasse|gavekort|valuekasse/i.test(p.title)) continue;
    const tags = p.tags || [];
    const vt = (vint, key) => { const pre = ('[vintage:' + vint + ']' + key + ':').toLowerCase(); return tags.filter(t => t.toLowerCase().startsWith(pre)).map(t => t.slice(pre.length)); };
    const tagv = k => { const t = tags.find(x => x.startsWith(k + ':')); return t ? t.slice(k.length + 1).trim() : null; }; // produktets egne felter (alle årgange)
    const num = (vint, key) => { const x = vt(vint, key)[0]; return x ? parseFloat(x.replace(/^number:/, '')) : null; };
    for (const v of p.variants || []) {
      const price = +v.price; if (!(price > 0)) continue;
      const vint = String(v.option2 || (v.title || '').split('/').pop() || 'nv').trim().toLowerCase();
      const y = /^(19|20)\d\d$/.test(vint) ? +vint : null;
      const sku = String(v.sku || '');
      const bc = (vt(vint, 'breadcrumb')[0] || '').split('/').map(x => x.trim()).filter(Boolean);
      let z = num(vint, 'volume'); if (z && z < 5) z = z * 100; // "0.75" og "1.5" er liter
      const rec = { i: sku || ('~' + BigInt(v.id).toString(36)), n: p.title + (y ? ' ' + y : ''), b: p.vendor && !/^theis vine$/i.test(p.vendor) ? p.vendor : null, p: price, s: v.available ? 1 : 0, y,
        u: location.origin + '/products/' + p.handle + (p.variants.length > 1 ? '?variant=' + v.id : ''), c: type, z: z || vinSize(p.title) || 75,
        co: bc[1] || tagv('country') || null, r: bc.length > 2 ? bc.slice(2).join(' > ') : [tagv('area'), tagv('district')].filter(Boolean).join(' > ') || null, cat: bc.join(' > ') || null, tn: vinText(p.body_html, 600) };
      const before = num(vint, 'before_price') || (+v.compare_at_price || 0); if (before > price + 0.01) rec.pn = before;
      const g = vt(vint, 'grape'); const g2 = tags.filter(t => t.startsWith('grape_')).map(t => t.slice(6)); if (g.length || g2.length) rec.g = g.length ? g : g2;
      if (vt(vint, 'ep')[0] === 'boolean:true') rec.ep = 1;
      const pm = vt(vint, 'productionmethod')[0] || ''; if (/økolog/i.test(pm)) rec.o = ['oko']; if (/biodyn/i.test(pm)) rec.o = (rec.o || []).concat('bio');
      const tiers = tags.map(t => t.match(/^qb_([^_]+)_(\d+)_([\d.]+)_/)).filter(m => m && m[1].toLowerCase() === vint && +m[2] > 1 && +m[3] < price - 0.01).map(m => [+m[2], +m[3]]);
      if (tiers.length) rec.t = tiers.sort((a, b) => a[0] - b[0]);
      if (sku && tags.includes(sku + '_bulk_sale_only_1')) { const bs = tags.map(t => t.match(new RegExp('^' + sku + '_bulk_size_(\\d+)$'))).find(Boolean); if (bs && +bs[1] > 1) rec.mk = +bs[1]; }
      const sc = [];
      for (const t of tags) {
        if (!sku || !t.startsWith(sku + '_review_')) continue;
        const parts = t.slice(sku.length + 8).split('_'); let scale = null; if (/^0-(100|20)$/.test(parts[parts.length - 1])) scale = +parts.pop().slice(2); else if (/^(stars|0-5)$/.test(parts[parts.length - 1])) continue;
        const raw = parts.pop() || '', who = parts.join('_').trim(); if (!who || /vivino|cellartracker/i.test(who) || !/^[\d.,+\/-]+$/.test(raw)) continue;
        const nums = raw.replace(/\+/g, '').split(/[-\/]/).map(x => parseFloat(x.replace(',', '.'))).filter(x => x > 0);
        if (nums.length === 2 && nums[0] >= 80 && nums[1] < 10) nums[1] += Math.floor(nums[0] / 10) * 10; // "92-4" = 92–94
        if (!nums.length) continue; const of = scale || (nums[0] <= 20 ? 20 : 100); const hi = Math.max(...nums), lo = Math.min(...nums);
        if (of === 100 && (hi < 80 || hi > 100)) continue; if (of === 20 && (hi < 12 || hi > 20)) continue;
        sc.push(lo < hi ? [who, hi, of, lo] : [who, hi, of]);
      }
      if (sc.length) rec.sc = sc; rec.scv = 1;
      rec.im = vinImgOf(v.featured_image) || vinImgOf(p.images);
      rec.dt = 1; vinAdd(rec); n++;
    }
  }
  vinLog('vine (årgange): ' + n + ' · typer: ' + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
};
vinStart('theis');
