#!/usr/bin/env python3
"""Engangs-tilføjelse af kassepris til ældre prishistorik (14/12 2026).

Fra 14/12 gemmer assemble.mjs [én flaske, kassepris] i raw/hist, når mængderabat ved højst 12 fl. er billigere.
Ældre datoer har kun enkeltprisen. For hver dato findes butikkens katalog (raw/<butik>.jsonl), som det så ud i den
commit, der skrev datoen; dér står mængdetrinene (t). Passer enkeltprisen, tilføjes kasseprisen. Passer den ikke,
og varen havde mængdetrin, slettes datoen (hellere ingen normalpris end en forkert, der giver falske tilbud).

  python3 tools/hist_case_backfill.py 2026-12-10 dad9a6f
"""
import json, os, subprocess, sys

CASE_MAX = 12
date, rev = sys.argv[1], sys.argv[2]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hd = os.path.join(root, 'raw', 'hist')
tot = {'kasse': 0, 'samme': 0, 'slettet': 0}
for fn in sorted(os.listdir(hd)):
    shop = fn[:-5]
    try:
        txt = subprocess.run(['git', 'show', f'{rev}:raw/{shop}.jsonl'], cwd=root, capture_output=True, text=True, check=True).stdout
    except subprocess.CalledProcessError:
        print(f'{shop:11} ingen katalog i {rev} – springes over'); continue
    cat = {}
    for line in txt.splitlines():
        if line.strip():
            r = json.loads(line); cat[r.get('i') or r.get('u')] = r
    H = json.load(open(os.path.join(hd, fn)))
    n = {'kasse': 0, 'samme': 0, 'slettet': 0}
    for k, v in list(H.items()):
        x = v.get(date)
        if x is None or isinstance(x, list): continue
        r = cat.get(k); tiers = [t for t in (r or {}).get('t') or [] if t[0] <= CASE_MAX and t[1] > 0]
        if r and abs(r['p'] - x) < 0.01:
            c = min([x] + [t[1] for t in tiers])
            if c < x - 0.001: v[date] = [x, round(c, 2)]; n['kasse'] += 1
            else: n['samme'] += 1
        elif tiers or not r:
            del v[date]; n['slettet'] += 1
            if not v: del H[k]
        else: n['samme'] += 1
    with open(os.path.join(hd, fn), 'w') as f:
        f.write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(H[k], ensure_ascii=False, separators=(',', ':')) for k in sorted(H)) + '\n}\n')
    for a in n: tot[a] += n[a]
    print(f"{shop:11} kassepris {n['kasse']:5}  uændret {n['samme']:5}  slettet {n['slettet']:3}")
print('i alt', tot)
