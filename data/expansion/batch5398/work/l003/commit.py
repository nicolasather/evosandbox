import sys, json, os
sys.path.insert(0,'/home/claude/evo_src/repo/data/expansion/batch5398/work/l003')
import forb
from forb import check
W=forb.W
recs_p=W+'/l003/recs.json'; used_p=W+'/l003/used.json'
recs=json.load(open(recs_p)) if os.path.exists(recs_p) else {}
used=json.load(open(used_p)) if os.path.exists(used_p) else {}
new=json.load(open(sys.argv[1]))
bad=0
for item,ps in new.items():
    pairs=[tuple(p) for p in ps]
    if len(pairs)!=4: print('need 4:',item); bad+=1; continue
    r=check(item,pairs)
    for k,w in r:
        if w: print('BAD',item,k,w); bad+=1
        
    # uniqueness across lot items (excluding this item's old entries)
    for k,_ in r:
        if k in used and used[k]!=item: print('LOT-DUP',item,k,used[k]); bad+=1
if bad==0:
    for item,ps in new.items():
        for a,b in ps:
            used['|'.join(sorted((a,b)))]=item
        recs[item]=ps
    json.dump(recs,open(recs_p,'w'),ensure_ascii=False)
    json.dump(used,open(used_p,'w'),ensure_ascii=False)
    print('committed',len(new),'items; total',len(recs))
else: print('NOT committed, errors',bad)
