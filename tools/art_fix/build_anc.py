import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import anc_items as ai
from search import make_unique
from sheet import sheet
db = json.load(open('data/db.json')); nodes = {n['id']: n for n in db['nodes']}
T = json.load(open('/tmp/work/targets.json'))
anc = [i for i in T if i.startswith(('anc27', 'exp26'))]
art = json.load(open('data/art.json')); st = json.load(open('data/art_states.json'))
core = json.load(open('/tmp/work/core_out.json'))
exist = {k: v for k, v in art.items() if k not in set(T)}; exist.update(st); exist.update(core)
B = {i: (lambda var, i=i: ai.anc_comp(i, nodes[i]['n'], var).markup()) for i in anc}
out, stats = make_unique(B, exist)
bad = [i for i, s in stats.items() if s >= 0.90]
print(len(out), 'built; >=0.90:', len(bad), 'max', round(max(stats.values()), 3))
json.dump(out, open('/tmp/work/anc_out.json', 'w'))
import random; random.seed(3); pick = random.sample(list(out), 48)
sheet({nodes[i]['n'][:16]: out[i] for i in pick}, '/tmp/work/sheet_anc1.png', 8, 120)
