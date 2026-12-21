# Ghép dữ liệu đã viết tay (g01..g10.py) thành out/part và lot con để kiểm bằng check_lot2.py
import sys, json, importlib, os
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
sys.path.insert(0, os.path.join(W,'l028'))
mods = sys.argv[1:]
items = {}
for m in mods:
    items.update(importlib.import_module(m).G)
lot = json.load(open(os.path.join(W,'lots/lot_028.json'),encoding='utf-8'))
sub = [x for x in lot if x['id'] in items]
missing = [x['id'] for x in lot if x['id'] in items and x['id'] not in items]
tag = '_'.join(mods)
json.dump({'items': items}, open(os.path.join(W,'l028',f'part_{tag}.json'),'w',encoding='utf-8'), ensure_ascii=False)
json.dump(sub, open(os.path.join(W,'l028',f'lot_{tag}.json'),'w',encoding='utf-8'), ensure_ascii=False)
print('items', len(items), 'lot-subset', len(sub))
