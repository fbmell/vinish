#!/usr/bin/env python3
"""Bygger data/kb/regions.json og data/kb/countries.json ud fra tools/regions_seed.txt og tools/countries_seed.txt (Vinish-redaktion)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent
grapes = {g['id'] for g in json.load(open(root.parent / 'data/kb/grapes.json'))['grapes']}
def rows(f):
    for l in (root / f).read_text(encoding='utf-8').split('\n'):
        if l.strip() and not l.startswith('#'): yield l.split('|')
regions = []
for rid, name, co, parent, lat, lon, gr, climate, aging, aliases, text in rows('regions_seed.txt'):
    gl = [g for g in gr.split(',') if g]
    bad = [g for g in gl if g not in grapes]
    if bad: print('ukendt drue i', rid, bad)
    a0, a1 = map(int, aging.split('-'))
    regions.append({'id': rid, 'name': name, 'co': co, 'parent': parent or None, 'lat': float(lat), 'lon': float(lon), 'grapes': gl, 'climate': climate, 'aging': [a0, a1], 'aliases': [a for a in aliases.split(';') if a], 'text': text})
ids = {r['id'] for r in regions}
for r in regions:
    if r['parent'] and r['parent'] not in ids: print('ukendt forælder', r)
    r['children'] = [c['id'] for c in regions if c['parent'] == r['id']] or None
countries = []
for iso, num, name, gr, text in rows('countries_seed.txt'):
    countries.append({'id': iso, 'num': int(num), 'name': name, 'grapes': [g for g in gr.split(',') if g], 'text': text, 'regions': [r['id'] for r in regions if r['co'] == iso and not r['parent']]})
kb = root.parent / 'data/kb'
json.dump({'_comment': 'Genereres af tools/build_regions.py. Koordinater er omtrentlige midtpunkter (til kortmarkører). aliases bruges til at genkende butikkernes regionsnavne.', 'regions': regions}, open(kb / 'regions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump({'_comment': 'Genereres af tools/build_regions.py. num = ISO 3166-1 numerisk (id i Natural Earth/world-atlas).', 'countries': countries}, open(kb / 'countries.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(regions), 'regioner,', len(countries), 'lande')
