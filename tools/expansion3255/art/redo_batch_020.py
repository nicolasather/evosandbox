"""Batch 20 (items 950-999). Ecology, environmental change, microbes, and chemistry concepts
(atomic models, bonds, equilibrium, industrial processes). Layered line glyphs."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, drop, sun, cloud_shape, bolt, tree, house
from redo_batch_018 import leaf, fish, lens
from redo_batch_019 import mito, neuron, loop, gel

ROOT = Path(__file__).resolve().parents[3]

def orbit(cx, cy, rx, ry, o=None, w=1.2):
    return E(cx, cy, rx, ry, o, w)

def atom(cx, cy, r=10, rings=(22,), electrons=1, o=None, w=1.4):
    out = [C(cx, cy, r * 0.35, None, 1.4)]
    for rr in rings:
        out.append(C(cx, cy, rr, 0.5, 1))
    for k in range(electrons):
        out.append(C(cx + rings[0] * 0.9, cy, 1.5, None, 1))
    return out

def molecule(points, bonds, r=4, o=None, w=1.3):
    out = [P(f'M{x1} {y1} L{x2} {y2}', 0.6, 1) for (x1, y1), (x2, y2) in bonds]
    out += [C(x, y, r, None, w) for x, y in points]
    return out

def flask(cx=50, top=24, o=None, w=1.4):
    return P(f'M{cx - 6} {top} L{cx - 6} {top + 20} L{cx - 22} {top + 60} L{cx + 22} {top + 60} L{cx + 6} {top + 20} L{cx + 6} {top} Z', None, w)

def reactor(x=28, y=30, w_=44, h=50, o=None):
    return [R(x, y, w_, h, 4, None, 1.4), P(f'M{x} {y + h * 0.4} L{x + w_} {y + h * 0.4}', 0.5, 1)]

def pipe(x0, y0, x1, y1, o=0.6, w=1.2):
    return P(f'M{x0} {y0} L{x1} {y1}', o, w)

def tube(cx=50, top=20, h=60, o=None, w=1.4):
    return [R(cx - 8, top, 16, h, 6, None, w)]

def crystal(cx=50, cy=50, s=14, o=None, w=1.4):
    return P(f'M{cx} {cy - s} L{cx + s * 0.7} {cy} L{cx} {cy + s} L{cx - s * 0.7} {cy} Z', None, w)

D = {}
D['coral_bleaching'] = [(0, [P('M20 70 C26 56 34 66 40 56 C46 46 54 58 60 52 C66 46 74 60 80 54', None, 1.4)]), (4, [C(30, 40, 3, 0.4, 1), C(60, 36, 3, 0.4, 1), C(74, 48, 2, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mangrove_ecosystem'] = [(0, [P('M30 84 L30 60 M30 60 L22 50 M30 60 L38 50 M50 84 L50 56 M50 56 L42 44 M50 56 L60 44 M70 84 L70 60 M70 60 L62 50 M70 60 L78 50', None, 1.2)]), (4, [wave(80, 10, 90, 3, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['peatland'] = [(0, [P('M10 66 C30 60 50 72 90 64', None, 1.4)]), (4, [P('M20 70 L26 60 M40 72 L46 62 M62 70 L68 60 M76 72 L82 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['permafrost_thaw'] = [(0, [P('M10 66 C30 60 50 72 90 64', None, 1.4)]), (4, [drop(36, 42, 6, 0.6, 1), drop(56, 36, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['invasive_species'] = [(0, [fish(44, 50, 14, None, 1.3)]), (4, [P('M14 30 L86 30', 0.4, 1), C(74, 68, 8, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ecological_restoration'] = [(0, [tree(34, 56, 14, None, 1.3)]), (4, [tree(64, 54, 10, 0.6, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['rewilding'] = [(0, [tree(26, 54, 12, None, 1.3), tree(50, 50, 16, None, 1.3), tree(74, 56, 11, None, 1.3)]), (4, [fish(40, 74, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['seed_bank'] = [(0, [R(24, 36, 52, 40, 4, None, 1.3)]), (4, [C(36, 50, 2, 0.7, 1), C(50, 56, 2, 0.7, 1), C(64, 48, 2, 0.7, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['gene_bank'] = [(0, [R(20, 30, 60, 46, 3, None, 1.3)]), (4, [P('M20 44 L80 44 M20 60 L80 60', 0.4, 1), P('M44 50 L56 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['wildlife_corridor'] = [(0, [P('M14 40 L86 40 M14 62 L86 62', None, 1.2)]), (4, [P('M34 50 L40 50 M52 50 L58 50 M70 50 L76 50', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['pollinator_decline'] = [(0, [C(50, 46, 12, None, 1.3), P('M50 34 L50 26 M42 46 L34 42 M58 46 L66 42', 0.5, 1)]), (4, [P('M30 66 L70 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['colony_collapse_disorder'] = [(0, [C(44, 46, 12, None, 1.3), C(68, 54, 9, None, 1.2)]), (4, [P('M36 42 L52 42 M36 52 L52 52', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['algal_bloom'] = [(0, [P('M14 70 C30 60 50 76 86 66', None, 1.4)]), (4, [C(30, 58, 3, 0.6, 1), C(50, 62, 3, 0.6, 1), C(70, 56, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['eutrophication'] = [(0, [P('M14 60 C30 52 40 66 56 58 C66 52 76 62 86 56', None, 1.4)]), (4, [C(36, 36, 4, 0.5, 1), C(70, 34, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ocean_acidification'] = [(0, [P('M14 60 C30 52 60 66 86 58', None, 1.4)]), (4, [P('M30 40 L30 28 M46 40 L46 24 M62 40 L62 30', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['biomagnification'] = [(0, [C(26, 74, 6, None, 1.2), C(48, 58, 8, None, 1.2), C(72, 40, 11, None, 1.2)]), (4, [P('M32 70 L42 62 M54 56 L66 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bioaccumulation'] = [(0, [C(50, 56, 18, None, 1.3)]), (4, [C(42, 50, 2, 0.6, 1), C(56, 60, 2, 0.6, 1), C(50, 46, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['microplastic_pollution'] = [(0, [C(30, 40, 3, None, 1.1), C(50, 56, 3, None, 1.1), C(70, 36, 3, None, 1.1), C(44, 70, 3, None, 1.1)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [C(64, 62, 2, 0.6, 1)])]
D['mycelium'] = [(0, [P('M50 84 C40 70 26 60 20 44 M50 84 C56 66 70 56 82 46 M50 84 L50 56 M50 56 L34 36 M50 56 L66 32', None, 1.2)]), (4, [C(34, 36, 2, 0.6, 1), C(66, 32, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lichen'] = [(0, [C(36, 56, 12, None, 1.2), C(56, 44, 14, None, 1.2), C(70, 62, 9, None, 1.2)]), (4, [C(40, 52, 2, 0.6, 1), C(60, 46, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['extremophile'] = [(0, [C(50, 50, 10, None, 1.3)]), (4, [P('M26 26 L36 36 M74 26 L64 36 M26 74 L36 64 M74 74 L64 64', 0.6, 1)]), (6, [C(50, 50, 16, 0.4, 1)])]
D['tardigrade'] = [(0, [E(50, 50, 16, 10, None, 1.3), C(34, 50, 3, 0.6, 1), C(66, 50, 3, 0.6, 1)]), (4, [P('M30 60 L26 70 M40 60 L38 72 M60 60 L62 72 M70 60 L74 70', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['deep_sea_vent_ecosystem'] = [(0, [P('M30 84 L30 60 C30 50 36 44 40 40 L40 84 M52 84 L52 52 C52 46 58 40 62 36 L62 84', None, 1.3)]), (4, [wave(80, 10, 90, 3, 3, 0.5, 1)]), (6, [C(70, 40, 3, 0.6, 1)])]
D['hydrothermal_vent_worm'] = [(0, [P('M46 84 L46 50 C46 40 40 36 34 36 M50 84 L50 42 M54 84 L54 50 C54 40 60 36 66 36', None, 1.3)]), (4, [C(34, 36, 3, 0.6, 1), C(66, 36, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['synthetic_organism'] = [(0, [C(50, 50, 16, None, 1.3)]), (4, [P('M40 40 L60 60 M60 40 L40 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['periodic_table'] = [(0, [R(14, 22, 72, 56, 2, None, 1.3)]), (4, [P('M14 38 L86 38 M14 54 L86 54 M14 70 L86 70 M30 22 L30 78 M46 22 L46 78 M62 22 L62 78', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['atomic_theory'] = [(0, atom(50, 50, 8, (22,), 1, None, 1.4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(24, 28, 2, 0.5, 1)])]
D['dalton_s_atomic_model'] = [(0, [C(50, 50, 18, None, 1.4)]), (4, [C(50, 50, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['thomson_plum_pudding_model'] = [(0, [C(50, 50, 22, None, 1.4)]), (4, [C(40, 42, 3, 0.6, 1), C(58, 52, 3, 0.6, 1), C(50, 62, 3, 0.6, 1), C(44, 56, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rutherford_atomic_model'] = [(0, atom(50, 50, 8, (22, 30), 1, None, 1.4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 2, None, 1.2)])]
D['bohr_atomic_model'] = [(0, atom(50, 50, 8, (18, 28, 38), 1, None, 1.4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 3, 0.7, 1)])]
D['quantum_atomic_model'] = [(0, [E(50, 50, 30, 14, 0.5, 1), E(50, 50, 14, 30, 0.5, 1), C(50, 50, 4, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(68, 38, 2, 0.6, 1)])]
D['covalent_bond'] = [(0, molecule([(38, 50), (62, 50)], [((38, 50), (62, 50))], 6)), (4, [P('M38 46 L62 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ionic_bond'] = [(0, [C(34, 50, 10, None, 1.3), C(66, 50, 8, None, 1.3)]), (4, [P('M46 44 L54 44 M46 56 L54 56', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['metallic_bond'] = [(0, [C(30, 40, 6, None, 1.2), C(50, 40, 6, None, 1.2), C(70, 40, 6, None, 1.2), C(40, 60, 6, None, 1.2), C(60, 60, 6, None, 1.2)]), (4, [C(44, 52, 1.5, 0.8, 1), C(64, 46, 1.5, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hydrogen_bond'] = [(0, [C(36, 50, 8, None, 1.2), C(64, 50, 8, None, 1.2)]), (4, [P('M44 46 L56 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['van_der_waals_force'] = [(0, [C(38, 50, 9, None, 1.2), C(62, 50, 9, None, 1.2)]), (4, [P('M30 36 C36 30 60 30 66 36 M30 64 C36 70 60 70 66 64', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electronegativity'] = [(0, [C(36, 56, 10, None, 1.3), C(64, 44, 14, None, 1.3)]), (4, [P('M30 46 L40 40 M56 50 L70 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chemical_equilibrium'] = [(0, [P('M30 40 L70 40 M30 60 L70 60', None, 1.3), P('M66 36 L72 40 L66 44 M34 56 L28 60 L34 64', 0.6, 1.1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 2, 0.6, 1)])]
D['le_chatelier_s_principle'] = [(0, [P('M30 40 L70 40 M30 60 L70 60', None, 1.3), P('M66 36 L72 40 L66 44', 0.6, 1.1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M46 22 L54 22', 0.5, 1)])]
D['reaction_kinetics'] = [(0, [P('M14 80 L86 80 M14 80 L14 20', None, 1.2), P('M16 70 C30 70 40 40 60 36 C70 34 76 32 84 30', None, 1.4)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['activation_energy'] = [(0, [P('M14 70 C30 70 40 30 50 30 C60 30 70 70 86 70', None, 1.4)]), (4, [C(50, 30, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['catalysis'] = [(0, [P('M14 70 C30 70 40 40 50 40 C60 40 70 70 86 70', 0.4, 1)]), (4, [P('M14 60 C30 60 40 20 50 20 C60 20 70 60 86 60', None, 1.4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['haber_bosch_process'] = [(0, reactor(24, 26, 34, 50, None)), (4, [P('M14 50 L24 50 M58 50 L70 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['contact_process'] = [(0, reactor(22, 28, 30, 46, None)), (4, [P('M52 50 L66 50 L66 34 L80 34', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['solvay_process'] = [(0, [R(26, 30, 48, 48, 4, None, 1.3)]), (4, [P('M34 46 L66 46 M34 62 L66 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ostwald_process'] = [(0, reactor(24, 30, 36, 44, None)), (4, [P('M42 40 L50 52 L58 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electrolysis'] = [(0, [R(24, 34, 52, 46, 3, None, 1.3)]), (4, [P('M34 40 L34 70 M66 40 L66 70', 0.6, 1.1), P('M34 56 L66 56', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['galvanization'] = [(0, [R(22, 40, 56, 30, 3, None, 1.3)]), (4, [P('M30 46 L70 46 M30 62 L70 62', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polymerization'] = [(0, [C(20, 50, 5, None, 1.2), C(36, 50, 5, None, 1.2), C(52, 50, 5, None, 1.2), C(68, 50, 5, None, 1.2)]), (4, [P('M25 50 L31 50 M41 50 L47 50 M57 50 L63 50 M73 50 L80 50', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[950:1000]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_020.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 20 written', len(out))
