import json, glob, os, importlib.util, sys
D = os.path.dirname(os.path.abspath(__file__))
W = os.path.dirname(D)
items = {}
for f in sorted(glob.glob(os.path.join(D, 'g*.py'))):
    spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    for iid, v in m.DATA.items():
        rec = [[m.R.get(a, a), m.R.get(b, b)] for a, b in v['rec']]
        items[iid] = {'rec': rec, 'svg': v['svg'].strip()}
out = os.path.join(W, 'out', 'out_lot_018.json')
json.dump({'items': items}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
short = [k for k, v in items.items() if len(v['svg']) < 600]
print('đã gộp', len(items), 'item ->', out, '| svg < 600 ký tự:', len(short))
