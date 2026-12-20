#!/usr/bin/env python3
"""Nối item craft (1–2387, các nhánh craft đã merge) vào lớp game.
Dùng: import_crafts.py <repo-root>
Đọc : data/db.json, data/expansion/merge/layer.json (3.255 item), data/processing.json, các file routes,
      data/craft_batches/lo1..lo10 (500 item đầu), data/expansion/crafts/501-1000, data/craft-batches/thread-1001-1500,
      data/expansion/craft_lots (1501–2000), data/expansion/catalogue-2001-2387.
Ghi : data/expansion/merge/craft_nodes.json (node đầy đủ trường Discovery + recipe_state), data/expansion/craft_art.json,
      data/expansion/merge/craft_import_report.json
Không sửa db.json / layer.json. Quy tắc (giống build_layer.py):
- Một cặp nguyên liệu chỉ cho MỘT kết quả toàn game: cặp đã bị game/layer/route hoặc item craft trước chiếm thì bỏ cách chế đó.
- Item trùng tên với game/layer/craft trước: bỏ (không ghi đè).
- Cách chế có nguyên liệu không tới được (không resolve, không có công thức) bị bỏ; item không còn cách chế nào thì bỏ.
[Giả định] Niên đại, era, công thức là ước tính của Claude, chưa có nguồn chính thức."""
import json, sys, os, re, glob, csv, importlib, ast
root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
J = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))
mk = lambda ids: ' '.join(sorted(ids))
import unicodedata
def _ascii(n): return unicodedata.normalize('NFKD', n.replace('đ','d').replace('Đ','D')).encode('ascii','ignore').decode().lower()
slug = lambda n: 'c_' + re.sub(r'[^a-z0-9]+', '_', _ascii(n)).strip('_')

db = J('data/db.json'); layer = J('data/expansion/merge/layer.json')['nodes']
ERAS = [e['id'] for e in db['eras']]; eidx = {e: k for k, e in enumerate(ERAS)}
node_era = {n['id']: n['era'] for n in db['nodes']}; node_era.update({n['id']: n['era'] for n in layer})
node_ds = {n['id']: n['ds'] for n in db['nodes']}; node_ds.update({n['id']: n['ds'] for n in layer})
byname = {}
for n in db['nodes'] + layer: byname.setdefault(n['n'].strip().lower(), n['id'])
known = set(node_era)

taken = set()
for n in db['nodes'] + layer:
    for r in n['rec']: taken.add(mk(r))
for e in J('data/processing.json')['recipes']['add']: taken.add(mk(e['rec']))
for p in glob.glob(os.path.join(root, 'data/**/*.json'), recursive=True):
    if '/merge/' in p or p.endswith('items_3255.json'): continue
    try: j = json.load(open(p, encoding='utf-8'))
    except Exception: continue
    if isinstance(j, dict) and isinstance(j.get('routes'), list):
        for r in j['routes']:
            if isinstance(r, dict) and isinstance(r.get('ingredientIds'), list): taken.add(mk(r['ingredientIds']))

inner = lambda s: re.sub(r'^\s*<svg[^>]*>', '', s).rsplit('</svg>', 1)[0].strip()
# ---- thu thập: items = [dict(name, type, recs=[[ingredient tên hoặc id]], art, src)]
items = []
def add(name, typ, recs, art, src, iid=None): items.append(dict(name=name.strip(), type=typ, recs=recs, art=art, src=src, iid=iid))

# 1) lô 1–10 (1–500): recipe là id đã resolve sẵn
sys.path[:0] = [os.path.join(root, f'data/craft_batches/lo{k}') for k in range(1, 11)]
for k in range(1, 11):
    f = glob.glob(os.path.join(root, f'data/craft_batches/lo{k}/batch*.py'))[0]
    mod = importlib.import_module(os.path.basename(f)[:-3])
    for name, iid, typ, recs, _geo in mod.ITEMS:
        p = os.path.join(root, f'data/craft_batches/lo{k}/svg/{iid}_25d.svg')
        add(name, typ, [[('id', a), ('id', b)] for a, b, _ in recs], inner(open(p, encoding='utf-8').read()) if os.path.exists(p) else None, f'lo{k}', iid)

def csv_rows(path):
    return list(csv.DictReader(open(path, encoding='utf-8-sig')))
def group(rows, nm, a, b, ty):
    out = {}
    for r in rows: out.setdefault(r[nm], dict(type=r.get(ty, ''), recs=[]))['recs'].append([('n', r[a]), ('n', r[b])])
    return out

