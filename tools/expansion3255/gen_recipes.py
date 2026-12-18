#!/usr/bin/env python3
"""Sinh công thức 2 nguyên liệu (>=N cách) cho 3.255 item mở rộng, bằng luật tất định.

Dùng: python3 tools/expansion3255/gen_recipes.py <repo-root> [--per-item 3]
Đọc : data/db.json, data/expansion/items_3255.json, data/expansion/merge/dates_batch_*.json,
      mọi file recipe/route hiện có (để không trùng khóa tổ hợp).
Ghi : data/expansion/merge/recipes_auto.json   (KHÔNG sửa db.json hay items_3255.json)

[Giả định] Đây là ứng viên theo luật từ vựng + niên đại + thể loại, CHƯA qua thẩm định ngữ nghĩa
(Gemini/Merge Engine thật chưa có). Mỗi dòng mang status "auto_lexical_unreviewed".
Quy tắc niên đại: nguyên liệu không được muộn hơn kết quả, trừ khi một bên là khái niệm phi thời gian (t)
hoặc kết quả là dự đoán (p) -> nguyên liệu phải không phải 'p' muộn hơn. Chống vòng: nguyên liệu là item mới
chỉ được lấy nếu rank(ngày, chỉ số) nhỏ hơn rank của kết quả.
"""
import json, sys, re, glob, math, os, itertools, collections

root = sys.argv[1] if len(sys.argv) > 1 else '.'
per = 3
if '--per-item' in sys.argv: per = int(sys.argv[sys.argv.index('--per-item') + 1])
J = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))

db = J('data/db.json')
items = J('data/expansion/items_3255.json')
items = items if isinstance(items, list) else list(items.values()) if not isinstance(items, dict) or 'items' not in items else items['items']
dates = {}
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/merge/dates_batch_*.json'))):
    dates.update(json.load(open(f, encoding='utf-8'))['items'])
assert all(i['id'] in dates for i in items), 'thiếu niên đại'

STOP = set('of the a an and to in on for from with first discovery concept system theory is s large very new small big automatic adaptive universal personal portable self smart'.split())
def toks(s):
    out = []
    for t in re.split(r'[^a-z0-9]+', s.lower()):
        if not t or t in STOP: continue
        if len(t) > 3 and t.endswith('s') and not t.endswith('ss'): t = t[:-1]
        out.append(t)
    return out

cat = {}   # id -> dict
for n in db['nodes']:
    cat[n['id']] = dict(id=n['id'], name=n.get('n', n['id']), cat=n.get('cat', ''), era=n.get('era', ''), ds=n.get('ds', 0),
                        tags=set(n.get('tags') or []), new=False, b='h')
GEN = {'from previous list', 'expansion ii', 'expansion'}
for k, i in enumerate(items):
    d = dates[i['id']]
    cat[i['id']] = dict(id=i['id'], name=i['n'], cat=i['cat'], era=i['era'], ds=d['y'], tags=set(i.get('tags') or []) - GEN,
                        new=True, b=d['b'], idx=k)
for c in cat.values():
    c['tk'] = set(toks(c['id']) + toks(c['name']))
    c['tags'] = {t for t in c['tags'] if t not in GEN}

df = collections.Counter(t for c in cat.values() for t in c['tk'])
N = len(cat)
idf = {t: math.log(N / (1 + n)) for t, n in df.items()}

# rank toàn cục cho item mới (chống vòng): theo (ngày, chỉ số)
order = sorted((c for c in cat.values() if c['new']), key=lambda c: (c['ds'], c['idx']))
rank = {c['id']: r for r, c in enumerate(order)}

def mk(ids): return ' '.join(sorted(ids))
taken = set()
for n in db['nodes']:
    for r in n['rec']: taken.add(mk(r))
for p in ['data/processing.json']:
    for e in J(p)['recipes']['add']: taken.add(mk(e['rec']))
for p in glob.glob(os.path.join(root, 'data/**/*.json'), recursive=True):
    if p.endswith(('items_3255.json', 'recipes_auto.json')) or '/merge/' in p: continue
    try: j = json.load(open(p, encoding='utf-8'))
    except Exception: continue
    if isinstance(j, dict) and isinstance(j.get('routes'), list):
        for r in j['routes']:
            if isinstance(r, dict) and isinstance(r.get('ingredientIds'), list): taken.add(mk(r['ingredientIds']))
for i in items:
    for r in i['rec']: taken.add(mk(r))

