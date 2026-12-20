import json,glob,os
from cand import pool,owner,taken,item_info,W
from fixpairs2 import PLAN,key
outs={}
for f in glob.glob(os.path.join(W,'out','out_lot_*.json')):
    outs[f]=json.load(open(f,encoding='utf-8'))
def find(iid):
    for f,d in outs.items():
        if iid in d['items']: return f,d['items'][iid]
    return None,None
used=set()
report=[]
for iid,old,cands in PLAN:
    f,v=find(iid)
    if v is None: report.append((iid,'MISSING')); continue
    it=item_info(iid); ds=it['ds']
    cur=[key(a,b) for a,b in v['rec']]
    ok=None
    for c in cands:
        a,b=c.split('|'); k=key(a,b)
        if a not in pool or b not in pool or a==b: continue
        if pool[a][1]>ds or pool[b][1]>ds: continue
        if k in taken: continue
        if k in owner and owner[k]!=iid: continue
        if k in cur or k in used: continue
        ok=(a,b,k); break
    if not ok: report.append((iid,'NO VALID for '+old)); continue
    # replace matching old pair (order-insensitive)
    oa,ob=old.split('|'); ok_old=key(oa,ob)
    idx=[i for i,(x,y) in enumerate(v['rec']) if key(x,y)==ok_old]
    if not idx: report.append((iid,'old pair not found')); continue
    v['rec'][idx[0]]=[ok[0],ok[1]]
    used.add(ok[2]); owner[ok[2]]=iid
    report.append((iid,'%s -> %s'%(old,ok[2])))
for f,d in outs.items():
    json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False)
for r in report: print(*r)
