"""Final build: every target (round 1 + round 2) with stricter uniqueness (thr 0.80), merged into data/art.json."""
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import core_items as ci, anc_items as ai, round2 as r2
from search import make_unique
from check import lint
db = json.load(open('data/db.json')); nm = {n['id']: n['n'] for n in db['nodes']}
T1 = json.load(open('/tmp/work/targets.json')); T2 = json.load(open('/tmp/work/targets2.json'))
T = list(dict.fromkeys(T1 + T2))
orig = json.load(open('/tmp/work/art.json.orig')); st = json.load(open('data/art_states.json'))
exist = {k: v for k, v in orig.items() if k not in set(T)}; exist.update(st)

def mk(i):
    name = nm[i]
    def f(var):
        if i in set2:
            return r2.r2_comp(i, name, var).markup()
        ci.VAR = var
        c = ci.core_comp(i, name) if not i.startswith(('anc27', 'exp26')) else None
        if c is None: c = ai.anc_comp(i, name, var)
        return c.markup()
    return f
set2 = set(T2) - set(T1)
B = {i: mk(i) for i in T}
out, stats = make_unique(B, exist, thr=0.80, maxk=120)
assert all(not lint(m) for m in out.values())
art = dict(orig); art.update(out)
json.dump(art, open('data/art.json', 'w'), ensure_ascii=False)
s = sorted(stats.values())
print(len(out), 'targets; max sim', round(s[-1], 3), '; >=0.80:', sum(1 for x in s if x >= .80), '; >=0.85:', sum(1 for x in s if x >= .85))
json.dump(out, open('/tmp/work/all_out.json', 'w'))
