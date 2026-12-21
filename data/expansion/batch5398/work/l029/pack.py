#!/usr/bin/env python3
# Đóng gói nội dung đã viết tay (src/*.txt) thành JSON. Không sinh nội dung.
import json, glob, os, sys
B = '/home/claude/evo_src/repo/data/expansion/batch5398/work/l029'
items = {}
for f in sorted(glob.glob(os.path.join(B, 'src', '*.txt'))):
    cur = None
    for line in open(f, encoding='utf-8'):
        line = line.rstrip('\n')
        if line.startswith('### '):
            cur = line[4:].strip(); items[cur] = {}
        elif line.startswith('REC:'):
            pairs = [p.strip().split('|') for p in line[4:].split(',') if p.strip()]
            items[cur]['rec'] = [[a.strip(), b.strip()] for a, b in pairs]
        elif line.startswith('SVG:'):
            items[cur]['svg'] = line[4:].strip()
json.dump({'items': items}, open(os.path.join(B, 'partial.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('đã đóng gói', len(items), 'item')
