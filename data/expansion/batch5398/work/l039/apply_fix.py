# Sửa tay: đọc file fixes.txt gồm dòng "item|a b|c d" (thay cặp a b bằng c d trong item). Không sinh cặp.
import sys
fixes = [l.strip().split('|') for l in open(sys.argv[1], encoding='utf-8') if l.strip()]
for g in sys.argv[2:]:
    lines = open(g, encoding='utf-8').read().split('\n'); cur = None; out = []; n = 0
    for l in lines:
        if l.startswith('## '): cur = l[3:]
        if l.startswith('R '):
            for it, old, new in fixes:
                if cur == it and l == 'R ' + old:
                    l = 'R ' + new; n += 1; break
        out.append(l)
    open(g, 'w', encoding='utf-8').write('\n'.join(out)); print(g, 'đổi', n)
