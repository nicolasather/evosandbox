#!/usr/bin/env python3
"""Kiểm một lô công thức. Dùng: check_lot.py <out.json> <lot.json>
out.json = {"items": {id: [[a_id, b_id], ...4 cặp]}}. Trả về số lỗi; 0 là đạt."""
import json, sys, os
W = os.path.dirname(os.path.abspath(__file__))
out = json.load(open(sys.argv[1], encoding='utf-8'))['items']
lot = json.load(open(sys.argv[2], encoding='utf-8'))
ids_lot = {x['id']: x for x in lot}
pool = {}; 
for line in open(os.path.join(W, 'pool.tsv'), encoding='utf-8').read().splitlines()[1:]:
    i, n, ds = line.split('\t'); pool[i] = (n, int(ds))
taken = set(json.load(open(os.path.join(W, 'taken_pairs.json'))))
errs = []; seen_pairs = {}
for x in lot:
    rs = out.get(x['id'])
    if rs is None: errs.append(f"thiếu item {x['id']}"); continue
    if len(rs) != 4: errs.append(f"{x['id']}: có {len(rs)} cách, cần 4")
    local = set()
    for a, b in rs:
        k = '|'.join(sorted((a, b)))
        if a == b: errs.append(f"{x['id']}: A+A")
        if a == x['id'] or b == x['id']: errs.append(f"{x['id']}: tự tham chiếu")
        for t in (a, b):
            if t not in pool:
                errs.append(f"{x['id']}: nguyên liệu không có trong game: {t}")
        if k in taken: errs.append(f"{x['id']}: cặp {k} đã có công thức gốc")
        if k in local: errs.append(f"{x['id']}: cặp trùng trong cùng item")
        local.add(k)
        if k in seen_pairs and seen_pairs[k] != x['id']: errs.append(f"{x['id']}: cặp {k} trùng với {seen_pairs[k]}")
        seen_pairs.setdefault(k, x['id'])
print(f"lỗi: {len(errs)}")
for e in errs[:40]: print(' -', e)
