"""Kiểm lô công thức. Dùng: python3 check.py <thư mục lô> [đầu_số cuối_số]
Quy tắc: mỗi item đúng >=2 dòng (Item mới + Cách chế thay thế); 2 nguyên liệu khác nhau;
nguyên liệu là tên trong game, hoặc item catalogue có số nhỏ hơn item đang làm; cặp không trùng game/lô;
không nguyên liệu = chính item; không vòng trực tiếp."""
import sys, os
import universe as u
d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(u.REPO, 'data/craft-batches/thread-1001-1500')
g, pairs, cat, catrows = u.load()
rows = u.batch_rows(d)
used = {}; err = []; per = {}
for f, r in rows:
    no = int(r['No']); it = r['Item']; a, b = r['Ingredient A'], r['Ingredient B']
    per.setdefault(no, []).append(r)
    for x in (a, b):
        nx = u.norm(x)
        ok = nx in g or (nx in cat and cat[nx][0] < no)
        if not ok: err.append(f'{no} {it}: nguyên liệu "{x}" không có trong game/catalogue trước đó')
        if nx == u.norm(it): err.append(f'{no} {it}: nguyên liệu trùng chính nó')
    if u.norm(a) == u.norm(b): err.append(f'{no} {it}: hai nguyên liệu giống nhau')
    k = frozenset((u.norm(a), u.norm(b)))
    if k in pairs: err.append(f'{no} {it}: cặp {a}+{b} đã cho "{pairs[k]}" trong game')
    if k in used and used[k] != it: err.append(f'{no} {it}: cặp {a}+{b} đã dùng cho "{used[k]}" trong lô')
    if k in used and used[k] == it: err.append(f'{no} {it}: cặp {a}+{b} lặp trong cùng item')
    used[k] = it
for no, rs in per.items():
    if len(rs) < 2: err.append(f'{no} {rs[0]["Item"]}: chỉ {len(rs)} cách chế')
    if rs[0]['Item'] != catrows[no][0]: err.append(f'{no}: tên {rs[0]["Item"]} khác catalogue {catrows[no][0]}')
print('dòng', len(rows), 'item', len(per), 'lỗi', len(err))
print('\n'.join(err[:80]))
