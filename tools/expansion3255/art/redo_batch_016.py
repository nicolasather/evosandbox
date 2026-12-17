"""Batch 16 (items 750-799). Industrial and environmental disasters, natural disasters, fires,
and historical medical theories. Drawn as layered line glyphs; reuses helpers from batch 15."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, virus, drop, sun, house, tree, tent, bolt, cloud_shape, wave, cross, bottle, ground

ROOT = Path(__file__).resolve().parents[3]

def flame(x, y, s=12, o=None, w=1.4):
    return P(f'M{x} {y} C{x - s * 0.6} {y - s * 0.4} {x - s * 0.2} {y - s * 0.8} {x} {y - s} C{x + s * 0.4} {y - s * 0.6} {x + s * 0.6} {y - s * 0.3} {x} {y}', o, w)

def mountain(cx, base, h=40, o=None, w=1.4):
    return P(f'M{cx - h} {base} L{cx} {base - h} L{cx + h} {base} Z', o, w)

def ship(x, y, s=30, o=None, w=1.4):
    return P(f'M{x} {y} L{x + s} {y} L{x + s * 0.8} {y + s * 0.2} L{x + s * 0.2} {y + s * 0.2} Z M{x + s * 0.3} {y} L{x + s * 0.3} {y - s * 0.4} L{x + s * 0.6} {y - s * 0.4} L{x + s * 0.6} {y}', o, w)

def airship(cx, cy, rx=30, ry=10, o=None, w=1.5):
    return [E(cx, cy, rx, ry, None, w), P(f'M{cx - rx * 0.8} {cy + ry} L{cx - rx * 0.6} {cy + ry + 6} L{cx - rx * 0.3} {cy + ry}', o, 1.1)]

def gear(cx, cy, r=12, o=None, w=1.4):
    teeth = [P(f'M{cx + dx * (r - 2):.0f} {cy + dy * (r - 2):.0f} L{cx + dx * (r + 4):.0f} {cy + dy * (r + 4):.0f}', o, 1.8)
             for dx, dy in [(0, -1), (1, 0), (0, 1), (-1, 0)]]
    return [C(cx, cy, r, None, w), C(cx, cy, r / 3, o, 1)] + teeth

def rocket(x, y, s=24, o=None, w=1.5):
    return P(f'M{x} {y - s} C{x + s * 0.4} {y - s * 0.6} {x + s * 0.4} {y + s * 0.3} {x} {y + s * 0.4} C{x - s * 0.4} {y + s * 0.3} {x - s * 0.4} {y - s * 0.6} {x} {y - s} Z M{x} {y + s * 0.4} L{x} {y + s * 0.7}', None, w)

def comet(x, y, s=12):
    return [C(x, y, s * 0.35, None, 1.4), P(f'M{x} {y} L{x + s * 2} {y - s * 0.8}', 0.5, 1)]

def ripple(cx, cy, r, o=None, w=1):
    return E(cx, cy, r, r * 0.3, o, w)

def skull_mask(cx, cy, r=12):
    return [C(cx, cy, r, None, 1.4), C(cx - 4, cy - 1, 2, 0.6, 1), C(cx + 4, cy - 1, 2, 0.6, 1), P(f'M{cx - 3} {cy + 6} L{cx + 3} {cy + 6}', 0.5, 1)]

D = {}
D['deepwater_horizon_oil_spill'] = [(0, [P('M10 74 L90 74', None, 1.4)]), (4, [drop(50, 40, 14, None, 1.6)]), (6, [P('M16 84 C30 80 40 88 50 84 C60 80 70 88 84 84', 0.5, 1.1)])]
D['exxon_valdez_oil_spill'] = [(0, [ship(20, 60, 36, None, 1.5)]), (4, [wave(72, 10, 90, 4, 3, 0.5, 1.1)]), (6, [drop(70, 36, 8, 0.6, 1.1)])]
D['minamata_disease_disaster'] = [(0, [P('M30 84 L30 40 L70 40 L70 84 Z', None, 1.5)]), (4, [C(50, 36, 6, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['seveso_disaster'] = [(0, [R(20, 36, 60, 40, 3, None, 1.5)]), (4, [cloud_shape(62, 26, 10, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['three_mile_island_accident'] = [(0, [P('M40 84 L40 56 C40 36 60 36 60 56 L60 84', None, 1.5)]), (4, [cloud_shape(50, 26, 12, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tunguska_event'] = [(0, comet(34, 28, 12)), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M52 80 L76 62 M58 84 L80 72 M46 84 L66 84', 0.5, 1.1)])]
D['chelyabinsk_meteor_event'] = [(0, comet(30, 26, 14)), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M50 60 L66 52 M48 70 L60 66', 0.5, 1.1), C(74, 42, 2, 0.6, 1)])]
D['1906_san_francisco_earthquake'] = [(0, [P('M10 60 L36 60 L46 50 L60 66 L74 56 L90 60', None, 1.5)]), (4, [house(64, 40, 16, 0.6, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['2011_tohoku_earthquake'] = [(0, wave(64, 10, 90, 8, 3, 0.6, 1.5)), (4, [P('M20 46 L40 46 L44 34 L60 34', 0.5, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['2004_indian_ocean_tsunami'] = [(0, wave(60, 10, 90, 10, 3, 0.6, 1.5)), (4, [P('M20 46 L50 40 L86 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lisbon_earthquake_of_1755'] = [(0, [R(20, 40, 16, 40, 1, None, 1.4), R(44, 30, 16, 50, 1, None, 1.4), R(68, 46, 12, 34, 1, None, 1.4)]), (4, [P('M14 60 L40 52 L60 66', 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mount_tambora_eruption'] = [(0, mountain(50, 84, 32, None, 1.5)), (4, [P('M50 52 L50 20 M44 26 L56 26', 0.6, 1.2)]), (6, [cloud_shape(30, 24, 10, 0.5, 1)])]
D['krakatoa_eruption'] = [(0, [P('M20 84 C30 60 42 60 50 70 C58 60 70 60 80 84', None, 1.5)]), (4, [flame(50, 56, 16, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mount_st_helens_eruption'] = [(0, mountain(50, 84, 30, None, 1.5)), (4, [P('M44 54 L50 42 L56 54', 0.6, 1.1), cloud_shape(64, 28, 10, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['yellowstone_supereruption_hypothesis'] = [(0, [E(50, 60, 32, 10, None, 1.5)]), (4, [flame(50, 56, 14, 0.6, 1.2)]), (6, [P('M26 66 L74 66', 0.4, 1)])]
D['hindenburg_disaster'] = [(0, airship(48, 40, 32, 10, None, 1.5)), (4, [flame(74, 56, 12, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['titanic_sinking'] = [(0, ship(16, 58, 40, None, 1.5)), (4, [wave(70, 10, 90, 4, 3, 0.5, 1.1)]), (6, [P('M70 40 L74 30 L78 40', 0.5, 1)])]
D['challenger_disaster'] = [(0, rocket(44, 38, 22, None, 1.5)), (4, [flame(44, 60, 14, 0.6, 1.2)]), (6, [cloud_shape(70, 50, 8, 0.5, 1)])]
D['columbia_shuttle_disaster'] = [(0, rocket(50, 40, 22, None, 1.5)), (4, [P('M30 70 L40 56 M70 70 L60 56', 0.5, 1.1)]), (6, [C(76, 28, 3, 0.6, 1)])]
D['rana_plaza_collapse'] = [(0, [R(22, 30, 56, 54, 1, None, 1.5)]), (4, [P('M30 30 L40 84 M50 30 L60 84 M70 30 L80 84', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sampoong_department_store_collapse'] = [(0, [R(18, 26, 64, 58, 2, None, 1.5)]), (4, [P('M18 50 L82 50 M50 26 L50 84', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['great_molasses_flood'] = [(0, [R(18, 40, 30, 44, 4, None, 1.4)]), (4, [wave(66, 14, 86, 6, 3, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['johnstown_flood'] = [(0, [wave(58, 10, 90, 8, 3, 0.6, 1.4)]), (4, [house(64, 40, 16, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['galveston_hurricane_of_1900'] = [(0, [sun(50, 40, 6, None, 1.2)]), (4, [P('M20 40 C30 30 40 52 50 40 C60 30 70 52 80 40', 0.6, 1.1)]), (6, [wave(70, 10, 90, 6, 3, 0.5, 1.1)])]
D['hurricane_katrina'] = [(0, [P('M50 30 C20 40 20 66 50 70 C80 66 80 40 50 30 Z', None, 1.4), C(50, 50, 4, 0.6, 1)]), (4, [P('M36 54 C40 46 60 46 64 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cyclone_nargis'] = [(0, [P('M50 30 C20 40 20 66 50 70 C80 66 80 40 50 30 Z', None, 1.4)]), (4, [P('M36 54 C40 46 60 46 64 54', 0.5, 1)]), (6, [wave(74, 10, 90, 6, 3, 0.5, 1.1)])]
D['typhoon_haiyan'] = [(0, [P('M50 30 C20 40 20 66 50 70 C80 66 80 40 50 30 Z', None, 1.4), C(50, 50, 6, None, 1)]), (4, [P('M36 54 C40 46 60 46 64 54', 0.5, 1)]), (6, [wave(74, 10, 90, 6, 3, 0.5, 1.1)])]
D['european_heatwave_of_2003'] = [(0, [sun(50, 40, 12, None, 1.5)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M30 66 C34 60 38 66 42 60 M56 66 C60 60 64 66 68 60', 0.5, 1)])]
D['2021_pacific_northwest_heat_dome'] = [(0, [sun(50, 36, 10, None, 1.5)]), (4, [E(50, 46, 40, 6, 0.5, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['great_smog_of_1952'] = [(0, [P('M10 56 C30 48 40 66 60 56 C70 50 80 60 90 54 M10 70 C30 62 40 80 60 70 C70 64 80 72 90 68', None, 1.5)]), (4, [house(30, 38, 14, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['london_beer_flood'] = [(0, [bottle(40, 22, 84)]), (4, [wave(72, 40, 90, 4, 2, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['great_fire_of_london'] = [(0, [house(20, 56, 16, None, 1.4), house(40, 50, 18, None, 1.4)]), (4, [flame(66, 56, 16, 0.6, 1.2), flame(54, 46, 10, 0.5, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['chicago_fire_of_1871'] = [(0, [house(20, 52, 16, None, 1.4), house(40, 50, 18, None, 1.4)]), (4, [flame(68, 58, 18, 0.6, 1.2)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['triangle_shirtwaist_factory_fire'] = [(0, [R(20, 26, 60, 58, 2, None, 1.5)]), (4, [R(30, 36, 12, 12, 0, 0.5, 1), R(54, 36, 12, 12, 0, 0.5, 1), R(30, 56, 12, 12, 0, 0.5, 1)]), (6, [flame(50, 26, 10, 0.6, 1.1)])]
D['grenfell_tower_fire'] = [(0, [R(30, 20, 40, 66, 2, None, 1.5)]), (4, [P('M30 40 L70 40 M30 60 L70 60', 0.4, 1), P('M50 22 C44 16 56 14 50 8', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['station_nightclub_fire'] = [(0, [R(20, 40, 60, 40, 3, None, 1.5)]), (4, [flame(50, 40, 16, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['centralia_mine_fire'] = [(0, [P('M14 84 L86 84', None, 1.2), P('M30 84 L30 62 M30 62 L40 62 L40 84', None, 1.4)]), (4, [flame(46, 56, 14, 0.6, 1.2)]), (6, [P('M24 74 C30 70 36 74 42 70 M54 74 C60 70 66 74 72 70', 0.5, 1)])]
D['sichuan_earthquake'] = [(0, [P('M10 60 L36 60 L46 50 L60 66 L74 56 L90 60', None, 1.5)]), (4, [house(64, 40, 16, 0.6, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['tangshan_earthquake'] = [(0, [P('M10 60 L36 60 L46 50 L60 66 L74 56 L90 60', None, 1.5)]), (4, [house(30, 40, 16, 0.6, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['bhola_cyclone'] = [(0, [P('M50 30 C20 40 20 66 50 70 C80 66 80 40 50 30 Z', None, 1.4)]), (4, [wave(74, 10, 90, 6, 3, 0.5, 1.1)]), (6, [house(30, 56, 14, 0.6, 1)])]
D['banqiao_dam_failure'] = [(0, [P('M14 40 L86 40 L86 84 L14 84 Z', None, 1.4), P('M14 60 L86 60', 0.4, 1)]), (4, [wave(72, 14, 86, 8, 3, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['aral_sea_ecological_disaster'] = [(0, [P('M10 66 C30 60 50 72 90 64', None, 1.4)]), (4, [P('M20 76 L80 76', 0.4, 1)]), (6, [P('M30 50 L30 40 M52 50 L52 36 M72 50 L72 42', 0.5, 1)])]
D['love_canal_environmental_crisis'] = [(0, [house(24, 56, 18, None, 1.4), house(56, 56, 18, None, 1.4)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [drop(50, 32, 8, 0.6, 1.1)])]
D['great_barrier_reef_bleaching_event'] = [(0, [P('M10 74 C30 60 40 84 60 70 C70 62 80 74 90 66', None, 1.4)]), (4, [C(30, 56, 4, 0.5, 1), C(62, 54, 5, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['amazon_rainforest_fires'] = [(0, [tree(30, 54, 14, None, 1.4), tree(54, 50, 16, None, 1.4)]), (4, [flame(74, 62, 14, 0.6, 1.2)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['exxon_valdez_ecological_impact'] = [(0, [wave(70, 10, 90, 4, 3, 0.5, 1.1)]), (4, [drop(40, 50, 10, 0.6, 1.1), drop(60, 46, 8, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['germ_theory_of_disease'] = [(0, [C(50, 46, 18, None, 1.5)]), (4, [C(40, 40, 3, 0.6, 1), C(60, 52, 3, 0.6, 1), C(44, 60, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['miasma_theory'] = [(0, [cloud_shape(50, 46, 16, None, 1.4)]), (4, [P('M26 70 C30 64 34 72 38 66 M50 72 C54 66 58 74 62 68', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cell_theory'] = [(0, [C(36, 44, 14, None, 1.4), C(64, 44, 14, None, 1.4), C(50, 68, 12, None, 1.4)]), (4, [C(36, 44, 4, 0.6, 1), C(64, 44, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['humoral_theory'] = [(0, [C(36, 30, 6, None, 1.2), C(50, 46, 6, None, 1.2), C(36, 62, 6, None, 1.2), C(64, 30, 6, None, 1.2)]), (4, [P('M30 40 L44 40 M56 52 L70 52', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[750:800]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_016.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 16 written', len(out))
