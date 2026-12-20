# Đóng gói: đọc các file phần (tự viết tay), ghép thành out/out_lot_004.json. Không sinh nội dung.
import json, glob, os
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
items = {}
for f in sorted(glob.glob(os.path.join(W, 'parts', 'g*.txt'))):
    cur = None
    for line in open(f, encoding='utf-8').read().splitlines():
        if line.startswith('=== '):
            cur = line[4:].strip(); items[cur] = {'rec': [], 'svg': ''}
        elif line.startswith('REC: '):
            pairs = [p.strip().split('+') for p in line[5:].split(',') if p.strip()]
            items[cur]['rec'] = [[a.strip(), b.strip()] for a, b in pairs]
        elif line.startswith('SVG: '):
            items[cur]['svg'] = line[5:].strip()
json.dump({'items': items}, open(os.path.join(W, 'out', 'out_lot_004.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('packed', len(items))
