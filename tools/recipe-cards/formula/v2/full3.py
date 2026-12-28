exec(open('/home/claude/w3/cards3.py').read())
exec("absurd=set(sum(json.load(open('/home/claude/evosandbox/data/expansion/absurd.json'))['first'].values(),[]))")
full={n['n'].lower():n for n in N}
STAGE=[(-10000,'origins'),(-6000,'settlement'),(-3500,'agriculture'),(-1200,'civilization'),(500,'trade'),(1300,'metallurgy'),(1700,'science'),(1870,'industry'),(1945,'electric'),(1985,'computing'),(9999,'network')]

import re
NM={};KEEPX=set('gooseberry tamarind kumquat lantern mirror wheel hessian pincers nippers froes wingwall headwall swage groover shrub splitter rocker jig hood shaft punch duel rack coil inlet station plate cup press ram'.split())
for x_ in open('/home/claude/w3/names.txt').read().replace('\n',';').split(';'):
    m_=re.match(r'(\d+) (.+)\|(-?\d+)$',x_.strip())
    if m_: NM[int(m_[1])]=(m_[2],int(m_[3]))
DE={int(l.split(' ',1)[0]):l.strip().split(' ',1)[1] for l in open('/home/claude/w3/d.txt')}
OP=json.load(open('/home/claude/evosandbox/tools/recipe-cards/formula/prop.json')); PL=json.load(open('/home/claude/w2/prop_left.json'))
DEAD={i for i in PL['x'] if B[i]['n'].split()[-1].lower() not in KEEPX}
__import__('os').path.exists('/home/claude/w3/live2.json') and DEAD.difference_update(json.load(open('/home/claude/w3/live2.json')))
json.dump(sorted(DEAD),open('/home/claude/w3/dead.json','w'))
N[:]=[n for n in N if n['id'] not in DEAD]
for n in N: n['rec']=[r for r in n['rec'] if not any(p in DEAD for p in r)]
for ix in (IX,HEADIX):
    for k_ in list(ix): ix[k_][:]=[p for p in ix[k_] if p['id'] not in DEAD]
CATW={}
for c_,ws in dict(
 biology='water stone mountain flower wood seed plant tree herb cattle dog bird horse ape goat bee fish milk egg almond berry coconut bacteria embryo blood protein hair feather bone corn barley grain sea ocean river wind air snow evening twilight night darkness light spring drift equinox earthquake asteroid carnelian obsidian leg body death salt charcoal forest cow hide animal skin yeast tear breast',
 society='king friend stranger family child marriage elder council village chief law contract promise treaty dispute border roman persian arab georgian victorian farmer merchant landlord crowd rival spy camp soldier city babylon baghdad london sumer indus persia corporation',
 culture='song dance story poetry poem poet hymn prayer joke festival folk song choral choir chorus theatre actor playwright painter artist music sonata orchestra jazz flute drum lyre god temple church mystic monk silence speech voice cello chord',
 knowledge='idea logic philosopher scholar astronomer mathematics geometry geography number algebra addition book scroll scribe letter list archive library teacher writing tablet clay tablet editor news',
 economy='coin bank ledger accounting trade').items():
    for w_ in ws.split(): CATW[w_]=c_
NEW=[];FIX={}
EXCL=set(json.load(open('/home/claude/w3/excl.json')))
for k_,(nm_,y_) in NM.items():
    if str(k_) in EXCL: continue
    w_='carbide' if k_==95 else OP[k_][0]
    if k_ not in DE:
        for p_ in full.get(nm_.lower()) and [full[nm_.lower()]] or []:
            if not any(p_ is q_ for q_ in IX[w_]): IX[w_].append(p_)
        continue
    n={'id':'ni_'+re.sub(r'[^a-z0-9]+','_',nm_.lower()).strip('_'),'n':nm_,'no':0,'ds':y_,'era':next(e for b,e in STAGE if y_<=b),'cat':CATW.get(w_.split()[-1],'technology' if y_>1500 else 'material'),'rec':[],'hidden':False,'state':False,'tier':None,'l1':DE[k_],'t':w_,'g':'hand','k':k_}
    assert n['id'] not in B,n['id']
    NEW.append(n); B[n['id']]=n; IX[w_].append(n); HEADIX[w_.split()[-1]].append(n)
RAWID=[]; WILD=set()
def cand2(r):
    c=r.get('card') or FIX.get(r['id'])
    if not c: return cand(r)
    k='\0'+r['id']; K[k]=[c]; 
    global card_of; old=card_of; card_of=lambda t:(k,''); o=cand(r); card_of=old; return o
