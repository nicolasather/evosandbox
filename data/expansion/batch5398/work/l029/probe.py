#!/usr/bin/env python3
# Chỉ KIỂM: cho các cặp do người viết chọn, báo cặp đã bị chiếm (taken/global) hay chưa.
import json, sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
taken=set(json.load(open(W+'/taken_pairs.json')))
gl=json.load(open(W+'/global_owner.json'))
pool={l.split('\t')[0]:int(l.split('\t')[2]) for l in open(W+'/pool.tsv',encoding='utf-8').read().splitlines()[1:]}
for p in sys.argv[1:]:
    a,b=p.split('|'); k='|'.join(sorted((a,b)))
    st='FREE' if (k not in taken and k not in gl) else ('TAKEN' if k in taken else 'GLOBAL:'+gl[k])
    print(f'{k:60s} {st}  ds={pool.get(a,"NA")},{pool.get(b,"NA")}')
