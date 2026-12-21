"""Gộp item 5398 đã có công thức vào lớp mở rộng (không sửa data/db.json).

Đầu vào : data/expansion/batch5398/nodes_5398.json, work/out/out_lot_*.json
Đầu ra  : data/expansion/batch5398/layer_5398.json, art_5398.json
Chạy    : python3 tools/expansion5398/merge_layer.py
"""
import glob, json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B = os.path.join(ROOT, 'data', 'expansion', 'batch5398')
W = os.path.join(B, 'work')

def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)

def main():
    db = load(os.path.join(ROOT, 'data', 'db.json'))
    base_ids = {n['id'] for n in (db['nodes'] if isinstance(db, dict) else db)}
    layer3255 = load(os.path.join(ROOT, 'data', 'expansion', 'merge', 'layer.json'))['nodes']
    craft = load(os.path.join(ROOT, 'data', 'expansion', 'merge', 'craft_nodes.json'))['nodes']
    other_ids = base_ids | {n['id'] for n in layer3255} | {n['id'] for n in craft}

    nodes = {n['id']: n for n in load(os.path.join(B, 'nodes_5398.json'))['nodes']}
    out = {}
    for f in sorted(glob.glob(os.path.join(W, 'out', 'out_lot_*.json'))):
        for k, v in load(f)['items'].items():
            if k in out:
                sys.exit(f'FAIL AC1: id trùng giữa các lô: {k}')
            out[k] = v

    bad = [k for k in out if k not in nodes]
    if bad:
        sys.exit(f'FAIL: item có out nhưng không có node: {bad[:5]}')
    clash = [k for k in out if k in other_ids]
    if clash:
        sys.exit(f'FAIL AC1: trùng id với game: {clash[:5]}')

    # Loại item phụ thuộc BR (nguyên liệu br_*): BR chưa có công thức hợp lệ trong lớp này (5 tên không khớp id).
    dep_br = sorted(k for k in out if any(i.startswith('br_') for p in out[k]['rec'] for i in p))
    for k in dep_br:
        out.pop(k)
    with open(os.path.join(B, 'merge_report.json'), 'w', encoding='utf-8') as f:
        json.dump({'loai_phu_thuoc_br': dep_br, 'so_luong': len(dep_br)}, f, ensure_ascii=False, indent=1)

    batch_ids = set(out)
    pool_ok = other_ids | batch_ids
    missing = sorted({i for v in out.values() for pair in v['rec'] for i in pair} - pool_ok)
    if missing:
        sys.exit(f'FAIL AC2: nguyên liệu không tồn tại: {missing[:10]}')

    layer_nodes = []
    art = {}
    for k in sorted(out):
        n = dict(nodes[k])
        n['rec'] = [list(p) for p in out[k]['rec']]
        n['vis'] = 'line_procedural'
        n['recipe_state'] = 'authored'
        layer_nodes.append(n)
        svg = out[k]['svg']
        if len(svg) < 600:
            sys.exit(f'FAIL AC4: svg quá ngắn: {k}')
        art[k] = svg

    layer = {'schema': 'evo.layer5398/1', 'count': len(layer_nodes),
             'recipe_state': {n['id']: 'authored' for n in layer_nodes},
             'nodes': layer_nodes}
    with open(os.path.join(B, 'layer_5398.json'), 'w', encoding='utf-8') as f:
        json.dump(layer, f, ensure_ascii=False)
    with open(os.path.join(B, 'art_5398.json'), 'w', encoding='utf-8') as f:
        json.dump(art, f, ensure_ascii=False)
    print(f'OK: {len(layer_nodes)} node, {len(art)} svg, ghi layer_5398.json và art_5398.json')

if __name__ == '__main__':
    main()
