exec(open('/tmp/w/f/cards.py').read())
exec("absurd=set(sum(json.load(open('/home/claude/nicolasather/evosandbox/data/expansion/absurd.json'))['first'].values(),[]))")
full={n['n'].lower():n for n in N}
STAGE=[(-10000,'origins'),(-6000,'settlement'),(-3500,'agriculture'),(-1200,'civilization'),(500,'trade'),(1300,'metallurgy'),(1700,'science'),(1870,'industry'),(1945,'electric'),(1985,'computing'),(9999,'network')]
NEW=[];FIX={}
for no,l in enumerate(open('/tmp/w/g/new.txt')):
    nm_,y,cat,desc,card=l.strip().split('|',4)[:4]+[l.strip().split('|',4)[4]] if False else l.strip().split('|')
    s,p=card.split('/',1); S=[lem(x.strip()) for x in s.split(',')];P=[lem(x.strip()) for x in p.split(',')]
    key=lem(nm_.lower()); ex=full.get(nm_.lower())
    if ex is not None and group(ex)!='formula': FIX[ex['id']]=(S,P); continue
    if nm_=='Copper Wire': nm_='Drawn Copper Wire'
    y=int(y); n={'id':'nb_'+re.sub(r'[^a-z0-9]+','_',nm_.lower()),'n':nm_,'no':0,'ds':y,'era':next(e for b,e in STAGE if y<=b),'cat':cat,'rec':[],'hidden':False,'state':False,'tier':None,'l1':desc,'t':lem(nm_.lower()),'g':'hand','card':(S,P)}
    NEW.append(n); B[n['id']]=n; IX[n['t']].append(n); HEADIX[n['t'].split()[-1]].append(n)
    if nm_=='Drawn Copper Wire': IX['copper wire'].append(n)
RAW='grain,dough,berry,nut,herb,spice,mud,dust,sandstone,timber,board,birch,willow,flax,hemp,string,wax,vine,hardwood,stick,pole,juice,meal,animal fat,seawater,sap,cork,soot,steel,bronze,brass,wire,glue'.split(',')
RAWID=[p['id'] for w in RAW for p in IX.get(w,()) if p['g']=='hand'][:33]; EVER|=set(RAWID)
WILD={n['id'] for n in NEW if n['cat'] in('biology','knowledge') and n['ds']<=-100000}|{n['id'] for n in NEW if n['ds']==-300000 and n['cat']=='material'}; NATURE|=WILD
def cand2(r):
    c=r.get('card') or FIX.get(r['id'])
    if not c: return cand(r)
    k='\0'+r['id']; K[k]=[c]; 
    global card_of; old=card_of; card_of=lambda t:(k,''); o=cand(r); card_of=old; return o
