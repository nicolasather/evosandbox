#!/usr/bin/env python3
"""Dựng lớp node cho bundle v4 (5.398 item mới + 47 tiền thân).
Dùng: build_nodes.py <repo-root> <thư-mục-chứa-CSV-bundle>
Đọc : 03_new_items_5398_full_card.csv, 02_bridge_precursors_47.csv (CSV đọc từ bundle)
Ghi : data/expansion/batch5398/nodes_5398.json (node theo schema evo.layer/1, rec để trống, chờ tác giả công thức)
      data/expansion/batch5398/art_prompts.json (prompt 2D/3D của bundle, chưa vẽ)
      data/expansion/batch5398/bundle_recipes_draft.json (công thức gốc của bundle, CHƯA nạp: bị trùng cặp)
      data/expansion/batch5398/validation.json (kết quả kiểm)
Không sửa file cũ. Mô tả lấy từ bundle (anh Tuấn duyệt 20/12/2026, ghi đè D3).
Niên đại của bundle không có nguồn: caution ghi [Ước tính]. Item có năm > 2026: caution ghi [Giả định] dự đoán tương lai."""
import csv, json, os, re, sys, collections

root = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else '.'
src = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else '.'
OUT = os.path.join(root, 'data/expansion/batch5398')
os.makedirs(OUT, exist_ok=True)

def read(name):
    with open(os.path.join(src, name), encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))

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

# Rarity: repo chỉ có common/uncommon/rare/hidden. EPIC và LEGENDARY gộp vào rare, giữ nguyên ở rar_src.
RAR = {'COMMON': 'common', 'UNCOMMON': 'uncommon', 'RARE': 'rare', 'EPIC': 'rare', 'LEGENDARY': 'rare'}
RECIPE_RE = re.compile(r'^(.+?)\s*\+\s*(.+?)\s*→\s*(.+)$')

main = read('03_new_items_5398_full_card.csv')
bridge = read('02_bridge_precursors_47.csv')

nodes, prompts, draft = [], {}, {}
name2id = {}
for r in main + bridge:
    name2id.setdefault(r['Tên item'].lower(), r['ID'])

def base_no(card):
    m = re.search(r'(\d+)', card)
    return int(m.group(1)) if m else None

next_no = 13838  # sau 13.837 (số thẻ cuối của bundle chính)
for group, rows in (('main', main), ('bridge', bridge)):
    for r in rows:
        yr = int(r['Niên đại (năm; âm = TCN)'])
        future = yr > 2026
        no = base_no(r['Card No.']) if group == 'main' else None
        if group == 'bridge':
            no = next_no; next_no += 1
        cav = []
        cav.append('[Ước tính] niên đại của bundle, chưa có nguồn chính thức')
        if future:
            cav.append('[Giả định] dự đoán tương lai (năm > 2026), không có nguồn kiểm chứng')
        if group == 'bridge':
            cav.append('tiền thân (bridge) của bundle v4')
        tags = [r['Era Header'], r['Family Badge'], r['Nguồn']]
        node = {
            'id': r['ID'], 'no': no, 'n': r['Tên item'],
            'era': era_by_year(yr), 'cat': r['Loại'],
            'date': r['Ngày ghi trong game'], 'ds': yr,
            'rar': RAR[r['Rarity']], 'rar_src': r['Rarity'],
            'l1': r['DISCOVERY'], 'l2': r["WHAT IT'S LIKE"], 'l3': r['WHY IT MATTERS'],
            'props': r['Properties'],
            'vis': 'line_procedural', 'src': ['source_required'], 'ev': 'Not yet sourced',
            'rec': [], 'recipe_state': 'pending_authoring',
            'tags': tags, 'future': future, 'group': group,
            'caution': '; '.join(cav),
        }
        nodes.append(node)
        prompts[r['ID']] = {'2d': r['2D Blueprint/Wireframe Image Desc'], '3d': r['3D Model Desc']}
        recs = []
        for line in r['Công thức (mỗi dòng một cách: A + B → kết quả)'].split('\n'):
            m = RECIPE_RE.match(line.strip())
            if m: recs.append([m.group(1).strip(), m.group(2).strip()])
        draft[r['ID']] = recs

# Kiểm tra
ids = [n['id'] for n in nodes]; names = [n['n'] for n in nodes]
existing = set()
for p in ('data/db.json',):
    with open(os.path.join(root, p), encoding='utf-8') as f: existing |= {x['id'] for x in json.load(f)['nodes']}
with open(os.path.join(root, 'data/expansion/merge/layer.json'), encoding='utf-8') as f: existing |= {x['id'] for x in json.load(f)['nodes']}
with open(os.path.join(root, 'data/expansion/merge/craft_nodes.json'), encoding='utf-8') as f: existing |= {x['id'] for x in json.load(f)['nodes']}
checks = {
    'so_node': len(nodes),
    'trung_id_trong_batch': len(ids) - len(set(ids)),
    'trung_ten_trong_batch': len(names) - len(set(names)),
    'trung_id_voi_8439': len(set(ids) & existing),
    'so_rarity_bi_gop': sum(1 for n in nodes if n['rar_src'] in ('EPIC', 'LEGENDARY')),
    'so_tuong_lai': sum(1 for n in nodes if n['future']),
    'so_chua_co_cong_thuc_hop_le': sum(1 for n in nodes if not n['rec']),
    'so_co_prompt_2d': sum(1 for i in ids if prompts[i]['2d'].strip()),
    'so_co_prompt_3d': sum(1 for i in ids if prompts[i]['3d'].strip()),
    'so_co_mo_ta_day_du': sum(1 for n in nodes if n['l1'].strip() and n['l2'].strip() and n['l3'].strip()),
    'so_dong_cong_thuc_draft': sum(len(v) for v in draft.values()),
}
assert checks['trung_id_trong_batch'] == 0 and checks['trung_ten_trong_batch'] == 0 and checks['trung_id_voi_8439'] == 0, checks

def dump(name, obj):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)

dump('nodes_5398.json', {'schema': 'evo.batch5398/1', 'count': len(nodes), 'nodes': nodes})
dump('art_prompts.json', prompts)
dump('bundle_recipes_draft.json', {'schema': 'evo.bundle_draft/1', 'note': 'Công thức gốc của bundle. Chưa nạp: 75 cặp dùng chung, bị trùng với game.', 'items': draft})
dump('validation.json', checks)
print(json.dumps(checks, ensure_ascii=False, indent=1))
