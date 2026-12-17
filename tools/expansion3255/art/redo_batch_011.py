"""Batch 11 (items 500-549). People are respectful line portrait tokens (head, shoulders, hair, collar) only.
Future concepts are drawn as hypothetical devices, not as existing technology."""
import json
from pathlib import Path
from render import render, P, C, E, R

ROOT = Path(__file__).resolve().parents[3]

def portrait(hair, collar, extra=None):
    """Shared line-portrait token: head oval, shoulders, hair and collar lines. Only the detail varies."""
    base = [P('M30 88 C30 66 38 60 50 60 C62 60 70 66 70 88', None, 1.6), E(50, 42, 16, 20, None, 1.6)]
    return [P(hair, 0.7, 1.4), P(collar, 0.5, 1.2)] + (extra or []) + base

D = {}
D['glacier'] = [
 (0, [P('M8 70 L30 46 L44 56 L62 30 L92 70 Z', None, 1.6)]),
 (6, [P('M30 46 L40 62 M62 30 L58 52 M44 56 L36 70', 0.5, 1.2)]),
 (8, [P('M14 84 L86 84', 0.4, 1)]),
 (-4, [E(50, 90, 40, 3, 0.35, 1.1)]),
]
D['ice_core'] = [
 (0, [R(40, 12, 20, 76, 10, None, 1.6)]),
 (6, [P('M40 26 L60 26 M40 38 L60 38 M40 50 L60 50 M40 62 L60 62 M40 74 L60 74', 0.4, 1)]),
 (8, [P('M50 12 L50 88', 0.2, 0.8)]),
 (-4, [E(50, 92, 22, 2.5, 0.35, 1.1)]),
]
D['coral_reef'] = [
 (0, [P('M14 84 C18 60 26 56 30 70 C34 50 46 46 48 66 C50 40 62 36 64 62 C70 50 80 54 84 84', None, 1.6)]),
 (6, [P('M30 70 L24 60 M48 66 L42 54 M64 62 L70 50', 0.5, 1.2)]),
 (8, [C(20, 30, 1.2, 0.5, 1), C(78, 28, 1.2, 0.5, 1), C(50, 24, 1.2, 0.5, 1)]),
 (-4, [E(50, 90, 40, 3, 0.35, 1.1)]),
]
D['hydrothermal_vent'] = [
 (0, [P('M24 86 L36 60 L44 62 L50 40 L56 62 L64 60 L76 86 Z', None, 1.6)]),
 (6, [P('M50 40 C46 30 54 24 50 16 M44 32 C40 22 48 16 44 8', 0.6, 1.2)]),
 (8, [C(30, 30, 1.2, 0.5, 1), C(66, 24, 1.2, 0.5, 1)]),
 (-4, [E(50, 90, 36, 3, 0.35, 1.1)]),
]
D['isaac_newton'] = portrait('M32 46 C30 30 40 22 50 22 C62 22 70 32 68 46', 'M42 60 L50 68 L58 60', [P('M40 36 L46 38 M56 38 L62 36', 0.5, 1)])
D['charles_darwin'] = portrait('M34 48 C30 34 38 24 50 24 C62 24 72 34 66 48 C68 40 62 36 56 36', 'M44 60 L50 70 L56 60', [P('M40 48 C42 56 58 56 60 48', 0.5, 1.2)])
D['albert_einstein'] = portrait('M30 44 C28 28 38 20 50 20 C64 20 74 30 70 44', 'M42 60 L50 66 L58 60', [P('M38 40 C44 36 50 40 52 36 C56 40 62 36 66 40', 0.5, 1)])
D['marie_curie'] = portrait('M30 50 C30 30 40 22 50 22 C62 22 72 32 70 50', 'M42 62 L58 62', [P('M38 36 L50 30 L62 36', 0.5, 1.2)])
D['galileo_galilei'] = portrait('M32 46 C32 30 40 24 50 24 C60 24 68 30 68 46', 'M44 60 L50 66 L56 60', [P('M36 34 C44 28 56 28 64 34', 0.5, 1.2)])
D['nikola_tesla'] = portrait('M30 42 C30 24 40 18 50 18 C60 18 70 24 70 42 C70 36 64 30 50 30 C36 30 30 36 30 42', 'M44 60 L56 60', [P('M42 22 L58 22 M50 14 L50 22', 0.5, 1)])
D['michael_faraday'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L58 60', [P('M40 30 L60 30', 0.4, 1)])
D['james_clerk_maxwell'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L50 68 L58 60', [P('M38 40 C44 44 56 44 62 40', 0.5, 1.2)])
D['ada_lovelace'] = portrait('M28 52 C26 30 40 20 50 20 C62 20 74 30 72 52 C72 60 66 62 62 56', 'M42 60 L58 60', [P('M36 34 C40 28 50 26 60 30', 0.5, 1.2)])
D['alan_turing'] = portrait('M32 46 C30 30 40 22 50 22 C62 22 70 30 68 46', 'M44 60 L56 60', [P('M40 34 L56 34', 0.4, 1)])
D['johannes_kepler'] = portrait('M32 48 C30 30 40 22 50 22 C60 22 70 30 68 48', 'M42 60 L50 66 L58 60', [P('M36 30 C44 26 56 26 64 30', 0.5, 1.2)])
D['nicolaus_copernicus'] = portrait('M32 48 C30 32 40 22 50 22 C60 22 70 32 68 48', 'M44 60 L56 60', [P('M40 38 L60 38', 0.4, 1), C(50, 14, 2, 0.5, 1)])
D['archimedes'] = portrait('M30 48 C30 30 40 20 50 20 C62 20 72 30 70 48 C64 44 56 44 50 48 C44 44 36 44 30 48', 'M42 60 L50 70 L58 60', [P('M36 34 C44 28 56 28 64 34', 0.5, 1.2)])
D['euclid'] = portrait('M30 46 C30 28 40 22 50 22 C62 22 72 30 70 46', 'M42 60 L58 60', [P('M38 32 L62 32 M38 40 L62 40', 0.4, 1)])
D['aristotle'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L50 66 L58 60', [P('M40 38 C46 42 54 42 60 38', 0.5, 1.2)])
D['ibn_al_haytham'] = portrait('M30 48 C30 30 40 22 50 22 C60 22 70 30 70 48', 'M44 60 L56 60', [P('M36 30 L44 26 M56 26 L64 30', 0.5, 1.2)])
D['leonardo_da_vinci'] = portrait('M28 52 C26 30 40 20 50 20 C62 20 74 30 72 52', 'M42 60 L58 60', [P('M34 44 C40 40 48 44 52 40 C56 44 64 40 66 44', 0.5, 1.2)])
D['benjamin_franklin'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L58 60', [P('M40 34 C44 30 56 30 60 34', 0.5, 1.2), P('M30 28 L36 34', 0.4, 1)])
D['james_watt'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M44 60 L56 60', [P('M40 32 C50 28 60 32 62 40', 0.5, 1.2)])
D['alexander_graham_bell'] = portrait('M32 48 C30 32 40 22 50 22 C60 22 70 32 68 48', 'M42 60 L58 60', [P('M38 40 C44 44 56 44 62 40', 0.5, 1.2)])
D['thomas_edison'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L58 60', [P('M40 32 C50 28 60 32 62 40', 0.5, 1.2)])
D['louis_pasteur'] = portrait('M32 48 C30 32 40 22 50 22 C60 22 70 32 68 48', 'M44 60 L56 60', [P('M40 38 C44 34 56 34 60 38', 0.5, 1.2)])
D['gregor_mendel'] = portrait('M32 48 C30 32 40 22 50 22 C60 22 70 32 68 48', 'M42 60 L50 68 L58 60', [P('M38 36 L62 36', 0.4, 1)])
D['rosalind_franklin'] = portrait('M30 50 C30 30 40 22 50 22 C62 22 72 32 70 50', 'M42 60 L58 60', [P('M40 34 C46 30 54 30 60 34', 0.5, 1.2)])
D['dorothy_hodgkin'] = portrait('M30 50 C30 30 40 22 50 22 C62 22 72 32 70 50', 'M44 60 L56 60', [P('M38 38 C46 34 54 34 62 38', 0.5, 1.2)])
D['lise_meitner'] = portrait('M32 48 C30 32 40 22 50 22 C60 22 70 32 68 48', 'M42 60 L58 60', [P('M38 36 L44 40 M56 40 L62 36', 0.5, 1.2)])
D['chien_shiung_wu'] = portrait('M30 48 C30 30 40 22 50 22 C60 22 70 30 70 48', 'M42 60 L58 60', [P('M40 36 C46 32 54 32 60 36', 0.5, 1.2)])
D['niels_bohr'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L50 68 L58 60', [P('M40 38 L60 38', 0.4, 1)])
D['max_planck'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M44 60 L56 60', [P('M40 34 C48 30 56 34 60 40', 0.5, 1.2)])
D['erwin_schrodinger'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L58 60', [P('M38 40 C44 36 56 36 62 40', 0.5, 1.2)])
D['werner_heisenberg'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M44 60 L50 66 L56 60', [P('M40 38 C46 34 54 34 60 38', 0.5, 1.2)])
D['edwin_hubble'] = portrait('M32 46 C30 30 40 22 50 22 C60 22 70 30 68 46', 'M42 60 L58 60', [P('M38 36 C44 32 56 32 62 36', 0.5, 1.2), C(60, 36, 3, 0.5, 1)])

FUT = {}
FUT['self_folding_laundry_system'] = [
 (0, [R(16, 22, 68, 56, 4, None, 1.6), P('M30 22 L30 78 M70 22 L70 78', 0.5, 1.2)]),
 (6, [P('M36 40 C44 46 50 36 58 44 M40 60 L62 60', 0.5, 1.2), C(50, 30, 2, 0.6, 1)]),
 (8, [P('M16 34 L24 34 M76 34 L84 34', 0.5, 1.2)]),
 (-4, [E(50, 84, 36, 3, 0.35, 1.1)]),
]
FUT['autonomous_dish_unloading_robot'] = [
 (0, [R(20, 60, 60, 16, 3, None, 1.6), C(36, 80, 4, None, 1.2), C(64, 80, 4, None, 1.2)]),
 (6, [P('M30 60 L30 36 L50 26 L70 36 L70 60', None, 1.4), R(40, 40, 20, 12, 2, 0.5, 1)]),
 (8, [P('M70 36 L82 28', 0.6, 1.4)]),
 (-4, [E(50, 90, 32, 3, 0.35, 1.1)]),
]
FUT['self_repairing_furniture'] = [
 (0, [R(18, 52, 64, 22, 4, None, 1.6), R(26, 36, 48, 16, 2, None, 1.4)]),
 (6, [P('M34 44 L66 44 M30 60 L70 60', 0.5, 1.2), P('M46 36 L54 36', 0.6, 1.4)]),
 (8, [C(50, 28, 2, 0.5, 1)]),
 (-4, [E(50, 84, 34, 3, 0.35, 1.1)]),
]
FUT['instant_stain_eraser'] = [
 (0, [R(30, 40, 40, 36, 6, None, 1.6)]),
 (6, [C(50, 58, 12, 0.5, 1.2), P('M44 58 L56 58', 0.6, 1.2)]),
 (8, [P('M20 60 C16 52 20 46 26 50 M80 60 C84 68 78 72 72 68', 0.4, 1)]),
 (-4, [E(50, 84, 28, 3, 0.35, 1.1)]),
]
FUT['universal_household_robot'] = [
 (0, [P('M34 30 C34 20 66 20 66 30 L66 60 L34 60 Z', None, 1.6), R(30, 60, 40, 22, 4, None, 1.6)]),
 (6, [C(44, 40, 3, 0.6, 1), C(56, 40, 3, 0.6, 1), P('M30 66 L14 80 M70 66 L86 80', 0.6, 1.4)]),
 (8, [P('M50 20 L50 12', 0.6, 1.2)]),
 (-4, [E(50, 90, 26, 3, 0.35, 1.1)]),
]
FUT['self_refilling_water_bottle'] = [
 (0, [P('M38 30 L62 30 L66 48 L66 80 C66 86 34 86 34 80 L34 48 Z', None, 1.6), R(42, 20, 16, 10, 2, None, 1.2)]),
 (6, [P('M38 60 L62 60', 0.5, 1.2), P('M50 62 C48 68 52 70 50 76', 0.5, 1)]),
 (8, [C(50, 14, 2, 0.5, 1)]),
 (-4, [E(50, 90, 22, 3, 0.35, 1.1)]),
]
FUT['adaptive_privacy_window'] = [
 (0, [R(18, 18, 64, 64, 2, None, 1.6)]),
 (6, [P('M26 26 L74 26 M26 38 L74 38 M26 50 L74 50 M26 62 L74 62 M26 74 L74 74', 0.4, 1)]),
 (8, [C(50, 50, 6, 0.5, 1)]),
 (-4, [E(50, 88, 34, 3, 0.35, 1.1)]),
]
FUT['personal_air_quality_bubble'] = [
 (0, [C(50, 50, 32, None, 1.6)]),
 (6, [C(50, 50, 20, 0.4, 1), P('M30 44 C40 36 60 36 70 44', 0.5, 1.2)]),
 (8, [C(50, 50, 4, 0.6, 1)]),
 (-4, [E(50, 90, 26, 3, 0.35, 1.1)]),
]
FUT['automatic_wardrobe_curator'] = [
 (0, [R(20, 14, 60, 72, 2, None, 1.6), P('M50 14 L50 86', 0.5, 1.2)]),
 (6, [P('M30 30 L44 30 M56 30 L70 30 M30 50 L44 50 M56 50 L70 50', 0.5, 1.2)]),
 (8, [C(40, 70, 2, 0.6, 1), C(60, 70, 2, 0.6, 1)]),
 (-4, [E(50, 90, 34, 3, 0.35, 1.1)]),
]
FUT['smart_reusable_packaging'] = [
 (0, [R(22, 34, 56, 44, 4, None, 1.6), P('M22 46 L78 46', 0.5, 1.2)]),
 (6, [P('M50 34 L50 46 M40 52 L60 52 M40 64 L60 64', 0.4, 1)]),
 (8, [C(70, 28, 2, 0.5, 1)]),
 (-4, [E(50, 84, 32, 3, 0.35, 1.1)]),
]
FUT['self_sorting_recycling_bin'] = [
 (0, [R(24, 20, 52, 66, 4, None, 1.6), R(30, 10, 40, 10, 2, None, 1.2)]),
 (6, [P('M24 52 L76 52 M24 68 L76 68', 0.5, 1.2), C(50, 40, 4, 0.6, 1)]),
 (8, [P('M42 40 L46 36 M54 40 L50 36', 0.5, 1)]),
 (-4, [E(50, 90, 30, 3, 0.35, 1.1)]),
]
FUT['portable_clean_air_canopy'] = [
 (0, [P('M10 60 C10 26 90 26 90 60 Z', None, 1.6)]),
 (6, [P('M30 60 L30 80 M70 60 L70 80', 0.6, 1.4), C(50, 46, 6, 0.5, 1)]),
 (8, [P('M24 40 C34 36 44 44 50 40 C56 36 66 44 76 40', 0.4, 1)]),
 (-4, [E(50, 88, 30, 3, 0.35, 1.1)]),
]
FUT['instant_shoe_fitting_device'] = [
 (0, [P('M18 70 L18 52 C18 46 32 44 44 46 L80 52 C86 54 86 70 80 72 L18 72 Z', None, 1.6)]),
 (6, [P('M30 60 L40 60 M48 60 L58 60', 0.5, 1.2), C(68, 58, 2, 0.5, 1)]),
 (8, [P('M10 84 L90 84', 0.4, 1)]),
 (-4, [E(50, 90, 34, 3, 0.35, 1.1)]),
]
FUT['self_adjusting_mattress'] = [
 (0, [R(14, 46, 72, 24, 6, None, 1.6)]),
 (6, [P('M22 56 C34 50 46 62 58 56 C70 50 78 58 82 56', 0.5, 1.2)]),
 (8, [P('M20 46 L80 46', 0.3, 1)]),
 (-4, [E(50, 80, 36, 3, 0.35, 1.1)]),
]

ALL = {}
for k, v in D.items():
    ALL[k] = v  # portraits built by helper: convert below
out = {}
for k, v in D.items():
    if isinstance(v, list) and v and isinstance(v[0], str):
        # portrait helper returns a flat list of elements; place into layers
        layers = [(0, v[:2]), (6, v[2:4] if len(v) > 4 else []), (8, v[4:]) if len(v) > 4 else (8, [])]
        out[k] = render(k, [(z, e) for z, e in [(0, v[:2] + v[-2:]), (6, v[2:-2])] if e])
    else:
        out[k] = render(k, v)
for k, v in FUT.items():
    out[k] = render(k, v)

if __name__ == '__main__':
    ids = [i['id'] for i in json.load(open(ROOT / 'data/expansion/items_3255.json'))[500:550]]
    assert set(out) == set(ids), (set(ids) - set(out), set(out) - set(ids))
    (ROOT / 'data/expansion/art_redraw/batch_011.json').write_text(json.dumps({k: out[k] for k in ids}, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 11 written', len(ids))
