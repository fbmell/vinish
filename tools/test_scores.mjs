// Test af pointlæserne: tal, der før blev læst forkert ("Top 100", "92+/100", "90/100", "100 % pinot noir", årgangsskemaer, forkert anmelder).
// Brug: node tools/test_scores.mjs   → "alle pointlæsere ok"
import fs from 'node:fs';
const src = f => fs.readFileSync(new URL('../scrape/' + f, import.meta.url), 'utf8'), cut = (t, a, b) => t.slice(t.indexOf(a), t.indexOf(b, t.indexOf(a)));
const window = {}; new Function('window', cut(src('common.js'), 'window.vinScoreText', '// ---------- detaljepas'))(window);
const scoreText = new Function(cut(src('assemble.mjs'), 'function scoreText', '// ---------- normalisering') + 'return scoreText')();
new Function('window', cut(src('nemlig.js'), 'window.nemScores', 'window.vinRun'))(window);
const lgScore = new Function(cut(src('loegismose.js'), 'function lgScore', 'async function lgDetail') + 'return lgScore')();
const norm = s => String(s || '').toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/å/g, 'a').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const critic = new Function('norm', cut(src('assemble.mjs'), 'const CRITICS = [', '// Samme funktion som vinScoreText') + 'return critic')(norm);
let bad = 0; const is = (navn, a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { bad++; console.log('✗ ' + navn + '\n    fik    ' + x + '\n    ventet ' + y); } };
// kendte kritikere i teksten → "navn point[/skala][ (fra lavt)]", ens i begge læsere
const known = t => { const f = L => [...new Set(L.map(([w, v, of, lo]) => { const k = critic(w); return k ? k[0] + ' ' + (lo ? lo + '–' : '') + v + (of === 20 ? '/20' : '') : null; }).filter(Boolean))].sort(); const a = f(window.vinScoreText(t)); is('ens læsere: ' + t, f(scoreText(t)), a); return a; };
is('almindelig', known('James Suckling 94 point. Vinous: 92'), ['James Suckling 94', 'Vinous 92']);
is('point først', known('95 point James Suckling 98 point Robert Parker'), ['James Suckling 95', 'Robert Parker / Wine Advocate 98']);
is('kæde, tal først', known('95 point James Suckling 90 point Vinous 98 point Robert Parker'), ['James Suckling 95', 'Robert Parker / Wine Advocate 98', 'Vinous 90']);
is('kæde, navn først', known('James Suckling 95 point Vinous 90 point Robert Parker 98 point'), ['James Suckling 95', 'Robert Parker / Wine Advocate 98', 'Vinous 90']);
is('komma', known('Meget fin." - 92 point, René Langdahl Nørdede detaljer 100 % pinot noir'), ['René Langdahl 92']);
is('procent', known('René Langdahl 100% Pinot Meunier'), []);
is('alkohol', known('Aroma og smag Den færdige vin ender på 14% alkohol'), []);
is('plus af 100', known('Vinous 92+/100 point'), ['Vinous 92']);
is('plus af 100, omvendt', known('92+/100 point Vinous'), ['Vinous 92']);
is('af 100', known('Decanter 90/100'), ['Decanter 90']);
is('spænd', known('89-91 point Robert Parker'), ['Robert Parker / Wine Advocate 89–91']);
is('tyveskala', known('17/20 point Jancis Robinson'), ['Jancis Robinson 17/20']);
is('andre årgange', known('Med historiske anmeldelser på helt op til 100 point hos Wine Enthusiast er denne topvin en perle. James Suckling 94 point'), ['James Suckling 94']);
is('tidligere årgang', known('Den tidligere årgang 2016 fik en rating på 92 point af Robert Parker, 91 point af Wine Spectator.'), []);
is('krøllet apostrof', known('99 point Jeb Dunnuck. 95+ point Robert Parker’s Wine Adv.... 94 point James Suckling. 94 point Wine Spectator'), ['James Suckling 94', 'Jeb Dunnuck 99', 'Robert Parker / Wine Advocate 95', 'Wine Spectator 94']);
is('Top 100', known("Wine Spectators Top 100. James Suckling Top 100 Wines of Italy"), []);
is('liste i navnet', critic('Wine Spectators Top'), null); is('konkurrence', critic('Decanter Platinum Award 2025'), null); is('årgangsskema', critic('SOM AF WINE SPECTATOR RATES MED'), null);
is('ikke Jancis', critic('Stuart Robinson, The Vinsomniac'), null); is('Inside Burgundy', critic('Inside Burgundy (Jasper Morris)')[0], 'Jasper Morris');
is('Løgismose /100', lgScore({ Reviewer: 'Gilbert & Gaillard', Score: '90/100', Description: '<p>Årgang 2022</p>' }), ['Gilbert & Gaillard', 90, 100, null, 2022]);
is('Løgismose spænd', lgScore({ Reviewer: 'Robert Parker', Score: '98-100' }), ['Robert Parker', 100, 100, 98]); is('Løgismose plus', lgScore({ Reviewer: 'Falstaff', Score: '92+' }), ['Falstaff', 92, 100]);
is('Nemlig linjer', window.nemScores('99/99 point - Luca Maroni (årg. 2019, 2022)\n\n94/100 point - Winewherever, Rasmus Christensen (årg. 2022)\n94/100 Flaskehalsen (årg. 2020)\n92 point / Mad og Monopolet (årg. 2020)'),
  [['Luca Maroni', 99, 100, null, 2019], ['Luca Maroni', 99, 100, null, 2022], ['Winewherever, Rasmus Christensen', 94, 100, null, 2022], ['Flaskehalsen', 94, 100, null, 2020], ['Mad og Monopolet', 92, 100, null, 2020]]);
is('Nemlig citat', window.nemScores('"93 point. En klassisk Amarone." - Vin For Kvinder v/Dorthe Kristine (årg. 2022)'), [['Vin For Kvinder', 93, 100, null, 2022]]);
is('Nemlig skema', window.nemScores('"97 points. Classic" – Wine Enthusiast Vintage Chart (årgangsskema for Médoc 2020).'), []);
{ const m = src('juuls.js').match(/td\[1\]\.textContent\.match\((\/.*?\/i)\)/); const re = new Function('return ' + m[1])(); is("Juul's plus", '92+/100 point'.match(re).slice(1), ['92', '100']); is("Juul's", '94/100 point'.match(re).slice(1), ['94', '100']); }
console.log(bad ? bad + ' fejl' : 'alle pointlæsere ok'); process.exitCode = bad ? 1 : 0;
