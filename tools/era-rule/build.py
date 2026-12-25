from gen import *
import json,time
t0=time.time()
def key(r): return ' '.join(sorted(r))
def comp(n,r): return all(okpair(n['ds'],i,Y(i)) for i in r)
kept={}; taken={}
for n in d['nodes']:
    k=[r for r in n['rec'] if comp(n,r)]
    kept[n['id']]=k
    for r in n['rec']: taken.setdefault(key(r),n['id'])
for n in d['nodes']:
    for r in n['rec']:
        if comp(n,r): taken[key(r)]=n['id']
new=collections.defaultdict(list); short={}
for n in d['nodes']: 
    for r in kept[n['id']]:
        for i in r: use[i]+=0
order=sorted(N, key=level)
ORDER_ALL=order
def tryadd(t,r):
    if len(set(r))<len(r) or len(r)<2 or t in r: return False
    k=key(r)
    if k in taken: return False
    taken[k]=t; new[t].append(r)
    for i in r: use[i]+=1
    return True
# ways picked by hand (hand.json) go in first
HAND=json.loads((HERE/'hand.json').read_text())
for t,rs in HAND.items():
    for r in rs:
        if t in N and comp(N[t],r) and all(i in N and below(i,t) for i in r): tryadd(t,r)
        else: print('hand way left out',t,r,file=sys.stderr)
for cnt,t in enumerate(order):
    n=N[t]
    if t in PRIM: continue
    y=n['ds']; lt=level(t)
    need=4-len({key(r) for r in kept[t] if all(i in N for i in r)})
    grounded=any(all(i in PRIM or (i in N and below(i,t) and N[i]['ds']<=y) for i in r) for r in kept[t])
    if not grounded: need=max(need,1)
    if need<=0: continue
    good=lambda i: i in N and okpair(y,i,Y(i)) and below(i,t)
    bad=[]; seen=set()
    for r in n['rec']:
        if not comp(n,r) or not all(i in N and below(i,t) for i in r):
            if key(r) not in seen: seen.add(key(r)); bad.append(r)
    cl={}
    def C(x):
        if x not in cl: cl[x]=cands(x,t)
        return cl[x]
    # translate the authored ways, one slot at a time
    def translate(r,v):
        out=[]
        for j,x in enumerate(r):
            if good(x): out.append(x); continue
            opts=[c for c in C(x) if c not in out and c not in r]
            if not opts: return None
            out.append(opts[(v+j*0)%len(opts)])
        return out
    v=0
    while len(new[t])<need and v<14 and bad:
        for r in bad:
            if len(new[t])>=need: break
            tr=translate(r,v)
            if tr is None: continue
            if len(set(tr))<2: continue
            tr=list(dict.fromkeys(tr))
            if len(tr)>=2: tryadd(t,tr)
        v+=1
    if len(new[t])<need:
        # mix stand-ins of different ingredients of this item's own ways
        slots=list(dict.fromkeys(x for r in n['rec'] for x in r))
        pools=[([x] if good(x) else [])+C(x)[:8] for x in slots]
        # one stand-in from each of two different ingredients, closest first
        for tot_ in range(16):
            for i_ in range(len(pools)):
                for j_ in range(i_+1,len(pools)):
                    for a_ in range(tot_+1):
                        b_=tot_-a_
                        if len(new[t])<need and a_<len(pools[i_]) and b_<len(pools[j_]): tryadd(t,[pools[i_][a_],pools[j_][b_]])
            if len(new[t])>=need: break
        # single-ingredient neighbourhood as the last resort
        flat=list(dict.fromkeys(c for p in pools for c in p))
        for b_ in range(1,len(flat)):
            for a_ in range(b_):
                if len(new[t])>=need: break
                tryadd(t,[flat[a_],flat[b_]])
            if len(new[t])>=need: break
    if len(new[t])<need:
        # last resort: the closest things of the same time, by wording and kind
        near=[c for c in ORDER_ALL if c!=t and okpair(y,c,Y(c)) and N[c]['ds']<=y and below(c,t)]
        near.sort(key=lambda c:(-(sim(t,c)+(0.05 if N[c]['cat']==n['cat'] else 0)-min(use[c],40)*0.001),c))
        near=near[:14]
        for b_ in range(1,len(near)):
            for a_ in range(b_):
                if len(new[t])<need: tryadd(t,[near[a_],near[b_]])
    if len(new[t])<need: short[t]=need-len(new[t])
    if cnt%8000==0: print(cnt,round(time.time()-t0),file=sys.stderr)
# every item must be reachable from the start by the recipes that are left
def reach():
    found=set(PRIM)|set(S)
    ch=True
    while ch:
        ch=False
        for n in d['nodes']:
            i=n['id']
            if i not in found and any(all(x in found for x in r) for r in kept[i]+new[i]): found.add(i); ch=True
    return found
f=reach(); unreach=[n['id'] for n in d['nodes'] if n['id'] not in f]
print('unreachable',len(unreach),[N[i]['n'] for i in unreach[:20]])
# items still short keep some of their old recipes, listed as exceptions
exceptions={}
for t,v in short.items():
    have={key(r) for r in kept[t]+new[t]}
    add=[]
    for r in N[t]['rec']:
        if len(add)>=v: break
        if key(r) not in have and all(i in N or i in S for i in r): add.append(r); have.add(key(r))
    exceptions[t]=add
json.dump({'new':new,'short':short,'exceptions':exceptions,'unreach':unreach},open(WORK/'out.json','w'))
print('new recipes',sum(map(len,new.values())),'items given',sum(1 for k in new if new[k]),'short',len(short),collections.Counter(short.values()), round(time.time()-t0))
