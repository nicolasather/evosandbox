"""Lot 12 (items 600-649), redrawn to the approved standard (>=10 straight segments, >=6 opacities, >=6 layers).
Writes batch_013.json only when every item passes."""
import json, re
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import frame, L
from redo_v20_lot11 import tail, corner, spark

D = {}
def dev(body, inner, lines, marks, graded):
    return frame(body, inner, lines, marks, graded)

D['reusable_single_stage_to_orbit_craft'] = dev([P('M50 16 L60 56 L60 76 L40 76 L40 56 Z', None, 1.5), L(40, 66, 26, 76, 0.5, 0.9), L(60, 66, 74, 76, 0.5, 0.9)],
    [L(50, 28, 50, 66, 0.4, 0.8), C(50, 40, 3, 0.8, 1.0), L(44, 76, 56, 76, 0.4, 0.8)], tail(), corner(), spark())
D['nuclear_thermal_spacecraft'] = dev([R(22, 36, 46, 26, 4, None, 1.5), P('M68 42 L82 36 L82 58 L68 52 Z', None, 1.2)],
    [L(22, 49, 68, 49, 0.4, 0.8), C(36, 49, 3, 0.8, 1.0), L(62, 44, 70, 44, 0.4, 0.7)], tail(), corner(), spark())
D['nuclear_pulse_spacecraft'] = dev([C(50, 46, 20, None, 1.5), L(50, 66, 50, 80, 0.5, 0.9)],
    [C(50, 46, 6, 0.7, 1.0), L(34, 46, 66, 46, 0.4, 0.8), P('M40 70 Q50 84 60 70', 0.6, 1.0)], tail(), corner(), spark())
D['laser_sail_probe'] = dev([R(40, 40, 20, 14, 2, None, 1.5), L(16, 34, 84, 34, 0.5, 1.0), L(16, 60, 84, 60, 0.5, 0.9)],
    [L(40, 47, 60, 47, 0.4, 0.8), L(34, 36, 66, 36, 0.4, 0.7), L(50, 26, 50, 34, 0.4, 0.7)], tail(), corner(), spark())
D['bussard_ramjet'] = dev([C(50, 50, 10, None, 1.5), E(50, 50, 30, 18, None, 1.2)],
    [P('M22 50 Q50 34 78 50 Q50 66 22 50', 0.6, 1.0), L(40, 50, 60, 50, 0.4, 0.8)], tail(), corner(), spark())
D['antimatter_starship'] = dev([P('M36 20 L64 20 L70 76 L30 76 Z', None, 1.5), L(30, 60, 70, 60, 0.4, 0.8)],
    [C(50, 40, 4, 0.8, 1.0), L(40, 66, 60, 66, 0.4, 0.7), L(40, 30, 60, 30, 0.4, 0.7)], tail(), corner(), spark())
D['sleeper_ship'] = dev([E(50, 50, 28, 18, None, 1.5), L(22, 50, 78, 50, 0.4, 0.8)],
    [R(34, 44, 8, 12, 2, 0.6, 1.0), R(46, 44, 8, 12, 2, 0.6, 1.0), R(58, 44, 8, 12, 2, 0.6, 1.0)], tail(), corner(), spark())
D['rotating_habitat_ship'] = dev([C(50, 50, 26, None, 1.5), C(50, 50, 12, None, 1.2)],
    [L(24, 50, 76, 50, 0.4, 0.8), L(50, 24, 50, 76, 0.4, 0.8), P('M38 38 Q50 30 62 38', 0.6, 1.0)], tail(), corner(), spark())
D['autonomous_asteroid_tug'] = dev([R(34, 40, 32, 24, 3, None, 1.5), C(50, 56, 8, None, 1.2)],
    [L(34, 48, 66, 48, 0.4, 0.8), L(44, 58, 56, 58, 0.4, 0.7), P('M30 36 L38 40 M70 36 L62 40', 0.5, 0.9)], tail(), corner(), spark())
D['lunar_commuter_shuttle'] = dev([P('M24 58 Q30 38 50 38 Q70 38 76 58 Z', None, 1.5), L(24, 58, 76, 58, 0.5, 0.9)],
    [R(34, 44, 8, 8, 1, 0.6, 0.9), R(48, 44, 8, 8, 1, 0.6, 0.9), L(30, 66, 70, 66, 0.4, 0.8)], tail(), corner(), spark())
