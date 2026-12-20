import json, sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
lot=json.load(open(W+'/lots/lot_003.json')); L3={x['id'] for x in lot}
ds={x['id']:x['ds'] for x in lot}
pool={}
for line in open(W+'/pool.tsv',encoding='utf-8').read().splitlines()[1:]:
    i,n,d=line.split('\t'); pool[i]=int(d)
g=json.load(open(W+'/global_owner.json'))
taken=set(json.load(open(W+'/taken_pairs.json')))
forb={k for k,o in g.items() if o not in L3}
forb|=taken
mine=json.load(open(W+'/l003/used.json')) if __import__('os').path.exists(W+'/l003/used.json') else {}
def check(item, pairs):
    res=[]; local=set()
    for a,b in pairs:
        k='|'.join(sorted((a,b)))
        why=[]
        if a==b or a==item or b==item: why.append('self')
        if a not in pool or b not in pool: why.append('pool')
        elif pool[a]>ds[item] or pool[b]>ds[item]: why.append('late')
        if k in forb: why.append('forbidden')
        if k in local: why.append('dup-in-item')
        if k in mine and mine[k]!=item: why.append('dup-lot:'+mine[k])
        local.add(k)
        res.append((k,why))
    return res
if __name__=='__main__':
    print('forbidden', len(forb))
