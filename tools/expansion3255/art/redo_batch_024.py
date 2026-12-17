"""Batch 24 (items 1150-1199). Condensed matter and plasma, climate and geology, ocean and
atmosphere phenomena. Layered line glyphs using shared helpers from earlier batches."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, sun, bolt, drop, house, tree, cloud_shape, curve
from redo_batch_022 import swirl, flow_lines, tunnel
from redo_batch_021 import magnet
from redo_batch_019 import mito, loop
from redo_batch_023 import spark, grid, fractal_tree

ROOT = Path(__file__).resolve().parents[3]

def lattice_rows(x0=20, y0=30, n=4, step=14, o=0.5):
    return [C(x0 + i * step, y0 + j * step, 1.8, o, 1) for i in range(n) for j in range(n)]

def ripples(cx, cy, n=3, step=8):
    return [E(cx, cy, 6 + i * step, 2.5 + i * step * 0.3, 0.5 - i * 0.1, 1) for i in range(n)]

def layers_strata(x=18, y=30, w=64, h=50, n=4):
    return [P(f'M{x} {y + i * h / n} L{x + w} {y + i * h / n}', 0.5 if i else None, 1.2) for i in range(n + 1)]

def mountain_range(x0=14, base=80, n=3, w=24, h=30):
    d = f'M{x0} {base}'
    for i in range(n):
        cx = x0 + w * (i + 0.5)
        d += f' L{cx} {base - h} L{x0 + w * (i + 1)} {base}'
    return P(d, None, 1.4)

def volcano(cx=50, base=84, h=34, w=36):
    return [P(f'M{cx - w / 2} {base} L{cx - 4} {base - h} L{cx + 4} {base - h} L{cx + w / 2} {base}', None, 1.4), P(f'M{cx - 4} {base - h} L{cx - 2} {base - h - 6} M{cx + 4} {base - h} L{cx + 2} {base - h - 6}', 0.6, 1)]

def cyclone(cx=50, cy=50, r=22, o=0.6):
    return [P(f'M{cx + r * math.cos(a) * (1 - 0.06 * k):.1f} {cy + r * math.sin(a) * (1 - 0.06 * k):.1f} ' +
              ' '.join(f'L{cx + r * (1 - 0.06 * k) * math.cos(a + d):.1f} {cy + r * (1 - 0.06 * k) * math.sin(a + d):.1f}' for d in [0.2]) , o, 1)
            for k, a in enumerate([0.0, 1.5, 3.0])]

def sine_line(y=50, amp=6, n=4, o=0.5):
    return wave(y, 10, 90, amp, n, o, 1.1)

def glacier(x=50, base=82, w=40, h=26):
    return [P(f'M{x - w / 2} {base} L{x - w / 4} {base - h} L{x} {base - h * 0.7} L{x + w / 4} {base - h} L{x + w / 2} {base}', None, 1.4), P(f'M{x - w / 2} {base} L{x + w / 2} {base}', 0.4, 1)]

def coral_fan(x=50, y=84):
    return [P(f'M{x} {y} L{x - 14} {y - 24} M{x} {y} L{x} {y - 30} M{x} {y} L{x + 14} {y - 24}', 0.6, 1.1)]

def shell_spiral(cx=50, cy=50, r=18):
    pts = []
    for t in range(1, 60):
        a = t * 0.3
        rr = r * t / 60
        pts.append(f'{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a):.1f}')
    return P('M' + ' L'.join(pts), None, 1.3)

def tree_ring(cx=50, cy=50, rs=(8, 14, 20, 26)):
    return [C(cx, cy, r, None if i == len(rs) - 1 else 0.5, 1.2) for i, r in enumerate(rs)]

def compass(cx=50, cy=50, r=20):
    return [C(cx, cy, r, None, 1.3), P(f'M{cx} {cy - r} L{cx + 4} {cy} L{cx} {cy + r} L{cx - 4} {cy} Z', None, 1.2)]

def paleo_bands(y=76):
    return [R(14, y - 4 * i, 72, 3, 0, 0.5, 1) for i in range(4)]

def ring_quake(cx=50, cy=50):
    return [C(cx, cy, 6, None, 1.2), C(cx, cy, 14, 0.6, 1), C(cx, cy, 24, 0.4, 1)]

def cliff(x=50, base=84, w=50, h=40):
    return [P(f'M{x - w / 2} {base} L{x - w / 2} {base - h} L{x + w / 2} {base - h * 0.7} L{x + w / 2} {base}', None, 1.4)]

D = {}
D['quantum_hall_effect'] = [(0, [R(22, 34, 56, 32, 2, None, 1.2)]), (4, [P('M22 50 L78 50', 0.5, 1), P('M50 34 L50 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['superfluidity'] = [(0, [R(26, 40, 48, 26, 3, None, 1.3)]), (4, [P('M30 50 C40 42 50 58 60 50 C66 46 70 50 72 52', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bose_einstein_condensate'] = [(0, [C(50, 50, 6, None, 1.2), C(50, 50, 16, 0.5, 1), C(50, 50, 26, 0.3, 1)]), (4, [C(50, 50, 2, 0.9, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fermi_gas'] = [(0, lattice_rows(24, 30, 4, 14, 0.5)), (4, [C(36, 44, 2, 0.8, 1), C(60, 58, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['plasma_physics'] = [(0, [P('M14 50 C30 30 40 70 50 50 C60 30 70 70 86 50', None, 1.3)]), (4, [C(50, 50, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['magnetohydrodynamics'] = [(0, flow_lines(14, 86, 46, 3)), (4, [P('M14 66 C30 60 40 72 50 66 C60 60 70 72 86 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['acoustic_levitation'] = [(0, [C(50, 46, 6, None, 1.2)]), (4, [P('M14 60 C30 50 36 70 50 60 C64 50 70 70 86 60', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sonoluminescence'] = [(0, [C(50, 50, 10, None, 1.2)]), (4, [spark(50, 50, 6), spark(36, 40, 4), spark(66, 64, 4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['continental_drift'] = [(0, [P('M14 42 L40 38 L46 50 L30 60 L14 54 Z', None, 1.2), P('M58 36 L86 34 L86 56 L62 60 L54 46 Z', None, 1.2)]), (4, [P('M42 44 L52 46 M30 56 L60 58', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['seafloor_spreading'] = [(0, [P('M14 60 L40 60 L40 80 L14 80 Z M60 60 L86 60 L86 80 L60 80 Z', None, 1.2)]), (4, [P('M50 60 L50 44 M44 60 L44 46 M56 60 L56 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['wilson_cycle'] = [(0, [P('M50 20 C78 24 80 76 50 80 C22 76 20 24 50 20 Z', None, 1.2)]), (4, [P('M50 30 L50 70', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rock_cycle'] = [(0, [P('M50 20 L80 50 L50 80 L20 50 Z', None, 1.3)]), (4, [P('M36 40 L64 40 M36 60 L64 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['water_cycle'] = [(0, [cloud_shape(34, 30, 10, None, 1.3)]), (4, [drop(60, 50, 6, 0.6, 1.1), drop(44, 66, 6, 0.6, 1.1)]), (6, [wave(80, 10, 90, 3, 3, 0.5, 1)])]
D['milankovitch_cycles'] = [(0, [E(50, 50, 30, 16, None, 1.2)]), (4, [E(50, 50, 18, 6, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['enhanced_greenhouse_effect'] = [(0, [R(14, 22, 72, 44, 4, None, 1.2)]), (4, [P('M30 40 L70 40 M30 52 L70 52', 0.4, 1)]), (6, [C(20, 20, 4, 0.6, 1)])]
D['climate_sensitivity'] = [(0, [P('M14 80 L86 80 M14 80 L14 22', None, 1.2), P('M18 70 C40 66 56 50 84 36', None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(84, 36, 2, 0.6, 1)])]
D['ice_age'] = [(0, glacier(50, 84, 60, 34)), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [C(78, 26, 6, None, 1)])]
D['younger_dryas'] = [(0, glacier(44, 84, 44, 26)), (4, [P('M60 84 L86 84', 0.4, 1)]), (6, [C(78, 28, 6, 0.6, 1)])]
D['snowball_earth'] = [(0, [C(50, 50, 28, None, 1.3)]), (4, [P('M32 34 L68 34 M26 50 L74 50 M32 66 L68 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['great_oxidation_event'] = [(0, [C(50, 50, 24, None, 1.3)]), (4, [P('M36 44 L64 44 M36 56 L64 56', 0.4, 1), spark(70, 26, 4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cambrian_explosion'] = [(0, [P('M30 40 C36 30 46 30 50 40 C54 50 46 60 36 56 Z', None, 1.2)]), (4, [P('M56 36 C62 28 72 30 76 38 C74 46 64 48 58 44 Z', None, 1.2), P('M30 66 L70 66 M46 66 L40 78 M60 66 L66 78', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['permian_triassic_extinction'] = [(0, [P('M14 40 L86 40 M14 60 L86 60 M14 80 L86 80', 0.3, 0.8)]), (4, [P('M30 40 L30 26 M60 40 L60 30', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cretaceous_paleogene_extinction'] = [(0, [C(50, 40, 6, None, 1.3)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M30 60 L70 20', 0.6, 1.1)])]
D['anthropocene_concept'] = [(0, [R(26, 30, 14, 52, 1, None, 1.1), R(44, 44, 14, 38, 1, None, 1.1), R(62, 26, 14, 56, 1, None, 1.1)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [C(70, 18, 2, 0.6, 1)])]
D['holocene'] = [(0, [P('M14 60 C30 52 40 60 50 54 C60 48 70 56 86 50', None, 1.3)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M14 70 L86 70', 0.3, 0.8)])]
D['paleocene_eocene_thermal_maximum'] = [(0, [P('M14 80 L86 80 M14 80 L14 22', None, 1.2), P('M18 40 L40 40 L46 70 L86 70', None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(70, 24, 4, 0.6, 1)])]
D['north_atlantic_oscillation'] = [(0, [P('M14 40 C30 20 40 60 50 40 C60 20 70 60 86 40', None, 1.3)]), (4, [P('M14 60 C30 40 40 80 50 60 C60 40 70 80 86 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['indian_ocean_dipole'] = [(0, [C(30, 50, 10, None, 1.2), C(70, 50, 10, None, 1.2)]), (4, [P('M42 40 L58 40 M42 60 L58 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['atmospheric_river'] = [(0, [P('M10 30 C30 20 40 40 60 30 C70 24 80 34 90 28', 0.5, 1), P('M10 46 C30 36 40 56 60 46 C70 40 80 50 90 44', 0.5, 1)]), (4, [cloud_shape(30, 66, 8, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polar_vortex'] = [(0, cyclone(50, 46, 24, 0.6)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 46, 3, None, 1.1)])]
D['monsoon'] = [(0, cloud_shape(50, 30, 12, None, 1.3)), (4, [drop(38, 56, 5, 0.6, 1), drop(52, 60, 5, 0.6, 1), drop(66, 54, 5, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hadley_cell'] = [(0, [P('M14 60 C14 20 86 20 86 60', None, 1.2), P('M14 60 C14 80 86 80 86 60', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 60, 2, 0.6, 1)])]
D['coriolis_effect'] = [(0, [C(50, 50, 22, None, 1.2)]), (4, [P('M50 50 C60 40 60 28 50 26', None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ocean_conveyor_belt'] = [(0, [P('M14 46 C30 30 60 30 86 46 C60 66 30 66 14 46 Z', None, 1.2)]), (4, [P('M30 46 L70 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['upwelling'] = [(0, flow_lines(14, 86, 56, 3)), (4, [P('M50 74 L50 46', 0.6, 1), P('M46 50 L50 44 L54 50', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tidal_bore'] = [(0, [P('M14 76 L86 76', None, 1.2), P('M14 70 C30 56 46 66 60 50 C66 44 78 46 86 40', None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M60 50 L74 32', 0.5, 1)])]
D['storm_surge'] = [(0, [P('M14 70 C30 60 46 74 60 62 C70 56 80 64 86 60', None, 1.4)]), (4, [wave(78, 10, 90, 4, 3, 0.5, 1)]), (6, [cloud_shape(50, 26, 10, None, 1.2)])]
D['seiche'] = [(0, [P('M14 60 C30 52 50 66 86 56', None, 1.4)]), (4, [P('M14 76 C30 68 50 80 86 70', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ocean_gyre'] = [(0, [P('M22 30 L78 30 L78 74 L22 74 Z', None, 1.2), P('M22 52 C40 60 60 44 78 52', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 52, 2, 0.6, 1)])]
D['subduction_zone'] = [(0, [P('M14 40 L60 40 L86 74 L40 74 Z', None, 1.2)]), (4, [P('M60 40 L86 20 L86 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mid_ocean_ridge'] = [(0, [P('M14 60 L40 60 L46 46 L54 46 L60 60 L86 60', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M50 46 L50 36', 0.5, 1)])]
D['hotspot_volcano'] = [(0, volcano(50, 84, 34, 36)), (4, [C(24, 80, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['caldera'] = [(0, [P('M14 76 C30 62 40 74 50 72 C60 70 70 64 86 76', None, 1.3)]), (4, [E(50, 60, 18, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['karst_landscape'] = [(0, [C(26, 60, 6, None, 1.2), C(46, 52, 8, None, 1.2), C(68, 60, 6, None, 1.2)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M30 74 L30 84 M50 76 L50 84', 0.5, 1)])]
D['ice_shelf'] = [(0, [P('M14 60 L86 60 L86 80 L14 80 Z', None, 1.2)]), (4, [P('M14 66 L86 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tree_ring_climate_record'] = [(0, tree_ring(50, 50, (8, 14, 20, 26))), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M50 50 L76 36', 0.5, 1)])]
D['sediment_core'] = [(0, [R(38, 16, 24, 68, 2, None, 1.3)]), (4, [P('M38 30 L62 30 M38 44 L62 44 M38 58 L62 58 M38 72 L62 72', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['paleomagnetism'] = [(0, compass(50, 50, 20)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M50 30 L50 70', 0.4, 1)])]
D['geomagnetic_reversal'] = [(0, magnet(50, 40, 16, None, 1.3)), (4, [P('M14 70 L86 70', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['aurora'] = [(0, [P('M14 30 C30 20 40 40 50 28 C60 16 74 38 86 28', None, 1.2), P('M14 40 C30 30 40 50 50 38 C60 26 74 48 86 38', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M30 66 L28 56 M50 66 L52 52 M70 66 L68 56', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1150:1200]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_024.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 24 written', len(out))
