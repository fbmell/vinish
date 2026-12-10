import json,re,math
from merge import is_intl
v=json.load(open('vine_v7.json'))
def parse(a):
    a=(a or '').replace(' (fundet på nettet)','')
    out=[]
    for part in a.split(', '):
        m=re.match(r'(.*) ([\d.]+)$',part.strip())
        if m and float(m.group(2))>=80: out.append((m.group(1),float(m.group(2))))
    return out
for w in v:
    if w['score'] is None: w['score_raw']=None; w['antal_kritikere']=0; continue
    s=parse(w['anmeldelser'])
    use=[x for k,x in s if is_intl(k)] if w['kildetype']=='International' else [x for k,x in s if not is_intl(k)]
    w['score_raw']=w['score']; w['antal_kritikere']=len(use) or 1
K=2
for kt in ['International','Dansk/andre']:
    g=[w for w in v if w['kildetype']==kt]
    xs=[math.log(w['pris_6']) for w in g]; ys=[w['score_raw'] for w in g]; mx=sum(xs)/len(xs); my=sum(ys)/len(ys)
    b=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs); a=my-b*mx
    print(kt,len(g),round(a,2),round(b,2))
    for w in g:
        n=w['antal_kritikere']; prior=a+b*math.log(w['pris_6']); w['score']=round((n*w['score_raw']+K*prior)/(n+K),1)
json.dump(v,open('vine_v8.json','w'),ensure_ascii=False)
from collections import Counter
print(Counter(w['antal_kritikere'] for w in v if w['kildetype']=='International'))
for name in ['Lanson Le Green Label','Charles Heidsieck Brut Réserve','Paul Goerg Blanc de Blancs Premier Cru Brut','Le Mesnil Blanc de Blancs Grand Cru Brut','2018 Bollinger La Grande Année']:
    w=[x for x in v if x['vin']==name][0]; print(name,w['score_raw'],w['antal_kritikere'],'->',w['score'])
