"""Puts tools/news/*.txt together into data/news/chronicle.json, and adds what the Earth tab already knows: the events of nature
(tools/earth/events.txt) and the last of each kind of animal (data/earth/story.json, world.json). Run from the root of the repository:
python3 tools/news/build.py. The text files are the place to change words and dates."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
TOPICS = {'people', 'climate', 'disaster', 'animal', 'science', 'tech'}; SURE = {'known', 'debated', 'forecast', 'guess'}
FIRST, TODAY = -3300000, 2025
def rows(path, n):
    out = []
    for i, l in enumerate(open(path, encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if not l or l.startswith('#'): continue
        c = [x.strip() for x in l.split('|')]
        if len(c) != n: sys.exit(f'{path}:{i}: {len(c)} columns instead of {n}: {l[:80]}')
        out.append(c)
    return out
def at(s):
    a, b = (float(x) for x in s.split(',')); assert -90 <= a <= 90 and -180 <= b <= 180, s; return [a, b]
ids = lambda s: [x for x in s.split(',') if x]
def entry(y, topic, sure, where, p, needs, items, t, d):
    assert topic in TOPICS and sure in SURE, (topic, sure); assert t and d and '|' not in t + d
    assert y <= TODAY or sure in ('forecast', 'guess'), (y, t); assert y > TODAY or sure in ('known', 'debated'), (y, t)
    assert sure != 'guess' or t.startswith('A guess'), t
    e = {'y': y, 'k': topic, 's': sure, 'at': where, 'p': p, 't': t, 'd': d}
    if needs: e['needs'] = needs
    if items: e['items'] = items
    return e
out = [entry(int(y), k, s, wh, at(p), ids(n), ids(i), t, d) for f in ('chronicle.txt', 'minor.txt') for y, k, s, wh, p, n, i, t, d in rows(os.path.join(HERE, f), 9)]
# nature: the events of the Earth tab. What the news already tells in its own words is left out.
# where the first sentence of an event does not make a headline
HEAD = {1257: 'Somewhere in the tropics a volcano explodes, and nobody writes down where.', 2011: 'The sea off Japan rises in a wave of up to forty metres.', 79: 'A pine tree of smoke stands over the bay of Naples. By next morning Pompeii is gone.',
        1556: 'The deadliest earthquake in the books strikes the caves of Shaanxi.', 1755: "On All Saints' Day the churches of Lisbon are full when the ground begins to shake.", 536: 'For eighteen months the Sun gives light like the Moon.', 1859: 'A storm on the Sun reaches the Earth. Telegraphs give off sparks.',
        1960: 'Chile has the strongest earthquake ever measured: magnitude 9.5.', 1906: 'San Francisco shakes, and then it burns.', 232: 'New Zealand has one of the most violent eruptions of the last five thousand years.', 2061: "Halley's comet is back for the third time in 151 years."}
KIND = {'freeze': 'climate', 'drought': 'climate', 'storm': 'climate', 'field': 'science'}
for y, n, k, pl, p, z, f, t, m in rows(os.path.join(ROOT, 'tools/earth/events.txt'), 9):
    y = int(y)
    if y < FIRST or (k == 'eruption' and y == 1815): continue
    guess = t.startswith('A guess'); first, _, rest = t.partition('. '); topic = KIND.get(k, 'disaster')
    head = t if guess else f"{n}. {first}{'.' if rest else ''}"
    if n.lower() in first.lower(): head = first + ('.' if rest else '')
    if guess: body = first[8:].strip(' ,:'); head = f"A guess: {n[0].lower() + n[1:] if n.split()[0] in ('The', 'A', 'An') else n}. {body[0].upper() + body[1:]}{'.' if rest else ''}"
    if y in HEAD: head = HEAD[y]; rest = t if y != 2061 else rest
    d = ' '.join(x for x in [rest, m] if x)
    out.append(entry(y, topic, 'guess' if guess else ('forecast' if y > TODAY else 'known'), pl, at(p), [], [], head, d))
# ice ages: the stages that the mud of the sea floor has kept (L. Lisiecki and M. Raymo, 2005): beginnings in thousands of years ago, odd = warm, even = cold
STAGE = {1: 14, 2: 29, 3: 57, 4: 71, 5: 130, 6: 191, 7: 243, 8: 300, 9: 337, 10: 374, 11: 424, 12: 478, 13: 533, 14: 563, 15: 621, 16: 676, 17: 712, 18: 761, 19: 790, 20: 814, 21: 866, 22: 900, 23: 917, 24: 936, 25: 959, 26: 970, 27: 982, 28: 1014, 29: 1031, 30: 1062, 31: 1081, 32: 1104, 33: 1114, 34: 1141, 35: 1190, 36: 1215, 37: 1244, 38: 1264, 39: 1286, 40: 1304, 41: 1320, 42: 1344, 43: 1362, 44: 1383, 45: 1405, 46: 1424, 47: 1452, 48: 1469, 49: 1492, 50: 1510, 51: 1530, 52: 1547, 53: 1570, 54: 1585, 55: 1608, 56: 1628, 57: 1642, 58: 1670, 59: 1697, 60: 1715, 61: 1743}
WARM = ['The ice draws back. Trees follow it north, a few hundred metres a year.', 'It turns mild. Forest closes over the plains of Europe.', 'The rain comes back to North Africa, and the lakes in the Sahara fill up.', 'The sea rises over the lowlands, and islands lose their bridges.', 'Hippos and elephants wander north again.', 'The long winter lets go. Rivers run high with meltwater.', 'Oak and hazel are back where there was tundra.', 'The monsoon is strong. Asia and Africa turn green.']
COLD = ['It is getting colder. Snow in the north lies through the summer.', 'The sea falls, and one can walk to places that were islands.', 'The forests shrink. Reindeer graze where oaks stood.', 'Deserts grow at both ends of Africa, and its people draw apart.', 'Glaciers creep down from the mountains into the valleys.', 'Dust blows over Asia and settles as yellow earth, metres thick.', 'The rainforest of Africa breaks up into islands, with grass between them.', 'Winter wins again. Those who can, move south.']
near = lambda y: any(abs(e['y'] - y) < 6000 and e['k'] == 'climate' for e in out)
for i in sorted(STAGE):
    y = -STAGE[i] * 1000
    if i < 6 or near(y) or (i > 21 and i % 4 > 1): continue
    long = STAGE[i] - STAGE[i - 1]; warm = i % 2 == 1; L = WARM if warm else COLD; WARM_AT = [(60, 100), (52, 10), (23, 10), (10, 110), (51, -1), (55, 60), (50, 15), (20, 80)]; COLD_AT = [(65, -90), (5, 110), (48, 5), (22, 20), (46, 8), (37, 109), (0, 22), (45, 60)]
    out.append(entry(y, 'climate', 'known', 'The whole Earth', list(map(float, (WARM_AT if warm else COLD_AT)[(i // 2) % 8])), [], [], L[(i // 2) % 8], f"Stage {i} on the count of the sea floor: {'warm' if warm else 'cold'}, for about {long:,} thousand years. Tiny shells in the mud keep the record.".replace(' thousand years', ',000 years')))
# animals: one of each kind while it lives, in the middle of its time, and the last of it

story = json.load(open(os.path.join(ROOT, 'data/earth/story.json'), encoding='utf-8')); world = json.load(open(os.path.join(ROOT, 'data/earth/world.json'), encoding='utf-8'))
zoo = world['zoo']; LAST = ['The last {n} is gone.', '{n}: nobody will see one again.', 'There are no more of them: {n}.', 'A kind of animal ends: {n}.']
END = re.compile(r'\b(last|gone|died|killed|finished|survived|took|protection|zoo|museums?|shot|found|find|nobody|drowned|Darwin|Columbus|announced|dam|hats|hotels?|Then came|Jeeps|when the|brought them|sank into|turned up|Hunters|people|Rome|Nineveh|Egyptians|the reason|today|basketball|rising|fingernails|all it had|plans|green Sahara|outlived)\b', re.I) # words that tell the end of a kind: not while it lives
for i, a in enumerate([*story['animals'], *world['animals']]):
    if a['gone'] < FIRST or a['gone'] > TODAY: continue
    p = a.get('p') or zoo[a['n']]['p']; n = a['n']
    first, _, rest = a['t'].partition('. '); mid = int(a['from'] + (a['gone'] - a['from']) * (0.3 + 0.1 * (i % 5))); mid = max(mid, FIRST + 20000 * (i % 9 + 1)); mid = int(round(mid, -4 if mid < -100000 else -2 if mid < -5000 else -1))
    end = END.search(first); more = '' if END.search(rest) else rest
    if mid < a['gone'] - 100 and not end: b = entry(mid, 'animal', 'known', a['where'], p, [], [], f"{n}. {first}{'.' if rest else ''}", f"Home: {a['where']}.{' ' + more if more else ''}"); b['beast'] = n; out.append(b)
    e = entry(a['gone'], 'animal', 'debated' if a['gone'] < -11000 else 'known', a['where'], p, [], [], LAST[i % 4].format(n=n), f"{a['where']}. {a['t']}"); e['beast'] = n; out.append(e)
out.sort(key=lambda e: e['y'])
seen = {}
for e in out:
    base = f"{e['k'][0]}{e['y']}"; seen[base] = seen.get(base, 0) + 1; e['id'] = base if seen[base] == 1 else f'{base}.{seen[base]}'
states = []
for n, a, b, wh, p, i, w, end in rows(os.path.join(HERE, 'states.txt'), 8):
    a, b = int(a), int(b); assert a < b and w and (end or b == 9999), n; assert not re.search(r'\s$', n)
    states.append({'n': n, 'from': a, 'to': b, 'at': wh, 'p': at(p), 'items': ids(i), 't': w, **({'end': end} if end else {})})
states.sort(key=lambda s: s['from'])
json.dump({'_note': 'Built by tools/news/build.py from tools/news/*.txt, tools/earth/events.txt and the animals of the Earth tab: change it there. y = year (negative: BCE), k = topic, s = how sure, p = place, needs = things the player must hold, items = things it speaks about.', 'news': out, 'states': states},
          open(os.path.join(ROOT, 'data/news/chronicle.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(len(out), Counter(e['k'] for e in out), Counter(e['s'] for e in out), len(states))
