import sys, json, urllib.request, urllib.parse, ssl
ctx = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
def sparql(q):
    data = urllib.parse.urlencode({'query': q}).encode()
    req = urllib.request.Request('https://query.wikidata.org/sparql', data=data, headers={'Accept': 'application/sparql-results+json', 'User-Agent': 'VinishBot/0.1 (https://github.com/fbmell/vinish)'})
    with urllib.request.urlopen(req, context=ctx, timeout=180) as r:
        return [{k: v['value'] for k, v in b.items()} for b in json.load(r)['results']['bindings']]
if __name__ == '__main__':
    q = open(sys.argv[1]).read()
    json.dump(sparql(q), open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
