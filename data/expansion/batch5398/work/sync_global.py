#!/usr/bin/env python3
"""Đồng bộ cặp toàn game. Dùng: python3 sync_global.py
Ghi global_owner.json: {cặp: item_sở_hữu} (GAME = công thức gốc). Ai đến trước giữ cặp; item sau dùng cặp đó bị liệt kê trong collisions.json để viết lại."""
import json, glob, os, re
W = os.path.dirname(os.path.abspath(__file__))
owner = {}
for k in json.load(open(os.path.join(W, 'taken_pairs.json'))): owner[k] = 'GAME'
collisions = []
for f in sorted(glob.glob(os.path.join(W, 'out', 'out_lot_*.json'))):
    lot = re.search(r'out_lot_(\d+)', f).group(1)
    for iid, v in json.load(open(f, encoding='utf-8'))['items'].items():
        for a, b in v.get('rec', []):
            k = '|'.join(sorted((a, b)))
            if k in owner and owner[k] != iid:
                collisions.append({'lot': lot, 'item': iid, 'pair': k, 'owner': owner[k]})
            else:
                owner[k] = iid
json.dump(owner, open(os.path.join(W, 'global_owner.json'), 'w'), ensure_ascii=False)
json.dump(collisions, open(os.path.join(W, 'collisions.json'), 'w'), ensure_ascii=False, indent=1)
items_bad = sorted({(c['lot'], c['item']) for c in collisions})
print('cặp toàn cục:', len(owner), '| va chạm:', len(collisions), '| item cần viết lại:', len(items_bad))
