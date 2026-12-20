import sys; sys.path.insert(0,'/home/claude/evo_src/repo/data/expansion/batch5398/work/l003')
from forb import check
C={
'ev_fired_flint_blade':[('flint','fire'),('flint','hearth'),('stone_flake','cooking'),('flint','cooking'),('flint','smoke'),('stone_tool','controlled_fire'),('stone_flake','smoke')],
'ev_fired_obsidian_spearhead':[('obsidian_knife','fire'),('obsidian_knife','hearth'),('obsidian_piece','controlled_fire'),('obsidian_knife','cooking'),('obsidian_piece','cooking'),('obsidian_knife','smoke'),('obsidian_bladelet','fire')],
'ev_fired_basalt_adze':[('basalt_piece','fire'),('basalt_piece','controlled_fire'),('basalt_piece','hearth'),('stone_tool','cooking'),('basalt_piece','smoke'),('stone_tool','hearth'),('basalt_piece','cooking')],
'ev_fired_antler_harpoon':[('br_antler_tine','fire'),('br_antler_tine','controlled_fire'),('digging_antler','cooking'),('br_antler_tine','smoke'),('br_antler_tine','cooking'),('digging_antler','fire'),('digging_antler','smoke')],
'ev_fired_sinew_cord':[('fiber','heat_treatment'),('sinew_piece','fire'),('sinew_piece','cooking'),('sinew_shard','controlled_fire'),('sinew_shard','cooking'),('sinew_piece','smoke'),('sinew_shard','smoke')],
'ev_fired_birch_pitch':[('br_birch_bark','fire'),('br_birch_bark','controlled_fire'),('wood','controlled_fire'),('br_birch_bark','hearth'),('br_birch_bark','cooking'),('br_birch_bark','smoke'),('wood','smoke')],
'ev_fired_bone_needle':[('bone','smoke'),('bone','cooking'),('stone_point','bone'),('stone_point','hearth'),('bone_piece','fire'),('bone','heat_treatment'),('stone_point','fire')],
'ev_fired_ochre_pigment':[('ochre_shard','fire'),('ochre_shard','controlled_fire'),('hearth','ochre_shard'),('clay_core','ochre_shard'),('ochre_shard','smoke'),('ochre_shard','cooking'),('ochre_piece','fire')],
'ev_fired_reeds_basket':[('fiber','cooking'),('grass','hearth'),('binding','hearth'),('grass','cooking'),('fiber','controlled_fire'),('grass','smoke'),('binding','cooking')],
'ev_fired_clay_vessel':[('clay_core','fire'),('clay_core','controlled_fire'),('clay_core','cooking'),('ash','clay_core'),('clay_core','smoke'),('ash','fire'),('ash','controlled_fire')],
}
for it,ps in C.items():
    r=check(it,ps)
    ok=[k for k,w in r if not w]
    print(it, 'OK:', ok)
    print('   bad:', [(k,w) for k,w in r if w])
