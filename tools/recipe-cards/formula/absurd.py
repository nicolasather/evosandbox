exec(open('/tmp/w/f/gen.py').read())
F={}
for l in open('/tmp/w/g/firsts.txt'):
    if l[0]=='#' or ':' not in l: continue
    y,w=l.split(':',1)
    for x in w.split(','):
        x=x.strip(); 
        if x: F[x]=min(int(y),F.get(x,9999)) if False else (int(y) if x not in F else min(F[x],int(y)))
def thing(n):
    g=group(n)
    return n['n'].split(' ',1)[1].lower() if g=='formula' else n['t'] if g=='erav' else None
def slack(f): return 100 if f>=1850 else 150 if f>=1400 else 200
EV={}
for l in open('/tmp/w/g/evf.txt'):
    y,w=l.split(':',1)
    for x in w.split(','): EV[x.strip().lower()]=int(y)
MOD={'Laser':1960,'Wireless':1895,'Digital':1945,'Solid-State':1947,'Electric':1800,'Optical':1900,'Monoclonal':1975,'Recombinant':1973,'Cryo':1890,'Brushless':1960,'Holographic':1948,'Volumetric':1980,'Immersive':1985,'Interactive':1960,'Broadcast':1920,'Decentralized':1990,'Zero-Knowledge':1985,'Multi-Agent':1980,'Neuromorphic':1985,'Quantum-Safe':1994,'Photonic':1970,'Automated':1785,'Acoustic':1800,'Steam':1700}
cnt=collections.Counter();tot=collections.Counter();bad=[];ty=collections.Counter()
used=set()
for n in N:
    if n['hidden']: continue
    if n['id'].startswith('ev_'):
        a,b=n['n'].split(' ',1); f=max(EV.get(re.sub(r' [IVX]+$','',b).lower(),-1e9),MOD.get(a,-1e9)); tot['ev']+=1
        if n['ds']<f-(25 if f>=1850 else 100): bad.append(n['id']); cnt['ev']+=1
        continue
    t=thing(n)
    if t is None: continue
    t=re.sub(r' ii+$','',t); g=group(n); tot[g]+=1
    if t in F:
        used.add(t)
        if n['ds']<F[t]-slack(F[t]): bad.append(n['id']); cnt[g]+=1; ty[t]+=1
print('types with a year',len(used),'of table',len(F)); print('absurd',cnt,'of',tot,len(bad))
print('types removed',len(ty)); print(ty.most_common(60))
random.seed(3); print([(B[i]['n'],B[i]['ds'],F[re.sub(r' ii+$','',thing(B[i]))]) for i in random.sample([b for b in bad if not b.startswith('ev_')],70)])
json.dump(bad,open('/tmp/w/g/bad.json','w'))

print([(B[i]['n'],B[i]['ds']) for i in random.sample([b for b in bad if b.startswith('ev_')],40)])
