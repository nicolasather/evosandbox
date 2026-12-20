import json, glob, os, sys
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
items = {}
for f in sorted(glob.glob(os.path.join(W, 'parts_007', 'g*.txt'))):
    cur = None
    for line in open(f, encoding='utf-8'):
        line = line.rstrip('\n')
        if line.startswith('## '):
            cur = line[3:].strip(); items.setdefault(cur, {'rec': [], 'svg': ''})
        elif line.startswith('REC: '):
            pairs = [p.strip().split('|') for p in line[5:].split(';')]
            items[cur]['rec'] = [[a.strip(), b.strip()] for a, b in pairs]
        elif line.startswith('SVG: '):
            items[cur]['svg'] = line[5:].strip().replace("'", '"')
os.makedirs(os.path.join(W, 'out'), exist_ok=True)
json.dump({'items': items}, open(os.path.join(W, 'out', 'out_lot_007.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('items merged:', len(items))
