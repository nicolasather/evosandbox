import json,sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
taken=set(json.load(open(W+'/taken_pairs.json')));g=json.load(open(W+'/global_owner.json'))
pool={}
for l in open(W+'/pool.tsv',encoding='utf-8').read().splitlines()[1:]:
    i,n,d=l.split('\t');pool[i]=int(d)
for p in sys.argv[1:]:
    a,b=p.split(',');k='|'.join(sorted((a,b)))
    st=[]
    if a not in pool or b not in pool: st.append('NOPOOL')
    else: st.append(f'ds={max(pool[a],pool[b])}')
    if k in taken: st.append('TAKEN')
    if k in g: st.append('owner='+g[k])
    print(p, ' '.join(st))
