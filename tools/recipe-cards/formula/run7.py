import sys;sys.path.insert(0,'/home/claude/w2')
from vec import sim
exec(open('/home/claude/w2/rem.py').read())
for n in N: n['g']=group(n)
CL={};GS={};PERSON={}
def load(f,over=True):
    k=0
    for l in open(f'/home/claude/w2/{f}.txt'):
        l=l.strip()
        if ' = ' not in l: continue
        a,b=l.split(' = ',1)
        if a[0]=='@': CL[a]=[x.strip() for x in b.split(',')]; continue
        s,p=(b.split('|')+[''])[:2]
        ex=lambda t:[lem(y) for x in t.split(',') if x.strip() for y in CL.get(x.strip(),[x.strip()])]
        gs=len(a.split('/'))
        for h in a.split('/'):
            h=lem(h.strip()) if h.strip() else ''
            if h: K[h]=[(ex(s),ex(p))]; GS[h]=gs; k+=1
    return k
print('cards',[load(f) for f in ('k1','k2','k3','k4')]); 
print('hand',load('h1'),load('h2'),load('h3'),load('h4'),load('er'))
def allold(i,q): return RU.all_old(i,B[i]['ds'],[(p,B[p]['ds']) for p in q],NATURE)
def match(W,need,taken=()):
    own={}; got={i:[] for i in W}; O={(i,q):olds(i,q) for i in W for q in W[i]}; AO={(i,q):allold(i,q) for i in W for q in W[i]}
    def room(i,q): return all(sum(o in O[i,x] for x in got[i])<RU.MOST_SAME_OLD for o in O[i,q]) and (not AO[i,q] or sum(AO[i,x] for x in got[i])<RU.MOST_ALL_OLD)
    def give(i,seen,deep=0):
        for q in W[i]:                                  # a pair nobody has comes first
            if q not in own and room(i,q): own[q]=i; got[i].append(q); return True
        if deep>=3: return False
        for q in W[i]:
            if q in seen or q not in own or own[q]==i or not room(i,q): continue
            if len(seen)>400: return False
            seen.add(q); o=own[q]
            if give(o,seen,deep+1) and own.get(q)==o and room(i,q):
                got[o].remove(q); own[q]=i; got[i].append(q); return True
        return False
    for k in range(need):
        for i in sorted(W,key=lambda i:(PRI(i),len(W[i]))):
            if len(got[i])<=k and k<WANT(i): give(i,set())
    return got
fixed={n['id'] for n in NEW}|set(FIX); prim=set(d['primitives'])
ER=['seed','plant','quarry','field','harvest','hide','bone','silver','flint','scout','specification','handbook','design studio','homeland','workshop','artisan','idea','movement','market']
MODS=set('academic archival articulated astronomical automated acoustic brass bronze brushless codex counterweight cryo cuneiform digital distributed electric edge multi-agent self-healing fortified geared guild hydraulic industrial iron laser mechanical modular multilingual optical pneumatic precision public quantum-safe recombinant scroll solid-state spring-loaded steam thermal universal vector water-powered weighted wind-driven wireless wired neuromorphic photonic monoclonal zero-knowledge hardware-accelerated autonomous'.split())
def head_card(n):
    t=thing(n) if n['g'] in('formula','erav') else lem(plain(n))
    t=re.sub(r' i+$','',t)
    if n['g']=='eras':
        if t in K: return t
        return next((h for h in ER if t.endswith(' '+h)),None)
    if n['g']=='hand': 
        a,_,b=t.partition(' ')
        if t not in K and a in MODS and b in K: return b
        return t if t in K else next((t[t.index(' ',k)+1:] for k in [m.start() for m in re.finditer(' ',t)] if t[t.index(' ',k)+1:] in K and len(t[t.index(' ',k)+1:].split())>1),None)
    return t if t in K else lem(t) if lem(t) in K else None
def look5(r,ph):
    if ph in SX and ph=='water': return [SX[ph]]
    return look(r,ph,False)
