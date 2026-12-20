import json, glob, runpy, os
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
items={}
for f in sorted(glob.glob(W+'/l006/g[0-9][0-9].py')):
    g=runpy.run_path(f)['G']
    for k,v in g.items():
        items[k]={'rec':[list(p) for p in v['rec']],'svg':v['svg']}
json.dump({'items':items}, open(W+'/out/out_lot_006.json','w',encoding='utf-8'), ensure_ascii=False)
print('merged', len(items))
