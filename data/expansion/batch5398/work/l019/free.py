#!/usr/bin/env python3
# Tra cặp còn trống (không có trong taken_pairs và global_owner). Không tạo công thức: chỉ liệt kê.
# Dùng: free.py <maxds> <id1> [id2 ...]  -> với mỗi id, liệt kê id khác trong CAND có ds<=maxds và cặp còn trống
import json, os, sys
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
pool = {}
for line in open(os.path.join(W, 'pool.tsv'), encoding='utf-8').read().splitlines()[1:]:
    i, n, ds = line.split('\t'); pool[i] = int(ds)
taken = set(json.load(open(os.path.join(W, 'taken_pairs.json'))))
glob = json.load(open(os.path.join(W, 'global_owner.json')))
CAND = open(os.path.join(W, 'l019', 'cands.txt')).read().split()
maxds = int(sys.argv[1])
for a in sys.argv[2:]:
    if a not in pool: print(a, 'KHÔNG CÓ TRONG POOL'); continue
    free = []
    for b in CAND:
        if b == a or b not in pool or pool[b] > maxds or pool[a] > maxds: continue
        k = '|'.join(sorted((a, b)))
        if k in taken or k in glob: continue
        free.append(b)
    print(a, f'({len(free)})', ' '.join(free))
