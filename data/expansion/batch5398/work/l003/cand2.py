import sys; sys.path.insert(0,'/home/claude/evo_src/repo/data/expansion/batch5398/work/l003')
from forb import check
C={
'ev_fired_bronze_ingot':[('iron_ore_shard','fire'),('iron_ore_fragment','controlled_fire'),('charcoal','controlled_fire'),('clay_core','controlled_fire'),('cooling_iron_ore','fire'),('iron_ore_shard','hearth'),('iron_ore_fragment','hearth')],
'ev_fired_tin_ore':[('iron_ore_shard','fire'),('iron_ore_fragment','controlled_fire'),('iron_ore_fragment','hearth'),('charcoal_shard','fire'),('stone','fire'),('iron_ore_shard','smoke'),('cooling_iron_ore','smoke')],
'ev_fired_arsenic_bronze':[('iron_ore_shard','hearth'),('cooling_iron_ore','controlled_fire'),('cooling_iron_ore','fire'),('charcoal_shard','clay_core'),('iron_ore_piece','fire'),('iron_ore_piece','cooking')],
'ev_fired_charcoal_kiln':[('clay_core','fire'),('clay_core','controlled_fire'),('charcoal_shard','hearth'),('charcoal_shard','clay_core'),('stone_core','smoke'),('clay_core','smoke'),('stone_core','fire')],
'ev_fired_limestone_block':[('granite_fragment','fire'),('sand_chunk','fire'),('clay_core','controlled_fire'),('granite_fragment','controlled_fire'),('sand_chunk','cooking'),('granite_fragment','smoke')],
'ev_fired_cedar_plank':[('wood','controlled_fire'),('wood_piece','fire'),('wood_piece','controlled_fire'),('wood_piece','hearth'),('wood','cooking'),('wood_shard','fire')],
'ev_fired_hemp_rope':[('plant_thread','fire'),('cordage','hearth'),('flax_fibre','fire'),('fiber','heat_treatment'),('plant_thread','hearth'),('cordage','cooking')],
'ev_fired_linen_cloth':[('fiber','cooking'),('fiber','controlled_fire'),('grass','cooking'),('grass','controlled_fire'),('fiber','smoke'),('grass','smoke')],
'ev_fired_ivory_comb':[('deer_horn','fire'),('deer_horn','cooking'),('bone','cooking'),('deer_horn','controlled_fire'),('deer_horn','smoke'),('bone','smoke')],
'ev_fired_shell_bead':[('shellfish_cache','fire'),('shellfish_cache','controlled_fire'),('shellfish_cache','hearth'),('stone','smoke'),('shellfish_cache','smoke'),('shellfish_cache','cooking')],
}
for it,ps in C.items():
    r=check(it,ps); print(it,'OK:',[k for k,w in r if not w]); print('   bad:',[(k,w) for k,w in r if w])