# 2) 501–1000: CSV + lot_NN_svg.ts
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/crafts/501-1000/lot_*_items_*.csv'))):
    nn = re.search(r'lot_(\d+)_', f).group(1)
    ts = open(os.path.join(root, f'data/expansion/crafts/501-1000/lot_{nn}_svg.ts'), encoding='utf-8').read()
    art = {json.loads('"' + k + '"'): json.loads('"' + v + '"') for k, v in re.findall(r'^\s*"((?:[^"\\]|\\.)+)":\s*"((?:[^"\\]|\\.)*)",?\s*$', ts, re.M)}
    for name, g in group(csv_rows(f), 'Item', 'Ingredient A', 'Ingredient B', 'Output type').items(): add(name, g['type'], g['recs'], art.get(name), f'501-1000/lot{nn}')

# 3) 1001–1500
for f in sorted(glob.glob(os.path.join(root, 'data/craft-batches/thread-1001-1500/batch_*_items_*.csv'))):
    nn = re.search(r'batch_(\d+)_', f).group(1)
    art = J(f'data/craft-batches/thread-1001-1500/art/batch_{nn}_svg.json')
    for name, g in group(csv_rows(f), 'Item', 'Ingredient A', 'Ingredient B', 'Type').items(): add(name, g['type'], g['recs'], art.get(name), f'1001-1500/b{nn}')

# 4) 1501–2000
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/craft_lots/lot_*.json'))):
    for it in json.load(open(f, encoding='utf-8'))['items']:
        d = os.path.join(root, it['art']); s = re.sub(r'[^a-z0-9]+', '_', it['item'].lower()).strip('_')
        cands = [os.path.join(d, s + '_25d.svg')] + glob.glob(os.path.join(d, s.split('_')[0] + '_25d.svg'))
        p = next((c for c in cands if os.path.exists(c)), None)
        add(it['item'], it['type'], [[('n', x) for x in r['ingredients']] for r in it['recipes']], inner(open(p, encoding='utf-8').read()) if p else None, '1501-2000')

# 5) 2001–2387
for f in sorted(glob.glob(os.path.join(root, 'data/expansion/catalogue-2001-2387/lot_*.csv'))):
    nn = re.search(r'lot_(\d+)_', f).group(1)
    for name, g in group(csv_rows(f), 'item', 'nguyen_lieu_A', 'nguyen_lieu_B', 'loai').items():
        no = next(r['stt'] for r in csv_rows(f) if r['item'] == name)
        _g = glob.glob(os.path.join(root, f'data/expansion/catalogue-2001-2387/art/lot_{nn}/25d/{no}_*.svg'))
        p = _g[0] if _g else None
        add(name, g['type'], g['recs'], inner(open(p, encoding='utf-8').read()) if p else None, f'2001-2387/lot{nn}')

# ---- lọc
report = dict(read=len(items))
seen_names = set(byname); keep = []
dupe = []
for it in items:
    k = it['name'].lower()
    if k in seen_names: dupe.append(it['name']); continue
    seen_names.add(k); it['id'] = it.get('iid') or slug(it['name']); keep.append(it)
ids_craft = {it['id'] for it in keep}
assert len(ids_craft) == len(keep), 'trùng id'
byname_all = dict(byname); byname_all.update({it['name'].lower(): it['id'] for it in keep})
report['trung_ten_bo'] = len(dupe); report['trung_ten_vi_du'] = dupe[:20]

def res(x):
    kind, v = x
    if kind == 'id': return v if (v in known or v in ids_craft) else None
    return byname_all.get(v.strip().lower())
for it in keep:
    recs = []
    for r in it['recs']:
        rr = [res(x) for x in r]
        if None in rr or it['id'] in rr or len(set(rr)) < len(rr): continue
        recs.append(rr)
    it['r'] = recs
report['unresolved_recipes'] = sum(len(it['recs']) - len(it['r']) for it in keep)

# reachability: item craft chỉ còn cách chế mà cả hai nguyên liệu tới được. Cơ sở = db.json + layer có công thức (tới được).
lay_ok = {n['id'] for n in db['nodes']}
for ch in [True]:
    pass
layer_rec = {n['id']: n['rec'] for n in layer}
ok = set(lay_ok)
for _ in range(80):
    ch = False
    for i, rs in layer_rec.items():
        if i not in ok and any(all(x in ok for x in r) for r in rs): ok.add(i); ch = True
    for it in keep:
        if it['id'] not in ok and any(all(x in ok for x in r) for r in it['r']): ok.add(it['id']); ch = True
    if not ch: break
for it in keep: it['r'] = [r for r in it['r'] if all(x in ok for x in r)] if it['id'] in ok else []
# 'ok' lặp lại sau khi bỏ cách chế không tới được: bỏ khóa trùng theo thứ tự
final = []; lost = 0
for it in keep:
    got = []
    for r in it['r']:
        k = mk(r)
        if k in taken: lost += 1; continue
        taken.add(k); got.append(r)
    it['r'] = got
    if got: final.append(it)
