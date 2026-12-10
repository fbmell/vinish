#!/usr/bin/env python3
"""Bygger scrape/dist/<butik>.js = søgeord fra vidensbasen + kendte varenumre + common.js + butikkens scraper.
Kør efter ændringer i scrape/*.js eller data/kb/*.json:  python3 scrape/build.py
Kendte varenumre (raw/<butik>.jsonl med dt=1, dvs. detaljer hentet) lægges i window.VIN_KNOWN, så scraperen springer produktsider over."""
import json, os, re, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
kb = lambda f: json.load(open(os.path.join(ROOT, 'data/kb', f), encoding='utf-8'))

def terms():
    t = []
    for g in kb('grapes.json')['grapes']:
        t.append(g['name']); t += [s for s in g.get('syn', []) if len(s) > 3][:3]
    for r in kb('regions.json')['regions']:
        t.append(r['name'])
    for c in kb('countries.json')['countries']:
        t.append(c['name'])
    t += ['rødvin', 'hvidvin', 'rosé', 'champagne', 'cava', 'prosecco', 'crémant', 'mousserende', 'portvin', 'sherry', 'madeira',
          'dessertvin', 'orange', 'naturvin', 'økologisk', 'magnum', 'halvflaske', 'bag in box', 'château', 'domaine', 'bodega', 'tenuta', 'weingut', 'quinta']
    seen, out = set(), []
    for x in t:
        k = re.sub(r'\s+', ' ', x.strip().lower())
        if k and k not in seen: seen.add(k); out.append(x.strip())
    return out

def known(shop):
    p = os.path.join(ROOT, 'raw', shop + '.jsonl'); ids = []
    if os.path.exists(p):
        for line in open(p, encoding='utf-8'):
            try: r = json.loads(line)
            except Exception: continue
            if r.get('i') and r.get('dt'): ids.append(r['i'])
    return ids

def main():
    common = open(os.path.join(ROOT, 'scrape/common.js'), encoding='utf-8').read()
    T = terms()
    for f in sorted(glob.glob(os.path.join(ROOT, 'scrape/*.js'))):
        shop = os.path.basename(f)[:-3]
        if shop == 'common': continue
        src = open(f, encoding='utf-8').read()
        head = '// Genereret af scrape/build.py – ret i scrape/common.js og scrape/%s.js\n' % shop
        head += 'window.VIN_TERMS = %s;\nwindow.VIN_KNOWN = %s;\n' % (json.dumps(T, ensure_ascii=False), json.dumps(known(shop)))
        out = head + common + '\n' + src
        open(os.path.join(ROOT, 'scrape/dist', shop + '.js'), 'w', encoding='utf-8').write(out)
        # Lille udgave uden søgeord til sider, der blokerer eksterne scripts (indsættes direkte i javascript_tool)
        open(os.path.join(ROOT, 'scrape/dist', shop + '.inline.js'), 'w', encoding='utf-8').write('window.VIN_KNOWN = [];\n' + common + '\n' + src)  # indsat direkte: ingen lang VIN_KNOWN-liste (Uhrskov husker selv i localStorage)
        print('%-12s %6d tegn, %d søgeord, %d kendte' % (shop, len(out), len(T), len(known(shop))))

if __name__ == '__main__': main()
