// Test af blindsmagningens gæt (js/views/blind.js → guess) på klassiske beskrivelser. Kør: node tools/test_blind.mjs
import fs from 'node:fs';
const R = p => JSON.parse(fs.readFileSync(new URL('../data/' + p, import.meta.url)));
globalThis.window = globalThis; globalThis.document = { createElement: () => ({}) }; globalThis.localStorage = { getItem: () => null, setItem: () => {} }; // ui.js/data.js rører ikke DOM ved import
const { D } = await import('../js/data.js');
D.grapes = R('kb/grapes.json').grapes; D.grapes.forEach(x => D.grape[x.id] = x);
D.regions = R('kb/regions.json').regions; D.regions.forEach(x => D.region[x.id] = x);
D.countries = R('kb/countries.json').countries; D.countries.forEach(x => D.country[x.id] = x);
const { guess } = await import('../js/views/blind.js');
const B = R('blind.json');
const T = [
  ['Barolo', { color: 'r', A: ['kirsebær', 'rose', 'tjære', 'læder', 'viol'], acid: 5, tannin: 5, body: 4 }, 'nebbiolo', ['barolo', 'barbaresco', 'piemonte']],
  ['Sauvignon Blanc', { color: 'w', A: ['hyldeblomst', 'stikkelsbær', 'græs', 'citron'], acid: 5, body: 2 }, 'sauvignon-blanc', ['sancerre', 'marlborough', 'loire']],
  ['Riesling', { color: 'w', A: ['fersken', 'citron', 'mineral', 'petroleum', 'honning'], acid: 5, body: 2, alc: 1 }, 'riesling', ['mosel', 'rheingau', 'alsace', 'nahe']],
  ['Pinot Noir', { color: 'r', A: ['jordbær', 'hindbær', 'skovbund', 'kirsebær'], acid: 4, tannin: 2, body: 2 }, 'pinot-noir', ['bourgogne', 'cote-de-nuits', 'cote-de-beaune']],
  ['Syrah', { color: 'r', A: ['brombær', 'sort peber', 'røg', 'viol'], tannin: 4, body: 4 }, 'syrah', ['rhone-nord', 'rhone']],
  ['Gewürztraminer', { color: 'w', A: ['litchi', 'rose', 'ingefær', 'honning'], acid: 2, body: 4 }, 'gewurztraminer', ['alsace']],
  ['Cabernet Sauvignon', { color: 'r', A: ['solbær', 'cedertræ', 'grøn peberfrugt', 'tobak'], tannin: 5, acid: 4, body: 4 }, 'cabernet-sauvignon', ['bordeaux', 'medoc', 'pauillac', 'napa']],
  ['Rioja', { color: 'r', A: ['blomme', 'vanilje', 'kokos', 'læder', 'tobak'], tannin: 3, body: 4 }, 'tempranillo', ['rioja', 'ribera-del-duero']],
  ['Champagne', { color: 'w', style: 's', A: ['toast', 'brød', 'citron', 'æble'], acid: 5 }, 'chardonnay', ['champagne']],
  ['Hvid Bourgogne', { color: 'w', A: ['smør', 'toast', 'hasselnød', 'citron', 'fersken'], body: 4, acid: 3 }, 'chardonnay', ['bourgogne', 'cote-de-beaune', 'chablis', 'maconnais']],
];
let ok = 0, okR = 0;
for (const [name, s, g, regs] of T) {
  const S = { color: '', style: 'still', acid: 0, tannin: 0, body: 0, alc: 0, ...s, A: new Set(s.A) };
  const r = guess(B, S); const top = r.grapes.slice(0, 3).map(x => x.g.id + ' ' + Math.round(x.p * 100) + '%'); const tr = r.regions.slice(0, 3).map(x => x.r.id + ' ' + Math.round(x.p * 100) + '%');
  const hit = r.grapes[0].g.id === g, hitR = regs.includes(r.regions[0]?.r.id); ok += hit; okR += hitR;
  console.log(`${hit ? '✓' : '✗'}${hitR ? '✓' : '✗'} ${name.padEnd(20)} ${top.join(', ').padEnd(60)} | ${tr.join(', ')}`);
}
console.log(`drue rigtig: ${ok}/${T.length}, region rigtig: ${okR}/${T.length}`);
process.exitCode = ok >= T.length - 1 ? 0 : 1;
