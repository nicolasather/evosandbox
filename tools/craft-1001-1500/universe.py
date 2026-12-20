"""Nạp tập tên hợp lệ + các cặp đã dùng. Không hard-code đường dẫn gốc: dùng REPO và CATALOGUE_JSON qua biến môi trường."""
import json, os, csv, glob
REPO = os.environ.get('EVO_REPO', os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
CAT = os.environ.get('EVO_CATALOGUE_JSON', '/home/user/work/cat_Item_Catalogue.json')
def norm(s): return s.strip().lower()
def load():
    db = json.load(open(os.path.join(REPO, 'data/db.json')))['nodes']
    lay = json.load(open(os.path.join(REPO, 'data/expansion/merge/layer.json')))['nodes']
    nodes = db + lay
    id2n = {x['id']: x['n'] for x in nodes}
    game_names = {norm(x['n']): x['n'] for x in nodes}
    pairs = {}
    for x in nodes:
        for r in x.get('rec') or []:
            if len(r) == 2 and r[0] in id2n and r[1] in id2n:
                pairs[frozenset((norm(id2n[r[0]]), norm(id2n[r[1]])))] = x['n']
    cat = json.load(open(CAT))
    catnames = {norm(r[0]): (i, r[0]) for i, r in enumerate(cat) if i > 0}
    return game_names, pairs, catnames, cat
def batch_rows(d):
    out = []
    for f in sorted(glob.glob(os.path.join(d, 'batch_*.csv'))):
        out += [(f, r) for r in csv.DictReader(open(f, encoding='utf-8'))]
    return out
