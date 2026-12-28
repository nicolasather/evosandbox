import sys,json,re,collections,random,time,functools
sys.path.insert(0,'/tmp/w/f')
from wn import *
T0=time.time()
d=json.load(open(__import__('os').environ.get('DBF','/home/claude/w3/base.json'))); N=d['nodes']; B={n['id']:n for n in N}
for s in d['states']: B.setdefault(s['id'],s)
C=json.load(open('/home/claude/evosandbox/data/recipe-cards/cards.json')); EVER=set(C['everlasting']); NATURE=set(C['nature'])
FORM=re.compile(r'^(spree\d*|mega|intg|es|r1\dp\d+)_')
ERA=re.compile(r"^((early )?(paleolithic|neolithic|ancient|medieval|bronze age|iron age)|\d+s|\d+(st|nd|rd|th)[- ]century( bce)?)( bce)? ",re.I)
def group(n):
    if FORM.match(n['id']) and ' ' in n['n']: return 'formula'
    return n['id'][:4] if n['id'].startswith(('erav_','eras_')) else 'hand'
def plain(n):
    t=n['n'].lower()
    if group(n)=='erav': t=ERA.sub('',t)
    return re.sub(r' [ivx]+$','',t)
def lem(ph): 
    w=ph.split(); return ' '.join(w[:-1]+[lemma(w[-1])])
IX=collections.defaultdict(list); HEADIX=collections.defaultdict(list)
for n in N:
    g=group(n)
    if g=='formula' or (g=='eras' and n['id'] not in NATURE): continue
    t=lem(plain(n)); n['t']=t; n['g']=g; IX[t].append(n); HEADIX[t.split()[-1]].append(n)