def cand5(n):
    h=head_card(n)
    if h is None: return None
    out=[];seen=set()
    for S,P in K[h]:
        if '{x}' in S:
            x=re.sub(r' '+h+'$','',thing(n) or lem(ERA.sub('',n['n'].lower())) ); S=[x]+x.split()
        s=[p for w in S for p in look5(n,w)]; p_=[p for w in P for p in look5(n,w)]
        for a in s:
            for b in p_+kin(n):
                q=tuple(sorted((a['id'],b['id'])))
                if a['id']!=b['id'] and q not in seen and n['id'] not in q: seen.add(q); out.append(q)
    # closeness in meaning (word vectors): the wider the card, the closer both pieces must be to the thing
    gs=1 if n['g']=='eras' else GS.get(h,1); lo,su=(.08,.35) if gs<=2 else (.18,.55) if gs<=8 else (.24,.68)
    if n['g'] in('eras',): lo,su=-1,-9
    HK=kind(best(h,n['l1'] or '') if h in IDX else None)
    def who(p):                                          # a person is no ingredient of a thing, only the maker or user so close that the word calls him up
        t=p.get('t') or ''
        if t not in PERSON: PERSON[t]=bool(t in IDX and kind(best(t,p.get('l1') or ''))=='person')
        return PERSON[t]
    thing_=HK in('tool','device','artifact','vessel','building','garment','cloth','weapon','vehicle','music','food','drink','stuff','plant','animal','body','place','star')
    said=set(phrases((n['l1'] or '')+' '+(SYN[best(h,n['l1'] or '')][3] if h in IDX else '')))
    def near(p): return max(sim(h,p['t'] if 't' in p else p['n'].lower()),.45 if (p.get('t') or '') in said else -1)
    sc=[]
    for q in out:
        a,b=near(B[q[0]]),near(B[q[1]])
        if thing_ and n['g']!='eras' and any(who(B[p]) and v<.42 for p,v in zip(q,(a,b))): continue
        if n['g']!='eras' and all(who(B[p]) for p in q) and HK!='person' and a+b<.8: continue
        if min(a,b)>=lo and a+b>=su: sc.append((-(a+b+min(a,b)),q))
    return [q for _,q in sorted(sc)]
for n in N:
    if 't' not in n: n['t']=lem(plain(n))
UN=set(json.load(open('/home/claude/w2/unreach.json')))
short=[n for n in N if (len(n['rec'])<4 or n['id'] in UN) and n['id'] not in prim and n['id'] not in C['cards'] and n['id'] not in fixed]
for n in NEW: n['g']='hand'
W={n['id']:list(dict.fromkeys((cand2(n) or [])+((cand5(n) or []) if n['t'] in K else []))) for n in NEW}; W.update({i:cand2(B[i]) or [] for i in FIX}); nc=[]
for n in short:
    c=cand5(n)
    if c is None: nc.append(n); c=[]
    W[n['id']]=c
short={n['id'] for n in short}
raw={i:len(w) for i,w in W.items()}
W={i:[q for q in w if okway(i,q)] for i,w in W.items()}
taken={tuple(sorted(r)) for n in N if n['id'] not in fixed for r in n['rec'] if len(r)==2}
free={i:[q for q in w if q not in taken] for i,w in W.items()}
CORE={i for i in short if B[i]['g'] in('hand','eras')}   # the real things and the sources stay in the game whatever happens
PRI=lambda i:0 if i in newset else {'hand':1,'eras':2}.get(B[i]['g'],3)
newset={n['id'] for n in NEW}|set(FIX)
WANT=lambda i:4 if i in newset else max(2 if i in UN else 1,4-len(have.get(i,())))
FIRST=CORE|{n['id'] for n in NEW}|set(FIX)
base={n['id'] for n in N if n['depth'] is not None and n['id'] not in FIX}|{s['id'] for s in d['states'] if s['id'].startswith('rx_') or s['id']=='water'}
# shorts whose old ways still work are reachable already
have={i:[tuple(r) for r in B[i]['rec']] for i in short}
live=set(free); rnd=0
while True:
    rnd+=1
    ok=base|live
    now={i:[q for q in free[i] if all(p in ok for p in q)][:80] for i in live}
    R=match(now,4)
    got=set(base); ch=True
    keep={i:[r for r in have.get(i,()) if all(p in ok for p in r)] for i in live}
    while ch:
        ch=False
        for i in live-got:
            if any(all(p in got for p in q) for q in R[i]+keep[i]): got.add(i); ch=True
    bad_={i for i in live if i not in got or (i in newset and len(R[i])<4)}
    print('round',rnd,len(live),len(bad_),round(time.time()-T0),flush=True)
    if not bad_: break
    few={i for i in bad_ if i in newset and len(now[i])<4}
    weak=sorted((i for i in bad_ if i in newset and len(R[i])<4),key=lambda i:(len(R[i]),len(now[i])))[:4]
    live-=few or set(weak) or {i for i in bad_ if i not in newset} or bad_
