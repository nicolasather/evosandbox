import json,re,collections,bisect
from pathlib import Path
HERE=Path(__file__).resolve().parent
WORK=HERE/'work'
DATA=HERE.parents[1]/'data'/'era'
d=json.load(open(WORK/'play.json'))
SAVED=json.load(open(DATA/'dates.json'))
fix=SAVED['years']
N={n['id']:n for n in d['nodes']}
S={n['id']:n for n in d['states']}
for i,y in fix.items(): N[i]['ds']=y
PRIM=set(d['primitives'])
def window(y):
    for lim,w in [(-500_000,10**9),(-10_000,500_000),(-3_000,10_000),(1,3_000),(500,1_000),(1500,700),(1800,300),(1900,100),(1950,60),(2101,40),(2501,150)]:
        if y<lim: return w
    return 400
def okpair(y,i,iy):
    if y<-10000 and i in PRIM: return True
    if y<-500_000: return iy<=-10_000
    w=window(y); return -w//10 <= y-iy <= w
def Y(i): return (N.get(i) or S[i])['ds']
