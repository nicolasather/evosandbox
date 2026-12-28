import sys;sys.path.insert(0,'/home/claude/w2')
from vec import sim
exec(open('/home/claude/w3/rem3.py').read())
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

T3={}
for l in open('/home/claude/w3/t.txt'):
    if ' = ' in l:
        a,b=l.strip().split(' = ',1); s_,p_=b.split('|')
        for h in a.split('/'): T3[lem(h.strip())]=([lem(x.strip()) for x in s_.split(',')],[lem(x.strip()) for x in p_.split(',')])
def own(p):
    """What sets a new thing apart from its kind: "holy" of Holy Water."""
    ws=[w for w in re.findall(r"[a-z]+",p['n'].lower()) if w!=p['t'] and lem(w)!=p['t']]
    return ' '.join(ws) or p['t']
def wide(n,w,short_=0):
    """The thing itself, and those of its kind that belong to the same time."""
    L=look5(n,w) if short_ else [p for p in look5(n,w) if p.get('t') in(w,None) or p in IX.get(w,())]; y=n['ds']
    M=[p for p in IX.get(w,()) if p['id']!=n['id'] and p['t']!=n['t'] and RU.in_time(y,p['id'],p['ds']) and p not in L and fits(n,p) and not p['hidden']]
    M.sort(key=lambda p:(p['g']!='hand',abs(p['ds']-y)))
    return L+M[:3]
HARD=set(json.load(open('/home/claude/w3/hard.json'))) if __import__('os').path.exists('/home/claude/w3/hard.json') else set()
def near_time(n):
    """Real things of the same time, closest in meaning to a new thing."""
    y=n['ds'];o=[];ts=[n['n'].lower(),n['l1'].lower(),n['t']]
    for p in POOL:
        if p['id']==n['id'] or p.get('t')==n['t'] or not RU.in_time(y,p['id'],p['ds']) or p['ds']>y or not fits(n,p): continue
        t=p['t']; v=max(sim(ts[1],t),sim(ts[2],t),sim(ts[0],t))
        if v>=.45: o.append((-v,p['id'],p))
    o.sort(key=lambda x:x[:2]); se=set(); r=[]
    for v,_,p in o:
        if p['t'] in se: continue
        se.add(p['t']); r.append(p)
    return r[:14]
POOL=[p for p in N if p['g'] in('hand','erav') and not p['hidden'] and p.get('t') and (p['g']=='hand' and len(p['t'].split())<4 or p['t'] in F and thing(p) not in X)]
def cand9(n):
    """Ways of a new thing: its own card first, then the general card of its kind."""
    o=[];c=T3.get(n['t']) or T3.get(lem(n['t']))
    if c:
        for a in c[0]:
            for b in c[1]:
                A_,B_=wide(n,a),wide(n,b)
                for x in A_:
                    for y in B_:
                        q=tuple(sorted((x['id'],y['id'])))
                        if x['id']!=y['id'] and n['id'] not in q and q not in o: o.append(q)
        if n['id'] in HARD:
            M=near_time(n); T=[x for w in dict.fromkeys(c[0]+c[1]) for x in look5(n,w) if x.get('t')]
            for x in M:
                for y in T+M:
                    q=tuple(sorted((x['id'],y['id'])))
                    if x['id']!=y['id'] and x['t']!=y['t'] and q not in o: o.append(q)
        def cl(p):
            w_=p.get('t') or p['n'].lower(); v_=max(sim(n['t'],w_),sim(n['l1'].lower(),w_),sim(n['n'].lower(),w_))
            return min(v_,max(sim(n['t'],own(p)),sim(n['l1'].lower(),own(p)),sim(n['n'].lower(),own(p)))+.08) if 'k' in p else v_
        def cl_old(p): w_=p.get('t') or p['n'].lower(); return max(sim(n['t'],w_),sim(n['l1'].lower(),w_),sim(n['n'].lower(),w_))
        o=[q for q in o if min(cl(B[p]) for p in q)>=.22 and max(cl(B[p]) for p in q)>=.4]
        h=n['l1']+' '+n['n']; o.sort(key=lambda q:-sum(max(sim(h,B[p].get('t') or B[p]['n'].lower()),0) for p in q))
    return o