BANDS=[(-10000,500000),(-3000,10000),(1,3000),(500,1000),(1500,700),(1800,300),(1900,100),(1950,60),(2101,40),(2501,150)]
def win(y): return next((w for b,w in BANDS if y<b),400)
def fits(r,p):
    y,q=r['ds'],p['ds']
    if p['id'] in NATURE or r['id'] in NATURE: return True
    if p['id'] in EVER and q<=y: return True
    if y<=-10000 and q<=max(y,-10000 if y<-500000 else y): return True
    if q>y+max(50,abs(y)*.1): return False
    w=win(y); return -(w//10)<=y-q<=w
rank={e:i for i,e in enumerate(d['eras'])}
def pick(r,phrase,k=1):
    """The thing of that name closest in time to the result."""
    L=[p for p in IX.get(phrase,()) if p['id']!=r['id'] and fits(r,p) and p.get('t')!=r.get('t')]
    L.sort(key=lambda p:(p['g']!='hand',abs(r['ds']-p['ds']))); return L[:k]
A=lambda *w:[sense(*x.split(':')[:1],int((x.split(':')+['1'])[1])) for x in w]
KIND=[('animal',A('animal')),('person',A('person')),('plant',A('plant:2')),('drink',A('beverage')),('food',A('food','food:2')),('body',A('body part','animal product')),
 ('garment',A('clothing','footwear')),('cloth',A('fabric')),('vehicle',A('conveyance:3')),('weapon',A('weapon')),('vessel',A('container')),('building',A('structure')),('music',A('musical instrument')),
 ('tool',A('implement')),('device',A('device','equipment','instrumentality')),('artifact',A('artifact')),('place',A('geological formation','body of water','region:1','location')),('star',A('celestial body')),('stuff',A('substance','matter')),('abstract',A('abstraction'))]
def kind(o):
    if o is None: return None
    u=up(o); return next((k for k,a in KIND if any(x in u for x in a)),None)
def sense_of(n):
    t=n.get('t') or lem(plain(n)); w=t.split()
    for i in range(len(w)):
        p=' '.join(w[i:])
        if p in IDX: return best(p,n['l1'] or ''),p
    return None,w[-1]
PHYS={'animal','plant','drink','food','body','garment','cloth','vehicle','weapon','vessel','building','music','tool','device','artifact','stuff','place'}
VAGUE=set('thing way kind practice part piece device object use set type form body side end line point time day world people person man woman hand head place area work system unit group number style name design shape size space level state condition process action act order change result case example member water top base front back center middle edge surface corner row pair bit lot mass matter material item product goods machine instrument tool structure equipment container vessel substance element source power energy force light color colour black white red blue green gold silver brown grey gray cream orange pink amber ice air fire hour minute year century night morning evening home house room human animal plant food meal dish drink game play sport air key plate board card frame case cover cap band ring block bar box face foot eye arm leg mouth heart nose ear finger can well sound tone note voice fall spring summer winter break run turn step cut touch look view sight feel sense mind idea art science craft trade market country city town land ground floor wall field road street'.split())
# what each kind may be worked with or built from: names of things, any age; the era rule picks the ones of its time
AG={'food':'oven,stove,pot,frying pan,cooking pot,fire,griddle,mortar and pestle,knife,whisk,sugar,salt,butter,oil','drink':'water,bottle,pot,kettle,glass,cup,barrel,yeast,sugar',
 'garment':'needle,thread,sewing machine,button,zipper,scissors','cloth':'loom,thread,yarn,needle,weaving,dye,spinning wheel','vessel':'clay,glass,wood,plastic,kiln,pottery wheel','building':'brick,stone,wood,concrete,steel,timber,cement,nail,crane',
 'vehicle':'wheel,engine,steel,wood,sail,electric motor,battery,axle','weapon':'steel,iron,bronze,wood,gunpowder,forge,anvil','tool':'steel,iron,wood,bronze,plastic,forge,handle,hammer,anvil','music':'wood,string,brass,wire,leather','device':'steel,plastic,copper wire,battery,electric motor,spring,screw,gear,integrated circuit,transistor,microcontroller,lens,wire',
 'artifact':'wood,steel,plastic,paper,glue,paint,cloth,leather,glass,nail','plant':'seed,soil,water,garden','body':'knife,stone knife,stone flake,stone tool','stuff':'furnace,crucible,fire,laboratory flask,mortar and pestle,water'}
AG={k:v.split(',') for k,v in AG.items()}
@functools.lru_cache(None)
def hypo(o,depth=2):
    out=[]
    if depth:
        for x in DOWN[o]: out+=[x]+list(hypo(x,depth-1))
    return tuple(out)
DOWN=collections.defaultdict(list)
for o,s in SYN.items():
    for h in s[2]['@']: DOWN[h].append(o)
def phrases(text):
    w=re.findall(r"[a-z]+(?:-[a-z]+)*",text.lower()); i=0
    while i<len(w):
        for k in(3,2,1):
            p=lem(' '.join(w[i:i+k]))
            if len(w[i:i+k])==k and (p in IX or p in IDX) and (k>1 or len(p)>2): yield p; i+=k; break
        else: i+=1
ADJISH=set('sharp round flat dry wet hot cold warm bright clean clear soft hard long short tall wide deep thin thick heavy fast slow safe rich fresh sweet sour raw golden smooth steady gentle common fine good full even right left solid liquid square'.split())
def find(r,ph,w,why,out,strict):
    """Things of the game that the phrase names: the thing itself, a synonym, or a kind of it."""
    if ph in VAGUE or ph in ADJISH or ph in STOP: return
    o=best(ph,r['l1'] or '') if ph in IDX else None
    if strict and o is not None and kind(o) not in PHYS: return
    got=pick(r,ph)
    if got: out.setdefault(got[0]['id'],(w,why,ph)); return
    if o is None: return
    for s in SYN[o][0]:
        got=pick(r,s) if s!=ph else None
        if got: out.setdefault(got[0]['id'],(w*.9,why,ph)); return
    k=0
    for x in hypo(o):
        for s in SYN[x][0]:
            if s in IX and s not in VAGUE and best(s)==x:
                got=pick(r,s)
                if got: out.setdefault(got[0]['id'],(w*.7,why,ph)); k+=1; break
        if k>=2: return
def sources(r):
    out={}; o,h=sense_of(r); K=kind(o); strict=K in PHYS; r['k']=K; r['h']=h
    mods=r['t'][:-len(h)].split() if r['t'].endswith(h) else []
    for m in phrases(' '.join(mods)): find(r,m,3,'name',out,strict)
    if o:
        for x in SYN[o][2]['%s']: find(r,SYN[x][0][0],3,'made of',out,strict)
        for x in SYN[o][2]['%p']: find(r,SYN[x][0][0],2.5,'part',out,strict)
    for p in phrases(r['l1'] or ''):
        if p!=h and p!=r['t']: find(r,p,2.2,'described',out,strict)
    if o:
        for p in phrases(SYN[o][3].split(';')[0]):
            if p!=h and p!=r['t']: find(r,p,1.6,'gloss',out,strict)
    return out
def kin(r):
    L=[p for p in HEADIX.get(r['t'].split()[-1],()) if p['id']!=r['id'] and p['ds']<=r['ds'] and fits(r,p) and p['t']!=r['t']]
    same=[p for p in IX.get(r['t'],()) if p['id']!=r['id'] and p['ds']<r['ds'] and fits(r,p)]
    L.sort(key=lambda p:(p['g']!='hand',r['ds']-p['ds'])); same.sort(key=lambda p:r['ds']-p['ds']); return same[:2]      # only an earlier version of the very same thing; sharing a last word is not kinship
def ways(r,most=8):
    S=sources(r); K=r['k']; src=sorted(S.items(),key=lambda x:-x[1][0])[:9]; out=[]
    ag=[p for a in AG.get(K,()) for p in pick(r,a)][:8]; kn=kin(r)
    for i,(a,(wa,ya,_)) in enumerate(src):
        for b,(wb,yb,_) in src[i+1:]:
            if B[a]['t']!=B[b]['t']: out.append((wa+wb,a,b,ya+'+'+yb))
        if wa>=1.6:
            for g in ag:
                if g['id'] not in S: out.append((wa+1.3,a,g['id'],ya+'+work'))
        for g in kn:
            if g['id'] not in S: out.append((wa+1.7,a,g['id'],ya+'+earlier'))
    out.sort(key=lambda x:-x[0]); return out
def solve(items,most=6,taken=()):
    """Every pair has one answer: things with the fewest choices choose first."""
    W={r['id']:ways(r) for r in items}; used=set(taken); res={}
    for r in sorted(items,key=lambda r:len(W[r['id']])):
        got=[];cnt=collections.Counter()
        for w,a,b,y in W[r['id']]:
            k=tuple(sorted((a,b)))
            if k in used or cnt[a]>=3 or cnt[b]>=3: continue
            used.add(k); cnt[a]+=1; cnt[b]+=1; got.append((k,y,w))
            if len(got)>=most: break
        res[r['id']]=got
    return res
