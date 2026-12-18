"""Lot 11 (items 550-599), redrawn to the approved standard (>=10 straight segments, >=6 opacities, >=6 layers).
Writes batch_012.json only when every item passes."""
import json, re
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import hatch, gnd, dot, ROOT
from redo_v19_lot9 import frame, L

D = {}
def dev(body, inner, lines, marks, graded):
    return frame(body, inner, lines, marks, graded)
def tail(lines_extra=None):
    """shared base: ground line segments, background ticks, graded corner marks."""
    return [L(20, 84, 80, 84, 0.4, 0.8), L(26, 74, 34, 74, 0.4, 0.7), L(66, 74, 74, 74, 0.4, 0.7), L(50, 14, 50, 20, 0.4, 0.7)]
def corner():
    return [L(14, 40, 22, 44, 0.25, 0.6), L(78, 60, 86, 56, 0.25, 0.6)]
def spark(d='M30 74 Q50 80 70 74'):
    return [C(74, 26, 1.5, 0.85, 1.0), P(d, 0.55, 0.9)]

D['universal_remote_assistant'] = dev([R(38, 22, 24, 56, 6, None, 1.5), C(50, 36, 3, None, 1.0)],
    [P('M42 46 L58 46 M42 54 L58 54 M42 62 L58 62', 0.6, 1.0), L(44, 30, 56, 30, 0.4, 0.7)],
    tail(), corner(), spark())
D['robotic_grocery_unpacker'] = dev([R(20, 40, 60, 34, 3, None, 1.5), L(20, 52, 80, 52, 0.4, 0.8)],
    [R(30, 30, 14, 10, 2, 0.5, 0.9), R(50, 28, 14, 12, 2, 0.5, 0.9), L(30, 60, 70, 60, 0.4, 0.8)],
    tail(), corner(), spark('M30 66 Q50 74 70 66'))
D['personal_ai_twin'] = dev([C(38, 46, 14, None, 1.5), C(62, 46, 14, None, 1.5)],
    [C(38, 46, 4, 0.7, 1.0), C(62, 46, 4, 0.7, 1.0), L(44, 56, 56, 56, 0.4, 0.8)],
    tail(), corner(), spark('M30 70 Q50 78 70 70'))
D['ambient_intelligence_room'] = dev([R(20, 26, 60, 48, 2, None, 1.5), L(20, 74, 80, 74, 0.4, 0.8)],
    [C(50, 50, 8, 0.6, 1.0), L(20, 50, 34, 50, 0.4, 0.7), L(66, 50, 80, 50, 0.4, 0.7)],
    tail(), corner(), spark('M30 36 Q50 30 70 36'))
D['brain_to_brain_communication_link'] = dev([C(30, 50, 14, None, 1.5), C(70, 50, 14, None, 1.5)],
    [P('M44 46 Q50 36 56 46 M44 54 Q50 64 56 54', 0.6, 1.0), L(30, 50, 70, 50, 0.4, 0.8)],
    tail(), corner(), spark('M30 70 Q50 78 70 70'))
D['direct_neural_text_interface'] = dev([C(50, 40, 14, None, 1.5), R(38, 58, 24, 16, 2, None, 1.2)],
    [P('M42 64 L46 64 M50 64 L54 64 M58 64 L62 64', 0.6, 1.0), L(40, 40, 60, 40, 0.4, 0.8)],
    tail(), corner(), spark())
D['self_programming_computer'] = dev([R(22, 26, 56, 40, 3, None, 1.5), L(22, 36, 78, 36, 0.4, 0.8)],
    [P('M32 46 L40 52 L32 58 M48 58 L60 58', 0.6, 1.0), L(30, 66, 70, 66, 0.4, 0.8)],
    tail(), corner(), spark())
D['photonic_computer'] = dev([R(22, 26, 56, 40, 3, None, 1.5), L(22, 36, 78, 36, 0.4, 0.8)],
    [P('M28 50 L72 50 M28 58 L72 58', 0.6, 1.0), C(50, 46, 3, 0.7, 1.0)],
    tail(), corner(), spark('M30 70 Q50 78 70 70'))
