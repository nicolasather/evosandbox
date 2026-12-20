import json, sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
t=set(json.load(open(W+'/taken_pairs.json')))
pool={l.split('\t')[0]:int(l.split('\t')[2]) for l in open(W+'/pool.tsv').read().splitlines()[1:]}
ds=int(sys.argv[1])
for p in sys.argv[2].split(','):
    a,b=p.split('|'); k='|'.join(sorted((a,b)))
    ok_pool = a in pool and b in pool
    st = 'OK' if ok_pool and k not in t and max(pool.get(a,9e9),pool.get(b,9e9))<=ds and a!=b else 'NO'
    print(p, st, 'pool' if ok_pool else 'MISSING')