def allold(i,q): return RU.all_old(i,B[i]['ds'],[(p,B[p]['ds']) for p in q],NATURE)
def match(W,need,taken=()):
    own={}; got={i:[] for i in W}; PO={i:[o for r_ in MD.get(i,()) if all(p in B for p in r_) for o in olds(i,tuple(r_))] for i in W}; PA={i:sum(allold(i,tuple(r_)) for r_ in MD.get(i,()) if all(p in B for p in r_)) for i in W}; O={(i,q):olds(i,q) for i in W for q in W[i]}; AO={(i,q):allold(i,q) for i in W for q in W[i]}
    def room(i,q): return all(PO[i].count(o)+sum(o in O[i,x] for x in got[i])<RU.MOST_SAME_OLD for o in O[i,q]) and (not AO[i,q] or PA[i]+sum(AO[i,x] for x in got[i])<RU.MOST_ALL_OLD)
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

# --- the hubs taken out ("Medieval lob") stood in the ways of their own family: another member of the family takes their place
import re as _re
def headof(n):
    t=n['n'].lower()
    return ERA.sub('',t) if ERA.match(t) else t.split(' ',1)[1] if ' ' in t else t
RAWN={n['id']:n for n in json.load(open('/home/claude/w3/base.json'))['nodes']}; RAWD={i:[list(x) for x in n['rec']] for i,n in RAWN.items()}
def refill(dead):
    FAM=collections.defaultdict(list)
    for n in N:
        if ' ' in n['n'] and group(n) in('formula','erav'): FAM[headof(n)].append(n)
    tk={tuple(sorted(r)) for n in N for r in n['rec'] if len(r)==2}
    fill={};fail=[]
    for n in N:
        o=RAWN.get(n['id'])
        if not o or n['id'].startswith('es_'): continue
        br=[r for r in RAWD[n['id']] if any(p in dead for p in r)]; miss_=min(4,len(RAWD[n['id']]))-len(n['rec'])
        if miss_<=0 or not br: continue
        got_=[];pre=[p for r in n['rec'] for p in ()]
        xs=[p for r in br for p in r if p not in dead]; alive=[p for r in n['rec'] for p in r]
        partners=list(dict.fromkeys(xs+alive))
        heads=list(dict.fromkeys([headof(n)]+[headof(RAWN[p]) for r in br for p in r if p in dead]))
        cnt=collections.Counter(q for r in MD0.get(n['id'],()) for q in olds(n['id'],tuple(r)) if all(p in B for p in r))
        ao=sum(allold(n['id'],tuple(r)) for r in MD0.get(n['id'],()) if all(p in B for p in r))
        for h in heads:
            sib=sorted((s for s in FAM[h] if s['id']!=n['id'] and (group(n)!='erav' or group(s)=='erav') and RU.in_time(n['ds'],s['id'],s['ds']) and (s['ds'],s['no'])<(n['ds']+(0 if s['ds']<=n['ds'] else 0),n['no'] if s['ds']==n['ds'] else 1e9)),key=lambda s:abs(s['ds']-n['ds']))[:90]
            for s in sib:
                for x in partners+[s2['id'] for s2 in sib]:
                    if len(got_)>=miss_: break
                    q=tuple(sorted((s['id'],x)))
                    if x in(s['id'],n['id']) or x not in B or q in tk or not okway(n['id'],q): continue
                    if x in FID.get(n['id'],()) : continue
                    od=olds(n['id'],q); al=allold(n['id'],q)
                    if any(cnt[z]>=RU.MOST_SAME_OLD for z in od) or al and ao>=RU.MOST_ALL_OLD: continue
                    if sum(s['id'] in g_ for g_ in got_)>=3: continue
                    cnt.update(od); ao+=al; tk.add(q); got_.append(q)
        if got_: fill[n['id']]=got_
        if len(got_)<miss_ and len(RAWD[n['id']])>=4: fail.append(n['id'])
    return fill,fail
FID={}; MD0=json.load(open('/home/claude/evosandbox/data/recipe-cards/made.json'))
def stuck(fill):
    """Things no player could reach."""
    todo=collections.defaultdict(list);need_={};got_=set();q_=[]
    st0=[p for p in d['primitives']]+[s_['id'] for s_ in d['states']]+['water']; k_=0
    for n in N:
        for r_ in [*n['rec'],*fill.get(n['id'],())]:
            ps={p for p in r_}; need_[k_]=[len(ps),n['id']]
            for p in ps: todo[p].append(k_)
            k_+=1
    q_=list(dict.fromkeys(st0)); got_=set(q_)
    while q_:
        p=q_.pop()
        for k in todo.get(p,()):
            need_[k][0]-=1
            if need_[k][0]==0 and need_[k][1] not in got_: got_.add(need_[k][1]); q_.append(need_[k][1])
    return {n['id'] for n in N}-got_-{n['id'] for n in NEW}
