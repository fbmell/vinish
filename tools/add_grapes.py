#!/usr/bin/env python3
"""Tilføjer druer til data/kb/grapes.json uden at hente alle VIVC-pas igen (VIVC og Wikidata kan kun nås fra browseren).
Ind: tools/grapes_add.json – redaktionelle felter (som grapes_seed.txt) + VIVC-pas og Wikidata, hentet i browseren.
Genberegner forældre-id'er, afkom, søskende og "ligner i stil" for alle druer med samme regler som tools/build_grapes.py.
Kør fra repo-roden: python3 tools/add_grapes.py"""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(root))
src = root.parent / 'data' / 'kb' / 'grapes.json'
D = json.load(open(src, encoding='utf-8')); grapes = D['grapes']
COUNTRY = {'FRANCE': 'Frankrig', 'ITALY': 'Italien', 'SPAIN': 'Spanien', 'PORTUGAL': 'Portugal', 'GERMANY': 'Tyskland', 'AUSTRIA': 'Østrig', 'ROMANIA': 'Rumænien', 'GREECE': 'Grækenland', 'HUNGARY': 'Ungarn', 'RUSSIAN FEDERATION': 'Rusland'}
KNOWN = {'HEUNISCH WEISS': 'Gouais Blanc (Heunisch Weiss)', 'SAVAGNIN BLANC': 'Savagnin (Traminer)'}
def title(s):
    if s in KNOWN: return KNOWN[s]
    s = re.sub(r'(\d)- (\d)', r'\1-\2', s.title().replace(' X ', ' × '))  # VIVC: "FREIBURG 379- 52"
    return re.sub(r"\b(De|Du|Des|Di|D'|Del|Da|La|Le)\b", lambda m: m.group(0).lower(), s)
unk = lambda n: not n or n == '?' or n.startswith('See below')
have = {g['id'] for g in grapes}
for a in json.load(open(root / 'grapes_add.json', encoding='utf-8')):
    if a['id'] in have: print('findes allerede:', a['id']); continue
    g = {k: a[k] for k in ('id', 'name', 'color', 'syn', 'body', 'acid', 'tannin', 'aromas', 'food', 'aging', 'origin', 'text')}
    p = a.get('vivc')
    if p:
        g['vivc'] = {'id': p['vivc'], 'prime': title(p['prime']), 'berry': p['berry'], 'origin': COUNTRY.get(p['origin'], title(p['origin'])) if p['origin'] else None,
                     'synonyms': p['n_syn'], 'pedigree': 'dna' if p['ped_marker'] else ('breeder' if p['ped_breeder'] else None), 'year': p['year'] or None}
        par = []
        for x in p['parents']:
            if unk(x[0]): par.append({'name': 'ukendt', 'vivc': None}); continue
            e = {'name': title(x[0]), 'vivc': x[1]}
            if len(x) > 2: e['parents'] = ['ukendt' if unk(y) else title(y) for y in x[2]]; e['origin'] = COUNTRY.get(x[3], title(x[3])) if x[3] else None
            par.append(e)
        if any(x['name'] != 'ukendt' for x in par): g['parents'] = par
    for k in ('wd', 'wiki_en', 'wiki_da'):
        if a.get(k): g[k] = a[k]
    grapes.append(g); print('tilføjet:', g['id'])
# afledte felter – samme regler som build_grapes.py
by_vivc = {g['vivc']['id']: g['id'] for g in grapes if g.get('vivc')}
for g in grapes:
    for p in g.get('parents') or []:
        if p.get('vivc') in by_vivc: p['id'] = by_vivc[p['vivc']]
for g in grapes:
    ch = [c['id'] for c in grapes if any(p.get('id') == g['id'] for p in (c.get('parents') or []))]
    if ch: g['children'] = ch
    else: g.pop('children', None)
for g in grapes:
    mine = {p['name'] for p in (g.get('parents') or []) if p['name'] != 'ukendt'}
    sib = [c['id'] for c in grapes if c is not g and mine & {p['name'] for p in (c.get('parents') or []) if p['name'] != 'ukendt'}]
    if sib: g['siblings'] = sib
    else: g.pop('siblings', None)
def sim(a, b):
    d = abs(a['body'] - b['body']) + abs(a['acid'] - b['acid']) + abs(a['tannin'] - b['tannin'])
    sa, sb = set(a['aromas']), set(b['aromas'])
    return round(max(0, 1 - d / 6) * 0.6 + len(sa & sb) / max(1, len(sa | sb)) * 0.4, 3)
for g in grapes:
    cand = sorted((c for c in grapes if c is not g and c['color'] == g['color'] and set(c['syn']) & {g['name']} == set()), key=lambda c: -sim(g, c))
    g['similar'] = [[c['id'], sim(g, c)] for c in cand[:6]]
json.dump(D, open(src, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(grapes), 'druer')
