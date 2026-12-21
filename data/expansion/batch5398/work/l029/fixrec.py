#!/usr/bin/env python3
# Sửa tay một cặp trong dòng REC của một item (thay chuỗi cặp cũ bằng cặp mới đã viết tay). Dùng: fixrec.py id old new
import glob, sys
B='/home/claude/evo_src/repo/data/expansion/batch5398/work/l029/src'
iid, old, new = sys.argv[1], sys.argv[2], sys.argv[3]
for f in glob.glob(B+'/*.txt'):
    lines=open(f,encoding='utf-8').read().split('\n')
    cur=None; changed=False
    for i,l in enumerate(lines):
        if l.startswith('### '): cur=l[4:].strip()
        elif l.startswith('REC:') and cur==iid and old in l:
            lines[i]=l.replace(old,new,1); changed=True
    if changed:
        open(f,'w',encoding='utf-8').write('\n'.join(lines)); print('đã sửa', iid, old,'->',new); sys.exit(0)
print('KHÔNG tìm thấy', iid, old); sys.exit(1)
