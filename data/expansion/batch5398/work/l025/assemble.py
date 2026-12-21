#!/usr/bin/env python3
# Đóng gói: đọc grp_*.txt (do agent viết tay) -> items JSON; kiểm nhanh cặp (pool ds, taken, global owner, trùng trong lô)
import json, glob, os, sys
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
L = os.path.join(W, 'l025')
lot = json.load(open(os.path.join(W, 'lots/lot_025.json')))
ds = {x['id']: x['ds'] for x in lot}
pool = {}
for line in open(os.path.join(W, 'pool.tsv'), encoding='utf-8').read().splitlines()[1:]:
    i, n, d = line.split('\t'); pool[i] = int(d)
taken = set(json.load(open(os.path.join(W, 'taken_pairs.json'))))
gown = json.load(open(os.path.join(W, 'global_owner.json')))
items = {}
for f in sorted(glob.glob(os.path.join(L, 'grp_*.txt'))):
    cur = None
    for line in open(f, encoding='utf-8').read().splitlines():
        if line.startswith('=== '):
            cur = line[4:].strip(); items[cur] = {'rec': [], 'svg': ''}
        elif line.startswith('REC: '):
            for p in line[5:].split('|'):
                a, b = [s.strip() for s in p.split(',')]
                items[cur]['rec'].append([a, b])
        elif line.startswith('SVG: '):
            items[cur]['svg'] = line[5:].strip()
# kiểm nhanh
seen = {}
for iid, v in items.items():
    if iid not in ds: print('ID LẠ', iid); continue
    for a, b in v['rec']:
        k = '|'.join(sorted((a, b)))
        bad = []
        if a not in pool or b not in pool: bad.append('ngoài pool')
        elif max(pool[a], pool[b]) > ds[iid]: bad.append('muộn hơn item')
        if k in taken: bad.append('taken')
        if k in gown and gown[k] not in ('GAME', iid): bad.append('thuộc ' + gown[k])
        if k in seen and seen[k] != iid: bad.append('trùng lô với ' + seen[k])
        seen.setdefault(k, iid)
        if bad: print(iid, k, bad)
    if len(v['rec']) != 4: print(iid, 'số cặp', len(v['rec']))
print('đã đọc', len(items), 'item')
if '--write' in sys.argv:
    os.makedirs(os.path.join(W, 'out'), exist_ok=True)
    json.dump({'items': items}, open(os.path.join(W, 'out/out_lot_025.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('đã ghi out/out_lot_025.json (kiểm tra đầy đủ sau khi xong)')
# kiểm hình (cùng tiêu chí check_lot2.py)
import re
import xml.etree.ElementTree as ET
SH=('path','circle','ellipse','line','polyline','polygon','rect')
AL={'d','cx','cy','r','rx','ry','x','y','x1','y1','x2','y2','width','height','points','opacity','stroke-width','stroke','fill','stroke-linecap','stroke-linejoin','transform','data-z'}
for iid,v in items.items():
    s=v['svg']; e=[]
    if len(s)<600: e.append(f'ngắn {len(s)}')
    if not s.startswith('<g data-z='): e.append('đầu svg')
    if re.search(r'#[0-9a-fA-F]{3,6}|rgb\(|hsl\(|url\(|<image|<text|style=',s): e.append('màu/ảnh/chữ')
    if set(re.findall(r'fill="([^"]*)"',s))-{'currentColor','none'}: e.append('fill lạ')
    if set(re.findall(r'stroke="([^"]*)"',s))-{'currentColor','none'}: e.append('stroke lạ')
    try:
        root=ET.fromstring('<root xmlns="http://www.w3.org/2000/svg">'+s+'</root>')
    except ET.ParseError as x:
        e.append(f'cú pháp {x}'); root=None
    if root is not None:
        sh=[t for t in root.iter() if t.tag.split('}')[-1] in SH]
        if len(sh)<8: e.append(f'{len(sh)} hình')
        if any(g.get('data-z') is None for g in root if g.tag.endswith('g')): e.append('thiếu data-z')
        for t in sh:
            if set(t.attrib)-AL: e.append('thuộc tính lạ '+str(set(t.attrib)-AL)); break
        nums=[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',' '.join(t.get('d','') for t in sh))]
        if nums and (min(nums)<-2 or max(nums)>102): e.append('ngoài hộp')
    if e: print('HÌNH', iid, e)