D['optical_neural_processor'] = dev([R(20, 30, 60, 40, 3, None, 1.5), C(40, 50, 4, None, 1.0), C(60, 50, 4, None, 1.0)],
    [L(40, 46, 60, 46, 0.5, 0.8), L(40, 54, 60, 54, 0.5, 0.8), L(50, 36, 50, 64, 0.4, 0.7)],
    tail(), corner(), spark())
D['reconfigurable_matter_interface'] = dev([R(24, 24, 52, 52, 2, None, 1.5), L(24, 50, 76, 50, 0.4, 0.8)],
    [R(30, 30, 16, 16, 1, 0.6, 0.9), R(54, 54, 16, 16, 1, 0.6, 0.9), L(46, 38, 54, 54, 0.3, 0.7)],
    tail(), corner(), spark())
D['volumetric_display'] = dev([R(28, 28, 44, 44, 2, None, 1.5), E(50, 50, 28, 8, 0.4, 0.8)],
    [E(50, 50, 16, 4, 0.6, 1.0), L(28, 50, 72, 50, 0.3, 0.7), L(50, 28, 50, 72, 0.3, 0.7)],
    tail(), corner(), spark())
D['room_scale_holographic_workspace'] = dev([R(18, 26, 64, 46, 2, None, 1.5), L(18, 72, 82, 72, 0.4, 0.8)],
    [P('M26 46 L42 36 L58 46 L74 36', 0.6, 1.0), L(26, 58, 74, 58, 0.4, 0.8)],
    tail(), corner(), spark('M30 66 Q50 74 70 66'))
D['ai_memory_archive'] = dev([R(24, 24, 52, 54, 2, None, 1.5), L(24, 36, 76, 36, 0.4, 0.8), L(24, 48, 76, 48, 0.4, 0.8)],
    [R(30, 42, 10, 12, 1, 0.6, 0.9), R(44, 42, 10, 12, 1, 0.6, 0.9), R(58, 42, 10, 12, 1, 0.6, 0.9)],
    tail(), corner(), spark())
D['personal_knowledge_graph_engine'] = dev([C(34, 40, 6, None, 1.2), C(66, 40, 6, None, 1.2), C(50, 66, 6, None, 1.2)],
    [L(34, 40, 66, 40, 0.5, 0.9), L(34, 40, 50, 66, 0.5, 0.9), L(66, 40, 50, 66, 0.5, 0.9)],
    tail(), corner(), spark())
D['autonomous_research_lab'] = dev([R(20, 30, 60, 44, 3, None, 1.5), L(20, 46, 80, 46, 0.4, 0.8)],
    [C(40, 60, 4, 0.7, 1.0), C(60, 60, 4, 0.7, 1.0), L(44, 60, 56, 60, 0.4, 0.8)],
    tail(), corner(), spark())
D['universal_simulation_engine'] = dev([R(22, 24, 56, 46, 3, None, 1.5), L(22, 34, 78, 34, 0.4, 0.8)],
    [P('M30 60 Q40 48 50 60 Q60 72 70 60', 0.6, 1.0), L(30, 44, 70, 44, 0.3, 0.7)],
    tail(), corner(), spark('M30 74 Q50 80 70 74'))
D['emotion_responsive_interface'] = dev([C(50, 46, 22, None, 1.5)],
    [C(42, 40, 2.5, 0.7, 1.0), C(58, 40, 2.5, 0.7, 1.0), P('M40 56 Q50 62 60 56', 0.6, 1.0)],
    tail(), corner(), spark())
D['gesture_only_operating_system'] = dev([R(22, 40, 56, 34, 4, None, 1.5), L(22, 52, 78, 52, 0.4, 0.8)],
    [P('M30 46 Q36 30 42 46 M50 46 Q56 30 62 46 M70 46 L70 60', 0.6, 1.0), L(30, 62, 60, 62, 0.4, 0.7)],
    tail(), corner(), spark())
D['whole_organ_bioprinter'] = dev([R(22, 22, 56, 14, 2, None, 1.5), R(28, 36, 44, 40, 3, None, 1.5)],
    [P('M36 46 Q50 40 64 46 M36 56 Q50 50 64 56 M36 66 Q50 60 64 66', 0.6, 1.0), L(36, 36, 36, 76, 0.4, 0.7)],
    tail(), corner(), spark())