D['mars_cycler'] = dev([C(50, 50, 24, None, 1.5), E(50, 50, 30, 10, 0.4, 0.8)],
    [C(50, 50, 8, 0.7, 1.0), L(50, 26, 50, 36, 0.4, 0.7), L(50, 64, 50, 74, 0.4, 0.7)], tail(), corner(), spark())
D['interplanetary_railway'] = dev([L(16, 60, 84, 60, None, 1.5), L(16, 70, 84, 70, None, 1.5)],
    [R(30, 42, 40, 16, 4, 0.6, 1.0), L(16, 52, 84, 52, 0.4, 0.8), L(40, 42, 40, 58, 0.4, 0.7)], tail(), corner(), spark())
D['suborbital_passenger_capsule'] = dev([P('M40 24 Q50 14 60 24 L64 60 L36 60 Z', None, 1.5), L(36, 60, 64, 60, 0.5, 0.9)],
    [C(50, 36, 4, 0.7, 1.0), L(40, 66, 60, 66, 0.4, 0.8), L(44, 72, 56, 72, 0.4, 0.7)], tail(), corner(), spark())
D['hypersonic_passenger_craft'] = dev([P('M18 54 L46 44 L82 40 L50 58 Z', None, 1.5), L(26, 60, 58, 56, 0.4, 0.8)],
    [C(66, 48, 3, 0.7, 1.0), L(30, 56, 44, 54, 0.4, 0.7), L(46, 44, 56, 48, 0.4, 0.7)], tail(), corner(), spark())
D['undersea_maglev_tunnel'] = dev([R(16, 46, 68, 22, 10, None, 1.5), L(16, 56, 84, 56, 0.4, 0.8)],
    [L(26, 52, 74, 52, 0.5, 0.9), L(26, 62, 74, 62, 0.4, 0.8), C(34, 56, 2, 0.8, 1.0)], tail(), corner(), spark())
D['autonomous_flying_taxi'] = dev([P('M26 56 Q32 44 46 44 L62 44 Q74 44 76 56 Z', None, 1.5), L(26, 56, 76, 56, 0.5, 0.9)],
    [C(40, 62, 5, 0.8, 1.0), C(64, 62, 5, 0.8, 1.0), L(34, 50, 68, 50, 0.4, 0.7)], tail(), corner(), spark())
D['persistent_shared_dreamworld'] = dev([C(50, 50, 24, None, 1.5), P('M30 44 Q50 30 70 44 Q50 60 30 44', 0.6, 1.0)],
    [L(26, 50, 74, 50, 0.4, 0.8), L(50, 26, 50, 74, 0.4, 0.8), C(44, 42, 2, 0.8, 1.0)], tail(), corner(), spark())
D['fully_embodied_virtual_theme_park'] = dev([R(18, 52, 64, 22, 2, None, 1.5), P('M30 52 L30 30 L44 40 L58 30 L58 52', 0.6, 1.0)],
    [L(18, 62, 82, 62, 0.4, 0.8), C(70, 42, 6, 0.7, 1.0), L(64, 42, 76, 42, 0.4, 0.7)], tail(), corner(), spark())
D['ai_directed_live_cinema'] = dev([R(18, 30, 64, 40, 2, None, 1.5), L(18, 74, 82, 74, 0.4, 0.8)],
    [P('M30 50 L44 42 L44 58 Z', 0.6, 1.0), L(52, 40, 70, 40, 0.4, 0.7), L(52, 52, 70, 52, 0.4, 0.7)], tail(), corner(), spark())
D['infinite_procedural_open_world'] = dev([P('M18 66 L34 44 L50 60 L64 36 L82 66 Z', None, 1.5), L(18, 74, 82, 74, 0.4, 0.8)],
    [L(34, 44, 40, 58, 0.4, 0.8), L(64, 36, 58, 52, 0.4, 0.8), C(50, 26, 3, 0.8, 1.0)], tail(), corner(), spark())
