#!/usr/bin/env python3
"""Ghép file nhóm viết tay (g*.txt) thành JSON đúng đặc tả. Không sinh cặp/hình.
Dùng:
  build.py group <gNN.txt>            -> ghi l019/sub_<gNN>_out.json + sub_<gNN>_lot.json, rồi chạy check_lot2 cho nhóm
  build.py merge <g01.txt> ...        -> ghi out/out_lot_019.json (toàn lô) từ mọi nhóm
Định dạng file nhóm:  @@ <id> / R: a,b | c,d | e,f | g,h / S: <svg>
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
LOT = json.load(open(os.path.join(WORK, 'lots', 'lot_019.json'), encoding='utf-8'))
LOT_IDS = [x['id'] for x in LOT]


def parse(path):
    items, cur = {}, None
    for raw in open(path, encoding='utf-8').read().splitlines():
        line = raw.strip()
        if not line:
            continue
        if line.startswith('@@'):
            cur = line[2:].strip()
            items[cur] = {'rec': [], 'svg': ''}
        elif line.startswith('R:'):
            pairs = [p.strip() for p in line[2:].split('|') if p.strip()]
            items[cur]['rec'] = [[t.strip() for t in p.split(',')] for p in pairs]
        elif line.startswith('S:'):
            items[cur]['svg'] = line[2:].strip()
        else:
            raise SystemExit(f'Dòng không hợp lệ trong {path}: {line[:60]}')
    return items


def run_check(out_path, lot_path):
    r = subprocess.run([sys.executable, os.path.join(WORK, 'check_lot2.py'), out_path, lot_path],
                       capture_output=True, text=True, cwd=WORK)
    return r.stdout + r.stderr


if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'group':
        src = sys.argv[2]
        name = os.path.splitext(os.path.basename(src))[0]
        items = parse(src)
        out_p = os.path.join(HERE, f'sub_{name}_out.json')
        lot_p = os.path.join(HERE, f'sub_{name}_lot.json')
        json.dump({'items': items}, open(out_p, 'w', encoding='utf-8'), ensure_ascii=False)
        json.dump([x for x in LOT if x['id'] in items], open(lot_p, 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'{name}: {len(items)} item')
        print(run_check(out_p, lot_p))
    elif mode == 'merge':
        items = {}
        for src in sys.argv[2:]:
            items.update(parse(src))
        missing = [i for i in LOT_IDS if i not in items]
        extra = [i for i in items if i not in LOT_IDS]
        print('đã có:', len(items), '| thiếu:', len(missing), '| thừa:', len(extra))
        json.dump({'items': items}, open(os.path.join(WORK, 'out', 'out_lot_019.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False)
        print('ghi out/out_lot_019.json')
