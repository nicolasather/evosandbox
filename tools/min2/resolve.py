#!/usr/bin/env python3
"""Nhận file dòng `Item|A+B|C+D` (tên chính xác trong game). Kiểm: tên tồn tại và duy nhất, không tự tham chiếu,
cặp chưa dùng toàn game, không tạo vòng. Ghi các route đạt vào data/crew/routes.min2.json (không xóa route cũ).
Dùng: resolve.py <play.json> <batch.txt> [--write]   (play.json do dump.ts tạo; sau --write cần chạy lại dump.ts)"""
import json, sys, re, collections, difflib, os
play, batch = sys.argv[1], sys.argv[2]; write = '--write' in sys.argv
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
rf = os.path.join(root, 'data/crew/routes.min2.json')
d = json.load(open(play, encoding='utf-8')); N = d['nodes']
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()
by = collections.defaultdict(list)
for n in N: by[norm(n['n'])].append(n['id'])
taken = set(' '.join(sorted(r)) for n in N for r in n['rec'])
dep = collections.defaultdict(set)
for n in N:
    for r in n['rec']: dep[n['id']].update(r)
def anc(s):
    seen = set(); st = [s]
    while st:
        x = st.pop()
        for y in dep.get(x, ()):
            if y not in seen: seen.add(y); st.append(y)
    return seen
names = [norm(n['n']) for n in N]
tid = {n['id']: n for n in N}
new = []; errs = []
for ln in open(batch, encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    p = [x.strip() for x in ln.split('|')]
    t = by.get(norm(p[0]))
    if not t or len(t) > 1: errs.append(f"'{p[0]}': không có hoặc trùng tên trong game. Cách sửa: dùng đúng tên item."); continue
    t = t[0]
    for rec in p[1:]:
        parts = [x.strip() for x in rec.split('+')]
        if len(parts) != 2: errs.append(f"{p[0]}: '{rec}' phải đúng 2 nguyên liệu (A+B)"); continue
        ids = []
        for x in parts:
            i = by.get(norm(x))
            if not i or len(i) > 1:
                sug = difflib.get_close_matches(norm(x), names, 3, 0.6)
                errs.append(f"{p[0]}: nguyên liệu '{x}' không có/trùng. Gợi ý: {sug}"); break
            ids.append(i[0])
        else:
            if t in ids: errs.append(f"{p[0]}: '{rec}' tự tham chiếu"); continue
            k = ' '.join(sorted(ids))
            if k in taken: errs.append(f"{p[0]}: cặp '{rec}' đã dùng cho item khác. Đổi nguyên liệu."); continue
            if t in anc(ids[0]) | anc(ids[1]): errs.append(f"{p[0]}: '{rec}' tạo vòng"); continue
            taken.add(k); dep[t].update(ids); new.append({'targetId': t, 'ingredientIds': ids})
print(f"đạt {len(new)} cách, lỗi {len(errs)}")
for e in errs: print(' -', e)
if write and new:
    j = json.load(open(rf, encoding='utf-8')); j['routes'] += new
    json.dump(j, open(rf, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print('đã ghi', len(new))
