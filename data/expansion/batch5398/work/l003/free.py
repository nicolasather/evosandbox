import sys, json; sys.path.insert(0,'/home/claude/evo_src/repo/data/expansion/batch5398/work/l003')
from forb import check, ds, pool
P=['fire','controlled_fire','cooking','smoke','hearth','charcoal','charcoal_shard','clay_core','ash','binding','ochre_shard','ochre_piece','stone_core','sand_core','granite_piece','stone_point','wood_shard','wood_piece','heat_treatment','grass','fiber','cordage','hammering','sharp_stone','cutting','scraping','stone_chunk','stone']
item=sys.argv[1]; M=sys.argv[2].split(',')
out=[]
for m in M:
    for p in P:
        if m==p: continue
        r=check(item,[(m,p)])
        if not r[0][1]: out.append(r[0][0])
print(item, len(out)); print(' '.join(out))
