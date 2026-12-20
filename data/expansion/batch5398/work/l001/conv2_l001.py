import json, sys, glob
out = {}
for f in sorted(glob.glob(sys.argv[1])):
    cur = None
    for line in open(f, encoding='utf-8'):
        line = line.rstrip('\n')
        if line.startswith('## '):
            cur = line[3:].strip(); out.setdefault(cur, {})
        elif line.startswith('REC: '):
            pairs = [p.strip().split('|') for p in line[5:].split(';')]
            out[cur]['rec'] = [[a.strip(), b.strip()] for a, b in pairs]
        elif line.startswith('SVG: '):
            out[cur]['svg'] = line[5:].strip()
json.dump({'items': out}, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
print('items', len(out))