report['cach_che_bo_vi_trung_khoa'] = lost
report['item_bo_khong_co_cach_che'] = [it['name'] for it in keep if not it['r']][:30]
report['item_bo_khong_co_cach_che_n'] = sum(1 for it in keep if not it['r'])

# vòng lặp/tới được sau khi bỏ: kiểm lại; item mất cách chế thì bỏ tiếp (lặp tới ổn định)
for _ in range(20):
    fid = {it['id'] for it in final}
    ok2 = set(lay_ok)
    for _ in range(80):
        ch = False
        for i, rs in layer_rec.items():
            if i not in ok2 and any(all(x in ok2 for x in r) for r in rs): ok2.add(i); ch = True
        for it in final:
            if it['id'] not in ok2 and any(all(x in ok2 for x in r) for r in it['r']): ok2.add(it['id']); ch = True
        if not ch: break
    ch2 = False
    for it in final:
        keepr = [r for r in it['r'] if all(x in ok2 for x in r)]
        if len(keepr) != len(it['r']): it['r'] = keepr; ch2 = True
    nf = [it for it in final if it['r'] and it['id'] in ok2]
    if len(nf) != len(final): ch2 = True
    final = nf
    if not ch2: break
report['item_bo_khong_toi_duoc_sau_khoa'] = None

# era / ds
craft_era = {}; craft_ds = {}
def ing_era(x): return craft_era.get(x) or node_era[x]
for _ in range(80):
    ch = False
    for it in final:
        need = [max(eidx[ing_era(x)] if (x in craft_era or x in node_era) else 0 for x in r) for r in it['r']
                if all(x in craft_era or x in node_era for x in r)]
        if not need: continue
        e = ERAS[min(need)]
        if craft_era.get(it['id']) != e: craft_era[it['id']] = e; ch = True
    if not ch: break
for it in final:
    ds = []
    for r in it['r']:
        v = [craft_ds.get(x, node_ds.get(x)) for x in r]
        if all(a is not None for a in v): ds.append(max(v))
    craft_ds[it['id']] = max(ds) if ds else 0
# ds: lặp vài vòng cho phụ thuộc giữa item craft
for _ in range(10):
    for it in final:
        ds = []
        for r in it['r']:
            v = [craft_ds.get(x, node_ds.get(x)) for x in r]
            if all(a is not None for a in v): ds.append(max(v))
        if ds: craft_ds[it['id']] = max(ds)

nodes = []; art = {}
NO0 = 7001
for k, it in enumerate(final):
    nodes.append(dict(id=it['id'], no=NO0 + k, n=it['name'], era=craft_era.get(it['id'], 'origins'), cat='technology', date='Date not yet sourced',
                      ds=craft_ds[it['id']], rar='common',
                      l1='Craft item; description not yet sourced.', l2='Craft item; description not yet sourced.', l3='No source verified yet.',
                      ev='Not yet sourced', src=['source_required'], rec=it['r'], tags=['craft', it['type'] or 'craft', it['src']], vis='line_procedural',
                      caution='[Giả định] Item craft do Claude soạn (công thức, niên đại ước tính theo nguyên liệu, hình nét). CHƯA có nguồn chính thức, chưa qua Gemini/thẩm định.',
                      depth=None, need=0, uses=[]))
    if it['art']: art[it['id']] = it['art']
report.update(imported=len(nodes), with_art=len(art), recipes=sum(len(n['rec']) for n in nodes), no_art=[n['id'] for n in nodes if n['id'] not in art][:30])
json.dump(dict(schema='evo.craft_nodes/1', count=len(nodes), nodes=nodes), open(os.path.join(root, 'data/expansion/merge/craft_nodes.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(art, open(os.path.join(root, 'data/expansion/craft_art.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(report, open(os.path.join(root, 'data/expansion/merge/craft_import_report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in report.items() if not isinstance(v, list)}, ensure_ascii=False))
# chẩn đoán lý do bỏ (ghi vào report)
_why = {}
for it in keep:
    if it['r']: continue
    n_all = len(it['recs']); unres = sum(1 for r in it['recs'] if None in [res(x) for x in r])
    _why[it['name']] = f'{n_all} cách; {unres} không resolve tên'
report['ly_do_bo'] = _why
json.dump(report, open(os.path.join(root, 'data/expansion/merge/craft_import_report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
_det = {}
for it in keep:
    if it['r']: continue
    _det[it['name']] = [[(x[1] if x[0]=='n' else x[1]) + ('' if res(x) else ' ??') + ('' if (not res(x) or res(x) in ok) else ' (không tới được)') for x in r] + (['TAKEN'] if all(res(x) for x in r) and mk([res(x) for x in r]) in taken else []) for r in it['recs']]
report['chi_tiet_bo'] = _det
json.dump(report, open(os.path.join(root, 'data/expansion/merge/craft_import_report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
