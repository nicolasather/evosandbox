import json,sys,os
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
owner=json.load(open(os.path.join(W,'global_owner.json')))
taken=set(json.load(open(os.path.join(W,'taken_pairs.json'))))
pool={}
for l in open(os.path.join(W,'pool.tsv'),encoding='utf-8').read().splitlines()[1:]:
    i,n,d=l.split('\t'); pool[i]=int(d)
for arg in sys.argv[1:]:
    a,b=arg.split('+'); k='|'.join(sorted((a,b)))
    st=[]
    for x in (a,b):
        if x not in pool: st.append(f'NOT_IN_POOL:{x}')
        else: st.append(f'{x}={pool[x]}')
    o=owner.get(k); t=k in taken
    print(arg, ' '.join(st), 'TAKEN' if t else '', f'OWNER={o}' if o else '')