D['holographic_tabletop_rpg'] = dev([R(18, 62, 64, 14, 2, None, 1.5), E(50, 50, 22, 8, 0.4, 0.8)],
    [P('M36 40 L50 34 L64 40 L50 48 Z', 0.6, 1.0), C(50, 40, 3, 0.8, 1.0)], tail(), corner(), spark())
D['real_time_worldbuilding_game'] = dev([R(24, 28, 52, 46, 3, None, 1.5), L(24, 50, 76, 50, 0.4, 0.8)],
    [P('M32 60 L40 42 L48 60 M52 60 L60 42 L68 60', 0.6, 1.0), L(50, 28, 50, 36, 0.4, 0.7)], tail(), corner(), spark())
D['neural_rhythm_game'] = dev([C(50, 50, 22, None, 1.5), L(28, 50, 72, 50, 0.4, 0.8)],
    [C(50, 50, 10, 0.7, 1.0), P('M30 40 Q40 36 50 40 Q60 44 70 40', 0.6, 1.0), L(30, 60, 70, 60, 0.4, 0.7)], tail(), corner(), spark())
D['mixed_reality_city_quest'] = dev([R(20, 56, 22, 18, 1, None, 1.5), R(46, 44, 14, 30, 1, None, 1.5), R(64, 60, 16, 14, 1, None, 1.5)],
    [L(20, 66, 42, 66, 0.4, 0.8), L(46, 52, 60, 52, 0.4, 0.7), C(72, 52, 2, 0.8, 1.0)], tail(), corner(), spark())
D['adaptive_storybook'] = dev([R(20, 30, 60, 44, 2, None, 1.5), L(50, 30, 50, 74, 0.4, 0.8)],
    [L(26, 40, 44, 40, 0.4, 0.7), L(26, 50, 44, 50, 0.4, 0.7), P('M56 60 Q64 52 72 60', 0.6, 1.0)], tail(), corner(), spark())
D['audience_controlled_film'] = dev([R(18, 30, 64, 40, 2, None, 1.5), L(30, 72, 70, 72, 0.4, 0.8)],
    [P('M28 44 L48 40 L48 60 L28 64 Z', 0.6, 1.0), C(66, 46, 3, 0.8, 1.0), C(66, 58, 3, 0.8, 1.0)], tail(), corner(), spark())
D['persistent_virtual_civilization'] = dev([R(20, 56, 22, 22, 1, None, 1.5), R(46, 46, 20, 32, 1, None, 1.5), P('M68 56 L80 44 L80 78 L68 78', None, 1.2)],
    [L(20, 66, 42, 66, 0.4, 0.8), L(46, 56, 66, 56, 0.4, 0.7), C(56, 36, 3, 0.8, 1.0)], tail(), corner(), spark())
D['emotion_driven_soundtrack_engine'] = dev([C(40, 62, 8, None, 1.5), L(48, 62, 48, 30, 0.5, 0.9), P('M48 30 Q62 36 66 50', 0.6, 1.0)],
    [L(56, 40, 56, 60, 0.4, 0.8), P('M60 66 Q68 60 76 66', 0.6, 1.0), L(30, 72, 70, 72, 0.4, 0.7)], tail(), corner(), spark())
D['volumetric_concert_hall'] = dev([P('M18 74 L18 40 Q50 22 82 40 L82 74 Z', None, 1.5), L(18, 74, 82, 74, 0.5, 0.9)],
    [E(50, 56, 16, 6, 0.5, 0.9), L(34, 50, 34, 74, 0.4, 0.7), L(66, 50, 66, 74, 0.4, 0.7)], tail(), corner(), spark())
D['immersive_memory_theatre'] = dev([R(22, 30, 56, 42, 2, None, 1.5), P('M30 40 Q40 32 50 40 Q60 48 70 40', 0.6, 1.0)],
    [L(22, 72, 78, 72, 0.4, 0.8), C(40, 56, 4, 0.8, 1.0), C(60, 56, 4, 0.8, 1.0)], tail(), corner(), spark())
