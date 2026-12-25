from era import *
import re,sys
STOP={'the','of','and','a','an','in','on','for','to','with','de','la','ii','iii','iv','first','new','old'}
def norm(w): return w[:-1] if len(w)>3 and w.endswith('s') and not w.endswith(('ss','us','is')) else w
def words(s): return [norm(w) for w in re.findall(r"[0-9a-zà-ỹđ]+",s.lower()) if w not in STOP]
A={**S,**N}
W={i:words(n['n']) or [n['n'].lower()] for i,n in A.items()}
SYN={}
for line in open(HERE/'syn.txt'):
    k,v=line.rstrip().split('|'); SYN[' '.join(words(k))]=[norm(x) for x in v.split(',')]
depth={i:(n['depth'] if n['depth'] is not None else 10**6) for i,n in A.items()}
import os
ERA={e:k for k,e in enumerate(d['eras'])}
NEED_NEAR=int(os.environ.get('NEED_NEAR','25'))
TIER={'olduvai':1,'middle':2,'late':3}
# a thing dated far after its stage could only be made of pieces from later stages: it opens with the first stage that holds enough of its own time
_by=collections.defaultdict(list)
for i,n in N.items(): _by[ERA.get(n['era'],0)].append(n['ds'])
for k in _by: _by[k].sort()
def _near(k,y):
    w=window(y); tot=0
    for j in range(k+1):
        l=_by.get(j,[]); tot+=bisect.bisect_left(l,y)-bisect.bisect_left(l,y-w if y>=-500_000 else -10**9)
    return tot
MOVED={}
for i,n in N.items():
    if i in PRIM: continue
    y=n['ds']; k=ERA.get(n['era'],0); j=k
    while j<len(d['eras'])-1 and _near(j,y)<NEED_NEAR: j+=1
    if j!=k and _near(j,y)>_near(k,y): MOVED[i]=d['eras'][j]
# stages were worked out once and are kept: doing it again on an already moved game would push things later every time
if SAVED.get('eras'): MOVED={}
for i,e in MOVED.items(): N[i]['era']=e
# things added to be the piece of the right time for an ingredient that is too old (period.json: ingredient name -> ids)
PERIOD=json.loads((HERE/'period.json').read_text())
def level(i):
    n=A[i]
    if i in PRIM: return (-1,n['ds'],0,0,i)
    return (ERA.get(n['era'],0),n['ds'],depth[i],n.get('no') or 0,i)
def gated(c,t):
    """may c be held by the time t opens: not from a later era or Stone Age tier"""
    tt=TIER.get(A[t].get('tier'))
    return not tt or TIER.get(A[c].get('tier'),0)<=tt
def below(c,t): return level(c)<level(t) and gated(c,t)
byw=collections.defaultdict(set); byhead=collections.defaultdict(set); child=collections.defaultdict(set)
for i,n in N.items():
    for w in set(W[i]): byw[w].add(i)
    byhead[W[i][-1]].add(i)
    for r in n['rec']:
        for x in r: child[x].add(i)
CACHE={}
def base(x):
    """all items that can stand for x, with a relatedness score, sorted by year"""
    if x in CACHE: return CACHE[x]
    xw=W[x]; head=xw[-1]; key=' '.join(xw)
    syn=SYN.get(key) or SYN.get(head) or []
    sc=collections.defaultdict(float)
    def up(ids,v):
        for c in ids:
            if sc[c]<v: sc[c]=v
    up(byhead.get(head,()),60 if len(xw)==1 else 38)
    for k,s in enumerate(syn):
        up(byhead.get(s,()),52-min(k,12)); up(byw.get(s,()),30-min(k,12))
    for w in xw: up(byw.get(w,()),34 if w==head else 22)
    full=set(xw)
    for c in byw.get(head,()):
        if full<=set(W[c]): sc[c]=max(sc[c],70)
    ch=child.get(x,())
    for c in ch: sc[c]=sc[c]+18 if sc[c] else 24
    n=0
    for c in ch:
        for g in child.get(c,()):
            if not sc[g]: sc[g]=9
            n+=1
            if n>1500: break
        if n>1500: break
    up(PERIOD.get(A[x]['n'],()),80)
    cat=A[x]['cat']
    lst=sorted((N[c]['ds'],c,v+(10 if N[c]['cat']==cat else -8 if cat in ('material','engineering','energy') and N[c]['cat'] in ('culture','society','media','economy') else 0)) for c,v in sc.items() if c!=x and v>0)
    CACHE[x]=lst; return lst
use=collections.Counter()
import math
DOC={i:set(words(n['n']+' '+(n.get('l1') or ''))) for i,n in A.items()}
df=collections.Counter(w for s in DOC.values() for w in s)
idf={w:math.log(len(A)/c) for w,c in df.items()}
for w in ('special','trait','near','future','idea'): idf[w]=0.0
NORM={i:math.sqrt(sum(idf[w]**2 for w in s)) or 1 for i,s in DOC.items()}
NW={i:set(W[i]) for i in A}
def sim(a,b): return sum(idf[w] for w in DOC[a]&DOC[b] for _ in (0,) if True)/ (NORM[a]*NORM[b]) if False else sum(idf[w]*idf[w]*(2.0 if w in NW[a] or w in NW[b] else 1.0) for w in DOC[a]&DOC[b])/(NORM[a]*NORM[b])
post=collections.defaultdict(list)
for i in N:
    for w in DOC[i]:
        if df[w]<=600 and idf[w]>0: post[w].append((N[i]['ds'],i))
for w in post: post[w].sort()
TOP={}
def topical(t,n=10):
    if t in TOP: return TOP[t]
    y=N[t]['ds']; wn=window(y); lt=level(t); sc=collections.Counter()
    for w in DOC[t]:
        l=post.get(w)
        if not l: continue
        a=bisect.bisect_left(l,(y-wn,'')); b=bisect.bisect_right(l,(y,'\U0010ffff'))
        k=idf[w]*idf[w]*(2.0 if w in NW[t] else 1.0)
        for ds,c in l[a:b]: sc[c]+=k
    out=[(sim(t,c),c) for c,_ in sc.most_common(60) if c!=t and below(c,t) and not NW[t]<=NW[c]]
    out.sort(key=lambda z:(-z[0],z[1]))
    TOP[t]=out[:n]; return TOP[t]
def cands(x,t,limit=14):
    y=N[t]['ds']; w=window(y); lst=base(x); lt=level(t); tw=set(W[t])
    a=bisect.bisect_left(lst,(y-w,'')); b=bisect.bisect_right(lst,(y,'\U0010ffff'))
    if y<-500_000: a=0
    out=[]
    for ds,c,v in lst[a:b]:
        if not below(c,t): continue
        span=min(w,max(1,y-lst[a][0]))
        s=v+(14 if tw&set(W[c]) else 0)+8*(1-min(1,(y-ds)/span))-min(use[c],40)*0.6
        # names built on the item itself read as a circle
        if set(W[t])<=set(W[c]): s-=40
        out.append((-(s+70*sim(t,c)+20*sim(x,c)),c))
    have={c for _,c in out}
    out+=[(-(70*z-min(use[c],40)*0.6),c) for z,c in topical(t) if c not in have and z>0.12 and c!=x]
    out.sort()
    return [c for _,c in out[:limit]]
