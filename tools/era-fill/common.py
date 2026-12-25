import json,re,math,collections
from pathlib import Path
HERE=Path(__file__).resolve().parent
RULE=HERE.parent/'era-rule'
def window(y):
    for lim,w in [(-500_000,10**9),(-10_000,500_000),(-3_000,10_000),(1,3_000),(500,1_000),(1500,700),(1800,300),(1900,100),(1950,60),(2101,40),(2501,150)]:
        if y<lim: return w
    return 400
PRIM={'stone','wood','bone','fiber'}
def fits(y,i,iy):
    if y<-10000 and i in PRIM: return True
    if y<-500_000: return iy<=-10_000
    w=window(y); return -(w//10)<=y-iy<=w
def items():
    out=[]
    for line in open(HERE/'items.txt'):
        if line.startswith('#') or not line.strip(): continue
        n,y,cat,mat,l1,l2=line.rstrip('\n').split('|')
        out.append(dict(n=n,ds=int(y),cat=cat,mat=mat,l1=l1,l2=l2,id='ef_'+re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')))
    return out
