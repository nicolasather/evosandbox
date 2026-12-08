"""Add a stroke-only drawing (data/art.json) and an atlas entry for every node of a published batch."""
import json, hashlib, sys
batch = sys.argv[1]
nodes = json.load(open(f'data/nodes/v3_{batch}.json'))
art = open('data/art.json').read().rstrip(); at = open('data/minimumpath/atlas.v1.json').read()
have = json.loads(art); seen = set(have.values())
def H(i, k): return int(hashlib.sha256(f'{i}:{k}'.encode()).hexdigest()[:8], 16)
def r(i, k, a, b): return a + H(i, k) % (b - a + 1)
def draw(n):
    i = n['id']; a = n.get('visualArchetype', '')
    x0, y0 = r(i,1,14,26), r(i,2,56,72); x1, y1 = r(i,3,74,88), r(i,4,56,74); t = r(i,5,24,40); b = r(i,6,76,88)
    if a in ('wood_rod', 'hafted_tool', 'axe'): m = f'<path d="M{x0} {b} L{x1-10} {t} L{x1} {t+6} L{x0+10} {b+4} Z"/>'
    elif a == 'woven_fibre': m = f'<path d="M{x0} {y0} Q50 {t} {x1} {y0} Q50 {b} {x0} {y0} Z"/>'
    elif a in ('bone_tool', 'blade'): m = f'<path d="M{x0} {b} L{r(i,7,44,56)} {t} L{x1} {t-6} L{x1-6} {t+8} L{x0+12} {b+4} Z"/>'
    else: m = f'<path d="M{x0} {y0} Q{x0+2} {t+8} {r(i,8,42,56)} {t} Q{x1} {t+4} {x1} {y1} Q{x1-6} {b} 50 {b-2} Q{x0+4} {b-4} {x0} {y0} Z"/>'
    d1 = f'<path d="M{x0+12} {y0-4} Q50 {t+14} {x1-10} {y1-8}" stroke-width="1.3" opacity="0.55"/>'
    d2 = f'<path d="M{x0+8} {y0+8} Q50 {y0+r(i,9,0,10)} {x1-8} {y1+4}" stroke-width="1.1" opacity="0.5"/>'
    d3 = f'<path d="M{r(i,10,20,30)} 88 L{r(i,11,66,78)} 88 M{r(i,12,30,40)} {r(i,13,30,36)} L{r(i,14,42,52)} {r(i,15,42,48)}" stroke-width="1.2" opacity="0.4" data-z="3"/>'
    return m + d1 + d2 + d3
ents = []
for n in nodes:
    if n['id'] in have: continue
    s = draw(n); assert s not in seen; seen.add(s); ents.append(f',"{n["id"]}":{json.dumps(s)}')
art = art[:-1] + ''.join(ents) + '}'; json.loads(art); open('data/art.json', 'w').write(art)
items = ''.join(f',{{"id":{json.dumps(n["id"])},"name":{json.dumps(n["n"], ensure_ascii=False)},"era":"{n["era"]}","recipes":{json.dumps(n["rec"], separators=(",", ":"))}}}' for n in nodes)
j = at.find('],"missions"'); at = at[:j] + items + at[j:]; json.loads(at); open('data/minimumpath/atlas.v1.json', 'w').write(at)
print(len(nodes), 'drawings + atlas entries')
