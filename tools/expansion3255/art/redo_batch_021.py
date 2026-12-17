"""Batch 21 (items 1000-1049). Materials and polymers, nanomaterials, batteries, catalysis,
and lab techniques. Layered line glyphs; molecular and crystal shapes, containers, cells."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, drop, sun, bolt, wave
from redo_batch_018 import lens
from redo_batch_020 import molecule, atom, crystal, flask, reactor, tube

ROOT = Path(__file__).resolve().parents[3]

def chain(x0=14, y=50, n=6, step=12, o=0.6, w=1.2):
    pts = [(x0 + i * step, y + (6 if i % 2 else -6)) for i in range(n)]
    bonds = [(pts[i], pts[i + 1]) for i in range(n - 1)]
    return molecule(pts, bonds, 2.5, o, w)

def hexagon(cx, cy, r=12, o=None, w=1.3):
    pts = [(cx + r * __import__('math').cos(k * 3.14159 / 3), cy + r * __import__('math').sin(k * 3.14159 / 3)) for k in range(6)]
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z'
    return P(d, o, w)

def lattice(x0=24, y0=28, n=4, step=14, o=0.5):
    out = []
    for i in range(n):
        for j in range(n):
            out.append(C(x0 + i * step, y0 + j * step, 1.6, o, 1))
    return out

def foam(cx, cy, r=6):
    return [C(cx, cy, r, None, 1.2), C(cx + r * 1.2, cy + r * 0.4, r * 0.7, 0.6, 1)]

def cell_battery(x=30, y=36, w_=40, h=28, o=None):
    return [R(x, y, w_, h, 3, None, 1.4), R(x + w_, y + h * 0.3, 4, h * 0.4, 0, None, 1.2), P(f'M{x + 8} {y + h / 2} L{x + w_ - 8} {y + h / 2}', 0.5, 1)]

def tank(x, y, w_=24, h=40, o=None):
    return [R(x, y, w_, h, 6, None, 1.4), P(f'M{x} {y + 8} L{x + w_} {y + 8}', 0.4, 1)]

def fiber(x0=12, x1=88, y=50, n=5):
    return [P(f'M{x0} {y + i * 8 - 16} C{x0 + 20} {y + i * 8 - 22} {x1 - 20} {y + i * 8 - 10} {x1} {y + i * 8 - 16}', 0.5, 1) for i in range(n)]

def magnet(cx, cy, r=16, o=None, w=1.4):
    return [P(f'M{cx - r} {cy - r} L{cx - r} {cy + r * 0.5} A{r} {r} 0 0 0 {cx + r} {cy + r * 0.5} L{cx + r} {cy - r}', None, w), R(cx - r, cy - r, 8, 8, 0, 0.6, 1)]

def gear_mini(cx, cy, r=8):
    return [C(cx, cy, r, None, 1.2), C(cx, cy, 2, 0.6, 1)]

D = {}
D['vulcanization'] = [(0, chain(14, 46, 7, 10, 0.6, 1.2)), (4, [C(50, 40, 4, 0.5, 1), C(70, 56, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polyethylene'] = [(0, chain(14, 50, 7, 10, 0.6, 1.2)), (4, [P('M14 40 L86 40', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polypropylene'] = [(0, chain(14, 50, 7, 10, 0.6, 1.2)), (4, [C(24, 44, 2, 0.6, 1), C(48, 56, 2, 0.6, 1), C(72, 44, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polycarbonate'] = [(0, chain(14, 50, 7, 10, 0.6, 1.2)), (4, [P('M30 66 L70 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['epoxy_resin'] = [(0, [hexagon(40, 46, 14, None, 1.3)]), (4, [hexagon(62, 46, 10, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['aerogel'] = [(0, [R(18, 30, 64, 44, 6, None, 1.3)]), (4, [C(30, 40, 2, 0.6, 1), C(50, 52, 2, 0.6, 1), C(70, 42, 2, 0.6, 1), C(40, 64, 2, 0.6, 1), C(62, 66, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['graphene'] = [(0, [hexagon(30, 50, 10, None, 1.2), hexagon(50, 50, 10, None, 1.2), hexagon(70, 50, 10, None, 1.2)]), (4, [hexagon(40, 30, 8, 0.6, 1), hexagon(60, 70, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['carbon_nanotube'] = [(0, [P('M20 70 L80 30', None, 1.4), P('M20 76 L80 36', None, 1.4)]), (4, [C(50, 50, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fullerene'] = [(0, [C(50, 46, 20, None, 1.3)]), (4, [hexagon(50, 46, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_dot'] = [(0, [C(50, 50, 14, None, 1.3)]), (4, [C(50, 50, 5, 0.6, 1), P('M50 30 L50 20 M70 50 L80 50 M30 50 L20 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['perovskite_crystal'] = [(0, [R(26, 26, 48, 48, 2, None, 1.3)]), (4, [P('M26 50 L74 50 M50 26 L50 74', 0.4, 1), C(50, 50, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['metal_organic_framework'] = [(0, lattice(24, 28, 4, 14, 0.5)), (4, [P('M24 28 L80 84 M80 28 L24 84', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['zeolite'] = [(0, [hexagon(50, 50, 22, None, 1.3)]), (4, [hexagon(50, 50, 12, 0.6, 1), C(50, 50, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['silica_gel'] = [(0, [R(20, 30, 60, 44, 4, None, 1.3)]), (4, [C(32, 44, 3, 0.5, 1), C(48, 56, 3, 0.5, 1), C(66, 44, 3, 0.5, 1), C(58, 66, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['shape_memory_alloy'] = [(0, [P('M30 80 C30 50 50 20 70 20', None, 1.5)]), (4, [P('M24 40 L36 40 M64 22 L76 22', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['superalloy'] = [(0, [hexagon(50, 46, 22, None, 1.3)]), (4, [C(50, 46, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['self_healing_concrete'] = [(0, [R(18, 36, 64, 38, 2, None, 1.3)]), (4, [P('M30 50 L44 50 L48 58 L62 58', 0.6, 1.1), C(70, 44, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['transparent_aluminum_concept'] = [(0, [R(24, 30, 52, 44, 3, None, 1.3)]), (4, [P('M24 40 L76 40 M24 60 L76 60', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bioplastic'] = [(0, chain(14, 50, 7, 10, 0.6, 1.2)), (4, [C(50, 36, 8, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['conductive_polymer'] = [(0, chain(14, 50, 7, 10, 0.6, 1.2)), (4, [bolt(60, 26, 10, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hydrogel'] = [(0, [R(20, 30, 60, 44, 14, None, 1.3)]), (4, [C(36, 46, 3, 0.5, 1), C(54, 56, 3, 0.5, 1), C(66, 42, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['phase_change_material'] = [(0, [R(20, 36, 60, 36, 4, None, 1.3)]), (4, [P('M20 54 C40 46 60 62 80 54', 0.5, 1)]), (6, [C(50, 20, 4, 0.6, 1)])]
D['photonic_crystal'] = [(0, lattice(24, 28, 4, 14, 0.5)), (4, [P('M14 50 L86 50', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['metamaterial'] = [(0, [R(24, 24, 22, 22, 0, None, 1.3), R(54, 24, 22, 22, 0, None, 1.3), R(24, 54, 22, 22, 0, None, 1.3), R(54, 54, 22, 22, 0, None, 1.3)]), (4, [P('M35 35 L65 65', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['superconductor'] = [(0, magnet(50, 46, 16, None, 1.4)), (4, [E(50, 74, 22, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['high_entropy_alloy'] = [(0, [hexagon(40, 44, 10, None, 1.2), hexagon(60, 44, 10, None, 1.2), hexagon(50, 60, 10, None, 1.2)]), (4, [C(40, 44, 2, 0.6, 1), C(60, 60, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lithium_ion_battery_chemistry'] = [(0, cell_battery(26, 36, 48, 28)), (4, [P('M36 50 L50 50 M50 50 L64 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['solid_state_electrolyte'] = [(0, cell_battery(26, 36, 48, 28)), (4, [R(38, 42, 24, 16, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sodium_ion_battery'] = [(0, cell_battery(26, 36, 48, 28)), (4, [C(50, 50, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['flow_battery'] = [(0, tank(20, 36, 22, 40)), (4, tank(58, 36, 22, 40)), (6, [P('M42 50 L58 50 M42 62 L58 62', 0.5, 1), P('M14 86 L86 86', 0.4, 1)])]
D['hydrogen_storage_alloy'] = [(0, [R(28, 40, 44, 30, 14, None, 1.4)]), (4, [C(38, 52, 2, 0.6, 1), C(50, 56, 2, 0.6, 1), C(62, 50, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['carbon_capture_solvent'] = [(0, tank(20, 40, 24, 40)), (4, [P('M44 56 L70 56 M70 56 L64 50 M70 56 L64 62', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['direct_air_capture_sorbent'] = [(0, [R(20, 40, 60, 30, 3, None, 1.3)]), (4, [P('M34 30 L34 40 M50 30 L50 40 M66 30 L66 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['green_ammonia'] = [(0, [C(36, 56, 10, None, 1.2)]), (4, [P('M46 56 L60 56 M60 56 L56 50 M60 56 L56 62', 0.6, 1.1), C(72, 56, 6, None, 1.2)]), (6, [C(56, 26, 5, 0.6, 1)])]
D['synthetic_fuel'] = [(0, [drop(40, 56, 14, None, 1.4)]), (4, [drop(64, 46, 8, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['photocatalysis'] = [(0, [C(30, 30, 8, None, 1.3)]), (4, [C(62, 56, 14, None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['artificial_photosynthesis'] = [(0, [C(24, 24, 6, None, 1.3)]), (4, [P('M60 66 C48 62 46 48 60 42 C74 48 72 62 60 66 Z', None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electrochemical_synthesis'] = [(0, [R(24, 34, 52, 42, 3, None, 1.3)]), (4, [P('M36 40 L36 70 M64 40 L64 70', 0.6, 1.1), bolt(50, 44, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['microfluidic_chip'] = [(0, [R(20, 36, 60, 28, 2, None, 1.3)]), (4, [P('M20 44 L60 44 L60 56 L80 56', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lab_on_a_chip'] = [(0, [R(24, 30, 52, 40, 4, None, 1.3)]), (4, [C(40, 50, 3, 0.6, 1), P('M50 50 L66 50 M66 50 L66 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chemical_vapor_deposition'] = [(0, reactor(22, 26, 30, 44, None)), (4, [P('M52 40 L70 40 M52 60 L70 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['atomic_layer_deposition'] = [(0, [R(22, 30, 56, 14, 2, None, 1.2), R(22, 48, 56, 14, 2, None, 1.2), R(22, 66, 56, 14, 2, None, 1.2)]), (4, [P('M30 37 L40 37 M50 55 L60 55', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['3d_printing_resin'] = [(0, [R(24, 36, 52, 36, 4, None, 1.3)]), (4, [P('M34 46 L66 46 M34 60 L66 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nanoparticle'] = [(0, [C(50, 50, 4, None, 1.2)]), (4, [C(30, 36, 2, 0.6, 1), C(70, 40, 2, 0.6, 1), C(64, 66, 2, 0.6, 1), C(34, 68, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['colloid'] = [(0, [C(50, 50, 8, None, 1.2)]), (4, [C(34, 40, 3, 0.6, 1), C(64, 60, 3, 0.6, 1), C(40, 68, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['emulsion'] = [(0, foam(44, 46, 10)), (4, [C(70, 58, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['surfactant'] = [(0, [C(50, 40, 3, None, 1.2), P('M50 43 L50 66', None, 1.3)]), (4, [C(30, 60, 3, None, 1.2), P('M30 57 L30 72', None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['liquid_crystal'] = [(0, [R(24, 30, 52, 40, 2, None, 1.3)]), (4, [P('M24 40 L76 40 M24 50 L76 50 M24 60 L76 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['glass_transition'] = [(0, [P('M14 70 L50 70 L62 40 L86 40', None, 1.4)]), (4, [P('M50 70 L50 40', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['crystallography'] = [(0, lattice(26, 30, 3, 20, 0.6)), (4, [crystal(50, 50, 12, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1000:1050]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_021.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 21 written', len(out))
