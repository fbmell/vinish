#!/usr/bin/env python3
"""Bygger data/kb/grapes.json ud fra tools/grapes_seed.txt (egen redaktion: smag, struktur, mad, tekst)
+ VIVC-pas (slægtskab, oprindelse, antal synonymer) + Wikidata (Wikipedia-links).
Kør fra repo-roden: python3 tools/build_grapes.py  (VIVC-sider caches i tools/cache/vivc)."""
import json, pathlib, sys, re
root = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(root)); import vivc
wdf = root / 'cache' / 'wd_grapes.json'
if not wdf.exists():
    import wd; json.dump(wd.sparql((root / 'wikidata_grapes.rq').read_text()), open(wdf, 'w'))
wd_by_vivc = {}
for b in json.load(open(wdf)):
    if b.get('vivc', '').isdigit(): wd_by_vivc.setdefault(int(b['vivc']), b)
COUNTRY = {'FRANCE': 'Frankrig', 'ITALY': 'Italien', 'SPAIN': 'Spanien', 'PORTUGAL': 'Portugal', 'GERMANY': 'Tyskland', 'AUSTRIA': 'Østrig', 'GREECE': 'Grækenland', 'GEORGIA': 'Georgien', 'HUNGARY': 'Ungarn', 'SOUTH AFRICA': 'Sydafrika', 'BALKAN': 'Balkan', 'CROATIA': 'Kroatien', 'SLOVENIA': 'Slovenien', 'SWITZERLAND': 'Schweiz', 'ROMANIA': 'Rumænien', 'ARGENTINA': 'Argentina', 'UNITED STATES OF AMERICA': 'USA', 'TURKEY': 'Tyrkiet'}
KNOWN = {'HEUNISCH WEISS': 'Gouais Blanc (Heunisch Weiss)', 'SAVAGNIN BLANC': 'Savagnin (Traminer)', 'PINOT': 'Pinot', 'MAGDELEINE NOIRE DES CHARENTES': 'Magdeleine Noire des Charentes', 'MUSCAT OF ALEXANDRIA': 'Muscat of Alexandria', 'LISTAN PRIETO': 'Listán Prieto (País)'}
def title(s):
    if s in KNOWN: return KNOWN[s]
    s = s.title().replace(' X ', ' × ')
    return re.sub(r"\b(De|Du|Des|Di|D'|Del|Da|La|Le)\b", lambda m: m.group(0).lower(), s)
grapes = []
for line in (root / 'grapes_seed.txt').read_text(encoding='utf-8').split('\n'):
    if not line.strip() or line.startswith('#'): continue
    gid, name, color, syn, struct, aromas, food, aging, origin, vid, text = line.split('|')
    body, acid, tannin = map(int, struct.split())
    a0, a1 = map(int, aging.split('-'))
    g = {'id': gid, 'name': name, 'color': color, 'syn': [s for s in syn.split(',') if s], 'body': body, 'acid': acid, 'tannin': tannin,
         'aromas': aromas.split(','), 'food': food.split(','), 'aging': [a0, a1], 'origin': origin, 'text': text}
    if vid and vid != 'None':
        vid = int(vid); p = vivc.passport(vid)
        g['vivc'] = {'id': vid, 'prime': title(p['prime']), 'berry': p['berry'], 'origin': COUNTRY.get(p['origin'], title(p['origin'])) if p['origin'] else None, 'synonyms': p['n_syn'],
                     'pedigree': 'dna' if p['ped_marker'] else ('breeder' if p['ped_breeder'] else None), 'year': p['year'] or None}
        par = []
        for x in p['parents']:
            if x['name'] in ('?', '') or x['name'].startswith('See below'):
                par.append({'name': 'ukendt', 'vivc': None}); continue
            e = {'name': title(x['name']), 'vivc': x['vivc']}
            if x['vivc']:
                try:
                    pp = vivc.passport(x['vivc'])
                    e['parents'] = [title(y['name']) if y['name'] not in ('?', '') and not y['name'].startswith('See below') else 'ukendt' for y in pp['parents']]
                    e['origin'] = COUNTRY.get(pp['origin'], title(pp['origin'])) if pp['origin'] else None
                except Exception as ex: print('fejl', x, ex)
            par.append(e)
        if any(x['name'] != 'ukendt' for x in par): g['parents'] = par
        elif p['ped_marker'] or p['ped_breeder']: g['parents_note'] = 'VIVC angiver en afstamning, men forældrenes navne kunne ikke læses.'
        w = wd_by_vivc.get(vid)
        if w:
            g['wd'] = w['g'].rsplit('/', 1)[-1]
            if w.get('enwiki'): g['wiki_en'] = w['enwiki']
            if w.get('dawiki'): g['wiki_da'] = w['dawiki']
    grapes.append(g)
# Afkom inden for listen + koblinger mellem druerne (fx Cabernet Franc -> Cabernet Sauvignon, Merlot, Carmenère)
by_vivc = {g['vivc']['id']: g['id'] for g in grapes if g.get('vivc')}
for g in grapes:
    for p in g.get('parents', []):
        if p.get('vivc') in by_vivc: p['id'] = by_vivc[p['vivc']]
for g in grapes:
    g['children'] = [c['id'] for c in grapes if any(p.get('id') == g['id'] for p in c.get('parents', []))]
    if not g['children']: del g['children']
# Søskende/halvsøskende: deler en kendt forælder (inden for VIVC-navnene)
for g in grapes:
    mine = {p['name'] for p in g.get('parents', []) if p['name'] != 'ukendt'}
    sib = [c['id'] for c in grapes if c is not g and mine & {p['name'] for p in c.get('parents', []) if p['name'] != 'ukendt'}]
    if sib: g['siblings'] = sib
# Ligner i stil: struktur (krop, syre, tannin) + fælles aromaer, samme farve
def sim(a, b):
    d = abs(a['body'] - b['body']) + abs(a['acid'] - b['acid']) + abs(a['tannin'] - b['tannin'])
    sa, sb = set(a['aromas']), set(b['aromas'])
    j = len(sa & sb) / max(1, len(sa | sb))
    return round(max(0, 1 - d / 6) * 0.6 + j * 0.4, 3)
for g in grapes:
    cand = sorted((c for c in grapes if c is not g and c['color'] == g['color'] and c['id'] not in [g['id']] and set(c['syn']) & {g['name']} == set()), key=lambda c: -sim(g, c))
    g['similar'] = [[c['id'], sim(g, c)] for c in cand[:6]]
out = root.parent / 'data' / 'kb' / 'grapes.json'
json.dump({'_comment': 'Genereres af tools/build_grapes.py. Smag, struktur, mad og tekst: Vinish-redaktion. Slægtskab, oprindelsesland og synonymantal: VIVC (Vitis International Variety Catalogue, www.vivc.de). Wikipedia-links: Wikidata. struktur 1-5. aging = typisk lagringsspænd i år for gode eksempler.',
           'grapes': grapes}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(grapes), 'druer ->', out, sum(1 for g in grapes if g.get('parents')), 'med forældre')
