#!/usr/bin/env python3
# Ghép các file nhóm viết tay (gNN.txt) thành JSON: python3 build.py <out.json> <g1.txt> [g2.txt ...]
import json, sys
out = {'items': {}}
cur = None
for path in sys.argv[2:]:
    for line in open(path, encoding='utf-8').read().splitlines():
        if line.startswith('=== '):
            cur = line[4:].strip(); out['items'][cur] = {'rec': [], 'svg': ''}
        elif line.startswith('REC: '):
            for p in line[5:].split(';'):
                a, b = p.strip().split('+')
                out['items'][cur]['rec'].append([a.strip(), b.strip()])
        elif line.startswith('SVG: '):
            out['items'][cur]['svg'] = line[5:].strip()
json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
print('đã ghép', len(out['items']), 'item ->', sys.argv[1])
