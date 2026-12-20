#!/usr/bin/env python3
# Thay dòng S: (hình) của item trong file nhóm bằng bản đã sửa tay. Dùng: fixsvg.py <file có khối "@@ id" + "S: ...">
import glob, sys
blocks = {}
cur = None
for line in open(sys.argv[1], encoding='utf-8').read().splitlines():
    if line.startswith('@@ '):
        cur = line[3:].strip()
    elif line.startswith('S: ') and cur:
        blocks[cur] = line
files = sorted(glob.glob('/home/claude/evo_src/repo/data/expansion/batch5398/work/l019/g[0-9][0-9].txt'))
texts = {f: open(f, encoding='utf-8').read().split('\n') for f in files}
for item, s in blocks.items():
    hit = 0
    for f in files:
        L = texts[f]
        for i, line in enumerate(L):
            if line == f'@@ {item}':
                assert L[i+2].startswith('S: '), (item, L[i+2][:20])
                L[i+2] = s
                hit += 1
    assert hit == 1, (item, hit)
for f in files:
    open(f, 'w', encoding='utf-8').write('\n'.join(texts[f]))
print('đã sửa hình', len(blocks), 'item')
