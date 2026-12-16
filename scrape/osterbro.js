// Østerbro Vin & Spiritus – køres på https://osterbrovin.dk. Shopify: den offentlige /collections/<vintype>/products.json?limit=250&page=N.
// Vintypen kommer fra samlingen (rodvin, hvidvin, rosevin, mousserende, champagne, orangevin, dessertvin, portvin, hedvin, alkoholfri-vin);
// resten fra tags ("Land_Spanien", "Druetype_Tempranillo", "Vin Producent_Finca Rodma", "Årgang_2020", "Franske Regioner_Bourgogne",
// "Franske Kommuner_Meursault", "Flaske Størrelse_Hel Flaske 75cl", "Økologisk_Økologisk", "Passer til_Lam") og fra beskrivelsens faktatabel
// (Producent | Navn | Årgang | Land | Område | Vintype | Druer | Alc. styrke | Indhold) og afsnit (Duft:, Madparring:, Drikkevindue:).
// Ingen produktsider nødvendige. Ingen pointtal på siden.
window.vinRun = async function () {
  const V = window.__vin;
  const TYPES = [['alkoholfri-vin', 'Alkoholfri vin'], ['champagne', 'Champagne'], ['mousserende', 'Mousserende vin'], ['orangevin', 'Orangevin'], ['rosevin', 'Rosévin'],
    ['portvin', 'Portvin'], ['dessertvin', 'Dessertvin'], ['hedvin', 'Hedvin'], ['hvidvin', 'Hvidvin'], ['rodvin', 'Rødvin'], ['vin', '']];
  const byId = new Map(); // første samling vinder (rækkefølgen ovenfor)
  for (const [h, type] of TYPES) {
    for (let p = 1; p <= 20; p++) {
      let j; try { j = await vinJSON('/collections/' + h + '/products.json?limit=250&page=' + p); } catch (e) { vinLog(h + ' side ' + p + ' fejlede'); break; }
      const ps = j.products || []; V.prog = h + ' side ' + p + ' (' + byId.size + ')';
      for (const x of ps) if (!byId.has(x.id)) byId.set(x.id, { x, type });
      if (ps.length < 250) break;
    }
  }
  vinLog('vine i samlingerne: ' + byId.size);
  const REGION_KEY = /^(\S+ske|\S+ige|\S+ske?) (regioner|kommuner|områder)$|^(usa|danske) områder$|^champagne region$/i;
  let n = 0, skip = 0;
  for (const { x: p, type } of byId.values()) {
    const tags = p.tags || [];
    const tv = re => tags.map(t => { const i = t.indexOf('_'); return i > 0 && re.test(t.slice(0, i).trim()) ? t.slice(i + 1).trim() : null; }).filter(Boolean);
    if (/smagekasse|gavekort|gaveæske|gavekurv|vingave|kasse med|glas\b|sabel/i.test(p.title) || tags.some(t => /^(smagekasser?|smagning)_/i.test(t))) { skip++; continue; }
    // faktatabellen og afsnittene i beskrivelsen
    const d = document.createElement('div'); d.innerHTML = p.body_html || '';
    const F = {};
    d.querySelectorAll('tr').forEach(tr => { const c = [...tr.querySelectorAll('th,td')].map(e => e.textContent.replace(/\s+/g, ' ').trim()); for (let i = 0; i + 1 < c.length; i += 2) if (c[i] && c[i + 1] && !F[c[i]]) F[c[i]] = c[i + 1]; });
    const sec = k => { const li = [...d.querySelectorAll('li, p')].find(e => new RegExp('^\\s*' + k + '\\s*:', 'i').test(e.textContent)); return li ? li.textContent.replace(new RegExp('^\\s*' + k + '\\s*:', 'i'), '').replace(/\s+/g, ' ').trim().replace(/\.$/, '') : null; };
    let ctype = type;
    if (!ctype) { const vt = (F['Vintype'] || tv(/^vintype$/i)[0] || '').toLowerCase(); ctype = /rød/.test(vt) ? 'Rødvin' : /hvid/.test(vt) ? 'Hvidvin' : /ros/.test(vt) ? 'Rosévin' : /mouss|champ|cava|prosecco|crémant/.test(vt) ? 'Mousserende vin' : /orange/.test(vt) ? 'Orangevin' : /dessert|sød/.test(vt) ? 'Dessertvin' : /port/.test(vt) ? 'Portvin' : ''; }
    if (!ctype) { skip++; continue; } // "vin"-samlingen indeholder også frugtvin, gaver og andet uden vintype
    const yTag = tv(/^(årgang|portvins årgang)$/i)[0]; const yF = F['Årgang'];
    const yMatch = String(yTag || yF || '').match(/\b(19|20)\d\d\b/) || p.title.match(/\b(19[5-9]\d|20[0-3]\d)\b/);
    const y = yMatch ? +yMatch[0] : null;
    const prod = tv(/^(vin pr[ou]ducent|vi producent|champagne hus|portvins producent)$/i)[0] || F['Producent'] || (p.vendor && !/østerbro/i.test(p.vendor) ? p.vendor : null);
    const co = tv(/^land$/i)[0] || F['Land'] || null;
    const reg = []; for (const t of tags) { const i = t.indexOf('_'); if (i > 0 && REGION_KEY.test(t.slice(0, i).trim())) { const v = t.slice(i + 1).trim(); if (v && !reg.includes(v)) reg.push(v); } }
    if (F['Område'] && /[a-zæøå]{3}/i.test(F['Område']) && !reg.includes(F['Område'])) reg.push(F['Område']);
    let g = tv(/^druetype$/i); if (!g.length && F['Druer'] && ctype !== 'Alkoholfri vin') g = F['Druer'].replace(/\d+\s*%/g, '').split(/\s*(?:,|\/|&| og |\+)\s*/).map(s => s.trim()).filter(s => s && s.length < 30 && !/\d/.test(s));
    const zt = tv(/^flaske størrelse$/i)[0] || F['Indhold'] || '';
    const z = vinSize(zt.replace(/hel flaske|magnum/ig, '').trim()) || vinSize(p.title) || 75;
    const food = tv(/^passer til$/i); const mp = sec('Madparring');
    const duft = sec('Duft') || sec('Næse');
    const ar = duft ? duft.split(/\s*(?:,|;| og | samt )\s*/).map(s => s.replace(/^(et |en |noter af |toner af |strejf af |hint af )/i, '').trim()).filter(s => s && s.length <= 30).slice(0, 10) : null;
    const alc = F['Alc. styrke'] || F['Alkohol'] || F['Alkoholprocent'] || sec('Alkoholprocent');
    const dw = sec('Drikkevindue') || sec('Lagringspotentiale');
    // beskrivelsen: afsnittene efter overskriften "Beskrivelse:" frem til næste overskrift ("Smagsnoter:"), ellers "Kort introduktion:"
    const HEAD = /^\s*[A-ZÆØÅ][^:]{1,30}:\s*$/; const ps = [...d.querySelectorAll('p')]; const bi = ps.findIndex(e => /^\s*beskrivelse\s*:\s*$/i.test(e.textContent));
    const body = []; if (bi >= 0) for (let k = bi + 1; k < ps.length && !HEAD.test(ps[k].textContent) && body.length < 4; k++) body.push(ps[k].textContent);
    const desc = vinText(body.join(' '), 600) || sec('Kort introduktion') || null;
    for (const v of p.variants || []) {
      const price = +v.price; if (!(price > 0)) continue;
      const rec = { i: v.sku ? String(v.sku) : '~' + BigInt(v.id).toString(36), n: p.title + (y && !p.title.includes(String(y)) ? ' ' + y : '') + (p.variants.length > 1 && !/default/i.test(v.title) ? ' ' + v.title : ''),
        b: prod, p: price, s: v.available ? 1 : 0, y, u: location.origin + '/products/' + p.handle + (p.variants.length > 1 ? '?variant=' + v.id : ''), c: ctype, z,
        co, r: reg.length ? reg.join(' > ') : null, tn: desc || null };
      if (+v.compare_at_price > price + 0.01) rec.pn = +v.compare_at_price;
      if (g.length) rec.g = g;
      if (food.length || mp) rec.f = (food.length ? food.join(', ') : mp).slice(0, 300);
      if (ar && ar.length) rec.ar = ar;
      if (alc) rec.a = vinNum(alc);
      if (dw) rec.dw = dw.slice(0, 80);
      const okoT = tags.filter(t => /^(økologisk|biodynamisk|naturvin)_/i.test(t)).join(' ');
      if (/økolog/i.test(okoT)) rec.o = ['oko']; if (/biodyn/i.test(okoT)) rec.o = (rec.o || []).concat('bio');
      rec.im = vinImgOf(v.featured_image) || vinImgOf(p.images);
      rec.dt = 1; vinAdd(rec); n++;
    }
  }
  vinLog('vine: ' + n + ' · sprunget over: ' + skip);
};
vinStart('osterbro');
