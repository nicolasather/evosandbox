#!/usr/bin/env python3
"""Ghi một lô niên đại gần đúng cho items_3255.json vào data/expansion/merge/dates_batch_NNN.json.
Dùng:  python3 add_dates.py <repo-root> <số-lô> <file-dòng>   (mỗi dòng: chỉ-số năm cơ-sở; cơ-sở: h lịch sử, p dự đoán, t vô thời gian)
Không sửa items_3255.json. Niên đại là [Ước tính], chưa có nguồn chính thức."""
import json, sys, os
root, batch, src = sys.argv[1], int(sys.argv[2]), sys.argv[3]
ex = json.load(open(os.path.join(root, 'data/expansion/items_3255.json')))
ex = ex if isinstance(ex, list) else list(ex.values())
rows = [l.split() for l in open(src) if l.strip()]
idx = [int(r[0]) for r in rows]
assert len(set(idx)) == len(idx), 'chỉ số trùng'
assert idx == list(range(idx[0], idx[0] + len(idx))), 'chỉ số phải liên tục'
assert all(r[2] in ('h', 'p', 't') for r in rows), 'cơ sở phải là h, p hoặc t'
assert idx[-1] < len(ex)
out = {"schema": "evo.dates/1",
       "status": "[Ước tính] gán bởi Claude từ hiểu biết lịch sử chung, CHƯA có nguồn chính thức. Không thay ds trong items_3255.json.",
       "basis": {"h": "historical estimate (năm xấp xỉ, âm = trước Công nguyên)", "p": "prediction (tương lai)", "t": "timeless"},
       "batch": batch, "range": f"items[{idx[0]}..{idx[-1]}]",
       "items": {ex[int(r[0])]['id']: {"y": int(r[1]), "b": r[2]} for r in rows}}
p = os.path.join(root, f'data/expansion/merge/dates_batch_{batch:03d}.json')
json.dump(out, open(p, 'w'), ensure_ascii=False, indent=1)
print(p, len(rows), 'items')
