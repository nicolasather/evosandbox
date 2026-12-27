# formula under the shared rule (tools/recipe-cards/rule.py)
exec(open('/tmp/w/g/full.py').read())
import importlib.util
_s=importlib.util.spec_from_file_location('rule','/home/claude/nicolasather/evosandbox/tools/recipe-cards/rule.py'); RU=importlib.util.module_from_spec(_s); _s.loader.exec_module(RU)
STILL={}; NAMES=collections.defaultdict(list)
for x in N+d['states']+NEW:
    if not FORM.match(x['id']): NAMES[x['n'].lower()].append(x['id'])
for l in open('/home/claude/nicolasather/evosandbox/data/recipe-cards/everlasting.txt'):
    if l[0]=='#': continue
    for w in l.strip().split(','):
        w,_,u=[x.strip() for x in w.partition(' ..')]
        for i in NAMES.get(w.lower(),()): STILL[i]=int(u) if u else None
EVER=set(STILL); NATURE.add('water')
def fits(r,p): return RU.piece_fits(r['id'],r['ds'],p['id'],p['ds'],STILL,NATURE)
def okway(i,q): return RU.way_fits(i,B[i]['ds'],[(p,B[p]['ds']) for p in q],STILL,NATURE)
def olds(i,q): return RU.old_pieces(i,B[i]['ds'],[(p,B[p]['ds']) for p in q],NATURE)
def match(W,need,taken=()):
    own={}; got={i:[] for i in W}; taken=set(taken); O={(i,q):olds(i,q) for i in W for q in W[i]}
    def room(i,q): return all(sum(o in O[i,x] for x in got[i])<RU.MOST_SAME_OLD for o in O[i,q])
    def give(i,seen):
        for q in W[i]:
            if q in taken or q in seen or own.get(q)==i or not room(i,q): continue
            seen.add(q)
            if q not in own or give(own[q],seen):
                if not room(i,q): continue
                if q in own: got[own[q]].remove(q)
                own[q]=i; got[i].append(q); return True
        return False
    for k in range(need):
        for i in sorted(W,key=lambda i:len(W[i])):
            if len(got[i])<=k: give(i,set())
    return got

_cand=cand
def cand(r,pilot=False):
    """A compound name is only a kind of its last word when the first word is a material or a plain description ("drift pin" is no chess pin)."""
    k,x=card_of(r['t'])
    if x and not pilot:
        for m in x.split():
            o=best(m,r['l1'] or '') if m in IDX else None
            if not(m in PLAIN or m in ADJISH or o and kind(o) in('stuff','animal','plant','food','cloth')): odd[r['t']]+=1; return []
    return _cand(r,pilot)
odd=collections.Counter()
