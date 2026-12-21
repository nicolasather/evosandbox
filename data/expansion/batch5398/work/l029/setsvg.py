#!/usr/bin/env python3
# Thay hẳn hình SVG của một item bằng hình đã viết tay mới. Dùng: setsvg.py id "<g data-z=...>..."
import glob, sys
B='/home/claude/evo_src/repo/data/expansion/batch5398/work/l029/src'
iid, svg = sys.argv[1], sys.argv[2]
for f in glob.glob(B+'/*.txt'):
    lines=open(f,encoding='utf-8').read().split('\n'); cur=None; done=False
    for i,l in enumerate(lines):
        if l.startswith('### '): cur=l[4:].strip()
        elif l.startswith('SVG:') and cur==iid:
            lines[i]='SVG: '+svg; done=True
    if done:
        open(f,'w',encoding='utf-8').write('\n'.join(lines)); print('đã thay hình', iid); sys.exit(0)
print('KHÔNG tìm thấy', iid); sys.exit(1)
