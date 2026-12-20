#!/usr/bin/env python3
"""Kiểm một lô (công thức + hình). Dùng: check_lot2.py <out.json> <lot.json> [--fix-list]
out.json = {"items": {id: {"rec": [[a,b] x4], "svg": "<g data-z=...>...</g>"}}}
Trả về số lỗi; 0 là đạt. Mỗi lỗi có id để agent sửa đúng chỗ."""
import json, sys, os, re
import xml.etree.ElementTree as ET
W = os.path.dirname(os.path.abspath(__file__))
out = json.load(open(sys.argv[1], encoding='utf-8'))['items']
lot = json.load(open(sys.argv[2], encoding='utf-8'))
pool = {}
for line in open(os.path.join(W, 'pool.tsv'), encoding='utf-8').read().splitlines()[1:]:
    i, n, ds = line.split('\t'); pool[i] = int(ds)
taken = set(json.load(open(os.path.join(W, 'taken_pairs.json'))))
glob_owner = json.load(open(os.path.join(W, 'global_owner.json'))) if os.path.exists(os.path.join(W, 'global_owner.json')) else {}
lot_ids = {x['id']: x for x in lot}
errs = []
lot_seen = {}
SHAPES = ('path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect')
ALLOWED_ATTR = {'d','cx','cy','r','rx','ry','x','y','x1','y1','x2','y2','width','height','points',
                'opacity','stroke-width','stroke','fill','stroke-linecap','stroke-linejoin','transform','data-z'}
for x in lot:
    iid = x['id']; r = out.get(iid)
    if not r: errs.append(f"{iid}: thiếu mục"); continue
    # --- công thức ---
    rs = r.get('rec', [])
    if len(rs) != 4: errs.append(f"{iid}: rec có {len(rs)} cách, cần 4")
    local = set()
    for a, b in rs:
        k = '|'.join(sorted((a, b)))
        if a == b or a == iid or b == iid: errs.append(f"{iid}: cặp không hợp lệ ({a},{b})")
        if a not in pool or b not in pool: errs.append(f"{iid}: nguyên liệu ngoài pool ({a},{b})")
        elif pool[a] > x['ds'] or pool[b] > x['ds']: errs.append(f"{iid}: nguyên liệu muộn hơn item ({a},{b})")
        if k in taken: errs.append(f"{iid}: cặp {k} đã có công thức gốc")
        if k in local: errs.append(f"{iid}: cặp {k} lặp trong item")
        local.add(k)
        if k in glob_owner and glob_owner[k] not in ('GAME', iid): errs.append(f"{iid}: cặp {k} đã thuộc item {glob_owner[k]} (toàn game)")
        if k in lot_seen and lot_seen[k] != iid: errs.append(f"{iid}: cặp {k} trùng với item {lot_seen[k]} trong cùng lô")
        lot_seen.setdefault(k, iid)
    # --- hình: đúng ngữ pháp game (D18) ---
    svg = r.get('svg', '')
    if len(svg) < 600: errs.append(f"{iid}: hình quá ngắn ({len(svg)} ký tự, cần ≥600: thêm chi tiết)")
    if not svg.startswith('<g data-z='): errs.append(f"{iid}: svg phải bắt đầu bằng <g data-z=...>")
    if re.search(r'#[0-9a-fA-F]{3,6}|rgb\(|hsl\(|url\(|<image|<text|style=', svg): errs.append(f"{iid}: có màu/ảnh/chữ, vi phạm D18")
    fills = set(re.findall(r'fill="([^"]*)"', svg)) - {'currentColor', 'none'}
    if fills: errs.append(f"{iid}: fill không hợp lệ {fills}")
    strokes = set(re.findall(r'stroke="([^"]*)"', svg)) - {'currentColor', 'none'}
    if strokes: errs.append(f"{iid}: stroke không hợp lệ {strokes}")
    try:
        root = ET.fromstring('<root xmlns="http://www.w3.org/2000/svg">' + svg + '</root>')
    except ET.ParseError as e:
        errs.append(f"{iid}: svg lỗi cú pháp ({e})"); continue
    zs = [g.get('data-z') for g in root if g.tag.endswith('g')]
    if not zs or any(z is None for z in zs): errs.append(f"{iid}: mọi nhóm phải có data-z")
    shapes = [e for e in root.iter() if e.tag.split('}')[-1] in SHAPES]
    if len(shapes) < 8: errs.append(f"{iid}: chỉ {len(shapes)} hình, cần ≥8 nét (thêm chi tiết)")
    for e in shapes:
        for at in e.attrib:
            if at not in ALLOWED_ATTR: errs.append(f"{iid}: thuộc tính lạ '{at}'"); break
    # toạ độ trong hộp 0–100 (dung sai 2 đơn vị)
    nums = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', ' '.join(e.get('d','') for e in shapes))]
    if nums and (min(nums) < -2 or max(nums) > 102): errs.append(f"{iid}: toạ độ ngoài hộp 100x100")
print(f"lỗi: {len(errs)}")
for e in errs[:60]: print(' -', e)
