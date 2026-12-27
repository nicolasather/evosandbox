import sys
src=open('/home/claude/w2/run7.py').read()
cut=src.index("fixed={n['id'] for n in NEW}|set(FIX); prim="); end=src.index("for n in N:\n    if 't' not in n")
exec(src[:cut]+"fixed=set(); prim=set(d['primitives'])\n"+src[src.index('\n',cut)+1:end])
for n in N:
    n['g']=group(n)
    if 't' not in n: n['t']=lem(plain(n))
short=[n for n in N if len(n['rec'])<4 and n['id'] not in prim]
taken={tuple(sorted(r)) for n in N for r in n['rec'] if len(r)==2}
def tidy(n): t=thing(n); return t
xs=[n for n in short if thing(n) in X]; nocard=[n for n in short if thing(n) not in X and head_card(n) is None]
todo=[n for n in short if thing(n) not in X and head_card(n)]
print('short',len(short),'not a thing',len(xs),'no card',len(nocard),'todo',len(todo),collections.Counter(n['g'] for n in todo))
EDGE=[-1e9,-10000,-3000,-1000,1,500,1000,1300,1500,1650,1800,1850,1900,1925,1950,1980,2010,9999]
def band(y): return next(i for i,e in enumerate(EDGE) if y<=e) if y>-1e9 else 1
need={};opp=collections.defaultdict(dict)
for n in todo:
    need[n['id']]=4-len(n['rec']); h=head_card(n); b=band(n['ds'])
    for S,P in K[h]:
        if '{x}' in S: S=[re.sub(r' '+h+'$','',lem(ERA.sub('',n['n'].lower())))]
        s={w:look5(n,w) for w in S}; p={w:look5(n,w) for w in P}
        for w,o in [(w,p) for w in S]+[(w,s) for w in P]:
            mine=(s if o is p else p)[w]
            if mine and RU.in_time(n['ds'],mine[0]['id'],mine[0]['ds']): continue      # it exists at that time already
            ps=[v[0]['id'] for u,v in o.items() if v and u!=w]
            sc=sim(h,w)
            if ps and sc>=.2: opp[(w,b)][n['id']]=(sc,ps)
FIRST_=dict(F)
def fy(w):
    L=[p['ds'] for p in IX.get(w,()) if p['g']=='hand']
    return FIRST_.get(w,min(L) if L else None)
FY={'king':-3500,'letter':-2300,'iron':-1200,'glass':-2000,'printing press':1440,'temple':-9500,'scribe':-3200,'barley':-10000,'steel':-300,'bank':-1500,'coin':-600,'electricity':1750,'deep learning':2006,'neural network':1957,'computer':1945,'internet':1983,'newspaper':1605,'law':-2300,'book':-100,'paper':100,'police':1660,'lens':-700,'number':-20000,'prayer':-40000,'village':-10000,'merchant':-3500,'logic':-350,'orchestra':1600,'photograph':1826,'steam':1690,'physics':-350,'medicine':-3000,'university':1088,'light bulb':1879}
bad=[c for c in opp if (FY.get(c[0],fy(c[0])) is not None and FY.get(c[0],fy(c[0]))>EDGE[c[1]]-1)]
for c in bad: del opp[c]
print('candidates',len(opp),'out of time',len(bad))
got=[];used=set();left=dict(need);cap=collections.Counter()
import heapq
def gain(c):
    g=0;pl=[]
    u=set()
    for i,(sc,ps) in sorted(opp[c].items(),key=lambda x:len(x[1][1])):
        k=left.get(i,0)
        if not k: continue
        t=[p for p in ps if (c,p) not in used and p not in u][:k]
        if t: u.update(t); pl.append((i,t)); g+=len(t)+(len(t)==k)
    return g,pl
H=[(-gain(c)[0],c) for c in opp]; heapq.heapify(H)
while H and any(left.values()):
    v,c=heapq.heappop(H); g,pl=gain(c)
    if g<=0: continue
    if H and g<-H[0][0]: heapq.heappush(H,(-g,c)); continue
    for i,t in pl:
        left[i]-=len(t)
        for p in t: used.add((c,p))
    got.append((c,g,[(i,t) for i,t in pl]))
ok=[i for i in left if left[i]==0]; print('ingredients',len(got),'items fixed',len(ok),'of',len(need))
cum=0;fx=set()
for k,(c,g,pl) in enumerate(got):
    if k in(100,200,400,600,800,1000,1300,1600): print(k,'...')
json.dump([[c[0],EDGE[c[1]-1],EDGE[c[1]],g,[[B[i]['n'],[B[p]['n'] for p in t]] for i,t in pl]] for c,g,pl in got],open('prop.json','w'))
json.dump({'x':[n['id'] for n in xs],'nocard':[n['id'] for n in nocard],'left':[i for i in left if left[i]]},open('prop_left.json','w'))
print(collections.Counter(thing(n) or n['t'] for n in nocard).most_common(60))
print('; '.join(f"{c[0]}@{EDGE[c[1]-1]:.0f}:{g}" for c,g,pl in got[:150]))