D['multi_sensory_simulation_pod'] = dev([E(50, 50, 22, 28, None, 1.5), E(50, 50, 12, 16, 0.5, 0.9)],
    [L(28, 50, 72, 50, 0.4, 0.8), L(50, 22, 50, 78, 0.4, 0.8), C(50, 50, 3, 0.8, 1.0)], tail(), corner(), spark())
D['ai_improvisational_opera'] = dev([P('M22 74 Q22 44 50 40 Q78 44 78 74 Z', None, 1.5), L(22, 74, 78, 74, 0.5, 0.9)],
    [C(50, 34, 8, 0.6, 1.0), P('M38 58 Q50 66 62 58', 0.6, 1.0), L(30, 62, 70, 62, 0.4, 0.7)], tail(), corner(), spark())
D['ocean_plastic_harvester_network'] = dev([P('M14 60 Q30 52 46 60 Q62 68 78 60 L84 60', None, 1.5), R(34, 40, 30, 14, 2, None, 1.5)],
    [L(14, 72, 86, 72, 0.4, 0.8), C(44, 46, 3, 0.8, 1.0), L(40, 46, 56, 46, 0.4, 0.7)], tail(), corner(), spark())
D['atmospheric_carbon_mineralizer'] = dev([R(38, 30, 24, 46, 3, None, 1.5), L(30, 30, 70, 30, 0.4, 0.8)],
    [P('M46 40 Q50 52 54 40 M46 56 Q50 66 54 56', 0.6, 1.0), L(42, 76, 58, 76, 0.4, 0.7)], tail(), corner(), spark())
D['artificial_glacier_stabilizer'] = dev([P('M18 72 L36 46 L48 56 L62 36 L82 72 Z', None, 1.5), L(18, 72, 82, 72, 0.5, 0.9)],
    [L(36, 46, 44, 62, 0.4, 0.8), L(62, 36, 56, 54, 0.4, 0.8), P('M40 66 Q50 60 60 66', 0.6, 1.0)], tail(), corner(), spark())
D['desert_greening_megasystem'] = dev([P('M14 74 Q30 64 46 74 Q62 84 84 74', None, 1.5), L(14, 74, 84, 74, 0.5, 0.9)],
    [C(36, 58, 8, 0.7, 1.0), L(60, 60, 60, 74, 0.4, 0.8), L(54, 66, 66, 66, 0.4, 0.7)], tail(), corner(), spark())
D['coral_reef_builder_swarm'] = dev([P('M18 74 Q28 56 40 68 Q50 46 60 66 Q72 54 82 74', None, 1.5), L(18, 74, 82, 74, 0.5, 0.9)],
    [C(30, 48, 2.5, 0.8, 1.0), C(50, 40, 2.5, 0.8, 1.0), C(68, 46, 2.5, 0.8, 1.0), L(26, 60, 34, 60, 0.4, 0.7)], tail(), corner(), spark())
D['autonomous_forest_restoration_fleet'] = dev([P('M30 70 L30 42 M24 52 L36 46 M22 62 L34 56', 0.6, 1.0), P('M62 70 L62 36 M56 48 L68 40 M54 60 L68 52', 0.6, 1.0)],
    [L(16, 72, 84, 72, 0.4, 0.8), L(46, 70, 46, 50, 0.4, 0.7), C(46, 46, 4, 0.8, 1.0)], tail(), corner(), spark())
D['synthetic_pollinator_network'] = dev([C(40, 46, 10, None, 1.5), C(64, 60, 8, None, 1.5)],
    [P('M32 40 Q40 32 48 40 M60 56 Q64 52 68 56', 0.6, 1.0), L(40, 56, 40, 74, 0.4, 0.8), L(64, 68, 64, 80, 0.4, 0.8)], tail(), corner(), spark())
D['planetary_climate_regulator'] = dev([C(50, 50, 22, None, 1.5), E(50, 50, 32, 10, 0.4, 0.8)],
    [L(28, 50, 72, 50, 0.4, 0.8), L(50, 28, 50, 72, 0.4, 0.8), C(50, 50, 5, 0.8, 1.0)], tail(), corner(), spark())
