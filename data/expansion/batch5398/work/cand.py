import json,sys,os,re,glob
W=os.path.dirname(os.path.abspath(__file__))
pool={}
for line in open(os.path.join(W,'pool.tsv'),encoding='utf-8'):
    p=line.rstrip('\n').split('\t')
    if p[0]!='id' and len(p)>=3: pool[p[0]]=(p[1],int(p[2]))
owner=json.load(open(os.path.join(W,'global_owner.json')))
taken=set(json.load(open(os.path.join(W,'taken_pairs.json'))))
def item_info(iid):
    for f in sorted(glob.glob(os.path.join(W,'lots','lot_*.json'))):
        d=json.load(open(f,encoding='utf-8'))
        for it in d:
            if it['id']==iid: return it
    return None
if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='info':
        for iid in sys.argv[2:]:
            it=item_info(iid); print(iid, it.get('n'), it.get('ds'), it.get('era'))
    if cmd=='check':
        iid=sys.argv[2]; a,b=sys.argv[3].split('|')
        it=item_info(iid); ds=it['ds']
        k='|'.join(sorted((a,b)))
        ok=[]
        if a not in pool or b not in pool: ok.append('NOT IN POOL')
        if a==b: ok.append('SAME')
        if k in owner and owner[k]!=iid: ok.append('OWNED by '+owner[k])
        if k in taken: ok.append('TAKEN')
        for x in (a,b):
            if x in pool and pool[x][1]>ds: ok.append(f'{x} ds {pool[x][1]} > item {ds}')
        print(iid, k, 'OK' if not ok else ok, [pool.get(x,('?',0))[0] for x in (a,b)])
    if cmd=='grep':
        pat=re.compile(sys.argv[2],re.I)
        for k,(n,d) in pool.items():
            if pat.search(k) or pat.search(n): print(k,'|',n,'|',d)
