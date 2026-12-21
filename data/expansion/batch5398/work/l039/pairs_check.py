#!/usr/bin/env python3
# Chỉ KIỂM cặp đã viết tay (không sinh cặp). Dùng: python3 pairs_check.py <group.json>
import json, sys, os
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
pool = {}
for line in open(os.path.join(W, 'pool.tsv'), encoding='utf-8').read().splitlines()[1:]:
    i, n, ds = line.split('\t'); pool[i] = int(ds)
taken = set(json.load(open(os.path.join(W, 'taken_pairs.json'))))
import time
def _load_owner():
    for _ in range(20):
        try:
            return json.load(open(os.path.join(W, 'global_owner.json'), encoding='utf-8'))
        except json.JSONDecodeError:
            time.sleep(0.5)
    raise SystemExit('global_owner.json đang bị ghi, thử lại sau')
glob_owner = _load_owner()
lot = {x['id']: x for x in json.load(open(os.path.join(W, 'lots/lot_039.json')))}
g = json.load(open(sys.argv[1], encoding='utf-8'))['items']
used_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'used_pairs.json')
used = json.load(open(used_file)) if os.path.exists(used_file) else {}
bad = 0
for iid, v in g.items():
    x = lot[iid]; local = set()
    if len(v['rec']) != 4: print(iid, 'rec != 4'); bad += 1
    for a, b in v['rec']:
        k = '|'.join(sorted((a, b)))
        msg = []
        if a == b or iid in (a, b): msg.append('tự tham chiếu')
        if a not in pool or b not in pool: msg.append('ngoài pool')
        elif pool[a] > x['ds'] or pool[b] > x['ds']: msg.append('muộn hơn item')
        if k in taken: msg.append('đã có gốc')
        if k in local: msg.append('lặp trong item')
        if k in glob_owner and glob_owner[k] not in ('GAME', iid): msg.append('thuộc ' + glob_owner[k])
        if k in used and used[k] != iid: msg.append('trùng lô với ' + used[k])
        local.add(k)
        if msg: print(iid, (a, b), '; '.join(msg)); bad += 1
    if len(v['svg']) < 600: print(iid, 'svg', len(v['svg']), 'ký tự'); bad += 1
print('cặp/hình lỗi:', bad)
if bad == 0:
    for iid, v in g.items():
        for a, b in v['rec']: used['|'.join(sorted((a, b)))] = iid
    json.dump(used, open(used_file, 'w'), ensure_ascii=False)
    print('đã ghi used_pairs:', len(used))