RELAX = False
def allowed(t, c):
    """nguyên liệu c có hợp lệ về niên đại/chống vòng cho kết quả t?"""
    if c['id'] == t['id']: return False
    if c['new'] and rank[c['id']] >= rank[t['id']]: return False
    if t['tk'] and t['tk'] <= c['tk'] and len(c['tk']) > len(t['tk']): return False   # c là biến thể/hậu duệ của kết quả
    if RELAX: return not (c['b'] == 'p' and t['b'] != 'p')
    if t['b'] == 't' or c['b'] == 't': return True          # khái niệm phi thời gian: không chặn niên đại
    if c['b'] == 'p' and t['b'] != 'p': return False       # dự đoán không làm nguyên liệu của việc đã xảy ra
    return c['ds'] <= t['ds'] + 5

def single(t, c):
    s = sum(idf.get(x, 0) for x in t['tk'] & c['tk'])
    s += 0.8 * len(t['tags'] & c['tags']) + (0.7 if t['cat'] == c['cat'] else 0) + (0.3 if t['era'] == c['era'] else 0)
    if t['b'] == 'h' and c['b'] == 'h':
        gap = t['ds'] - c['ds']
        s += 0.8 / (1 + gap / 150.0) if gap >= 0 else 0
    return s

# chỉ mục từ -> item để lấy ứng viên nhanh
inv = collections.defaultdict(list)
for c in cat.values():
    for x in c['tk']: inv[x].append(c['id'])
bycat = collections.defaultdict(list)
for c in cat.values(): bycat[c['cat']].append(c['id'])

out = []
short = 0
for t in order:
    pool = set()
    for x in t['tk']: pool.update(inv[x][:400])
    pool.update(bycat[t['cat']][:600])
    got = []; relaxed = False
    for RELAX in (False, True):
        cand = [(single(t, cat[i]), i) for i in pool if allowed(t, cat[i])]
        cand.sort(key=lambda z: (-z[0], z[1]))
        top = cand[:40]
        pairs = []
        for (sa, a), (sb, b) in itertools.combinations(top, 2):
            A, B = cat[a], cat[b]
            cover = len((t['tk'] & A['tk']) | (t['tk'] & B['tk']))
            comp = 0.6 if A['cat'] != B['cat'] else 0
            pairs.append((sa + sb + 0.8 * cover + comp, a, b))
        pairs.sort(key=lambda z: (-z[0], z[1], z[2]))
        for sc, a, b in pairs:
            k = mk([a, b])
            if k in taken: continue
            taken.add(k); got.append((sc, a, b))
            if len(got) >= per: break
        if len(got) >= 2: break
        relaxed = True
    RELAX = False
    if len(got) < 2: short += 1
    def conf(a, b):
        A, B = cat[a], cat[b]
        cov = len((t['tk'] & A['tk']) | (t['tk'] & B['tk']))
        tg = (len(t['tags'] & A['tags']) > 0) + (len(t['tags'] & B['tags']) > 0)
        sc = (cov >= 2 or (cov >= 1 and tg >= 1)) and 'high' or ((cov >= 1 or tg == 2) and 'medium' or 'low')
        return sc
    out.append(dict(id=t['id'], year=t['ds'], basis=t['b'], recipes=[dict(ing=[a, b], score=round(sc, 2), conf=conf(a, b), **({'chrono':'relaxed'} if relaxed and k2 else {})) for k2 in [relaxed] for sc, a, b in got]))

res = dict(schema='evo.recipes_auto/1', status='[Giả định] ứng viên theo luật từ vựng+niên đại+thể loại; CHƯA thẩm định ngữ nghĩa; không dùng Gemini',
           review='auto_lexical_unreviewed', per_item_target=per,
           items={o['id']: o['recipes'] for o in out})
os.makedirs(os.path.join(root, 'data/expansion/merge'), exist_ok=True)
json.dump(res, open(os.path.join(root, 'data/expansion/merge/recipes_auto.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
dist = collections.Counter(len(o['recipes']) for o in out)
cf = collections.Counter(r['conf'] for o in out for r in o['recipes']); best = collections.Counter(max((['low','medium','high'].index(r['conf']) for r in o['recipes']), default=-1) for o in out)
print('conf', dict(cf), 'item best conf (0 low,1 med,2 high)', dict(best))
print('items', len(out), 'phân bố số công thức:', dict(sorted(dist.items())), 'dưới 2:', short)
