// Vinstunder – køres på https://vinstunder.dk (lille importør i Ribe, ~25 vine, egen import fra Tyskland og Frankrig).
// Siden er en app (TanStack Start): sortimentet ligger som data i app-bundtet "assets/wines-*.js" (navn, producent, land, region, drue,
// årgang, type, pris, lager). Det læses som tekst og tolkes som data (ingen af butikkens kode køres). Lager og pris tjekkes mod den viste
// liste /sortiment (usynlig iframe), som er det, kunderne ser.
window.vinRun = async function () {
  const V = window.__vin;
  const src = [...new Set(performance.getEntriesByType('resource').map(e => e.name).concat([...document.querySelectorAll('script[src],link[href]')].map(e => e.src || e.href)))].find(u => /\/assets\/wines-[\w-]+\.js$/.test(u));
  let list = [];
  if (src) {
    const t = await (await vinFetch(src)).text();
    // [{name:`…`,producer:`…`,…},…] → JSON: nøgler i anførselstegn, `…` → "…"
    const m = t.match(/=\[\{name:`[\s\S]*?\}\](?=[,;])/); 
    if (m) { const lit = m[0].slice(1).replace(/`((?:[^`\\]|\\.)*)`/g, (_, s) => JSON.stringify(s)).replace(/([{,])(\w+):/g, '$1"$2":'); try { list = JSON.parse(lit); } catch (e) { vinLog('kunne ikke tolke data: ' + String(e).slice(0, 80)); } }
  } else vinLog('fandt ikke wines-bundtet – åbn /sortiment først');
  vinLog('i bundtet: ' + list.length);
  // den viste liste (pris og hvad der er i sortimentet nu)
  const shown = {};
  try {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-3000px;top:0;width:1200px;height:900px'; f.src = '/sortiment'; document.body.appendChild(f);
    for (let k = 0; k < 40; k++) { await vinSleep(500); const doc = f.contentDocument; if (doc && doc.querySelectorAll('a[href^="/vin/"]').length) break; }
    await vinSleep(800);
    const doc = f.contentDocument;
    for (const h of new Set([...doc.querySelectorAll('a[href^="/vin/"]')].map(a => a.getAttribute('href')))) {
      let e = doc.querySelector(`a[href="${h}"]`); while (e && e.parentElement && e.parentElement.querySelectorAll('a[href^="/vin/"]').length <= 2) e = e.parentElement;
      const t = e.innerText.replace(/\s+/g, ' '); const pm = t.match(/(\d[\d.]*)\s*KR/i);
      shown[h] = { t, p: pm ? vinNum(pm[1]) : null, im: vinImgEl(e) };
    }
    f.remove();
  } catch (e) { vinLog('iframe fejlede: ' + e); }
  vinLog('vist: ' + Object.keys(shown).length);
  const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const TYPE = { rød: 'Rødvin', hvid: 'Hvidvin', rosé: 'Rosévin', rose: 'Rosévin', mousserende: 'Mousserende', dessert: 'Dessertvin' };
  for (const w of list) {
    if (!w || !w.name || !(w.price > 0)) continue;
    const price = w.salePrice && w.salePrice > 0 && w.salePrice < w.price ? w.salePrice : w.price;
    const keyName = fold(w.name);
    const h = Object.keys(shown).find(k => k.includes(slug(w.producer || '')) && k.includes(slug(w.name).split('-').slice(0, 2).join('-')) && (!w.vintage || k.endsWith(String(w.vintage))))
      || Object.keys(shown).find(k => shown[k].t.toLowerCase().includes(String(w.name).toLowerCase().slice(0, 18)) && (!w.vintage || shown[k].t.includes(String(w.vintage))));
    const sh = h ? shown[h] : null;
    const rec = { i: h ? h.replace('/vin/', '') : slug((w.producer || '') + ' ' + w.name + ' ' + (w.vintage || '')), n: w.name + (w.vintage ? ' ' + w.vintage : ''), b: w.producer || null,
      p: sh && sh.p ? sh.p : price, pn: w.salePrice && w.salePrice < w.price ? w.price : null, s: (w.stock == null || w.stock > 0) && (!Object.keys(shown).length || !!sh) ? 1 : 0,
      q: w.stock || null, im: sh ? sh.im : null, u: location.origin + (h || '/sortiment'), c: TYPE[String(w.type || '').toLowerCase()] || w.type || null, co: w.country || null, r: w.region || null,
      g: w.grape && !/^(cuvée|cuvee|fire blå druer)$/i.test(w.grape) ? w.grape.split(/\s*(?:,|\/| og |&)\s*/).filter(Boolean) : null, y: w.vintage || null, z: 75, tn: w.note || null, dt: 1 };
    if (/ophørt/i.test(w.track || '')) rec.cat = 'Ophørt parti';
    vinAdd(rec);
  }
  function fold(s) { return String(s || '').toLowerCase(); }
};
vinStart('vinstunder');
