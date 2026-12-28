"""Puts the items of items.txt into the game: data/recipe-cards/new_items.json (the items), data/recipe-cards/made.json (their ways),
data/expansion/item_text.json (their two lines) and data/kardashev/items/shapes.json (their drawings, from draw.py).
Run from the root:  python3 tools/kardashev-items/build.py [--write] [tools/era-rule/work/play.json]
Without --write it only checks. The checks are those of tools/recipe-cards/rule.py; the list of errors is in README.md."""
import json, os, re, sys
sys.path.insert(0, 'tools/recipe-cards')
import rule
HERE = os.path.dirname(os.path.abspath(__file__)); write = '--write' in sys.argv
dump = next((a for a in sys.argv[1:] if not a.startswith('-')), 'tools/era-rule/work/play.json')
FIRST_NO, PRE = 442100, 'kd_'
load = lambda p: json.load(open(p, encoding='utf-8'))
def save(p, d, **k): open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':'), **k) + '\n')
one = lambda d: json.dumps(d, ensure_ascii=False, separators=(',', ':'))
def write_text(p, t): open(p, 'w', encoding='utf-8').write(t)
slug = lambda n: PRE + re.sub(r'[^a-z0-9]+', '_', n.lower().replace("'", '')).strip('_')

YEARS = {'dyson_sphere': 5118, 'kardashev_type_ii_civilization': 5118, 'kardashev_type_iii_civilization': 765118}  # the day of Type II and of Type III
nodes = [n for n in load(dump)['nodes'] if not n['id'].startswith(PRE)]
by_name = {}
for n in nodes: by_name.setdefault(n['n'].lower(), n)
year_of = {**{n['id']: n['ds'] for n in nodes}, **YEARS}; name_of = {n['id']: n['n'] for n in nodes}
taken = {}
for n in nodes:
    for r in n.get('rec') or []: taken.setdefault(tuple(sorted(r)), n['id'])
cards = load('data/recipe-cards/cards.json'); still, nature = dict(cards['everlasting']), set(cards['nature'])
errors, items, cur = [], [], None
for i, l in enumerate(open(os.path.join(HERE, 'items.txt'), encoding='utf-8'), 1):
    l = l.strip()
    if not l or l.startswith('#'): continue
    if l.startswith('='):
        cur['ways'] = [[x.strip() for x in w.split(':')[0].split('+')] for w in l[1:].split(';')]; continue
    c = [x.strip() for x in l.split('|')]
    if len(c) != 6: sys.exit(f'KD-01 line {i}: {len(c)} columns instead of 6')
    cur = {'name': c[0], 'year': int(c[1]), 'cat': c[2], 'kind': c[3], 'a': c[4], 'b': c[5], 'id': slug(c[0]), 'line': i, 'ways': []}; items.append(cur)
still_names = [x.strip() for l in open(os.path.join(HERE, 'still_used.txt'), encoding='utf-8') if not l.startswith('#') for x in l.split(',') if x.strip()]
mine = {x['name'].lower(): x for x in items}
def find(name):
    x = mine.get(name.lower())
    if x: return x['id'], x['year']
    n = by_name.get(name.lower()); return (n['id'], year_of[n['id']]) if n else None
for n in still_names:
    f = find(n)
    if f: still.setdefault(f[0], None)
    else: errors.append(f'KD-02 still_used.txt: no item "{n}"')
seen, made = {}, {}
def check(x, e, least=4):
    ways, old = [], {}
    for w in x['ways']:
        p = [find(q) for q in w]
        if None in p: e('KD-02 no item ' + ', '.join(q for q, f in zip(w, p) if not f)); continue
        if len(p) != 2 or p[0][0] == p[1][0] or x['id'] in (p[0][0], p[1][0]): e('KD-06 not a pair of two others: ' + ' + '.join(w)); continue
        bad = [q for q, (i, y) in zip(w, p) if not rule.piece_fits(x['id'], x['year'], i, y, still, nature)]
        if bad: e('KD-07 not of its time: ' + ', '.join(f'{q} ({find(q)[1]})' for q in bad)); continue
        if not rule.way_fits(x['id'], x['year'], p, still, nature): e('KD-08 only old things: ' + ' + '.join(w)); continue
        for i in rule.old_pieces(x['id'], x['year'], p, nature): old[i] = old.get(i, 0) + 1
        k = tuple(sorted(i for i, _ in p))
        if k in taken and taken[k] != x['id']: e(f"KD-09 {' + '.join(w)} already makes {name_of[taken[k]]}"); continue
        if k in seen: e(f"KD-09 {' + '.join(w)} already makes {seen[k]}"); continue
        seen[k] = x['name']; ways.append(list(k))
    for i, c in old.items():
        if c > rule.MOST_SAME_OLD: e(f'KD-10 {i} is in {c} ways')
    if len(ways) < least: e(f'KD-11 {len(ways)} good ways, {least} are needed')
    return ways
