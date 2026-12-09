#!/usr/bin/env python3
"""Henter VIVC-pas (prime name, farve, oprindelsesland, forældre) for druerne i grapes_seed.txt.
Cacher HTML i tools/cache/vivc/<id>.html. Kør fra repo-roden: python3 tools/vivc.py
Pæn mod VIVC: 1,5 s pause mellem forespørgsler, kun sider der ikke er i cache."""
import re, html, json, time, pathlib, ssl, urllib.request, sys
root = pathlib.Path(__file__).resolve().parent
cache = root / 'cache' / 'vivc'; cache.mkdir(parents=True, exist_ok=True)
ctx = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
UA = {'User-Agent': 'VinishBot/0.1 (static Danish wine site; https://github.com/fbmell/vinish)'}
def get(vid):
    f = cache / f'{vid}.html'
    if f.exists(): return f.read_text(encoding='utf-8', errors='replace')
    time.sleep(1.5)
    req = urllib.request.Request(f'https://www.vivc.de/index.php?r=passport%2Fview&id={vid}', headers=UA)
    t = urllib.request.urlopen(req, context=ctx, timeout=60).read().decode('utf-8', 'replace')
    f.write_text(t, encoding='utf-8'); return t
def clean(s): return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s))).strip()
def passport(vid):
    t = get(vid)
    rows = {}
    for r in re.findall(r'<tr[^>]*>(.*?)</tr>', t, re.S):
        cells = re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', r, re.S)
        if len(cells) >= 2: rows[clean(cells[0])] = (clean(cells[1]), cells[1])
    def link_id(raw):
        m = re.search(r'id=(\d+)', raw or ''); return int(m.group(1)) if m else None
    p1 = rows.get('Prime name of parent 1', ('', '')); p2 = rows.get('Prime name of parent 2', ('', ''))
    syn = re.search(r'Synonyms:\s*(\d+)', clean(t))
    return {
        'vivc': vid, 'prime': rows.get('Prime name', ('',))[0], 'berry': rows.get('Color of berry skin', ('',))[0],
        'origin': rows.get('Country or region of origin of the variety', ('',))[0],
        'ped_marker': rows.get('Pedigree confirmed by markers', ('',))[0], 'ped_breeder': rows.get('Pedigree as given by breeder/bibliography', ('',))[0],
        'year': rows.get('Year of crossing', ('',))[0],
        'parents': [x for x in [{'name': p1[0], 'vivc': link_id(p1[1])}, {'name': p2[0], 'vivc': link_id(p2[1])}] if x['name']],
        'n_syn': int(syn.group(1)) if syn else None,
    }
if __name__ == '__main__':
    ids = [int(a) for a in sys.argv[1:]]
    out = {}
    for vid in ids:
        try: out[vid] = passport(vid)
        except Exception as e: out[vid] = {'error': str(e)}
        print(json.dumps(out[vid], ensure_ascii=False))

def search(name):
    """Slår et sortsnavn op i VIVC's navneregister (inkl. synonymer). Returnerer [(navn, prime, id, farve, land)]."""
    import urllib.parse
    key = re.sub(r'[^A-Z0-9]+', '_', name.upper())
    f = cache / f'search_{key}.html'
    if not f.exists():
        time.sleep(1.5)
        u = 'https://www.vivc.de/index.php?r=cultivarname%2Findex&CultivarnameSearch%5Bcultivarnames%5D=cultivarn&CultivarnameSearch%5Btext%5D=' + urllib.parse.quote(name.upper()) + '&per-page=100'
        f.write_text(urllib.request.urlopen(urllib.request.Request(u, headers=UA), context=ctx, timeout=60).read().decode('utf-8', 'replace'), encoding='utf-8')
    t = f.read_text(encoding='utf-8')
    out = []
    for r in re.findall(r'<tr[^>]*data-key[^>]*>(.*?)</tr>', t, re.S) or re.findall(r'<tr[^>]*>(.*?)</tr>', t, re.S):
        cells = [clean(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', r, re.S)]
        ids = re.findall(r'id=(\d+)', r)
        if len(cells) >= 6 and ids: out.append((cells[0], cells[1], int(ids[0]), cells[4], cells[5]))
    return out