D['floating_desalination_city'] = dev([R(16, 46, 68, 20, 4, None, 1.5), L(16, 66, 84, 66, 0.5, 0.9), R(40, 30, 20, 16, 2, None, 1.2)],
    [L(24, 56, 76, 56, 0.4, 0.8), L(30, 46, 30, 56, 0.4, 0.7), L(70, 46, 70, 56, 0.4, 0.7)], tail(), corner(), spark())
D['global_biodiversity_archive'] = dev([R(22, 26, 56, 50, 2, None, 1.5), L(22, 40, 78, 40, 0.4, 0.8), L(22, 56, 78, 56, 0.4, 0.8)],
    [C(34, 33, 2, 0.8, 1.0), C(50, 33, 2, 0.8, 1.0), P('M40 48 Q50 44 60 48', 0.6, 1.0), L(34, 66, 66, 66, 0.4, 0.7)], tail(), corner(), spark())
D['self_repairing_ecosystem'] = dev([P('M18 74 Q34 48 50 74 Q66 48 82 74', None, 1.5), L(18, 74, 82, 74, 0.5, 0.9)],
    [P('M30 62 Q34 54 38 62', 0.6, 1.0), L(46, 60, 46, 74, 0.4, 0.8), C(64, 58, 4, 0.8, 1.0)], tail(), corner(), spark())
D['methane_capture_airship'] = dev([E(50, 44, 28, 14, None, 1.5), L(40, 58, 60, 58, 0.5, 0.9), L(44, 58, 44, 66, 0.4, 0.8), L(56, 58, 56, 66, 0.4, 0.8)],
    [L(22, 44, 78, 44, 0.4, 0.8), C(50, 44, 4, 0.8, 1.0), P('M40 66 Q50 72 60 66', 0.6, 1.0)], tail(), corner(), spark())
D['orbital_climate_shade'] = dev([C(50, 50, 22, None, 1.5), L(20, 40, 80, 40, 0.4, 0.8), L(20, 60, 80, 60, 0.4, 0.8)],
    [E(50, 50, 30, 8, 0.5, 0.9), L(50, 28, 50, 72, 0.3, 0.7)], tail(), corner(), spark())
D['arctic_sea_ice_restoration_system'] = dev([P('M14 70 L30 58 L44 66 L58 54 L70 64 L86 60', None, 1.5), L(14, 76, 86, 76, 0.5, 0.9)],
    [P('M24 66 Q34 60 44 66', 0.6, 1.0), C(64, 62, 3, 0.8, 1.0), L(50, 56, 50, 70, 0.4, 0.8)], tail(), corner(), spark())
D['ocean_alkalinity_platform'] = dev([R(18, 62, 64, 14, 2, None, 1.5), L(18, 70, 82, 70, 0.4, 0.8), R(40, 40, 24, 22, 2, None, 1.2)],
    [L(46, 46, 58, 46, 0.4, 0.7), C(50, 52, 2.5, 0.8, 1.0), P('M24 66 Q40 60 56 66', 0.6, 1.0)], tail(), corner(), spark())
D['artificial_soil_factory'] = dev([R(20, 30, 60, 46, 3, None, 1.5), L(20, 50, 80, 50, 0.4, 0.8)],
    [C(36, 40, 3, 0.8, 1.0), C(54, 60, 3, 0.8, 1.0), P('M36 62 Q44 56 52 62', 0.6, 1.0), L(24, 66, 76, 66, 0.4, 0.7)], tail(), corner(), spark())
D['black_death'] = dev([C(50, 44, 18, None, 1.5), L(32, 44, 68, 44, 0.4, 0.8)],
    [P('M40 38 L44 42 M56 38 L60 42', 0.6, 1.0), P('M40 52 Q50 58 60 52', 0.6, 1.0), L(50, 62, 50, 78, 0.4, 0.8)], tail(), corner(), spark())
D['bubonic_plague'] = dev([C(50, 44, 18, None, 1.5), L(32, 44, 68, 44, 0.4, 0.8)],
    [P('M40 38 L44 42 M56 38 L60 42', 0.6, 1.0), P('M42 54 Q50 60 58 54', 0.6, 1.0), L(50, 62, 50, 78, 0.4, 0.8)], tail(), corner(), spark())

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[600:650]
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
        (ROOT / 'data/expansion/art_redraw/batch_013.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
        print('batch_013.json written')