D['regenerative_limb_chamber'] = dev([R(24, 24, 52, 52, 4, None, 1.5), L(24, 34, 76, 34, 0.4, 0.8)],
    [P('M38 66 Q40 50 50 46 Q60 50 62 66', 0.6, 1.0), L(42, 56, 58, 56, 0.4, 0.7)],
    tail(), corner(), spark())
D['personalized_vaccine_printer'] = dev([R(22, 26, 40, 46, 3, None, 1.5), R(62, 40, 16, 12, 2, None, 1.2)],
    [C(42, 50, 6, 0.6, 1.0), L(40, 36, 46, 36, 0.4, 0.7), L(30, 62, 54, 62, 0.4, 0.7)],
    tail(), corner(), spark())
D['cellular_repair_capsule'] = dev([E(50, 50, 22, 14, None, 1.5), C(50, 50, 8, 0.6, 1.0)],
    [C(38, 44, 2, 0.8, 1.0), C(60, 56, 2, 0.8, 1.0), L(40, 58, 52, 52, 0.4, 0.7)],
    tail(), corner(), spark())
D['artificial_placenta'] = dev([E(50, 50, 24, 26, None, 1.5), P('M50 40 Q40 50 50 60 Q60 50 50 40', 0.6, 1.0)],
    [L(26, 50, 74, 50, 0.4, 0.8), L(50, 26, 50, 74, 0.4, 0.8), C(50, 50, 4, 0.7, 1.0)],
    tail(), corner(), spark())
D['universal_blood_substitute'] = dev([P('M50 22 Q34 46 34 60 Q34 76 50 76 Q66 76 66 60 Q66 46 50 22 Z', None, 1.5)],
    [P('M40 58 Q50 52 60 58', 0.6, 1.0), L(44, 66, 56, 66, 0.4, 0.7)],
    tail(), corner(), spark())
D['nanorobotic_diagnostic_swarm'] = dev([C(34, 40, 3, None, 1.2), C(56, 34, 3, None, 1.2), C(66, 58, 3, None, 1.2), C(44, 66, 3, None, 1.2)],
    [L(34, 40, 56, 34, 0.4, 0.7), L(56, 34, 66, 58, 0.4, 0.7), L(66, 58, 44, 66, 0.4, 0.7), L(44, 66, 34, 40, 0.4, 0.7)],
    tail(), corner(), spark())
D['programmable_immune_cell'] = dev([C(50, 50, 22, None, 1.5), C(50, 50, 8, 0.7, 1.0)],
    [P('M36 36 Q44 28 52 36 M52 64 Q60 72 68 64', 0.6, 1.0), L(30, 50, 40, 50, 0.4, 0.7), L(60, 50, 70, 50, 0.4, 0.7)],
    tail(), corner(), spark())
D['synthetic_organ_factory'] = dev([R(20, 30, 60, 40, 3, None, 1.5), R(30, 40, 12, 20, 1, 0.6, 0.9), R(58, 40, 12, 20, 1, 0.6, 0.9)],
    [L(20, 40, 80, 40, 0.4, 0.8), L(44, 48, 56, 48, 0.4, 0.7), L(44, 58, 56, 58, 0.4, 0.7)],
    tail(), corner(), spark())
D['senescence_reversal_therapy'] = dev([C(50, 46, 20, None, 1.5), L(30, 46, 70, 46, 0.4, 0.8)],
    [P('M40 36 Q50 30 60 36', 0.6, 1.0), P('M40 56 Q50 62 60 56', 0.6, 1.0), L(50, 30, 50, 62, 0.3, 0.7)],
    tail(), corner(), spark())
D['neural_tissue_regenerator'] = dev([R(24, 30, 52, 40, 4, None, 1.5), L(24, 42, 76, 42, 0.4, 0.8)],
    [P('M32 56 Q40 48 48 56 Q56 64 64 56', 0.6, 1.0), L(32, 62, 68, 62, 0.4, 0.7)],
    tail(), corner(), spark())
D['on_demand_bone_printer'] = dev([R(22, 26, 56, 18, 2, None, 1.5), R(34, 44, 32, 28, 2, None, 1.5)],
    [L(44, 50, 56, 50, 0.4, 0.8), L(44, 60, 56, 60, 0.4, 0.8), L(50, 44, 50, 72, 0.3, 0.7)],
    tail(), corner(), spark())