total=lambda i:len({tuple(sorted(r)) for r in list(R[i])+[r for r in have.get(i,()) if len(r)==2]})+sum(len(r)!=2 for r in have.get(i,()))
full={i for i in live&short if total(i)>=4}
newids={n['id'] for n in NEW}
g=lambda s:collections.Counter(B[i]['g'] for i in s)
print('rounds',rnd,'new',len(live&newids),'refit',len(live&set(FIX)),'short',len(short),g(short),'FIXED',len(full),g(full),'got some new',sum(1 for i in live&short if R[i]),'no card',len(nc),g(n['id'] for n in nc))
lost=short-full
st=collections.Counter()
for i in lost:
    st['no card' if head_card(B[i]) is None else 'x' if thing(B[i]) in X else 'cand0' if raw[i]==0 else 'cand<4' if raw[i]<4 else 'rule' if len(W[i])<4 else 'taken' if len(free[i])+len(have[i])<4 else 'reach/compete']+=1
print(st); un2=UN-got; print('UNREACHABLE LEFT',len(un2),g(un2),'x',sum(thing(B[i]) in X for i in un2),'no card',sum(head_card(B[i]) is None for i in un2)); json.dump(sorted(un2),open('/home/claude/w2/left.json','w')); print('LT',collections.Counter(thing(B[i]) for i in un2 if thing(B[i]) not in X).most_common(300))
NC=[B[i]['n'] for i in lost if head_card(B[i]) is None and thing(B[i]) not in X]; mz=collections.Counter(w for i in lost if B[i]['g']=='hand' for S,P in K.get(head_card(B[i]) or '',[]) for w in S+P if not look5(B[i],w)); print('MISSING',mz.most_common(150))
print('NOCARDLIST',len(NC),NC[:200])
for k in('hand','eras'): print(k.upper(),'LOST',[(B[i]['n'],raw[i],len(W[i]),len(have[i])) for i in lost if B[i]['g']==k][:140])
json.dump({i:R[i] for i in live},open('/home/claude/w2/ready5.json','w'))
random.seed(11)
for i in random.sample(sorted(full),160): print(B[i]['n'],B[i]['ds'],'=',' | '.join(nm(q) for q in R[i]))
print('NOCARD',collections.Counter(thing(n) if n['g'] in('erav','formula') else n['t'] for n in nc if n['g'] in('erav','formula') and thing(n) not in X).most_common(400))
rc=[i for i in lost if raw[i]>=4 and len(W[i])>=4 and len(free[i])+len(have[i])>=4]
dead=collections.Counter(B[p]['n'] for i in rc for q in free[i] for p in q if p not in base and p not in live)
print('DEAD',len(rc),dead.most_common(60))
blk=collections.Counter()
for i in lost:
    n=B[i]
    for S,P in K.get(head_card(n) or '',[]):
        for w in set(S+P):
            if '{' in w or look5(n,w): continue
            L=[p for p in IX.get(w,()) if p['g']=='hand' and p['ds']<=n['ds'] and p['id'] not in STILL and p['id'] not in NATURE]
            if L: blk[L[0]['n']+' '+str(L[0]['ds'])]+=1
print('BLOCKED',len(blk),'; '.join(f'{w}*{k}' for w,k in blk.most_common(700)))
