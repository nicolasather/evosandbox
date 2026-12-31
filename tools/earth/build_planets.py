"""Puts tools/earth/planets.txt into data/earth/planets.json: the past and the future of each planet. Run from the root of the repository:
python3 tools/earth/build_planets.py. The text file is the place to change words and dates."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); out = []; p = None
KEYS = {'melt', 'wet', 'haze', 'craters', 'lava', 'ice', 'ring', 'dim', 'swell'}; KINDS = {'birth', 'impact', 'lava', 'air', 'water', 'ice', 'moon', 'ring', 'storm', 'field', 'sun'}
for i, l in enumerate(open(os.path.join(HERE, 'planets.txt'), encoding='utf-8'), 1):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c = l.split('|'); k = c[0]; n = {'planet': 4, 'age': 7, 'event': 6, 'seen': 4, 'src': 2, 'fact': 2}.get(k)
    if n != len(c): sys.exit(f'planets.txt:{i}: {len(c)} columns instead of {n}: {l[:70]}')
    if k == 'planet': p = {'id': c[1], 'line': c[2], 'open': c[3], 'ages': [], 'events': [], 'seen': [], 'facts': [], 'src': ''}; out.append(p)
    elif k == 'age':
        look = {a: float(b) for a, b in (x.split('=') for x in c[6].split(',') if x)}; assert set(look) <= KEYS and all(0 <= v <= 1 for v in look.values()), l
        p['ages'].append({'at': float(c[1]), 'n': c[2], 't': c[3], 'air': c[4], 'temp': c[5], 'look': look})
    elif k == 'event':
        at = float(c[1]); assert c[2] in ('known', 'debated', 'forecast', 'guess') and c[3] in KINDS, l; assert (at > 0) == (c[2] in ('forecast', 'guess')) or (at > 0 and c[2] == 'debated'), l
        p['events'].append({'at': at, 's': c[2], 'k': c[3], 'n': c[4], 't': c[5]})
    elif k == 'seen': p['seen'].append({'y': int(c[1]), 'needs': [x for x in c[2].split(',') if x], 't': c[3]})
    elif k == 'fact': p['facts'].append(c[1])
    else: p['src'] = c[1]
for q in out:
    q['events'].sort(key=lambda e: e['at']); a = [x['at'] for x in q['ages']]; assert len({e['at'] for e in q['events']}) == len(q['events']), q['id']; assert a == sorted(a) and q['src'], q['id']
json.dump({'_note': 'Built by tools/earth/build_planets.py from tools/earth/planets.txt: change it there. at = millions of years from today, negative = ago.', 'planets': out}, open(os.path.join(ROOT, 'data/earth/planets.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({q['id']: (len(q['ages']), len(q['events']), len(q['seen'])) for q in out})
