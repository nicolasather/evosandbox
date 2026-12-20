import json
R = {
"ev_cured_flint_blade": {0: ["hand_axe_head","flint_piece"]},
"ev_cured_obsidian_spearhead": {0: ["mousterian_tool","obsidian_piece"], 1: ["acheulean_hand_axe","obsidian_nodule"]},
"ev_cured_basalt_adze": {0: ["oldowan_stone_tools","br_basalt_cobble"], 1: ["hand_axe_head","wood"]},
"ev_cured_antler_harpoon": {2: ["hoe_bit_1","br_antler_tine"]},
"ev_cured_birch_pitch": {0: ["br_ember_bed","br_birch_bark"], 1: ["discovery_of_fire","tar_chunk"], 2: ["c_barbecue","drying_tar"]},
"ev_cured_bone_needle": {0: ["hyena_bone","needle_blank"], 2: ["horse_tooth_2","bone_piece"]},
"ev_cured_reeds_basket": {3: ["berries_preparation","bark_storage"]},
"ev_cured_clay_vessel": {0: ["c_bonsai","clay_core"], 1: ["workshop_context","binding_clay"], 2: ["control_of_fire","grinding_clay"], 3: ["beach_layer","clay_core"]},
"ev_cured_bronze_ingot": {0: ["fermenting_charcoal","iron_ore_piece"], 1: ["br_ember_bed","iron_ore_shard"], 2: ["c_sphinx","cooling_iron_ore"], 3: ["offal_cache","boiling_iron_ore"]},
"ev_cured_tin_ore": {0: ["plain_context","stone_chunk"], 1: ["burial_context","granite_fragment"]},
"ev_cured_arsenic_bronze": {0: ["c_anthracite","iron_ore_shard"], 1: ["tongue_container_1","boiling_iron_ore"], 2: ["forest_area_2","cooling_iron_ore"], 3: ["nuts_preparation_1","iron_ore_piece"]},
"ev_cured_charcoal_kiln": {0: ["fermenting_charcoal","clay_core"], 1: ["campfire_area_1","clay_core"], 3: ["control_of_fire","sand_core"]},
"ev_cured_limestone_block": {1: ["chalk_preparation_2","chalk_compound"]},
"ev_cured_cedar_plank": {1: ["scraping_wood_1","digging_wood"], 2: ["forest_area_3","drying_wood"]},
"ev_cured_linen_cloth": {1: ["cache_area_3","grass"]},
"ev_cured_ivory_comb": {0: ["horse_claw","mammoth_claw"], 2: ["hedgehog_fur","hedgehog_bone"], 3: ["hyena_bone","bone_nodule"]},
"ev_cured_shell_bead": {2: ["fish_cache_2","piercing_shell"]},
"ev_cured_copper_awl": {2: ["hoe_bit_1","cooling_iron_ore"]},
"ev_cured_flax_fiber": {1: ["fishhook_blank","salting_plant_fiber"], 2: ["salting_phosphate","salting_plant_fiber"]},
"ev_cured_slate_tile": {0: ["workshop_context","slate_shard"], 2: ["beach_layer","shale_piece"]},
"ev_cured_sandstone_quern": {0: ["oldowan_stone_tools","sand_core"], 1: ["berries_preparation","roasting_sand"]},
"ev_cured_granite_mortar": {0: ["acheulean_hand_axe","granite_fragment"]},
"ev_cured_tallow_candle": {0: ["control_of_fire","marrow_preparation"]},
"ev_cured_beeswax_seal": {0: ["br_ember_bed","honey_storage"], 2: ["nuts_preparation_1","honey_storage"]},
"ev_cured_wicker_shield": {0: ["burial_context","grass"]},
"ev_cured_obsidian_mirror": {0: ["mousterian_tool","obsidian_piece"], 1: ["forest_context_1","obsidian_nodule"], 3: ["c_sabre_toothed_cat","obsidian_knife"]},
"ev_cured_jade_chisel": {1: ["horse_tooth_2","granite_fragment"], 3: ["hand_axe_head","stone_chunk"]},
"ev_cured_amber_pendant": {0: ["discovery_of_fire","resin_piece"]},
"ev_cured_quartz_drill": {0: ["forest_area_2","quartz_nodule"], 2: ["c_hyena","quartz_chunk"]},
"ev_cured_pumice_scraper": {0: ["campfire_area_1","sharp_stone"], 1: ["c_bonsai","stone_flake"], 2: ["hoe_bit_1","scraping"], 3: ["oldowan_stone_tools","stone_tool"]},
"ev_cured_horn_spoon": {0: ["hyena_tooth_1","deer_horn"], 1: ["horse_claw","reindeer_horn"], 2: ["horse_tooth_2","frog_horn"]},
"ev_cured_bamboo_tube": {1: ["berries_preparation","drying_wood"]},
"ev_cured_soapstone_bowl": {1: ["chalk_preparation_1","silica_nodule"], 2: ["pigment_blend_4","stone_core"]},
"ev_cured_terracotta_pipe": {0: ["c_anthracite","clay_core"], 1: ["cache_area_3","binding_clay"], 2: ["plain_context","grinding_clay"], 3: ["burial_context","binding_clay"]},
"ev_reinforced_flint_blade": {2: ["forest_area_3","br_flint_flake"]},
"ev_reinforced_obsidian_spearhead": {1: ["oldowan_stone_tools","br_obsidian_flake"]},
"ev_reinforced_basalt_adze": {1: ["hand_axe_head","hammering"]},
"ev_reinforced_sinew_cord": {0: ["hedgehog_fur","sinew_chunk"]},
"ev_reinforced_birch_pitch": {1: ["control_of_fire","tar_chunk"], 2: ["c_barbecue","piercing_tar"], 3: ["discovery_of_fire","cutting_tar"]},
"ev_reinforced_bone_needle": {1: ["c_hyena","bone_nodule"]},
"ev_reinforced_reeds_basket": {2: ["berries_preparation","bark_chunk"]},
"ev_reinforced_clay_vessel": {0: ["pigment_preparation_7","clay_core"], 2: ["campfire_area_1","smoke"], 3: ["c_sphinx","binding_clay"]},
"ev_reinforced_bronze_ingot": {0: ["hand_axe_head","iron_ore_shard"], 1: ["c_bonsai","heat_treatment"], 2: ["chalk_blend_4","iron_ore_piece"], 3: ["offal_cache","heat_treatment"]},
"ev_reinforced_limestone_block": {0: ["chalk_preparation_2","stone"], 2: ["c_sphinx","roasting_calcium"]},
"ev_reinforced_cedar_plank": {0: ["forest_context_1","drying_wood"], 1: ["scraping_wood_1","wood"]},
"ev_reinforced_hemp_rope": {2: ["burial_context","bark_chunk"]},
"ev_reinforced_linen_cloth": {2: ["fish_cache_2","salting_plant_fiber"]},
"ev_reinforced_ivory_comb": {3: ["hyena_tooth_1","bone_nodule"]},
"ev_reinforced_shell_bead": {2: ["nuts_preparation_1","shellfish_preparation"], 3: ["tongue_container_1","shellfish_storage"]},
"ev_reinforced_flax_fiber": {0: ["plain_context","salting_plant_fiber"]},
"ev_reinforced_rawhide_strap": {2: ["mousterian_tool","br_rawhide_strip"]},
"ev_reinforced_slate_tile": {1: ["oldowan_stone_tools","shale_piece"]},
"ev_reinforced_granite_mortar": {2: ["hoe_bit_1","granite_fragment"]},
"ev_reinforced_beeswax_seal": {2: ["c_barbecue","honey_storage"]},
"ev_reinforced_pitch_torch": {0: ["campfire_area_1","drying_tar"]},
"ev_reinforced_wicker_shield": {0: ["cache_area_3","hunting"], 1: ["workshop_context","hafting_sediment"]},
"ev_reinforced_leather_sling": {0: ["hedgehog_fur","bear_hide"], 3: ["horse_claw","horse_hide"]},
"ev_reinforced_obsidian_mirror": {1: ["forest_area_2","obsidian_nodule"]},
"ev_reinforced_jade_chisel": {1: ["acheulean_hand_axe","hammering"]},
"ev_reinforced_amber_pendant": {1: ["discovery_of_fire","wrapping_resin"]},
"ev_reinforced_quartz_drill": {1: ["tongue_container_1","quartz_piece"], 3: ["berries_preparation","quartz_nodule"]},
"ev_reinforced_pumice_scraper": {1: ["chalk_blend_4","scraping"], 3: ["oldowan_stone_tools","hammerstone"]},
"ev_reinforced_bamboo_tube": {0: ["fish_cache_2","bark_chunk"]},
"ev_reinforced_soapstone_bowl": {1: ["burial_context","stone"], 2: ["beach_layer","slate_shard"]},
"ev_reinforced_terracotta_pipe": {0: ["hyena_tooth_1","clay_core"], 2: ["c_hyena","binding_clay"]},
"ev_raw_flint_blade": {1: ["hand_axe_head","blade_preform"], 3: ["acheulean_hand_axe","knapping_stone"]},
"ev_raw_basalt_adze": {1: ["mousterian_tool","hafting_sediment"]},
"ev_raw_antler_harpoon": {2: ["fishhook_blank","br_antler_tine"]},
"ev_raw_sinew_cord": {1: ["c_barbecue","sinew_nodule"]},
"ev_raw_birch_pitch": {1: ["c_bonsai","piercing_tar"]},
"ev_raw_bone_needle": {0: ["hyena_bone","scraping"]},
"ev_raw_reeds_basket": {3: ["campfire_area_1","seeds_container"]},
"ev_raw_clay_vessel": {0: ["oldowan_stone_tools","cooking"], 1: ["pigment_preparation_7","cooking"], 2: ["c_sphinx","grinding_clay"]},
"ev_raw_bronze_ingot": {0: ["c_anthracite","stone"]},
"ev_raw_tin_ore": {0: ["workshop_context","silica_nodule"]},
"ev_raw_charcoal_kiln": {0: ["fermenting_charcoal","granite_fragment"], 1: ["offal_cache","charcoal_nodule"], 3: ["br_ember_bed","stone_core"]},
"ev_raw_cedar_plank": {0: ["plain_context","wood"], 2: ["forest_area_3","hammering"]},
"ev_raw_hemp_rope": {3: ["beach_layer","sinew_piece"]},
"ev_raw_linen_cloth": {0: ["scraping_wood_1","sand_chunk"], 1: ["tongue_container_1","salting_plant_fiber"]},
"ev_raw_ivory_comb": {3: ["hyena_tooth_1","whale_bone"]},
}
lot = json.load(open('lots/lot_005.json'))
out = json.load(open('out/out_lot_005.json'))['items']
owner = json.load(open('global_owner.json'))
taken = set(json.load(open('taken_pairs.json')))
pool = {l.split('\t')[0]: int(l.split('\t')[2]) for l in open('pool.tsv',encoding='utf-8').read().splitlines()[1:]}
n=0
for it, slots in R.items():
    rec = out[it]['rec']
    for k, pr in slots.items():
        old = rec[k]; rec[k] = pr; n+=1
for x in lot:
    iid = x['id']; rec = out[iid]['rec']
    keys = ['|'.join(sorted(p)) for p in rec]
    assert len(set(keys)) == 4, (iid, keys)
    for p in rec:
        k = '|'.join(sorted(p))
        assert p[0] != p[1] and iid not in p, (iid, p)
        assert p[0] in pool and p[1] in pool, (iid,p)
        assert pool[p[0]] <= x['ds'] and pool[p[1]] <= x['ds'], (iid,p)
        assert k not in taken, (iid,k)
        if k in owner and owner[k] != iid: print('OWNER CLASH', iid, k, owner[k])
json.dump({"items": out}, open('out/out_lot_005.json','w',encoding='utf-8'), ensure_ascii=False)
print('slots replaced', n)
