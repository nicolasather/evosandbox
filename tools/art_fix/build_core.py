import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import core_items as ci
from search import make_unique
from sheet import sheet
db = json.load(open('data/db.json')); nodes = {n['id']: n for n in db['nodes']}
T = json.load(open('/tmp/work/targets.json'))
core = [i for i in T if not i.startswith(('anc27', 'exp26'))]
art = json.load(open('data/art.json')); st = json.load(open('data/art_states.json'))
exist = {k: v for k, v in art.items() if k not in set(T)}; exist.update(st)


def mk(i):
    def f(var):
        ci.VAR = var
        c = ci.core_comp(i, nodes[i]['n'])
        return c.markup()
    return f


B = {i: mk(i) for i in core if ci.core_comp(i, nodes[i]['n']) is not None}
out, stats = make_unique(B, exist)
bad = [i for i, s in stats.items() if s >= 0.90]
print(len(out), 'built; >=0.90:', len(bad), 'max', max(stats.values()))
json.dump(out, open('/tmp/work/core_out.json', 'w'))
json.dump(bad, open('/tmp/work/core_hi.json', 'w'))
