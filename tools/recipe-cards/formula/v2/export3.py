root='/home/claude/evosandbox/data/'
newR={n['id']:n for n in NEW if len(R.get(n['id'],()))>=4}
refs=dict(json.load(open('/home/claude/w2/refs.json'))); by=collections.defaultdict(list)
for n in N:
    r=refs.get(n['id'])
    if not r or n['id'].startswith('mega_'): continue
    t=lem(n['n'].lower().split(' ',1)[1]) if ' ' in n['n'] and (group(n)=='formula' or n['id'].startswith('erav_')) else lem(n['n'].lower())
    by[t].append(r)
no=max(n['no'] for n in RAWN.values() if n['no']); old=json.load(open(root+'recipe-cards/new_items.json'))['items']; old=[r for r in old if not r[0].startswith('ni_')]
rows=[];noart=[]
for n in newR.values():
    no+=1; c=by.get(n['t']) or by.get(lem(n['n'].split()[-1].lower())) or by.get(n['t'].split()[-1])
    art=[collections.Counter(r[0] for r in c).most_common(1)[0][0],[],0] if c else None
    if not art: noart.append(n['n'])
    rows.append([n['id'],no,n['n'],n['ds'],n['cat'],n['era'],n['l1'],art])
open(root+'recipe-cards/new_items.json','w').write('{"items":[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in old+rows)+'\n]}\n')
import subprocess
MO=json.loads(subprocess.run(['git','-C','/home/claude/evosandbox','show','HEAD:data/recipe-cards/made.json'],capture_output=True,text=True).stdout)
ok=set(B)-{n['id'] for n in NEW if n['id'] not in newR}
ok-=DEAD; made={}
for i in list(MO)+[i for i in list(FILL)+list(R) if i not in MO]:
    if i in made or i in DEAD or i not in ok: continue
    w=[list(q) for q in MO.get(i,())]+[list(q) for q in FILL.get(i,())]+[list(q) for q in R.get(i,())]
    se=set(); o=[]
    for q in w:
        k=tuple(sorted(q))
        if k in se or not all(p in ok or p.startswith('rx_') or p=='water' for p in q): continue
        se.add(k); o.append(q)
    if o: made[i]=o
open(root+'recipe-cards/made.json','w').write('{'+',\n'.join(json.dumps(i)+':'+json.dumps(v,separators=(',',':')) for i,v in made.items())+'}\n')
wt=json.loads(subprocess.run(['git','-C','/home/claude/evosandbox','show','HEAD:data/expansion/waiting.json'],capture_output=True,text=True).stdout)
n0=len(wt['ids']); wt['ids']=wt['ids']+sorted(DEAD-set(wt['ids'])); json.dump(wt,open(root+'expansion/waiting.json','w'),ensure_ascii=False,separators=(',',':'))
used=collections.Counter(p for v in made.values() for q in v for p in q)
print('EXPORT new',len(rows),'no art',len(noart),noart[:30],'made',len(MO),'->',len(made),sum(map(len,made.values())),'waiting',n0,len(wt['ids']),'new unused',sum(1 for i in newR if not used[i]))
