"""Puts tools/earth/life.txt into data/earth/life.json: the tree of life of the Earth tab. Run from the root of the repository:
python3 tools/earth/build_life.py. The text file is the place to change words and dates."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); out = []; by = {}
MORE = ['home', 'eats', 'does', 'trick', 'role', 'drive']
for i, l in enumerate(open(os.path.join(HERE, 'life.txt'), encoding='utf-8'), 1):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c = [x.strip() for x in l.split('|')]
    if len(c) not in (10, 16): sys.exit(f'life.txt:{i}: {len(c)} columns, not 10 or 16: {l[:70]}')
    n = {'id': c[0], 'up': c[1] or None, 'n': c[2], 'from': float(c[3]), 'to': float(c[4]), 't': c[9]}
    if c[5]: n['shape'] = c[5]
    if c[6]: assert re.match(r'^[stlw][\d.]+$', c[6]), c[6]; n['s'] = [c[6][0], float(c[6][1:])]
    if c[7]: n['kg'] = float(c[7])
    if c[8]: n['items'] = c[8].split(',')
    if len(c) == 16:
        assert all(c[10:]), (i, c[0]); n.update(dict(zip(MORE, c[10:])))
    assert n['id'] not in by, n['id']; assert n['up'] is None or n['up'] in by, (i, n['up'])
    if n['up']: assert by[n['up']]['from'] >= n['from'], (n['id'], by[n['up']]['from'], n['from'])
    assert n['from'] > n['to'], n['id']; by[n['id']] = n; out.append(n)
json.dump({'_note': 'Built by tools/earth/build_life.py from tools/earth/life.txt: change it there. from, to = millions of years ago.', 'nodes': out}, open(os.path.join(ROOT, 'data/earth/life.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'branches,', sum('home' in n for n in out), 'animals to study')
