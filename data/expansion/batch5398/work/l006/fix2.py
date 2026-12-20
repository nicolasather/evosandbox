import glob, runpy, json
HERE='/home/claude/evo_src/repo/data/expansion/batch5398/work/l006'
FIX = {
 "ev_raw_sandstone_quern": [(["hammering","smoke"],["hammering","charcoal"])],
 "ev_raw_leather_sling": [(["hammering","smoke"],["hammering","heat_treatment"])],
 "ev_raw_horn_spoon": [(["deer_horn","fiber"],["deer_horn","wood"])],
 "ev_raw_terracotta_pipe": [(["binding_clay","clay_core"],["binding_clay","bone"])],
 "ev_refined_flint_blade": [(["flint","smoke"],["flint","heat_treatment"])],
 "ev_refined_basalt_adze": [(["basalt_piece","smoke"],["basalt_piece","stone_flake"]),(["basalt_piece","cooking"],["basalt_piece","meat_processing"])],
 "ev_refined_sinew_cord": [(["fire","sinew_shard"],["sinew_shard","wood"])],
 "ev_refined_bone_needle": [(["cooking","cutting"],["cooking","food_processing"])],
 "ev_refined_reeds_basket": [(["binding","meat_processing"],["binding","needle"])],
 "ev_refined_clay_vessel": [(["grinding_clay","spear"],["grinding_clay","fiber"])],
 "ev_refined_copper_awl": [(["clay_core","meat_processing"],["clay_core","stone_tool"]),(["charcoal","scraping"],["charcoal","shelter"])],
 "ev_refined_quartz_drill": [(["fire","quartz_piece"],["fire","food_processing"]),(["quartz_chunk","stone"],["quartz_chunk","bone"])],
}
done=0; miss=[]
for f in sorted(glob.glob(HERE+'/g[0-9][0-9].py')):
    G=runpy.run_path(f)['G']; changed=False
    for iid,pairs in FIX.items():
        if iid not in G: continue
        for old,new in pairs:
            hit=False
            for idx,p in enumerate(G[iid]['rec']):
                if sorted(p)==sorted(old):
                    G[iid]['rec'][idx]=list(new); hit=True; done+=1; changed=True; break
            if not hit: miss.append((iid,old))
    if changed:
        out="G = {\n"+"".join('"%s": {"rec": %r,\n "svg": %r},\n'%(k,v['rec'],v['svg']) for k,v in G.items())+"}\n"
        open(f,'w',encoding='utf-8').write(out)
print('applied',done,'missing',miss)
