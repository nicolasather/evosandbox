"""Nối thêm một lô đã kiểm (out_lot_NNN.json) vào lớp 5398 mà KHÔNG ghi đè các item đã có.

Đầu vào : data/expansion/batch5398/work/out/out_lot_NNN.json (đã qua check_lot2.py, lỗi 0)
Đầu ra  : data/expansion/batch5398/layer_5398.json, art_5398.json (sao lưu trước vào *.bak.json)
Chạy    : python3 tools/expansion5398/append_lot.py NNN
"""
import json, os, shutil, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B = os.path.join(ROOT, 'data', 'expansion', 'batch5398')

def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)

def main(lot):
    out = load(os.path.join(B, 'work', 'out', f'out_lot_{lot}.json'))['items']
    nodes = {n['id']: n for n in load(os.path.join(B, 'nodes_5398.json'))['nodes']}
    layer_p = os.path.join(B, 'layer_5398.json')
    art_p = os.path.join(B, 'art_5398.json')
    layer = load(layer_p)
    art = load(art_p)
    have = {n['id'] for n in layer['nodes']}
    dup = [k for k in out if k in have or k in art]
    if dup:
        sys.exit(f'FAIL: id đã có trong lớp 5398: {dup[:5]}')
    for p in (layer_p, art_p):
        shutil.copy(p, p.replace('.json', '.bak.json'))
    for k in sorted(out):
        if k not in nodes:
            sys.exit(f'FAIL: {k} không có trong nodes_5398.json')
        n = dict(nodes[k])
        n['rec'] = [list(p) for p in out[k]['rec']]
        n['vis'] = 'line_procedural'
        n['recipe_state'] = 'authored'
        layer['nodes'].append(n)
        layer['recipe_state'][k] = 'authored'
        art[k] = out[k]['svg']
    layer['count'] = len(layer['nodes'])
    with open(layer_p, 'w', encoding='utf-8') as f:
        json.dump(layer, f, ensure_ascii=False)
    with open(art_p, 'w', encoding='utf-8') as f:
        json.dump(art, f, ensure_ascii=False)
    print(f'OK: thêm {len(out)} item lô {lot}; tổng lớp = {layer["count"]}')

if __name__ == '__main__':
    main(sys.argv[1])
