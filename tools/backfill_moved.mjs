#!/usr/bin/env node
// Engangsværktøj: fylder data/moved.json ud fra alle tidligere udgaver af data/w i git (gamle vin-id → nuværende id via samme butiksvare).
// Kør fra repo-roden efter assemble: node tools/backfill_moved.mjs
import fs from 'node:fs'; import { execSync } from 'node:child_process'; import path from 'node:path';
const cur = new Map(), curIds = new Set();
for (const f of fs.readdirSync('data/w')) { const o = JSON.parse(fs.readFileSync(path.join('data/w', f), 'utf8')); for (const [id, w] of Object.entries(o)) { curIds.add(id); for (const of of w.offers || []) if (of.u) cur.set(of.s + '|' + of.u, id); } }
const commits = execSync('git log --format=%H -- data/w').toString().trim().split('\n').filter(Boolean);
const M = JSON.parse(fs.readFileSync('data/moved.json', 'utf8')); const mv = M.map; let added = 0;
for (const c of commits) {
  const dir = '/tmp/vinish-w-' + c.slice(0, 8); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  execSync(`git archive ${c} data/w | tar -x -C ${dir}`);
  const wd = path.join(dir, 'data/w'); if (!fs.existsSync(wd)) continue;
  for (const f of fs.readdirSync(wd)) {
    const o = JSON.parse(fs.readFileSync(path.join(wd, f), 'utf8'));
    for (const [id, w] of Object.entries(o)) {
      if (curIds.has(id) || mv[id]) continue;
      const v = {}; for (const of of w.offers || []) { const t = cur.get(of.s + '|' + of.u); if (t) v[t] = (v[t] || 0) + 1; }
      const e = Object.entries(v).sort((a, b) => b[1] - a[1]); if (e.length) { mv[id] = e[0][0]; added++; }
    }
  }
  fs.rmSync(dir, { recursive: true, force: true });
}
fs.writeFileSync('data/moved.json', JSON.stringify({ updated: M.updated, map: mv }));
console.log(commits.length, 'udgaver gennemgået,', added, 'nye flytninger,', Object.keys(mv).length, 'i alt');
