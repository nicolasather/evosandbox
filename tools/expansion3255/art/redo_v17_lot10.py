"""Lot 10 (items 500-549), approved sample standard. Writes batch_011.json as a full 50-item set."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]

def hatch(x0, y0, x1, y1, n, o=0.22, w=0.6, slant=3):
    d = ''
    for i in range(n):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        d += f'M{x:.1f} {y0} L{x - slant:.1f} {y1} '
    return P(d, o, w)

def gnd(o=0.3):
    return P('M16 84 L84 84', o, 0.8)

def dot(x, y, r=1.2, o=0.6):
    return C(x, y, r, o, 1)

def head(cx=50, cy=40, r=12):
    """profile-like bust: head circle plus shoulders"""
    return [C(cx, cy, r, None, 1.5), P(f'M{cx-26} 84 Q{cx-26} {cy+r+8} {cx} {cy+r+8} Q{cx+26} {cy+r+8} {cx+26} 84', None, 1.3)]

def bust_hair(cx=50, cy=40, r=12, o=0.35):
    return [P(f'M{cx-r} {cy-2} Q{cx} {cy-r-6} {cx+r} {cy-2}', o, 0.9), hatch(cx-26, cy+r, cx+26, 84, 4, 0.1, 0.5, 2)]

D = {}
D['glacier'] = [
 (0, [P('M14 70 L30 40 L44 52 L56 30 L72 48 L86 70 Z', None, 1.5)]),
 (2, [P('M30 60 Q50 54 70 60 M30 68 Q50 62 70 68', 0.35, 0.8), hatch(18, 34, 82, 78, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['ice_core'] = [
 (0, [R(40, 14, 20, 70, 10, None, 1.5), E(50, 14, 10, 3, None, 1.2)]),
 (2, [P('M42 30 L58 30 M42 44 L58 44 M42 58 L58 58 M42 72 L58 72', 0.35, 0.8), hatch(36, 18, 64, 80, 4, 0.1, 0.5, 2)]),
 (3, [dot(72, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['coral_reef'] = [
 (0, [P('M20 80 Q24 54 36 56 Q40 40 50 46 Q58 30 66 44 Q76 46 74 60 Q84 62 80 80 Z', None, 1.5)]),
 (2, [P('M32 66 Q40 60 46 66 M56 62 Q62 56 68 62', 0.35, 0.8), hatch(18, 40, 82, 80, 6, 0.1, 0.5, 2)]),
 (3, [dot(72, 22, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['hydrothermal_vent'] = [
 (0, [P('M34 84 L38 60 Q40 50 50 50 Q60 50 62 60 L66 84 Z', None, 1.5), P('M46 50 Q48 38 46 30 M54 50 Q56 40 60 36', None, 1.2)]),
 (2, [P('M42 62 Q50 58 58 62', 0.35, 0.8), hatch(32, 40, 68, 80, 4, 0.1, 0.5, 2)]),
 (3, [C(46, 26, 2, 0.5, 1), C(60, 24, 2, 0.5, 1), dot(76, 24, 1.2, 0.5)]),
 (5, [gnd(), dot(82, 26)]),
]
D['isaac_newton'] = head(50, 40, 12) + [R(32, 52, 36, 4, 1, None, 1.0)]
D['charles_darwin'] = head(50, 40, 12) + [P('M40 58 Q50 62 60 58', 0.35, 0.8)]
D['albert_einstein'] = head(50, 40, 12) + [P('M38 30 Q50 22 62 30', 0.35, 0.8)]
D['marie_curie'] = head(50, 40, 12) + [P('M40 22 Q50 16 60 22', 0.35, 0.8)]
D['galileo_galilei'] = head(50, 40, 12) + [C(50, 60, 4, 0.35, 0.8)]
D['nikola_tesla'] = head(50, 40, 12) + [P('M34 30 L66 30', 0.35, 0.8)]
D['michael_faraday'] = head(50, 40, 12) + [P('M40 58 L60 58', 0.35, 0.8)]
D['james_clerk_maxwell'] = head(50, 40, 12) + [P('M40 22 L60 22', 0.35, 0.8)]
D['ada_lovelace'] = head(50, 40, 12) + [P('M38 30 Q50 20 62 30', 0.35, 0.8)]
D['alan_turing'] = head(50, 40, 12) + [P('M40 58 L60 58', 0.35, 0.8)]
D['johannes_kepler'] = head(50, 40, 12) + [C(68, 26, 3, 0.5, 1)]
D['nicolaus_copernicus'] = head(50, 40, 12) + [C(30, 24, 3, 0.5, 1), C(70, 24, 3, 0.5, 1)]
D['archimedes'] = head(50, 40, 12) + [P('M40 22 Q50 14 60 22', 0.35, 0.8)]
D['euclid'] = head(50, 40, 12) + [P('M36 30 L64 30', 0.35, 0.8)]
D['aristotle'] = head(50, 40, 12) + [P('M40 56 Q50 62 60 56', 0.35, 0.8)]
D['ibn_al_haytham'] = head(50, 40, 12) + [P('M36 26 Q50 16 64 26', 0.35, 0.8)]
D['leonardo_da_vinci'] = head(50, 40, 12) + [P('M38 58 Q50 64 62 58 M44 28 Q50 24 56 28', 0.35, 0.8)]
D['benjamin_franklin'] = head(50, 40, 12) + [P('M40 22 L60 22', 0.35, 0.8)]
D['james_watt'] = head(50, 40, 12) + [P('M42 58 L58 58', 0.35, 0.8)]
D['alexander_graham_bell'] = head(50, 40, 12) + [P('M40 26 Q50 20 60 26', 0.35, 0.8)]
D['thomas_edison'] = head(50, 40, 12) + [C(50, 22, 3, 0.5, 1)]
D['louis_pasteur'] = head(50, 40, 12) + [P('M38 30 Q50 22 62 30', 0.35, 0.8)]
D['gregor_mendel'] = head(50, 40, 12) + [C(50, 62, 3, 0.35, 0.8)]
D['rosalind_franklin'] = head(50, 40, 12) + [P('M38 56 L62 56', 0.35, 0.8)]
D['dorothy_hodgkin'] = head(50, 40, 12) + [P('M40 24 Q50 18 60 24', 0.35, 0.8)]
D['lise_meitner'] = head(50, 40, 12) + [P('M40 58 Q50 62 60 58', 0.35, 0.8)]
D['chien_shiung_wu'] = head(50, 40, 12) + [P('M38 22 L62 22', 0.35, 0.8)]
D['niels_bohr'] = head(50, 40, 12) + [C(50, 60, 6, 0.35, 0.8)]
D['max_planck'] = head(50, 40, 12) + [P('M38 30 L62 30', 0.35, 0.8)]
D['erwin_schrodinger'] = head(50, 40, 12) + [P('M40 58 L60 58', 0.35, 0.8)]
D['werner_heisenberg'] = head(50, 40, 12) + [P('M38 56 Q50 60 62 56', 0.35, 0.8)]
D['edwin_hubble'] = head(50, 40, 12) + [C(68, 24, 3, 0.5, 1), P('M68 24 L76 30', 0.35, 0.8)]
D['self_folding_laundry_system'] = [
 (0, [R(22, 30, 56, 44, 4, None, 1.5), P('M22 46 L78 46', 0.35, 0.9)]),
 (2, [P('M32 56 L48 56 M52 60 L68 60', 0.35, 0.8), hatch(18, 26, 82, 78, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['autonomous_dish_unloading_robot'] = [
 (0, [R(20, 60, 60, 14, 3, None, 1.5), P('M30 60 L30 36 L70 36 L70 60', None, 1.3), C(40, 76, 4, None, 1.2), C(60, 76, 4, None, 1.2)]),
 (2, [P('M36 46 L64 46 M36 54 L64 54', 0.35, 0.8), hatch(26, 40, 74, 58, 5, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['self_repairing_furniture'] = [
 (0, [P('M22 56 L78 56 L78 66 L22 66 Z', None, 1.5), P('M30 56 L30 40 L70 40 L70 56', None, 1.3)]),
 (2, [P('M36 48 L64 48 M26 62 L74 62', 0.35, 0.8), hatch(20, 44, 80, 70, 6, 0.1, 0.5, 2)]),
 (3, [P('M46 40 Q50 34 54 40', 0.35, 0.9), dot(76, 24, 1.2, 0.5)]),
 (5, [gnd(), dot(82, 26)]),
]
D['instant_stain_eraser'] = [
 (0, [R(38, 30, 24, 46, 6, None, 1.5), P('M38 40 L62 40', 0.35, 0.9)]),
 (2, [P('M44 50 L56 50 M44 60 L56 60', 0.35, 0.8), hatch(34, 26, 66, 80, 4, 0.1, 0.5, 2)]),
 (3, [dot(72, 26, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['universal_household_robot'] = [
 (0, [R(36, 22, 28, 26, 4, None, 1.5), C(44, 34, 3, None, 1.1), C(56, 34, 3, None, 1.1), P('M50 22 L50 14', None, 1.1), R(32, 50, 36, 26, 4, None, 1.5), P('M24 56 L32 64 M76 56 L68 64', None, 1.2)]),
 (2, [P('M38 60 L62 60 M38 68 L62 68', 0.35, 0.8), hatch(28, 46, 72, 80, 5, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['self_refilling_water_bottle'] = [
 (0, [P('M38 34 L62 34 L62 80 Q62 84 56 84 L44 84 Q38 84 38 80 Z', None, 1.5), R(42, 22, 16, 12, 2, None, 1.2)]),
 (2, [P('M42 50 L58 50 M42 66 L58 66', 0.35, 0.8), hatch(36, 36, 64, 80, 4, 0.1, 0.5, 2)]),
 (3, [P('M50 16 Q54 20 50 24', 0.35, 0.9), dot(74, 26, 1.2, 0.5)]),
 (5, [gnd(), dot(82, 26)]),
]
D['adaptive_privacy_window'] = [
 (0, [R(22, 18, 56, 64, 3, None, 1.5), P('M22 50 L78 50', 0.35, 0.9)]),
 (2, [P('M34 30 L66 30 M34 40 L66 40 M34 60 L66 60 M34 70 L66 70', 0.35, 0.8), hatch(18, 14, 82, 86, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['personal_air_quality_bubble'] = [
 (0, [C(50, 50, 28, None, 1.5), C(50, 50, 20, 0.35, 0.9), C(50, 50, 4, None, 1.1)]),
 (2, [P('M34 40 Q40 36 46 40 M54 60 Q60 56 66 60', 0.35, 0.8), hatch(24, 26, 76, 74, 5, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['automatic_wardrobe_curator'] = [
 (0, [R(20, 20, 60, 56, 3, None, 1.5), P('M50 20 L50 76', None, 1.2), P('M30 36 L30 62 M70 36 L70 62', 0.35, 0.9)]),
 (2, [P('M36 36 L44 36 M56 36 L64 36 M36 50 L44 50 M56 50 L64 50', 0.35, 0.8), hatch(22, 22, 78, 74, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['smart_reusable_packaging'] = [
 (0, [R(28, 34, 44, 40, 4, None, 1.5), P('M28 46 L72 46', 0.35, 0.9), P('M40 34 L40 28 L60 28 L60 34', None, 1.2)]),
 (2, [P('M36 56 L64 56 M36 64 L64 64', 0.35, 0.8), hatch(24, 30, 76, 76, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['self_sorting_recycling_bin'] = [
 (0, [R(26, 24, 48, 56, 4, None, 1.5), P('M26 40 L74 40 M50 40 L50 80', 0.35, 0.9)]),
 (2, [P('M34 50 L42 50 M58 50 L66 50 M34 66 L42 66', 0.35, 0.8), hatch(22, 20, 78, 82, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['portable_clean_air_canopy'] = [
 (0, [P('M16 48 Q50 16 84 48 Q50 56 16 48 Z', None, 1.5), P('M50 48 L50 84', None, 1.2)]),
 (2, [P('M26 46 Q50 34 74 46', 0.35, 0.8), hatch(18, 30, 82, 56, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['instant_shoe_fitting_device'] = [
 (0, [P('M22 64 L22 40 L50 36 L70 52 L78 52 L78 64 Z', None, 1.5)]),
 (2, [P('M30 56 L60 56 M30 64 L72 64', 0.35, 0.8), hatch(20, 40, 80, 70, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]
D['self_adjusting_mattress'] = [
 (0, [R(18, 50, 64, 22, 8, None, 1.5), P('M18 60 L82 60', 0.35, 0.9)]),
 (2, [P('M28 54 Q50 50 72 54 M28 66 Q50 62 72 66', 0.35, 0.8), hatch(16, 44, 84, 74, 6, 0.1, 0.5, 2)]),
 (3, [dot(76, 24, 1.2, 0.5), P('M16 84 L84 84', 0.35, 0.9)]),
 (5, [gnd(), dot(82, 26)]),
]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[500:550]
    ids = [i['id'] for i in items]
    missing = set(ids) - set(D)
    print('missing', missing, 'extra', set(D) - set(ids))
    out = {}
    for k in ids:
        layers = D[k]
        if layers and isinstance(layers[0], str):  # people entries: flat element list from head()/bust helpers
            layers = [(0, layers)]
        out[k] = render(k, [(z, flat(e)) for z, e in layers])
    (ROOT / 'data/expansion/art_redraw/batch_011.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('lot10 written', len(out))
