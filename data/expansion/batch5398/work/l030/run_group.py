# Kiểm một nhóm: ghi out và lot con rồi gọi check_lot2 (không sửa checker)
import sys, json, importlib, subprocess, os
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
g=sys.argv[1]  # e.g. 02
sys.path.insert(0, os.path.join(W,'l030'))
mod=importlib.import_module('grp_'+g)
lot=json.load(open(os.path.join(W,'lots/lot_030.json')))
ids=list(mod.D.keys())
sub=[x for x in lot if x['id'] in ids]
json.dump({'items':mod.D}, open(os.path.join(W,'l030/out_grp_'+g+'.json'),'w'), ensure_ascii=False)
json.dump(sub, open(os.path.join(W,'l030/lot_grp_'+g+'.json'),'w'), ensure_ascii=False)
print('items:', len(ids), 'lot-subset:', len(sub))
