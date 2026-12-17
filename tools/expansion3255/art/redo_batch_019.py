"""Batch 19 (items 900-949). Molecular biology techniques, cell organelles, physiology and ecology.
Layered line glyphs built from shared helpers in batches 15-18."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, virus, cross, tree, wave, drop, house, sun, cloud_shape, curve, bolt
from redo_batch_017 import cell, heart, ecg, dna, syringe, scanner_ring, pill
from redo_batch_018 import helix, branch_tree, lens, fish, leaf

ROOT = Path(__file__).resolve().parents[3]

def loop(cx, cy, r=12, o=None, w=1.3):
    return P(f'M{cx - r} {cy} C{cx - r} {cy - r * 1.2} {cx + r} {cy - r * 1.2} {cx + r} {cy} C{cx + r} {cy + r * 1.2} {cx - r} {cy + r * 1.2} {cx - r} {cy}', o, w)

def gel(x=20, y=30, w=60, h=50, o=None):
    lanes = [R(x + 6 + i * 14, y + 6, 8, 2, 0, 0.6, 1) for i in range(4)] + [R(x + 6 + i * 14, y + 26, 8, 2, 0, 0.6, 1) for i in range(4)]
    return [R(x, y, w, h, 2, None, 1.4)] + lanes

def ribbon(cx=50, cy=50, r=14, o=None, w=1.4):
    return P(f'M{cx - r} {cy - r * 0.5} C{cx - r * 0.5} {cy - r * 1.4} {cx + r * 0.5} {cy + r * 1.4} {cx + r} {cy + r * 0.5} M{cx - r} {cy + r * 0.5} C{cx - r * 0.5} {cy + r * 1.4} {cx + r * 0.5} {cy - r * 1.4} {cx + r} {cy - r * 0.5}', o, w)

def stack(x, y0, n=4, step=8, wd=24, o=None, w=1.2):
    return [R(x, y0 - i * step, wd, step - 2, 1, o, w) for i in range(n)]

def mito(cx=50, cy=50, rx=22, ry=12):
    return [E(cx, cy, rx, ry, None, 1.5), P(f'M{cx - rx * 0.7} {cy} C{cx - rx * 0.3} {cy - ry * 0.9} {cx + rx * 0.1} {cy + ry * 0.9} {cx + rx * 0.7} {cy}', 0.6, 1)]

def leaf_stack(cx=50, cy=50, n=3):
    return [E(cx, cy - i * 8, 18, 6, None, 1.3) for i in range(n)]

def neuron(x=50, y=50, s=18):
    return [C(x, y, 6, None, 1.3), P(f'M{x - s} {y - s} L{x - 6} {y - 6} M{x + s} {y + s} L{x + 6} {y + 6} M{x + s} {y - s} L{x + 6} {y - 6} M{x} {y + 6} L{x} {y + s * 1.2}', 0.6, 1.1)]

def spiral(cx=50, cy=50, r=20, o=None, w=1.2):
    pts = [f'{cx + (r * t / 12) * __import__("math").cos(t * 0.8):.1f} {cy + (r * t / 12) * __import__("math").sin(t * 0.8):.1f}' for t in range(1, 40)]
    return P('M' + ' L'.join(pts), o, w)

def ring(cx, cy, r, o=None, w=1.3):
    return C(cx, cy, r, o, w)

D = {}
D['transposon'] = [(0, [R(18, 40, 64, 20, 4, None, 1.4)]), (4, [P('M30 40 L30 60 M70 40 L70 60', 0.5, 1), P('M40 50 L60 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['plasmid'] = [(0, [loop(50, 46, 22, None, 1.5)]), (4, [C(72, 30, 6, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bacteriophage'] = [(0, [P('M50 20 L60 30 L60 44 L50 50 L40 44 L40 30 Z', None, 1.4), P('M50 50 L50 82 M40 72 L60 72 M40 80 L60 80', None, 1.2)]), (4, [P('M42 84 L34 90 M58 84 L66 90', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['crispr_cas9'] = [(0, [C(50, 40, 16, None, 1.4)]), (4, [P('M36 60 L44 76 L60 76 L66 60', 0.5, 1.1), bolt(68, 66, 10, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['restriction_enzyme'] = [(0, dna(50, 16, 84, 0.5, 1, 4)), (4, [P('M38 46 L62 46', 0.8, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polymerase_chain_reaction'] = [(0, [loop(40, 46, 14, None, 1.4), loop(66, 46, 14, None, 1.4)]), (4, [P('M28 44 L36 44 M58 44 L66 44', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['gel_electrophoresis'] = [(0, gel(20, 30, 60, 50, None)), (4, [P('M26 38 L26 70 M42 38 L42 70 M58 38 L58 70 M74 38 L74 70', 0.4, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sanger_sequencing'] = [(0, [R(18, 30, 64, 46, 2, None, 1.3)]), (4, [P('M26 46 L30 60 L34 46 L38 60 L42 46 L46 60', 0.6, 1.1), P('M52 46 L56 60 L60 46 L64 60 L68 46', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['next_generation_sequencing'] = [(0, [R(18, 30, 64, 46, 2, None, 1.3)]), (4, [C(28, 40, 2, 0.6, 1), C(40, 52, 2, 0.6, 1), C(56, 44, 2, 0.6, 1), C(70, 60, 2, 0.6, 1), C(34, 66, 2, 0.6, 1), C(62, 36, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['metagenomics'] = [(0, [C(30, 40, 8, None, 1.2), C(50, 34, 6, None, 1.2), C(68, 46, 9, None, 1.2), C(44, 60, 7, None, 1.2)]), (4, [C(60, 66, 4, 0.6, 1), C(30, 66, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['synthetic_biology'] = [(0, dna(50, 16, 84, 0.5, 1, 4)), (4, [P('M30 30 L70 30 L70 46 L30 46 Z', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['directed_evolution'] = [(0, [C(30, 50, 8, None, 1.2)]), (4, [P('M42 50 L60 50 M54 46 L60 50 L54 54', 0.6, 1.1), C(72, 50, 10, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['gene_drive'] = [(0, [C(50, 46, 16, None, 1.3)]), (4, [P('M50 30 L50 60 M36 46 L64 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1), P('M30 30 C46 16 68 20 70 34', 0.5, 1)])]
D['gfp'] = [(0, [C(50, 50, 14, None, 1.3)]), (4, [sun(50, 50, 4, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bioluminescence'] = [(0, [fish(40, 50, 14, None, 1.3)]), (4, [C(24, 40, 2, 0.8, 1), C(30, 60, 2, 0.8, 1), C(58, 36, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['photosynthesis'] = [(0, leaf(50, 46, 22, None, 1.4)), (4, sun(18, 18, 6, 0.6, 1)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['calvin_cycle'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [C(50, 50, 10, 0.6, 1)]), (6, [P('M50 28 L50 16 M72 50 L84 50 M50 72 L50 84 M28 50 L16 50', 0.5, 1.1)])]
D['cellular_respiration'] = [(0, mito(50, 50, 24, 14)), (4, [bolt(20, 22, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['krebs_cycle'] = [(0, [C(50, 50, 24, None, 1.3)]), (4, [P('M50 26 L50 74 M26 50 L74 50', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electron_transport_chain'] = [(0, [P('M14 60 L86 60', None, 1.4), P('M20 46 L30 60 M40 46 L50 60 M60 46 L70 60 M80 46 L70 60', 0.6, 1.1)]), (4, [bolt(50, 22, 10, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mitochondrion'] = [(0, mito(50, 50, 24, 14)), (4, [P('M34 50 L66 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chloroplast'] = [(0, [E(50, 50, 26, 16, None, 1.4)]), (4, [P('M34 46 L66 46 M34 54 L66 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ribosome'] = [(0, [C(44, 40, 12, None, 1.3), C(44, 66, 16, None, 1.3)]), (4, [P('M56 62 L72 74', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['golgi_apparatus'] = [(0, stack(30, 60, 4, 7, 40, None, 1.2)), (4, [C(72, 44, 2, 0.6, 1), C(74, 56, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['endoplasmic_reticulum'] = [(0, [P('M14 50 C26 40 30 60 42 50 C54 40 58 60 70 50 C78 42 82 52 86 50', None, 1.4), P('M14 66 C26 56 30 76 42 66 C54 56 58 76 70 66', 0.6, 1.1)]), (4, [C(78, 30, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lysosome'] = [(0, [C(50, 50, 20, None, 1.4)]), (4, [C(44, 46, 4, 0.6, 1), C(58, 56, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cytoskeleton'] = [(0, [P('M14 30 L86 70 M14 70 L86 30 M30 14 L70 86 M70 14 L30 86', 0.5, 1)]), (4, [C(50, 50, 10, None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cell_membrane'] = [(0, [P('M14 50 C30 40 40 60 50 50 C60 40 70 60 86 50', None, 1.4)]), (4, [C(24, 40, 3, 0.6, 1), C(40, 60, 3, 0.6, 1), C(64, 40, 3, 0.6, 1), C(80, 60, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['stem_cell'] = [(0, [C(50, 50, 14, None, 1.3)]), (4, [C(50, 50, 4, 0.6, 1), C(28, 30, 6, 0.6, 1), C(72, 70, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['apoptosis'] = [(0, [C(44, 50, 14, None, 1.3), C(72, 36, 6, 0.6, 1.1), C(74, 66, 5, 0.6, 1.1)]), (4, [P('M30 50 L40 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mitosis'] = [(0, [C(30, 50, 12, None, 1.3), C(70, 50, 12, None, 1.3)]), (4, [P('M50 50 L50 50', 0.5, 1), P('M22 44 L38 56 M78 44 L62 56', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['meiosis'] = [(0, [C(30, 50, 12, None, 1.3)]), (4, [C(54, 36, 9, None, 1.2), C(54, 64, 9, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['embryogenesis'] = [(0, [C(50, 44, 16, None, 1.4)]), (4, [C(50, 44, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['morphogenesis'] = [(0, [P('M20 30 C30 20 70 20 80 30 C90 50 70 80 50 80 C30 80 10 50 20 30 Z', None, 1.3)]), (4, [P('M34 46 C46 40 54 56 66 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['circadian_rhythm'] = [(0, [C(50, 50, 24, None, 1.3)]), (4, [sun(50, 50, 6, 0.6, 1)]), (6, [P('M50 26 L50 16 M24 50 L14 50', 0.4, 1)])]
D['neural_network_in_brain'] = [(0, neuron(40, 40, 18)), (4, neuron(68, 62, 16)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['synapse'] = [(0, [P('M14 50 L40 50', None, 1.4), P('M60 50 L86 50', None, 1.4)]), (4, [C(50, 50, 8, None, 1.2)]), (6, [C(50, 40, 2, 0.6, 1), C(50, 60, 2, 0.6, 1)])]
D['action_potential'] = [(0, [P('M14 60 L30 60 L38 30 L46 84 L54 60 L86 60', None, 1.5)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 40 L86 40', 0.4, 1)])]
D['neurotransmitter'] = [(0, [C(30, 50, 8, None, 1.2)]), (4, [C(50, 40, 2, 0.8, 1), C(54, 46, 2, 0.8, 1), C(52, 56, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1), P('M38 50 L68 50', 0.5, 1)])]
D['mycorrhiza'] = [(0, [P('M50 84 L50 50 M50 50 L30 34 M50 50 L70 34 M50 60 L38 74 M50 60 L62 74', None, 1.2)]), (4, [C(30, 34, 3, 0.6, 1), C(70, 34, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nitrogen_fixation'] = [(0, [R(30, 40, 40, 30, 4, None, 1.3)]), (4, [P('M14 50 L30 50 M70 50 L86 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1), bolt(50, 14, 8, 0.6, 1)])]
D['carbon_cycle'] = [(0, [P('M20 50 C20 20 80 20 80 50 C80 80 20 80 20 50 Z', None, 1.3)]), (4, [P('M36 40 L50 56 L64 40', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nitrogen_cycle'] = [(0, [P('M20 50 C20 20 80 20 80 50 C80 80 20 80 20 50 Z', None, 1.3)]), (4, [P('M40 40 L60 40 L60 60 L40 60 Z', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['food_web'] = [(0, [C(26, 36, 6, None, 1.2), C(50, 36, 6, None, 1.2), C(74, 36, 6, None, 1.2), C(38, 64, 6, None, 1.2), C(62, 64, 6, None, 1.2)]), (4, [P('M26 42 L38 58 M74 42 L62 58 M50 42 L38 58 M50 42 L62 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['trophic_cascade'] = [(0, [C(22, 76, 6, None, 1.2), C(42, 56, 6, None, 1.2), C(62, 36, 6, None, 1.2)]), (4, [P('M28 72 L36 60 M48 52 L56 42', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['keystone_species'] = [(0, [C(50, 50, 8, None, 1.3)]), (4, [C(34, 34, 5, 0.5, 1), C(66, 34, 5, 0.5, 1), C(34, 66, 5, 0.5, 1), C(66, 66, 5, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ecological_succession'] = [(0, [P('M14 80 L86 80', 0.4, 1)]), (4, [P('M20 80 L20 70 M36 80 L36 62 M56 80 L56 46 M76 80 L76 30', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['island_biogeography'] = [(0, [P('M20 60 C30 46 46 52 50 60 C60 72 76 68 84 60 C78 76 40 82 20 60 Z', None, 1.3)]), (4, [C(30, 36, 2, 0.6, 1), C(70, 34, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['metapopulation'] = [(0, [C(24, 40, 8, None, 1.2), C(50, 30, 8, None, 1.2), C(76, 44, 8, None, 1.2), C(54, 66, 8, None, 1.2)]), (4, [P('M32 42 L42 34 M58 34 L68 42 M60 46 L54 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['biodiversity_hotspot'] = [(0, [C(50, 50, 24, None, 1.3)]), (4, [leaf(44, 42, 8, 0.6, 1), leaf(60, 56, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[900:950]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_019.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 19 written', len(out))
