import json,collections,re
exec(open('/tmp/w/g/rule_b.py').read())
R=json.load(open('/home/claude/w2/ready5.json')); refs=dict(json.load(open('/home/claude/w2/refs.json')))
ready=[n for n in NEW if n['id'] in R and len(R[n['id']])>=4]; rid={n['id'] for n in ready}; allnew={n['id'] for n in NEW}
by=collections.defaultdict(list)
for n in N:
    r=refs.get(n['id'])
    if not r: continue
    if n['id'].startswith('mega_'): continue
    t=lem(n['n'].lower().split(' ',1)[1]) if ' ' in n['n'] and (group(n)=='formula' or n['id'].startswith('erav_')) else lem(n['n'].lower())
    by[t].append(r)
no=max(n['no'] for n in N); rows=[]; noart=[]
for n in ready:
    no+=1; c=by.get(n['t']) or by.get(n['t'].split()[-1])
    art=[collections.Counter(r[0] for r in c).most_common(1)[0][0],[],0] if c else None
    if not art: noart.append(n['n'])
    rows.append([n['id'],no,n['n'],n['ds'],n['cat'],n['era'],n['l1'],art])
root='/home/claude/nicolasather/evosandbox/data/recipe-cards/'
json.dump({'items':rows},open(root+'new_items.json','w'),ensure_ascii=False,separators=(',\n',':')) if False else open(root+'new_items.json','w').write('{"items":[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]}\n')
made={i:[list(q) for q in v] for i,v in R.items() if v and (i in rid or i not in allnew) and not any(p in allnew and p not in rid for q in v for p in q)}
drop=[i for i in R if R[i] and i not in made]
open(root+'made.json','w').write('{'+',\n'.join(json.dumps(i)+':'+json.dumps(v,separators=(',',':')) for i,v in made.items())+'}\n')
print('new',len(rows),'no drawing of its kind',len(noart),noart); print('made',len(made),sum(map(len,made.values())),'dropped',drop[:9])
