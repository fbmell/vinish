// Delt liste (#/delt?k=id.antal,id.antal&w=id,id&t=titel): en kasse eller ønskeliste, som nogen har delt med et link.
// Alt står i adressen – intet gemmes på en server. Modtageren kan se vinene og lægge dem i sin egen kasse eller ønskeliste.
import { BOX } from '../features.js';
import { h, kr, empty, toast, plural } from '../ui.js';
import { price, basePrice } from '../lib/price.js';
import { D, allWines, moved } from '../data.js';
import { wineRow } from '../comp.js';
import * as store from '../store.js';

const ID = /^[a-z0-9]{4,16}$/;
export function shareUrl({ box, wish, title }) {
  const q = new URLSearchParams();
  if (box && Object.keys(box).length) q.set('k', Object.entries(box).map(([id, n]) => id + '.' + n).join(','));
  if (wish && wish.length) q.set('w', wish.join(','));
  if (title) q.set('t', title.slice(0, 80));
  return 'https://vinish.dk/#/delt?' + q.toString();
}
// Del-knap: telefonens del-menu, ellers kopiér linket
export function shareBtn(get, label = 'Del med et link') {
  return h('button.btn.sm', { type: 'button', onclick: async () => {
    const d = get(); const url = shareUrl(d);
    const title = d.title || 'Vine fra Vinish';
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title, text: title, url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Linket er kopieret – send det til hvem du vil', 3500); }
    catch (e) { prompt('Kopiér linket:', url); }
  } }, '🔗 ' + label);
}

export async function render(el, args, q) {
  await allWines();
  const mv = await moved();
  const fix = id => (D.wine[id] ? id : mv[id] && D.wine[mv[id]] ? mv[id] : null);
  const box = (q.k || '').split(',').map(x => x.split('.')).filter(([id, n]) => ID.test(id || '')).map(([id, n]) => [fix(id), Math.max(1, Math.min(99, +n || 1))]).filter(([id]) => id);
  const wish = [...new Set((q.w || '').split(',').filter(x => ID.test(x)).map(fix).filter(Boolean))];
  const title = (q.t || '').slice(0, 80);
  el.dataset.title = title || 'Delt liste';
  el.append(h('h1', title || (box.length ? (BOX ? 'En kasse vin, der er delt med dig' : 'Vine, der er delt med dig') : 'En ønskeliste, der er delt med dig')),
    h('p.lede', 'Nogen har delt disse vine fra Vinish med dig. Priserne er de aktuelle laveste kassepriser i de danske netbutikker.'));
  if (!box.length && !wish.length) { el.append(empty('Linket er tomt', 'Vinene findes måske ikke længere i butikkerne.', h('a.btn', { href: '#/vine' }, 'Find vin'))); return; }
  if (box.length) {
    const nb = box.reduce((a, [, n]) => a + n, 0), sum = box.reduce((a, [id, n]) => a + price(D.wine[id]) * n, 0);
    const list = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    box.forEach(([id, n]) => list.append(wineRow(D.wine[id], { price: [h('b', n + ' × ' + kr(price(D.wine[id])) + ' kr.'), h('div.tiny.muted', '= ' + kr(Math.round(price(D.wine[id]) * n)) + ' kr.')] })));
    el.append(h('section.section', h('div.section-h', h('h2', BOX ? 'Kassen' : 'Vinene'), h('span.muted.small', `${plural(nb, 'flaske', 'flasker')} · ca. ${kr(Math.round(sum))} kr. før fragt`)), list,
      !BOX ? null : h('div', { style: { display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' } },
        h('button.btn.pri', { type: 'button', onclick: () => { box.forEach(([id, n]) => store.setBox(id, Math.max(store.boxQty(id), n))); toast('Lagt i din kasse'); location.hash = '#/kasse'; } }, 'Læg det hele i min kasse'),
        h('span.small.muted', { style: { alignSelf: 'center' } }, 'Kassen finder den billigste fordeling på butikkerne, med fragt.'))));
  }
  if (wish.length) {
    const list = h('div.card', { style: { padding: 0, overflow: 'hidden' } });
    wish.forEach(id => list.append(wineRow(D.wine[id])));
    el.append(h('section.section', h('div.section-h', h('h2', 'Ønskeliste'), h('span.muted.small', plural(wish.length, 'vin', 'vine'))), list,
      h('div', { style: { display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' } },
        h('button.btn', { type: 'button', onclick: () => { let n = 0; wish.forEach(id => { if (!store.inWish(id)) { const w = D.wine[id]; store.toggleWish(id, basePrice(w), w.s & 1); n++; } }); toast(n ? plural(n, 'vin', 'vine') + ' lagt på din ønskeliste' : 'De er allerede på din ønskeliste'); } }, '♡ Læg på min ønskeliste'),
        !BOX ? null : h('button.btn', { type: 'button', onclick: () => { wish.filter(id => D.wine[id].s & 1).forEach(id => { if (!store.boxQty(id)) store.setBox(id, 1); }); location.hash = '#/kasse'; } }, 'Læg dem i min kasse'))));
  }
}