print('stuck before',len(stuck({})))
FILL,fail=refill(DEAD); REV=set()
for round_ in range(90):
    bad=set(fail)|{n['id'] for n in N if n['id'].startswith('es_') and len(n['rec'])<4}
    if not bad: bad=stuck(FILL); print('stuck',len(bad),flush=True)
    if not bad: break
    use_=collections.Counter(p for i in bad for r_ in RAWD[i] for p in set(r_) if p in DEAD)
    if not use_: break
    left_=set(bad); add=set()
    for p,c_ in use_.most_common():
        if len(add)>=max(25,len(use_)//12): break
        hit={i for i in left_ if any(p in r_ and not any(q in DEAD and q!=p for q in r_) for r_ in RAWD[i])}
        if hit: add.add(p); left_-=hit
    if not add: add=set(list(use_)[:20])
    REV|=add; DEAD-=add
    for p in add: n_=RAWN[p]; n_['g']=group(n_); n_['t']=lem(plain(n_)); N.append(n_); B[p]=n_
    for n in N: n['rec']=[r_ for r_ in RAWD[n['id']] if not any(p in DEAD for p in r_)]
    FILL,fail=refill(DEAD); print('revive',round_,len(add),'left',len(fail),flush=True)
print('DEAD NOW',len(DEAD),'revived',len(REV)); json.dump(sorted(DEAD),open('/home/claude/w3/dead_final.json','w'))
print('REFILL',len(FILL),sum(map(len,FILL.values())),'fail',len(fail),collections.Counter(group(B[i]) for i in fail),[B[i]['n'] for i in fail[:20]],'es short',sum(1 for n in N if n['id'].startswith('es_') and len(n['rec'])<4))
for n in N:
    if n['id'] in FILL: n['rec']=n['rec']+[list(q) for q in FILL[n['id']]]
json.dump({'fill':FILL,'fail':fail},open('/home/claude/w3/fill.json','w'))
random.seed(3); print('FILLSAMPLE',[(B[i]['n'],B[i]['ds'],[nm(q) for q in FILL[i]]) for i in random.sample(sorted(FILL),25)])
fixed={n['id'] for n in NEW}|set(FIX); prim=set(d['primitives'])
ER=['seed','plant','quarry','field','harvest','hide','bone','silver','flint','scout','specification','handbook','design studio','homeland','workshop','artisan','idea','movement','market']
MODS=set('academic archival articulated astronomical automated acoustic brass bronze brushless codex counterweight cryo cuneiform digital distributed electric edge multi-agent self-healing fortified geared guild hydraulic industrial iron laser mechanical modular multilingual optical pneumatic precision public quantum-safe recombinant scroll solid-state spring-loaded steam thermal universal vector water-powered weighted wind-driven wireless wired neuromorphic photonic monoclonal zero-knowledge hardware-accelerated autonomous'.split())
def head_card(n):
    if 'k' in n: return n['t'] if n['t'] in K else None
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
        s=[p for w in S for p in wide(n,w,1)]; p_=[p for w in P for p in wide(n,w,1)]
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
    def near0(p): return max(sim(h,p['t'] if 't' in p else p['n'].lower()),.45 if (p.get('t') or '') in said else -1)
    def near(p):
        v=near0(p)
        return min(v,max(sim(h,own(p)),sim(n['n'].lower(),own(p)))+.05) if 'k' in p and v<.6 else v
    sc=[]
    for q in out:
        a,b=near(B[q[0]]),near(B[q[1]])
        if thing_ and n['g']!='eras' and any(who(B[p]) and v<.42 for p,v in zip(q,(a,b))): continue
        if n['g']!='eras' and all(who(B[p]) for p in q) and HK!='person' and a+b<.8: continue
        if min(a,b)>=lo and a+b>=su: sc.append((-(a+b+min(a,b)),q))
    return [q for _,q in sorted(sc)]
for n in N:
    if 't' not in n: n['t']=lem(plain(n))
UN=set(); MD=json.load(open('/home/claude/evosandbox/data/recipe-cards/made.json'))
short=[n for n in N if (len(n['rec'])<4 or n['id'] in UN) and n['id'] not in prim and n['id'] not in C['cards'] and n['id'] not in fixed]
for n in NEW: n['g']='hand'
W={n['id']:list(dict.fromkeys(cand9(n) or cand5(n) or [])) for n in NEW}; W.update({i:cand2(B[i]) or [] for i in FIX}); nc=[]
for n in short:
    c=cand5(n)
    if c is None: nc.append(n); c=[]
    W[n['id']]=c
short={n['id'] for n in short}
raw={i:len(w) for i,w in W.items()}
# two things a player starts with never make a thing later than the Stone Age
W={i:[q for q in w if okway(i,q) and not (B[i]['ds']>-10000 and all(p in prim for p in q))] for i,w in W.items()}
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
    few=set(sorted((i for i in bad_ if i in newset and len(now[i])<4),key=lambda i:(len(now[i]),i))[:3])
    weak=sorted((i for i in bad_ if i in newset and len(R[i])<4),key=lambda i:(len(R[i]),len(now[i]),i))[:4]
    live-=few or set(weak[:2]) or {i for i in bad_ if i not in newset} or bad_
total=lambda i:len({tuple(sorted(r)) for r in list(R[i])+[r for r in have.get(i,()) if len(r)==2]})+sum(len(r)!=2 for r in have.get(i,()))
full={i for i in live&short if total(i)>=4}
newids={n['id'] for n in NEW}
g=lambda s:collections.Counter(B[i]['g'] for i in s)
print('rounds',rnd,'new',len(live&newids),'refit',len(live&set(FIX)),'short',len(short),g(short),'FIXED',len(full),g(full),'got some new',sum(1 for i in live&short if R[i]),'no card',len(nc),g(n['id'] for n in nc))
lost=short-full
st=collections.Counter()
for i in lost:
    st['no card' if head_card(B[i]) is None else 'x' if thing(B[i]) in X else 'cand0' if raw[i]==0 else 'cand<4' if raw[i]<4 else 'rule' if len(W[i])<4 else 'taken' if len(free[i])+len(have[i])<4 else 'reach/compete']+=1
print(st); un2=UN-got; print('UNREACHABLE LEFT',len(un2),g(un2),'x',sum(thing(B[i]) in X for i in un2),'no card',sum(head_card(B[i]) is None for i in un2)); json.dump(sorted(un2),open('/home/claude/w3/left.json','w')); print('LT',collections.Counter(thing(B[i]) for i in un2 if thing(B[i]) not in X).most_common(300))
NC=[B[i]['n'] for i in lost if head_card(B[i]) is None and thing(B[i]) not in X]; mz=collections.Counter(w for i in lost if B[i]['g']=='hand' for S,P in K.get(head_card(B[i]) or '',[]) for w in S+P if not look5(B[i],w)); print('MISSING',mz.most_common(150))
print('NOCARDLIST',len(NC),NC[:200])
for k in('hand','eras'): print(k.upper(),'LOST',[(B[i]['n'],raw[i],len(W[i]),len(have[i])) for i in lost if B[i]['g']==k][:140])
json.dump({i:R[i] for i in live},open('/home/claude/w3/ready.json','w'))

print('NOCARD new',[(n['n'],n['t']) for n in NEW if n['t'] not in K])
print('LOSTNEW',[(n['n'],n['t'],raw[n['id']],len(W[n['id']]),len(free[n['id']])) for n in NEW if n['id'] not in live])
json.dump([[n[k] for k in('id','n','ds','cat','era','l1','t','k')] for n in NEW],open('new.json','w'))
import pickle
u=collections.defaultdict(list)
for n in NEW:
    if len(R.get(n['id'],()))<4: u[n['t']].append(n['ds'])
json.dump(u,open('u.json','w'))
print('NEEDCARD',len(u),'; '.join(f"{t}{'+' if t in K else ''} {','.join(map(str,sorted(v)))}" for t,v in sorted(u.items())))


with open('ways.txt','w') as f:
    for n in NEW: f.write(('* ' if n['id'] in HARD else '')+f"{n['k']} {n['n']} {n['ds']} = "+' | '.join(nm(q) for q in R.get(n['id'],()))+'\n')
exec(open('/home/claude/w3/export3.py').read())
