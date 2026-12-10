import json,re,sys
from merge import strip
STOP=set('champagne brut et fils de la le les - grand cru'.split())
def T(s): return set(re.findall(r'[a-z0-9]+',strip(s)))-STOP
def compare(old,new):  # old: list of (label, text, price); new: list of (text, price)
    pairs=[]
    for i,(lab,ot,op) in enumerate(old):
        to=T(ot); vo=re.findall(r'\b(19|20)\d\d\b',ot)
        for j,(nt,np_) in enumerate(new):
            tn=T(nt)
            if not to or not tn: continue
            if set(re.findall(r'\b(?:19|20)\d\d\b',ot))!=set(re.findall(r'\b(?:19|20)\d\d\b',nt)): continue
            jac=len(to&tn)/len(to|tn)
            if jac>=0.5: pairs.append((jac,-abs(np_-op),i,j))
    pairs.sort(reverse=True); ui=set(); uj=set(); res={}
    for jac,_,i,j in pairs:
        if i in ui or j in uj: continue
        ui.add(i); uj.add(j); res[i]=j
    return res
