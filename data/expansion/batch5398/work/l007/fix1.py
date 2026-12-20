import re,sys
p='recs.txt'
lines=open(p,encoding='utf-8').read().split('\n')
R={
'ev_iron_trebuchet':[('iron|exp26_iron_hinge_strap','iron|exp26_strap_hinge')],
'ev_iron_capstan':[('gear|exp26_wooden_dowel','gear|exp26_split_wooden_plank')],
'ev_iron_archimedes_screw':[('wood|exp26_wooden_mast_section','wood|exp26_shaped_rafter')],
'ev_iron_orrery':[('iron|exp26_copper_wire_coil','iron|exp26_insulated_copper_winding')],
'ev_iron_waterwheel':[('gear|exp26_water_lift_bucket','gear|exp26_reed_raft_mat')],
'ev_iron_windmill_sails':[('copper|cloth','copper|exp26_felt_sheet')],
'ev_iron_drawbridge':[('bronze|pulley','bronze|exp26_rope_suspension_crossing')],
'ev_iron_astrolabic_clock':[('copper|gear','copper|exp26_stone_column_drum')],
'ev_iron_chainmail_ring':[('copper|exp26_copper_nail_blank','copper|exp26_clay_lamp')],
'ev_iron_trip_hammer':[('hammer|wood','wood|exp26_split_wooden_plank')],
'ev_brass_archimedes_screw':[('bronze|watermill','bronze|exp26_settling_pond'),('copper|exp26_insulated_copper_winding','copper|exp26_scraped_hide')],
'ev_brass_orrery':[('gear|exp26_copper_rivet_set','gear|exp26_flush_copper_rivet'),('copper|exp26_wooden_dowel','copper|exp26_drawstring_pouch')],
'ev_brass_portcullis':[('copper|exp26_threaded_iron_rod','copper|exp26_pin_hinged_gate')],
'ev_brass_printing_press':[('copper|exp26_worked_copper_stock','copper|exp26_wrought_iron_stock')],
'ev_brass_movable_type':[('copper|exp26_hammered_copper_nail','copper|exp26_insulated_copper_winding')],
'ev_brass_trip_hammer':[('copper|hammer','copper|exp26_wheel_driven_rudder')],
'ev_brass_camera_obscura':[('bronze|exp26_wooden_dowel','bronze|exp26_tempered_cold_chisel')],
'ev_bronze_torsion_ballista':[('copper|cloth','copper|exp26_damask_linen_cloth')],
'ev_bronze_orrery':[('bronze|exp26_clay_lid','bronze|exp26_clay_griddle')],
'ev_bronze_quadrant':[('bronze|exp26_copper_sheet_blank','bronze|exp26_annealed_copper_sheet')],
'ev_bronze_pulley_block':[('bronze|exp26_copper_wire_coil','bronze|exp26_wool_twill')],
}
cur=None; done={}
out=[]
for ln in lines:
    if ln.startswith('## '): cur=ln[3:].strip()
    if ln.startswith('REC: ') and cur in R:
        for o,n in R[cur]:
            if o in ln:
                ln=ln.replace(o,n,1); done[(cur,o)]=1
            else:
                print('MISS',cur,o)
    out.append(ln)
open(p,'w',encoding='utf-8').write('\n'.join(out))
print('applied',len(done))
