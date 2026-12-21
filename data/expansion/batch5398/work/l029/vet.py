#!/usr/bin/env python3
# Chỉ KIỂM (đọc): báo cặp nào bị trùng taken/global/lô, nguyên liệu ngoài pool, muộn hơn item, SVG ngắn.
import json, sys, re
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
lot=json.load(open(W+'/lots/lot_029.json'))
L={x['id']:x for x in lot}
pool={}
for line in open(W+'/pool.tsv',encoding='utf-8').read().splitlines()[1:]:
    i,n,ds=line.split('\t'); pool[i]=int(ds)
taken=set(json.load(open(W+'/taken_pairs.json')))
gl=json.load(open(W+'/global_owner.json'))
P=json.load(open(sys.argv[1] if len(sys.argv)>1 else W+'/l029/partial.json'))['items']
seen={}
for iid,v in P.items():
    if iid not in L: print('KHÔNG CÓ TRONG LÔ', iid); continue
    x=L[iid]; bad=[]
    for a,b in v.get('rec',[]):
        k='|'.join(sorted((a,b)))
        if a not in pool or b not in pool: bad.append(f'ngoài pool {a},{b}')
        elif pool[a]>x['ds'] or pool[b]>x['ds']: bad.append(f'muộn {a},{b}')
        if k in taken: bad.append(f'TAKEN {k}')
        if k in gl and gl[k] not in ('GAME',iid): bad.append(f'GLOBAL {k}->{gl[k]}')
        if k in seen and seen[k]!=iid: bad.append(f'LÔ {k}<->{seen[k]}')
        seen.setdefault(k,iid)
    if bad: print(iid, '|', '; '.join(bad))
print('xong kiểm', len(P))