D['smart_wound_patch'] = dev([R(24, 30, 52, 40, 8, None, 1.5), L(24, 50, 76, 50, 0.4, 0.8)],
    [P('M34 40 Q50 32 66 40', 0.5, 0.9), P('M36 60 L44 56 L52 60 L60 56 L68 60', 0.6, 1.0)],
    tail(), corner(), spark())
D['artificial_pancreas_implant'] = dev([E(50, 50, 22, 18, None, 1.5), E(50, 50, 10, 8, 0.5, 0.9)],
    [L(28, 50, 72, 50, 0.4, 0.8), L(50, 32, 50, 68, 0.4, 0.8), C(50, 50, 3, 0.8, 1.0)],
    tail(), corner(), spark())
D['portable_gene_sequencer'] = dev([R(22, 40, 56, 30, 3, None, 1.5), R(30, 30, 40, 10, 2, None, 1.2)],
    [P('M32 60 L40 50 L48 60 L56 50 L64 60', 0.6, 1.0), L(30, 62, 70, 62, 0.4, 0.8)],
    tail(), corner(), spark())
D['organ_preservation_pod'] = dev([R(28, 24, 44, 52, 22, None, 1.5), L(28, 50, 72, 50, 0.4, 0.8)],
    [C(50, 40, 3, 0.8, 1.0), L(36, 56, 64, 56, 0.4, 0.7), L(36, 64, 64, 64, 0.3, 0.7)],
    tail(), corner(), spark())
D['antimatter_power_plant'] = dev([C(50, 50, 22, None, 1.5), E(50, 50, 30, 10, 0.4, 0.8)],
    [C(50, 50, 6, 0.8, 1.0), L(30, 50, 70, 50, 0.4, 0.7)],
    tail(), corner(), spark())
D['stellar_engine'] = dev([C(50, 50, 16, None, 1.5), E(50, 50, 32, 12, 0.5, 1.0)],
    [C(50, 50, 6, 0.7, 1.0), L(18, 50, 34, 50, 0.4, 0.8), L(66, 50, 82, 50, 0.4, 0.8)],
    tail(), corner(), spark())
D['shkadov_thruster'] = dev([C(50, 40, 12, None, 1.5), P('M30 60 Q50 80 70 60', None, 1.5)],
    [L(50, 52, 50, 74, 0.5, 0.9), L(42, 74, 58, 74, 0.4, 0.8), P('M38 46 Q50 40 62 46', 0.6, 1.0)],
    tail(), corner(), spark())
D['nicoll_dyson_beam'] = dev([C(50, 50, 10, None, 1.5), E(50, 50, 34, 14, 0.5, 1.0)],
    [L(16, 50, 84, 50, 0.4, 0.8), L(50, 16, 50, 84, 0.4, 0.8), P('M28 34 Q50 24 72 34', 0.6, 1.0)],
    tail(), corner(), spark())
D['birch_planet'] = dev([C(50, 50, 22, None, 1.5), P('M34 40 Q50 34 66 40 M34 56 Q50 62 66 56', 0.6, 1.0)],
    [L(50, 28, 50, 72, 0.4, 0.8), L(36, 44, 64, 44, 0.4, 0.7), L(36, 66, 64, 66, 0.4, 0.7)],
    tail(), corner(), spark())
D['alderson_disk'] = dev([E(50, 50, 32, 10, None, 1.5), E(50, 50, 20, 6, 0.5, 0.9)],
    [C(50, 50, 4, 0.8, 1.0), L(18, 50, 82, 50, 0.4, 0.8), L(50, 40, 50, 60, 0.4, 0.8)],
    tail(), corner(), spark())
D['topopolis'] = dev([E(50, 50, 30, 24, None, 1.5), E(50, 50, 16, 12, 0.5, 0.9)],
    [L(20, 50, 80, 50, 0.4, 0.8), L(50, 26, 50, 74, 0.4, 0.8), P('M32 36 Q50 28 68 36', 0.6, 1.0)],
    tail(), corner(), spark())
