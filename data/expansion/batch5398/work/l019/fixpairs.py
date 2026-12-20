#!/usr/bin/env python3
# Thay từng cặp đã chọn tay (item, cặp cũ, cặp mới) trong file nhóm. Không sinh cặp.
import glob, sys
REPL = [l.split() for l in open(sys.argv[1], encoding='utf-8').read().splitlines() if l.strip()]
files = sorted(glob.glob('/home/claude/evo_src/repo/data/expansion/batch5398/work/l019/g[0-9][0-9].txt'))
texts = {f: open(f, encoding='utf-8').read().split('\n') for f in files}
done = 0
for item, old, new in REPL:
    hit = False
    for f in files:
        L = texts[f]
        for i, line in enumerate(L):
            if line == f'@@ {item}':
                r = L[i+1]
                assert r.startswith('R: '), r
                toks = [t.strip() for t in r[3:].split('|')]
                want = '|'.join(sorted(old.split(',')))
                idx = [k for k, t in enumerate(toks) if '|'.join(sorted(t.split(','))) == want]
                assert len(idx) == 1, (item, old, toks)
                toks[idx[0]] = new
                L[i+1] = 'R: ' + ' | '.join(toks)
                hit = True
    assert hit, item
    done += 1
for f in files:
    open(f, 'w', encoding='utf-8').write('\n'.join(texts[f]))
print('đã thay', done, 'cặp')
