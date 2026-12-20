#!/usr/bin/env python3
# Kiểm tra nhanh một hoặc nhiều cặp a,b có trống không (không tạo cặp). Dùng: pstat.py a,b c,d ...
import json, os, sys
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
taken = set(json.load(open(os.path.join(W, 'taken_pairs.json'))))
glob = json.load(open(os.path.join(W, 'global_owner.json')))
for arg in sys.argv[1:]:
    a, b = arg.split(',')
    k = '|'.join(sorted((a, b)))
    st = 'GAME' if k in taken else (glob.get(k, 'TRỐNG') if k in glob else 'TRỐNG')
    print(f'{a},{b}: {st}')
