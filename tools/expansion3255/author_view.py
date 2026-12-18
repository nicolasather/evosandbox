#!/usr/bin/env python3
"""In ứng viên để Claude (người thẩm định ngữ nghĩa) chọn công thức. Dùng: author_view.py <root> <start> <end>
Mỗi dòng: idx|Tên|năm basis|cat|#1 Tên1; #2 Tên2 ...
Trả lời ghi vào file: idx|a+b|c+d  (a,b là #số hoặc tên chính xác của item có trong catalogue)."""
import json, sys, os, glob, re, math, collections
sys.argv += [] ; root, s, e = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
import importlib.util
J = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))
db = J('data/db.json'); items = J('data/expansion/items_3255.json'); items = items if isinstance(items, list) else list(items.values())
dates = {}
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/merge/dates_batch_*.json'))): dates.update(json.load(open(f))['items'])
STOP = set('of the a an and to in on for from with first discovery concept system theory is s large very new small big automatic adaptive universal personal portable self smart'.split())
def toks(s):
    o = []
    for t in re.split(r'[^a-z0-9]+', s.lower()):
        if not t or t in STOP: continue
        if len(t) > 3 and t.endswith('s') and not t.endswith('ss'): t = t[:-1]
        o.append(t)
    return o
cat = {}
for n in db['nodes']: cat[n['id']] = dict(id=n['id'], name=n['n'], cat=n['cat'], ds=n['ds'], b='h', new=False, tags=set(n.get('tags') or []))
GEN = {'from previous list', 'expansion ii', 'expansion'}
for k, i in enumerate(items): cat[i['id']] = dict(id=i['id'], name=i['n'], cat=i['cat'], ds=dates[i['id']]['y'], b=dates[i['id']]['b'], new=True, idx=k, tags=set(i.get('tags') or []) - GEN)
for c in cat.values(): c['tk'] = set(toks(c['id']) + toks(c['name']))
df = collections.Counter(t for c in cat.values() for t in c['tk']); N = len(cat); idf = {t: math.log(N / (1 + n)) for t, n in df.items()}
order = sorted((c for c in cat.values() if c['new']), key=lambda c: (c['ds'], c['idx'])); rank = {c['id']: r for r, c in enumerate(order)}
inv = collections.defaultdict(list)
for c in cat.values():
    for x in c['tk']: inv[x].append(c['id'])
def ok(t, c):
    if c['id'] == t['id']: return False
    if c['new'] and rank[c['id']] >= rank[t['id']]: return False
    if t['tk'] <= c['tk'] and len(c['tk']) > len(t['tk']): return False
    if t['b'] == 't' or c['b'] == 't': return True
    if c['b'] == 'p' and t['b'] != 'p': return False
    return c['ds'] <= t['ds'] + 5
for k in range(s, e):
    t = cat[items[k]['id']]
    sc = collections.Counter()
    for x in t['tk']:
        for i in inv[x][:300]:
            if ok(t, cat[i]): sc[i] += idf.get(x, 0)
    for i in list(sc): sc[i] += 0.8 * len(t['tags'] & cat[i]['tags']) + (0.4 if cat[i]['cat'] == t['cat'] else 0)
    top = [i for i, _ in sorted(sc.items(), key=lambda z: (-z[1], z[0]))[:12]]
    print(f"{k}|{t['name']}|{t['ds']}{t['b']}|{t['cat']}|" + '; '.join(f"#{j+1} {cat[i]['name']}" for j, i in enumerate(top)))