for x in items:
    e = lambda t: errors.append(f"{t} [{x['name']}, line {x['line']}]")
    if x['name'].lower() in by_name: e('KD-03 the name is taken')
    if x['kind'] not in 'FHI': e('KD-04 kind must be F, H or I')
    if len(x['a']) > 110 or len(x['b']) > 170: e(f"KD-05 text too long ({len(x['a'])}, {len(x['b'])})")
    made[x['id']] = check(x, e)
extra, texts = {}, {}
for l in open(os.path.join(HERE, 'extra_ways.txt'), encoding='utf-8'):
    if l.startswith('#') or '=' not in l: continue
    i, w = l.split('=', 1); i = i.strip(); w = [[q.strip() for q in y.split('+')] for y in w.split(';')]
    extra[i] = check({'id': i, 'name': i, 'year': year_of[i], 'ways': w}, lambda t: errors.append(f'{t} [extra_ways.txt, {i}]'), len(w))
for l in open(os.path.join(HERE, 'texts.txt'), encoding='utf-8'):
    c = [q.strip() for q in l.split('|')]
    if len(c) != 4 or l.startswith('#'): continue
    if c[0] not in year_of: errors.append(f'KD-02 texts.txt: no item {c[0]}')
    if len(c[2]) > 110 or len(c[3]) > 170: errors.append(f'KD-05 text too long: {c[0]}')
    texts[c[0]] = {'a': c[2], 'b': ('Prediction: ' if c[1] == 'P' else '') + c[3], 'k': 'pred' if c[1] == 'P' else 'desc'}
got = set(year_of); again = True
while again:
    again = False
    for i, ws in made.items():
        if i not in got and any(all(p in got for p in w) for w in ws): got.add(i); again = True
errors += [f'KD-12 cannot be reached: {i}' for i in made if i not in got]
print('\n'.join(errors)); print(len(items), 'items,', sum(map(len, made.values())), 'ways,', len(errors), 'errors')
if errors: sys.exit(1)
if write:
    import draw
    shapes = draw.shapes([x['name'] for x in items]); os.makedirs('data/kardashev/items', exist_ok=True); save('data/kardashev/items/shapes.json', {'shapes': shapes})
    era = lambda y: 'science' if y < 1945 else 'computing' if y < 1991 else 'network' if y < 2027 else 'simulation'
    f = load('data/recipe-cards/new_items.json'); rows = [r for r in f['items'] if not r[0].startswith(PRE)]
    f['items'] = rows + [[x['id'], FIRST_NO + k, x['name'], x['year'], x['cat'], era(x['year']), x['a'], [-1 - k, [], 0]] for k, x in enumerate(items)]; write_text('data/recipe-cards/new_items.json', '{"items":[\n' + ',\n'.join(map(one, f['items'])) + '\n]}\n')
    m = {k: v for k, v in load('data/recipe-cards/made.json').items() if not k.startswith(PRE)}; m.update(made); m.update(extra); write_text('data/recipe-cards/made.json', '{' + ',\n'.join(f'{one(k)}:{one(v)}' for k, v in m.items()) + '}\n')
    t = {k: v for k, v in load('data/expansion/item_text.json').items() if not k.startswith(PRE)}
    label = lambda x: '' if x['kind'] == 'F' else ('' if x['kind'] == 'I' else 'Hypothesis: ') if x['year'] < 2027 else 'Prediction: ' if x['kind'] == 'H' else 'Imagined: '
    for x in items: t[x['id']] = {'a': x['a'], 'b': label(x) + x['b'], 'k': 'pred' if x['kind'] == 'H' else 'desc'}
    t.update(texts); t = dict(sorted(t.items()))
    save('data/expansion/item_text.json', t)
    cards['everlasting'] = dict(sorted(still.items())); write_text('data/recipe-cards/cards.json', json.dumps(cards, ensure_ascii=False, indent=0))
    f = load('data/era/dates.json'); f['years'].update(YEARS); save('data/era/dates.json', f); print('written')
