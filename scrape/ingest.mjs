#!/usr/bin/env node
// Vinish – læser de gemte værktøjssvar fra vinChunk(i) og skriver raw/in/<butik>.jsonl.
//   node scrape/ingest.mjs <butik> <fil1> [fil2 …]
// Filerne kan være ren tekst, en JSON-streng eller et JSON-array af {type:'text', text}; linjerne mellem
// "VINISHDATA_<butik>_<i>_af_<n>" og "VINISHDATA_END" er data. Advarer, hvis en bid mangler.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const [shop, ...files] = process.argv.slice(2);
if (!shop || !files.length) { console.error('brug: node scrape/ingest.mjs <butik> <filer…>'); process.exit(1); }
const strings = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
const got = {}; let total = null; const lines = [];
// Nyeste fil først: hvis en butik er hentet flere gange, vinder den seneste kørsel (hver bid tages kun én gang).
files.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
for (const f of files) {
  let txt = fs.readFileSync(f, 'utf8');
  try { const j = JSON.parse(txt); txt = strings(j).map(x => { const t = x.trim(); if (t.startsWith('"VINISHDATA')) { try { return JSON.parse(t.slice(0, t.lastIndexOf('"') + 1)); } catch (e) { } } return x; }).join('\n'); } catch (e) { }
  if (!txt.includes('\n') && txt.includes('\\n')) txt = txt.replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  const re = new RegExp('VINISHDATA_' + shop + '_(\\d+)_af_(\\d+)\\n([\\s\\S]*?)\\nVINISHDATA_END', 'g');
  let m; while ((m = re.exec(txt))) { total = +m[2]; if (got[m[1]]) continue; got[m[1]] = 1; for (const l of m[3].split('\n')) if (l.trim().startsWith('{')) { try { JSON.parse(l); lines.push(l.trim()); } catch (e) { console.warn('ugyldig linje:', l.slice(0, 80)); } } }
}
const missing = total ? Array.from({ length: total }, (_, i) => i + 1).filter(i => !got[i]) : ['alle'];
fs.mkdirSync(path.join(ROOT, 'raw/in'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'raw/in', shop + '.jsonl'), lines.join('\n') + '\n');
console.log(`${shop}: ${lines.length} varer fra ${Object.keys(got).length}/${total} bidder` + (missing.length ? ' – MANGLER bid ' + missing.join(', ') : ''));
if (missing.length) process.exitCode = 2;
