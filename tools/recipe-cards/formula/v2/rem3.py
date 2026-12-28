import re
exec(open('/home/claude/w3/rule3.py').read())
F={}
for l in open('/tmp/w/g/firsts.txt'):
    if l[0]=='#' or ':' not in l: continue
    y,w=l.split(':',1)
    for x in w.split(','):
        x=x.strip()
        if x: F[x]=min(int(y),F.get(x,99999))
X=set()
for f in 'y1 y2 y3 y4'.split():
    for p in open(f'/home/claude/w2/{f}.txt').read().replace('\n',';').split(';'):
        if p.strip():
            t,y=p.rsplit(':',1)
            if y=='x': X.add(t)
            else: F[t]=int(y)
BASE={}
SKIP=set('apricot crane lavender match melody rhythm sage country circle curve friendship race alloy wrestling legend myth hibiscus'.split())
for n in N:
    if group(n)=='hand' and not n['hidden'] and not n['id'].startswith('ev_'):
        t=re.sub(r' ii+$','',lem(plain(n))); BASE[t]=min(BASE.get(t,99999),n['ds'])
SU=[(a.rsplit(':',1)[0],int(a.rsplit(':',1)[1])) for a in open('/home/claude/w2/suf.txt').read().replace('\n',';').split(';') if a.strip()]
def slack(f): return 30 if f>=1850 else 75 if f>=1400 else 150
def thing(n):
    g=group(n)
    t=n['n'].split(' ',1)[1].lower() if g=='formula' else lem(plain(n)) if g=='erav' else None
    return re.sub(r' ii+$','',t) if t else None
REM={}
for n in N:
    if n['hidden'] or n['id'] in C['cards']: continue
    t=thing(n)
    if t:
        if t in F and n['ds']<F[t]-slack(F[t]): REM[n['id']]=(t,F[t])
        elif group(n)=='erav' and t not in F and t in BASE and t not in SKIP and t not in X and n['ds']<BASE[t]-max(150,abs(BASE[t])*.1): REM[n['id']]=(t,BASE[t])   # a period version cannot be older than the thing itself
    elif group(n)=='eras' and re.search(r' (handbook|design studio)$',n['n'].lower()) and n['ds']<-2700: REM[n['id']]=('handbook',-2500)   # no books or designers before writing
    elif group(n)=='hand':
        nm_=re.sub(r' [IVX]+$','',n['n']).lower()
        for s,y in SU:
            if (nm_==s or nm_.endswith(' '+s)) and n['ds']<y-slack(y): REM[n['id']]=(s,y); break
