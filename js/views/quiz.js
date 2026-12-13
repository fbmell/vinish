import { h } from '../ui.js';
import { D } from '../data.js';
import { quizBlock } from './learn.js';
import * as store from '../store.js';
const pick = (a, n) => [...a].sort(() => Math.random() - .5).slice(0, n);
const shuffle = (opts, right) => { const o = pick(opts, opts.length); return { a: o, c: o.indexOf(right) }; };
function gen() {
  const G = D.grapes, Q = [];
  const mk = { // spørgsmålstyper ud fra vidensbasen
    aroma: () => { const g = pick(G, 1)[0]; const others = pick(G.filter(x => x.color === g.color && x.id !== g.id && !x.aromas.some(a => g.aromas.slice(0, 3).some(b => a.includes(b) || b.includes(a)))), 3); return { q: `Hvilken drue dufter typisk af ${g.aromas.slice(0, 3).join(', ')}?`, ...shuffle([g.name, ...others.map(x => x.name)], g.name), why: `${g.name}: ${g.text}` }; },
    region: () => { const r = pick(D.regions.filter(x => x.grapes.length), 1)[0]; const g = D.grape[r.grapes[0]]; const others = pick(G.filter(x => !r.grapes.includes(x.id) && x.color === g.color), 3); return { q: `Hvilken drue er vigtigst i ${r.name}?`, ...shuffle([g.name, ...others.map(x => x.name)], g.name), why: r.text }; },
    parent: () => { const g = pick(G.filter(x => x.parents && x.parents.filter(p => p.name !== 'ukendt').length), 1)[0]; const p = g.parents.find(x => x.name !== 'ukendt'); const others = pick(G.filter(x => x.id !== g.id && x.name !== p.name && !(g.parents || []).some(pp => pp.name === x.name)), 3); return { q: `Hvilken drue er ifølge VIVC forælder til ${g.name}?`, ...shuffle([p.name, ...others.map(x => x.name)], p.name), why: `${g.name} = ${g.parents.map(x => x.name).join(' × ')} (VIVC).` }; },
    syn: () => { const g = pick(G.filter(x => x.syn.length), 1)[0]; const s = g.syn[0]; const others = pick(G.filter(x => x.id !== g.id), 3); return { q: `"${s}" er et andet navn for …`, ...shuffle([g.name, ...others.map(x => x.name)], g.name), why: `${g.name} kaldes også ${g.syn.join(', ')}.` }; },
    tannin: () => { const four = pick(G.filter(x => x.color === 'r'), 4); const t = Math.max(...four.map(x => x.tannin)); if (four.filter(x => x.tannin >= t - 1).length > 1) return null; /* tydelig vinder: mindst 2 trin over de andre */ const top = four.find(x => x.tannin === t); return { q: 'Hvilken af disse druer har typisk mest tannin?', ...shuffle(four.map(x => x.name), top.name), why: four.map(x => `${x.name} ${x.tannin}/5`).join(', ') }; },
    acid: () => { const four = pick(G.filter(x => x.color === 'w'), 4); const t = Math.max(...four.map(x => x.acid)); if (four.filter(x => x.acid >= t - 1).length > 1) return null; const top = four.find(x => x.acid === t); return { q: 'Hvilken af disse hvide druer har typisk højest syre?', ...shuffle(four.map(x => x.name), top.name), why: four.map(x => `${x.name} ${x.acid}/5`).join(', ') }; },
    country: () => { const r = pick(D.regions.filter(x => !x.parent), 1)[0]; const c = D.country[r.co]; const others = pick(D.countries.filter(x => x.id !== c.id && x.regions.length), 3); return { q: `Hvilket land ligger ${r.name} i?`, ...shuffle([c.name, ...others.map(x => x.name)], c.name), why: r.text }; },
    lesson: () => { const l = pick(D.lessons, 1)[0]; const q = pick(l.quiz, 1)[0]; return { ...q, ...shuffle(q.a, q.a[q.c]) }; },
  };
  const kinds = Object.keys(mk); let guard = 0;
  while (Q.length < 10 && guard++ < 200) { const k = kinds[Q.length % kinds.length === 0 ? Math.floor(Math.random() * kinds.length) : Math.floor(Math.random() * kinds.length)]; const q = mk[k](); if (q && q.c >= 0 && !Q.some(x => x.q === q.q)) Q.push(q); }
  return Q;
}
export async function render(el) {
  el.dataset.title = 'Smagsquiz';
  const S = store.get();
  const body = h('div.lesson');
  const start = () => body.replaceChildren(h('p.muted', `Bedste resultat: ${S.quiz.best || 0} af 10 · spillet ${S.quiz.played || 0} gange`), quizBlock(gen(), r => { S.quiz.played = (S.quiz.played || 0) + 1; S.quiz.best = Math.max(S.quiz.best || 0, r); store.save(); body.append(h('button.btn.pri', { type: 'button', onclick: start, style: { marginTop: '14px' } }, 'Ny runde')); }));
  el.append(h('h1', 'Smagsquiz'), h('p.lede', 'Ti spørgsmål, lavet ud fra Vinish' + "'" + 's vidensbase: druer, aromaer, regioner, slægtskab (VIVC) og etiketter.'), body);
  start();
}