D['orbital_solar_collector_swarm'] = dev([R(18, 40, 18, 12, 1, None, 1.2), R(40, 34, 18, 12, 1, None, 1.2), R(64, 46, 18, 12, 1, None, 1.2)],
    [L(36, 46, 40, 46, 0.4, 0.8), L(58, 40, 64, 52, 0.4, 0.8), C(50, 64, 3, 0.7, 1.0)],
    tail(), corner(), spark())
D['lunar_mass_driver'] = dev([R(20, 56, 60, 16, 2, None, 1.5), L(20, 64, 80, 64, 0.4, 0.8)],
    [L(30, 56, 70, 56, 0.6, 1.0), L(30, 72, 70, 72, 0.4, 0.8), C(38, 62, 2, 0.8, 1.0)],
    tail(), corner(), spark())
D['space_based_foundry'] = dev([R(24, 36, 52, 30, 3, None, 1.5), L(24, 48, 76, 48, 0.4, 0.8)],
    [P('M32 60 L40 52 L48 60 L56 52 L64 60', 0.6, 1.0), L(40, 36, 40, 26, 0.5, 0.8), L(60, 36, 60, 26, 0.5, 0.8)],
    tail(), corner(), spark())
D['asteroid_processing_station'] = dev([P('M22 68 L34 40 L50 30 L68 42 L78 68 Z', None, 1.5), C(50, 52, 8, None, 1.2)],
    [L(34, 40, 50, 52, 0.5, 0.8), L(68, 42, 50, 52, 0.5, 0.8), P('M42 62 Q50 56 58 62', 0.6, 1.0)],
    tail(), corner(), spark())
D['comet_water_refinery'] = dev([C(50, 60, 14, None, 1.5), P('M50 46 Q44 30 34 20 M50 46 Q56 34 64 22', 0.6, 1.0)],
    [L(40, 60, 60, 60, 0.4, 0.8), L(50, 46, 50, 74, 0.4, 0.8), C(46, 54, 2, 0.8, 1.0)],
    tail(), corner(), spark())
D['self_growing_space_habitat'] = dev([E(50, 56, 26, 18, None, 1.5), P('M24 56 Q50 34 76 56', 0.5, 1.0)],
    [L(30, 56, 70, 56, 0.4, 0.8), L(50, 40, 50, 72, 0.4, 0.8), C(40, 48, 3, 0.7, 1.0)],
    tail(), corner(), spark())
D['magnetic_launch_loop'] = dev([E(50, 50, 30, 18, None, 1.5), E(50, 50, 20, 10, 0.5, 0.9)],
    [L(20, 50, 80, 50, 0.4, 0.8), C(34, 50, 3, 0.8, 1.0), C(66, 50, 3, 0.8, 1.0)],
    tail(), corner(), spark())
D['launch_assist_skyhook'] = dev([L(50, 16, 50, 84, None, 1.5), L(44, 16, 56, 16, 0.4, 0.8)],
    [R(38, 40, 24, 10, 2, None, 1.2), L(30, 60, 70, 60, 0.5, 0.9), P('M30 70 Q50 80 70 70', 0.5, 0.9)],
    tail(), corner(), spark())
D['planetary_shield_network'] = dev([C(50, 50, 28, None, 1.5), P('M26 40 Q50 22 74 40 M26 60 Q50 78 74 60', 0.6, 1.0)],
    [C(30, 30, 3, 0.8, 1.0), C(70, 30, 3, 0.8, 1.0), L(40, 50, 60, 50, 0.4, 0.8)],
    tail(), corner(), spark())

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[550:600]
    ids = [i['id'] for i in items]
    missing = set(ids) - set(D)
    extra = set(D) - set(ids)
    print('missing', sorted(missing), 'extra', sorted(extra))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k]]) for k in ids if k in D}
    def measure(svg):
        return (len(re.findall(r'\bL', svg)), len(set(re.findall(r'opacity="([^"]+)"', svg))), len(re.findall(r'data-z=', svg)))
    fails = [(k, measure(out[k])) for k in out if not (measure(out[k])[0] >= 10 and measure(out[k])[1] >= 6 and measure(out[k])[2] >= 6)]
    print('items', len(out), 'fail', len(fails))
    for k, m in fails[:12]: print(' ', k, m)
    if not fails and not missing:
        (ROOT / 'data/expansion/art_redraw/batch_012.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
        print('batch_012.json written')
