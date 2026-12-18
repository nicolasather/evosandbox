#!/usr/bin/env python3
"""Nhận file do Claude soạn: mỗi dòng  idx|A+B|C+D|...  (tên chính xác của item trong catalogue, hoặc id).
Kiểm: tên tồn tại, niên đại (trừ phi thời gian/dự đoán), chống vòng, khóa tổ hợp chưa dùng.
Ghi data/expansion/merge/authored_<batch>.json (schema evo.authored/1). Báo lỗi bằng tiếng Việt kèm cách sửa.
Dùng: resolve_authored.py <root> <batch> <file>"""
import json, sys, os, glob, re, collections
root, batch, path = sys.argv[1], int(sys.argv[2]), sys.argv[3]
J = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))
db = J('data/db.json'); items = J('data/expansion/items_3255.json'); items = items if isinstance(items, list) else list(items.values())
dates = {}
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/merge/dates_batch_*.json'))): dates.update(json.load(open(f))['items'])
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()
cat = {}; byname = collections.defaultdict(list)
for n in db['nodes']: cat[n['id']] = dict(id=n['id'], ds=n['ds'], b='h', new=False); byname[norm(n['n'])].append(n['id'])
for k, i in enumerate(items):
    cat[i['id']] = dict(id=i['id'], ds=dates[i['id']]['y'], b=dates[i['id']]['b'], new=True, idx=k); byname[norm(i['n'])].append(i['id'])
order = sorted((c for c in cat.values() if c['new']), key=lambda c: (c['ds'], c['idx'])); rank = {c['id']: r for r, c in enumerate(order)}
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
for i in items:
    for r in i['rec']: taken.add(mk(r))
prev = {}
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/merge/authored_*.json'))):
    if f.endswith('authored_%03d.json' % batch): continue
    for tid, rs in json.load(open(f))['items'].items():
        for r in rs: taken.add(mk(r['ing']))

def res(name):
    n = norm(name)
    if name in cat: return name
    ids = byname.get(n)
    if not ids: return None
    return ids[0]

out = {}; errs = []; nrec = 0
for ln in open(path, encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    parts = ln.split('|'); idx = int(parts[0]); t = items[idx]; tc = cat[t['id']]
    rs = []
    for rec in parts[1:]:
        rec = rec.strip()
        if not rec: continue
        names = [x.strip() for x in rec.split('+')]
        if len(names) != 2: errs.append(f"{idx} {t['n']}: '{rec}' phải đúng 2 nguyên liệu (cách sửa: A+B)"); continue
        ids = [res(x) for x in names]
        bad = [x for x, i in zip(names, ids) if i is None]
        if bad:
            sug = []
            for x in bad:
                q = set(norm(x).split()); sc = sorted(((len(q & set(k.split())) / (len(set(k.split())) ** .5 + 1e-9), k) for k in byname if q & set(k.split())), reverse=True)[:4]
                sug.append(x + ' -> ' + ' / '.join(byname[k][0] and next(iter([i['n'] for i in items if i['id'] == byname[k][0]] + [n['n'] for n in db['nodes'] if n['id'] == byname[k][0]])) for _, k in sc))
            errs.append(f"{idx} {t['n']}: không có tên {sug} (cách sửa: chọn gợi ý hoặc đổi nguyên liệu)"); continue
        a, b = ids
        if a == b or tc['id'] in ids: errs.append(f"{idx} {t['n']}: nguyên liệu trùng nhau/trùng kết quả {names}"); continue
        okc = True
        for c in (cat[a], cat[b]):
            if c['new'] and rank[c['id']] >= rank[tc['id']]: errs.append(f"{idx} {t['n']}: '{c['id']}' xếp sau kết quả trong thứ tự chống vòng (cách sửa: chọn nguyên liệu cũ hơn hoặc item gốc)"); okc = False
            elif tc['b'] != 't' and c['b'] != 't' and not (tc['b'] == 'p' and c['b'] in 'ph') and (c["ds"] > tc["ds"] + (30 if tc["ds"] >= 500 else 2200) or c['b'] == 'p'):
                errs.append(f"{idx} {t['n']}: '{c['id']}' ({c['ds']}{c['b']}) muộn hơn kết quả ({tc['ds']}{tc['b']}) (cách sửa: chọn nguyên liệu cũ hơn hoặc đánh dấu khái niệm phi thời gian)"); okc = False
        if not okc: continue
        k = mk(ids)
        if k in taken: errs.append(f"{idx} {t['n']}: tổ hợp {names} đã dùng ở item khác (cách sửa: đổi một nguyên liệu)"); continue
        taken.add(k); rs.append(dict(ing=ids, src='claude_authored'))
    if rs: out.setdefault(t['id'], []).extend(rs); nrec += len(rs)
json.dump(dict(schema='evo.authored/1', status='[Giả định] Claude soạn theo hiểu biết, chưa có nguồn chính thức; chưa qua Gemini', items=out),
          open(os.path.join(root, 'data/expansion/merge/authored_%03d.json' % batch), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'ghi {len(out)} item, {nrec} công thức; lỗi {len(errs)}')
for e in errs: print('  ', e)
