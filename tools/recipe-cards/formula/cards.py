exec(open('/tmp/w/f/gen.py').read())
CLS={};K={};SEC={};sec=''
for l in open('/tmp/w/f/kinds.txt'):
    l=l.strip()
    if l.startswith('## '): sec=l[3:]
    if not l or l[0]=='#': continue
    a,b=[x.strip() for x in l.split(' = ',1)]
    if a[0]=='@': CLS[a]=[x.strip() for x in b.split(',')]; continue
    s,p=(b.split('|')+[''])[:2]; ex=lambda t:[y for x in t.split(',') if x.strip() for y in CLS.get(x.strip(),[x.strip()])]
    K.setdefault(a,[]).append((ex(s),ex(p))); SEC[a]=sec
SX={}
for s in d['states']:
    if s['id'].startswith('rx_') or s['id']=='water': SX[lem(s['n'].lower())]=s
def card_of(t):
    """The most exact card: the whole name, then its last words."""
    w=t.split()
    for i in range(len(w)):
        k=' '.join(w[i:])
        if k in K: return k,' '.join(w[:i])
    return None,''
PLAIN=set('red white black yellow wooden wood stone clay bronze iron steel copper glass brass silver gold leather paper plastic cotton wool silk stainless simple early hand electric common raw fresh dried cast wild'.split())
miss=collections.Counter(); need=collections.Counter()
def look(r,ph,pilot):
    """Pieces that answer to a word: the thing, a synonym, or a kind of it. Never a thing that only shares letters."""
    ph=lem(ph)
    if ph in SX and (pilot or ph=='water') : return [SX[ph]]
    ok=(lambda p:(p['tier']in(None,'olduvai')) and (p['id'] in NATURE or rank[p['era']]<=1 or p['id'] in C['cards'])) if pilot else (lambda p:True)
    L=[p for p in IX.get(ph,()) if p['id']!=r['id'] and fits(r,p) and p['t']!=r['t'] and ok(p)]
    if not L and ph in IDX:
        USE={'food','drink','plant','animal'}
        S=[best(ph,r['l1'] or '')]; S+=[o for o in IDX[ph][:3] if o not in S and kind(o) in USE]
        for o in S:
            names=([(s,o) for s in SYN[o][0] if s!=ph] if kind(o) in PHYS else [])+([(s,x) for x in hypo(o) for s in SYN[x][0]] if kind(o) in USE else [])
            for s,x in names:                                       # the thing found must itself mean that ("poke" the bag, not the shove)
                L=[p for p in IX.get(s,()) if p['id']!=r['id'] and fits(r,p) and p['t']!=r['t'] and p['g']=='hand' and (best(s,p['l1'] or '')==x or kind(o) in('food','plant') and x in IDX[s][:3]) and (ok(p) or s in('walnut','hazelnut','raspberry','blueberry'))]
                if L: break
            if L: break
    if not L and ph.endswith('s') and len(ph)>3: return look(r,ph[:-3]+'y' if ph.endswith('ies') else ph[:-1],pilot)
    if not L and ' ' not in ph:                                     # "Red Ochre" is a kind of ochre
        L=[p for p in HEADIX.get(ph,()) if p['g']=='hand' and len(p['t'].split())==2 and p['t'].split()[0] in PLAIN and p['id']!=r['id'] and fits(r,p) and ok(p)]
        L.sort(key=lambda p:abs(r['ds']-p['ds']))
    L.sort(key=lambda p:(p['g']!='hand',bool(re.search(r' [IVX]+$',p['n'])),0 if p['id'] in EVER or p['id'] in NATURE else abs(r['ds']-p['ds'])))
    if not L: miss[ph]+=1
    return L[:1]
def cand(r,pilot=False):
    k,x=card_of(r['t'] if not pilot else re.sub(r'\s+',' ',r['n'].lower()) if r['n'].lower() in K else r['t'])
    if not k: return None
    out=[];seen=set()
    subs=[x] if x else []
    must=None
    if x and not pilot:
        m=x.split()[-1]; o=best(m,r['l1'] or '') if m in IDX else None
        if o and kind(o) in('stuff','animal','plant','food','cloth') and m not in ADJISH: must=m
    if x in K and pilot and K[x][0][1]==[]: subs=K[x][0][0]          # "marrow" names no thing to hold: its sources stand for it
    def put(l):
        o=[]
        for w in l:
            for v in ([w.replace('{x}',s) for s in subs] if '{x}' in w else [w]): 
                for p in look(r,v,pilot): o.append(p)
        return o
    for S,P in K[k]:
        if x and not any('{x}' in w for w in S+P) and any("{x}" in w for a,b in K[k] for w in a+b): continue      # a named animal's hide comes from that animal only
        if not x and any('{x}' in w for w in S): continue
        if must:                                                   # its material takes the place of the general ones
            mine=look(r,must,pilot)
            if not mine: need[must]+=1; return []
            s,p=mine,put(S+P)
        else: s,p=put(S),put(P)
        for i,a in enumerate(s):
            for j,b in enumerate(p):
                if a['id']==b['id'] and not (pilot and a['id'] in('grass','c_tree','rx_knot','stone_chunk','mountain_feature','fiber')): continue
                q=tuple(sorted((a['id'],b['id'])))
                if q not in seen and r['id'] not in q: seen.add(q); out.append(q)
        if not pilot:
            for a in s:
                for b in kin(r):
                    q=tuple(sorted((a['id'],b['id'])))
                    if a['id']!=b['id'] and q not in seen: seen.add(q); out.append(q)
    return out
def match(W,need,taken=()):
    """Share the pairs out so that every thing gets `need` ways if that can be done at all."""
    own={}; got={i:[] for i in W}; taken=set(taken)
    def give(i,seen):
        for q in W[i]:
            if q in taken or q in seen or own.get(q)==i: continue
            seen.add(q)
            if q not in own or give(own[q],seen):
                if q in own: got[own[q]].remove(q)
                own[q]=i; got[i].append(q); return True
        return False
    for k in range(need):
        for i in sorted(W,key=lambda i:len(W[i])):
            if len(got[i])<=k: give(i,set())
    return got
nm=lambda q:B[q[0]]['n']+' + '+B[q[1]]['n']
