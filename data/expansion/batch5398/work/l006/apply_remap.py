import glob, runpy, sys
sys.path.insert(0,'/home/claude/evo_src/repo/data/expansion/batch5398/work/l006')
from remap import M
import os
HERE='/home/claude/evo_src/repo/data/expansion/batch5398/work/l006'
done=0; missing=[]
for f in sorted(glob.glob(HERE+'/g10.py')):
    G=runpy.run_path(f)['G']
    changed=False
    for iid,pairs in M.items():
        if iid not in G: continue
        rec=G[iid]['rec']
        for old,new in pairs:
            hit=False
            for idx,p in enumerate(rec):
                if sorted(p)==sorted(old):
                    rec[idx]=list(new); hit=True; done+=1; changed=True; break
            if not hit: missing.append((iid,old))
    if changed:
        out="G = {\n"+"".join('"%s": {"rec": %r,\n "svg": %r},\n'%(k,v['rec'],v['svg']) for k,v in G.items())+"}\n"
        open(f,'w',encoding='utf-8').write(out)
print('applied',done,'missing',missing)
