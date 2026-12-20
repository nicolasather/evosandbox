import json, sys, collections
sys.path.insert(0,'/home/claude/evo_src/repo/data/expansion/batch5398/work/l003')
import forb
from forb import check, W
r=json.load(open(W+'/l003/recs.json'))
cnt=collections.defaultdict(list)
bad=0
for item,ps in r.items():
    for k,w in check(item,[tuple(p) for p in ps]):
        if w and not all(x.startswith('dup-lot') for x in w):
            print('BAD',item,k,w); bad+=1
    for a,b in ps: cnt['|'.join(sorted((a,b)))].append(item)
for k,v in cnt.items():
    if len(v)>1: print('LOT-DUP',k,v); bad+=1
print('violations',bad)
