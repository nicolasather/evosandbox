import json, sys, glob, os
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
lot=json.load(open(W+'/lots/lot_007.json'))
ds={x['id']:x['ds'] for x in lot}
lot_ids=set(ds)
owner=json.load(open(W+'/global_owner.json'))
taken=set(json.load(open(W+'/taken_pairs.json')))
pool={l.split('\t')[0]:int(l.split('\t')[2]) for l in open(W+'/pool.tsv').read().splitlines()[1:]}
# external blocked: owned by non-lot007 item, or GAME
ext={k for k,v in owner.items() if v not in lot_ids}
ext|=taken
def check(files):
    used={}
    bad=[]
    for f in files:
        cur=None
        for line in open(f,encoding='utf-8'):
            line=line.strip()
            if line.startswith('## '): cur=line[3:].strip()
            elif line.startswith('REC: '):
                for p in line[5:].split(';'):
                    a,b=[s.strip() for s in p.split('|')]
                    k='|'.join(sorted((a,b)))
                    if a==b or a==cur or b==cur: bad.append((cur,k,'self'))
                    if a not in pool or b not in pool: bad.append((cur,k,'pool'))
                    elif max(pool[a],pool[b])>ds[cur]: bad.append((cur,k,'ds'))
                    if k in ext: bad.append((cur,k,'ext'))
                    if k in used and used[k]!=cur: bad.append((cur,k,'dup of '+used[k]))
                    used.setdefault(k,cur)
    for b in bad: print(*b)
    print('bad', len(bad), 'pairs', len(used))
check(sys.argv[1:])
