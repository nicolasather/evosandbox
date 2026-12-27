import json,collections,re,sys
d=json.load(open('/tmp/w/new.json'));N=d['nodes'];B={n['id']:n for n in N}
S={s['id'] for s in d['states']}
F=re.compile(r'^(spree\d*|mega|intg|r1\dp\d+)_')
g=lambda n:'new' if n['id'].startswith('nb_') else 'formula' if F.match(n['id']) else n['id'][:4] if n['id'].startswith(('erav_','eras_')) else 'hand'
got=set(d['primitives'])|{s for s in S if s.startswith('rx_') or s=='water'}
ch=True
while ch:
    ch=False
    for n in N:
        if n['id'] not in got and any(all(p in got for p in r) for r in n['rec']): got.add(n['id']); ch=True
u=[n for n in N if n['id'] not in got]
print('true unreachable',len(u),collections.Counter(map(g,u)),[(n['n'],len(n['rec'])) for n in u if g(n) in('hand','new')][:80])
json.dump([n['id'] for n in u],open('/home/claude/w2/true_un.json','w'))
