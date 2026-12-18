#!/usr/bin/env python3
"""Dựng lớp mở rộng 3.255 item cho game. Dùng: build_layer.py <repo-root>
Đọc : items_3255.json, dates_batch_*.json, authored_*.json, recipes_auto.json, art_3255.json, art_redraw/*.json
Ghi : data/expansion/merge/layer.json (node đầy đủ trường Discovery), data/expansion/art_merged.json
Không sửa db.json / items_3255.json. [Giả định] niên đại là ước tính của Claude, chưa có nguồn chính thức.

Quy tắc:
- Một cặp nguyên liệu chỉ cho MỘT kết quả trong toàn game: công thức nào có khóa đã bị recipe gốc/route/processing
  hoặc item khác chiếm thì bị bỏ (recipe gốc của game luôn thắng).
- Item có công thức do Claude soạn thì dùng công thức đó; item chưa có thì dùng recipe tự sinh trong items_3255.json
  (nếu khóa bị chiếm thì dùng ứng viên từ vựng recipes_auto.json). Đánh dấu recipe_state để UI/Gemini biết.
- era = era theo năm, nhưng không thấp hơn era của nguyên liệu của cách chế ít đòi hỏi nhất (khóa era của game)."""
import json, sys, os, glob
root = sys.argv[1] if len(sys.argv) > 1 else '.'
J = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))
items = J('data/expansion/items_3255.json'); items = items if isinstance(items, list) else list(items.values())
dates = {}
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/merge/dates_batch_*.json'))): dates.update(json.load(open(f, encoding='utf-8'))['items'])
auth = {}
auth_new = {}
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/merge/authored_*.json'))):
    _n = int(os.path.basename(f)[9:12])
    for tid, rs_ in json.load(open(f, encoding='utf-8'))['items'].items(): (auth if _n <= 15 else auth_new).setdefault(tid, []).extend(r['ing'] for r in rs_)
lex = J('data/expansion/merge/recipes_auto.json')['items']
# tự kiểm có nghĩa (Claude, 18/12/2026): bỏ công thức không đạt chuẩn
rej = J('data/expansion/merge/audit_reject.json')['reject'] if os.path.exists(os.path.join(root, 'data/expansion/merge/audit_reject.json')) else {}
for k, i in enumerate(items):
    r = rej.get(str(k))
    if r is not None and i['id'] in auth:
        auth[i['id']] = [] if r == 'a' else [x for n, x in enumerate(auth[i['id']], 1) if n not in r]
        if not auth[i['id']]: del auth[i['id']]
# lô >= 16 đã tự kiểm trước khi nộp: không áp audit_reject (khóa theo vị trí chỉ dành cho lô 1-15)
for tid, v in auth_new.items(): auth.setdefault(tid, []).extend(v)
db = J('data/db.json')
ERAS = [e['id'] for e in db['eras']]; eidx = {e: k for k, e in enumerate(ERAS)}
mk = lambda ids: ' '.join(sorted(ids))

taken = set()
for n in db['nodes']:
    for r in n['rec']: taken.add(mk(r))
for e in J('data/processing.json')['recipes']['add']: taken.add(mk(e['rec']))
for p in glob.glob(os.path.join(root, 'data/**/*.json'), recursive=True):
    if '/merge/' in p or p.endswith('items_3255.json'): continue
    try: j = json.load(open(p, encoding='utf-8'))
    except Exception: continue
    if isinstance(j, dict) and isinstance(j.get('routes'), list):
        for r in j['routes']:
            if isinstance(r, dict) and isinstance(r.get('ingredientIds'), list): taken.add(mk(r['ingredientIds']))


def era_by_year(y):
    if y < -10000: return 'origins'
    if y < -6000: return 'settlement'
    if y < -3000: return 'agriculture'
    if y < 500: return 'civilization'
    if y < 1750: return 'science'
    if y < 1880: return 'industry'
    if y < 1945: return 'electric'
    if y < 1990: return 'computing'
    if y < 2010: return 'network'
    return 'simulation'


chosen = {}; state = {}; lost = 0
# 1) công thức Claude soạn trước (đã kiểm khóa riêng khi nhận), rồi 2) recipe tự sinh/ứng viên từ vựng
for first in (True, False):
    if not first and os.environ.get('KEEP_AUTO') != '1':
        for i in items:
            if i['id'] not in chosen: chosen[i['id']] = []; state[i['id']] = 'no_recipe'
        break
    for i in items:
        if first and i['id'] not in auth: continue
        if not first and chosen.get(i['id']): continue
        want = auth[i['id']] if first else list(i['rec']) + [r['ing'] for r in lex.get(i['id'], [])]
        got = []
        for r in want:
            k = mk(r)
            if k in taken: lost += 1; continue
            taken.add(k); got.append(list(r))
            if not first and len(got) >= 1: break           # tự sinh: chỉ cần 1 cách để item chơi được
        chosen[i['id']] = got
        state[i['id']] = 'authored' if got else 'no_recipe'

# era: theo năm, không thấp hơn era nguyên liệu của cách chế ít đòi hỏi nhất
era = {i['id']: era_by_year(dates[i['id']]['y']) for i in items}
base_era = {n['id']: n['era'] for n in db['nodes']}
for _ in range(60):
    changed = False
    for i in items:
        need = []
        for r in chosen[i['id']]:
            need.append(max(eidx[base_era.get(x) or era[x]] for x in r))
        floor = min(need) if need else 0
        if floor > eidx[era[i['id']]]: era[i['id']] = ERAS[floor]; changed = True
    if not changed: break

nodes = []
for i in items:
    d = dates[i['id']]; y = d['y']; basis = {'h': 'ước tính lịch sử', 'p': 'dự đoán tương lai', 't': 'khái niệm phi thời gian'}[d['b']]
    caution = (f"[Giả định] Niên đại {y} là {basis} của Claude, CHƯA có nguồn chính thức. "
               + ('Công thức do Claude soạn theo hiểu biết, chưa qua Gemini/thẩm định.' if state[i['id']] == 'authored'
                  else 'Chưa có công thức có nghĩa; công thức sẽ do Gemini/thẩm định bổ sung.')
               + ' Hình vẽ procedural, chưa đạt chuẩn.')
    nodes.append(dict(id=i['id'], no=i['no'], n=i['n'], era=era[i['id']], cat=i['cat'], date='Date not yet sourced', ds=y, rar='common',
                      l1='Catalogue entry; description not yet sourced.', l2='Catalogue entry; description not yet sourced.', l3='No source verified yet.',
                      ev='Not yet sourced', src=['source_required'], rec=chosen[i['id']], tags=i.get('tags') or [], vis=i['vis'],
                      caution=caution, depth=None, need=0, uses=[]))
ids = {n['id'] for n in nodes}
empty = [n['id'] for n in nodes if not n['rec']]
json.dump(dict(schema='evo.layer/1', count=len(nodes), recipe_state=state, nodes=nodes), open(os.path.join(root, 'data/expansion/merge/layer.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
art = J('data/expansion/art_3255.json')
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/art_redraw/*.json'))):
    j = json.load(open(f, encoding='utf-8'))
    if isinstance(j, dict): art.update({k: v for k, v in j.items() if k in ids and isinstance(v, str)})
art = {k: v for k, v in art.items() if k in ids}
json.dump(art, open(os.path.join(root, 'data/expansion/art_merged.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('nodes', len(nodes), 'authored', sum(1 for v in state.values() if v == 'authored'), 'recipes bỏ vì trùng khóa', lost, 'item KHÔNG có công thức', len(empty), 'art', len(art))
if empty: print('  trống:', empty[:10])
