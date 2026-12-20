import json,sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
P=W+'/out/out_lot_010.json'
owner=json.load(open(W+'/global_owner.json'))
taken=set(json.load(open(W+'/taken_pairs.json')))
pool={}
for line in open(W+'/pool.tsv',encoding='utf-8').read().splitlines()[1:]:
    i,n,ds=line.split('\t'); pool[i]=int(ds)
lot={x['id']:x for x in json.load(open(W+'/lots/lot_010.json'))}
patch=json.load(open(sys.argv[1]))   # {item: [[old, [cands]]]}
out=json.load(open(P,encoding='utf-8'))
key=lambda a,b:'|'.join(sorted((a,b)))
fails=[]
for item,steps in patch.items():
    rec=out['items'][item]['rec']
    for old,opts in steps:
        ko='|'.join(sorted(old.split('|')))
        idx=[i for i,(a,b) in enumerate(rec) if key(a,b)==ko]
        if not idx: fails.append((item,'old not found',old)); continue
        cur={key(a,b) for a,b in rec}
        ok_done=False
        for o in opts:
            a,b=o.split('|'); k=key(a,b)
            ok=(k not in owner or owner[k]==item) and k not in taken and k not in cur and a!=b and a!=item and b!=item and a in pool and b in pool and pool[a]<=lot[item]['ds'] and pool[b]<=lot[item]['ds']
            if ok:
                rec[idx[0]]=[a,b]; owner[k]=item; ok_done=True; break
        if not ok_done: fails.append((item,'no valid candidate',old))
json.dump(out,open(P,'w',encoding='utf-8'),ensure_ascii=False)
print('fails:',fails)
