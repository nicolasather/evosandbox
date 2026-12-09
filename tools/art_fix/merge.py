"""Merge core_out + anc_out (+ Broom Handle etc.) into data/art.json (only target ids)."""
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import anc_items as ai
from search import make_unique
from check import lint
db = json.load(open('data/db.json')); nm = {n['id']: n['n'] for n in db['nodes']}
T = json.load(open('/tmp/work/targets.json'))
orig = json.load(open('/tmp/work/art.json.orig')); st = json.load(open('data/art_states.json'))
new = {}
new.update(json.load(open('/tmp/work/core_out.json'))); new.update(json.load(open('/tmp/work/anc_out.json')))
rest = [i for i in T if i not in new]
exist = {k: v for k, v in orig.items() if k not in set(T)}; exist.update(st); exist.update(new)
B = {i: (lambda var, i=i: ai.anc_comp(i, nm[i], var).markup()) for i in rest}
ex, _ = make_unique(B, exist); new.update(ex)
assert all(not lint(m) for m in new.values()) and set(new) == set(T), (len(new), len(T))
art = dict(orig); art.update(new)
json.dump(art, open('data/art.json', 'w'), ensure_ascii=False)
print('merged', len(new), 'of', len(art))
