"""Kiểm tra một lô công thức (CSV) cho catalogue 2001–2387.

Cách dùng: python3 -I tools/catalogue-2001-2387/check_lot.py <file.csv> <file_xlsx_da_xuat_csv_item_catalogue>
- Nguyên liệu phải có trong: game (data/db.json, tên `n`), hoặc danh sách Item Catalogue (file CSV đã xuất), hoặc chính lô này.
- Cấm: tự nối chính nó, trùng cặp nguyên liệu (cả trong lô và trong game), vòng lặp, item trùng tên với game.
- Mỗi item phải có ít nhất 2 công thức.
"""
import csv
import json
import sys
from collections import defaultdict

lot_path, catalogue_path = sys.argv[1], sys.argv[2]
ROOT = __file__.rsplit("/tools/", 1)[0]

with open(f"{ROOT}/data/db.json", encoding="utf-8") as f:
    db = json.load(f)
game_names = {n["n"].lower() for n in db["nodes"]}
game_pairs = set()
for n in db["nodes"]:
    for r in n.get("rec") or []:
        if len(r) == 2:
            game_pairs.add(frozenset(x.lower() for x in r))

with open(catalogue_path, encoding="utf-8") as f:
    catalogue = {line.split("\t")[0].strip().lower() for line in f if line.strip()}

with open(lot_path, encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

errors = []
lot_items = {r["item"].lower() for r in rows}
known = game_names | catalogue | lot_items
pairs_seen = {}
graph = defaultdict(set)
count = defaultdict(int)

for r in rows:
    item, a, b = r["item"], r["nguyen_lieu_A"], r["nguyen_lieu_B"]
    count[item] += 1
    if a.strip().lower() == item.lower() or b.strip().lower() == item.lower():
        errors.append(f"Tự nối chính nó: {item}")
    if a.strip().lower() == b.strip().lower():
        errors.append(f"Hai nguyên liệu giống nhau: {item} = {a} + {b}")
    for x in (a, b):
        if x.lower() not in known:
            errors.append(f"Nguyên liệu không có trong game/catalogue/lô: {x} (cho {item})")
        graph[item.lower()].add(x.lower())
    key = frozenset(x.lower() for x in (a, b))
    if key in game_pairs:
        errors.append(f"Cặp {a} + {b} đã có công thức trong game (cho {item})")
    if key in pairs_seen and pairs_seen[key] != item:
        errors.append(f"Cặp {a} + {b} trùng với {pairs_seen[key]} (cho {item})")
    pairs_seen[key] = item
    if item.lower() in game_names:
        errors.append(f"Tên item trùng game: {item}")

for item, n in count.items():
    if n < 2:
        errors.append(f"Item chỉ có {n} công thức (cần ≥2): {item}")

# phát hiện vòng lặp trong lô
state = {}
def dfs(u, stack):
    state[u] = 1
    for v in graph.get(u, ()):
        if v in lot_items:
            if state.get(v) == 1:
                errors.append(f"Vòng lặp: {' -> '.join(stack + [v])}")
            elif state.get(v) is None:
                dfs(v, stack + [v])
    state[u] = 2
for u in list(lot_items):
    if state.get(u) is None:
        dfs(u, [u])

print(f"Số dòng công thức: {len(rows)}; số item: {len(count)}")
if errors:
    print(f"KHÔNG ĐẠT: {len(errors)} lỗi")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print("ĐẠT: không lỗi tên, cặp trùng, vòng lặp, thiếu công thức.")
