"""Batch 18 (items 850-899). Diagnostic and surgical instruments, clinical research concepts,
and biology/evolution concepts (taxonomy trees, genetics, cells). Layered line glyphs."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, virus, cross, tree, wave, drop, house, sun, cloud_shape, curve, bolt
from redo_batch_017 import cell, heart, ecg, dna, syringe, scanner_ring, pill

ROOT = Path(__file__).resolve().parents[3]

def branch_tree(x=50, y0=84, depth=3, s=20, o=None, w=1.2):
    out = []
    def rec(x, y, dx, d):
        if d == 0:
            return
        nx, ny = x + dx, y - s
        out.append(P(f'M{x:.1f} {y:.1f} L{nx:.1f} {ny:.1f}', None, w))
        rec(nx, ny, dx * 1.2, d - 1)
        rec(nx, ny, -dx * 0.7, d - 1)
    rec(x, y0, 0, depth)
    return out

def helix(x0=50, y0=14, y1=86, amp=14, n=8, o=0.6, w=1.2):
    pts = []
    for i in range(n * 4 + 1):
        t = i / (n * 4)
        pts.append(f'{x0 + amp * (1 if i % 2 == 0 else -1) * 0.9:.1f} {y0 + (y1 - y0) * t:.1f}')
    return [P('M' + ' L'.join(pts), o, w)]

def lens(cx, cy, r=12, o=None, w=1.4):
    return [C(cx, cy, r, None, w), P(f'M{cx + r * 0.7} {cy + r * 0.7} L{cx + r * 1.6} {cy + r * 1.6}', None, 1.8)]

def skeleton_hint(cx=50, y=40):
    return [C(cx, y, 6, None, 1.2), P(f'M{cx} {y + 6} L{cx} {y + 34} M{cx - 14} {y + 14} L{cx + 14} {y + 14}', 0.5, 1)]

def gene_arrow(x, y, s=16, o=None, w=1.2):
    return P(f'M{x} {y} L{x + s} {y} L{x + s - 4} {y - 4} M{x + s} {y} L{x + s - 4} {y + 4}', o, w)

def fish(cx, cy, s=16, o=None, w=1.4):
    return P(f'M{cx - s} {cy} C{cx - s * 0.3} {cy - s * 0.6} {cx + s * 0.4} {cy - s * 0.6} {cx + s} {cy} C{cx + s * 0.4} {cy + s * 0.6} {cx - s * 0.3} {cy + s * 0.6} {cx - s} {cy} Z M{cx + s} {cy} L{cx + s * 1.4} {cy - s * 0.4} L{cx + s * 1.4} {cy + s * 0.4} Z', o, w)

def leaf(cx, cy, s=16, o=None, w=1.4):
    return P(f'M{cx} {cy - s} C{cx + s} {cy - s * 0.4} {cx + s} {cy + s * 0.4} {cx} {cy + s} C{cx - s} {cy + s * 0.4} {cx - s} {cy - s * 0.4} {cx} {cy - s} Z M{cx} {cy - s} L{cx} {cy + s}', o, w)

D = {}
D['x_ray_radiography'] = [(0, [R(18, 22, 64, 56, 4, None, 1.4)]), (4, [P('M50 30 L50 72 M34 44 L66 44 M34 58 L66 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['endoscope'] = [(0, [P('M20 50 C34 40 50 60 66 50 C74 46 80 50 84 54', None, 1.6)]), (4, [C(84, 54, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['laparoscope'] = [(0, [R(22, 40, 52, 12, 3, None, 1.4), P('M74 46 L86 46', None, 1.4)]), (4, [P('M40 52 L36 70 M60 52 L64 70', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['robotic_surgery_system'] = [(0, [P('M30 30 L50 46 L70 30 M50 46 L50 84', None, 1.5)]), (4, [C(50, 46, 4, 0.6, 1.1), P('M20 60 L34 66 M80 60 L66 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['iron_lung'] = [(0, [R(18, 36, 64, 32, 14, None, 1.5)]), (4, [P('M30 36 L30 68 M70 36 L70 68', 0.5, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['incubator_for_newborns'] = [(0, [R(22, 34, 56, 40, 6, None, 1.5)]), (4, [R(30, 44, 40, 20, 3, 0.5, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['blood_bank'] = [(0, [R(24, 26, 52, 52, 3, None, 1.4)]), (4, [drop(42, 48, 8, 0.6, 1), drop(60, 52, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['biobank'] = [(0, [R(20, 30, 60, 46, 3, None, 1.4)]), (4, [P('M20 44 L80 44 M20 60 L80 60', 0.4, 1), C(34, 52, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['clinical_trial'] = [(0, [P('M30 84 L30 40 L70 40 L70 84 Z', None, 1.4)]), (4, [P('M38 52 L46 60 L62 44', 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['double_blind_trial'] = [(0, [C(36, 52, 14, None, 1.4), C(64, 52, 14, None, 1.4)]), (4, [P('M30 52 L42 52 M58 52 L70 52', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['placebo_effect'] = [(0, [pill(50, 48, 12, None, 1.4)]), (4, [P('M30 26 C36 18 42 30 50 22 C58 14 64 26 70 22', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['evidence_based_medicine'] = [(0, [P('M34 84 L34 30 L66 30 L66 84', None, 1.4)]), (4, [P('M42 44 L58 44 M42 56 L58 56 M42 68 L52 68', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['epidemiological_transition'] = [(0, [P('M14 80 L86 80 M14 80 L14 18', None, 1.2)]), (4, [curve(16, 70, 84, 30, 14)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['reproductive_health'] = [(0, [C(50, 44, 16, None, 1.4)]), (4, [P('M50 60 L50 84 M40 72 L60 72', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['microbiome'] = [(0, [C(30, 40, 8, None, 1.2), C(54, 34, 7, None, 1.2), C(68, 54, 9, None, 1.2), C(40, 62, 6, None, 1.2)]), (4, [C(54, 56, 3, 0.5, 1), C(30, 60, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['human_genome_project'] = [(0, helix(50, 14, 86, 14, 6, 0.6, 1.2)), (4, [P('M36 40 L64 40 M36 60 L64 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['personalized_medicine'] = [(0, helix(44, 14, 86, 12, 5, 0.6, 1.2)), (4, [C(72, 44, 10, None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['pharmacogenomics'] = [(0, helix(40, 14, 86, 10, 5, 0.6, 1.2)), (4, [pill(72, 56, 8, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['neuroprosthetics'] = [(0, [P('M30 40 C30 18 70 18 70 40 C70 58 60 66 50 70 C40 66 30 58 30 40 Z', None, 1.4)]), (4, [P('M40 40 L60 40 M50 30 L50 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['artificial_pancreas'] = [(0, [R(28, 36, 44, 36, 6, None, 1.4)]), (4, [drop(50, 54, 8, 0.6, 1.1)]), (6, [ecg(12, 88, 78, 0.5, 1)])]
D['vaccine_adjuvant'] = [(0, [R(42, 30, 16, 46, 3, None, 1.4)]), (4, [C(50, 56, 8, 0.6, 1), C(50, 56, 3, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['prion'] = [(0, helix(50, 14, 86, 8, 4, 0.7, 1.1)), (4, [C(34, 36, 2, 0.6, 1), C(64, 56, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['oncology'] = [(0, [C(50, 48, 22, None, 1.4)]), (4, [P('M40 40 L60 60 M60 40 L40 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['virology'] = [(0, virus(50, 46, 18)), (4, [P('M28 84 L72 84', 0.4, 1)]), (6, [C(80, 24, 2, 0.5, 1)])]
D['immunology'] = [(0, [C(36, 50, 12, None, 1.4), C(62, 40, 8, None, 1.2), C(66, 66, 8, None, 1.2)]), (4, [P('M46 48 L56 44 M46 54 L58 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['pathology'] = [(0, [C(50, 50, 22, None, 1.4)]), (4, [C(44, 46, 5, 0.6, 1), C(58, 56, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['histology'] = [(0, [R(20, 30, 60, 46, 3, None, 1.4)]), (4, [P('M20 42 L80 42 M20 54 L80 54 M20 66 L80 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['anatomical_atlas'] = [(0, [R(24, 20, 52, 60, 2, None, 1.4)]), (4, [P('M24 34 L76 34 M50 20 L50 80', 0.4, 1)]), (6, [C(62, 60, 6, 0.5, 1)])]
D['gray_s_anatomy'] = [(0, [R(24, 20, 52, 60, 2, None, 1.4)]), (4, [P('M34 34 L66 34 M34 46 L66 46 M34 58 L66 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['natural_selection'] = [(0, [fish(30, 40, 10, None, 1.2), fish(54, 56, 12, None, 1.3), fish(74, 36, 8, None, 1.2)]), (4, [P('M18 66 L80 66', 0.4, 1)]), (6, [P('M30 80 L70 80', 0.5, 1)])]
D['genetic_drift'] = [(0, [C(30, 46, 6, None, 1.2), C(50, 56, 6, None, 1.2), C(72, 42, 6, None, 1.2)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M26 66 L34 72 M48 70 L56 78', 0.5, 1)])]
D['gene_flow'] = [(0, [C(26, 50, 9, None, 1.2), C(74, 50, 9, None, 1.2)]), (4, [P('M36 50 L64 50', 0.5, 1), P('M56 46 L64 50 L56 54', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mutation'] = [(0, helix(50, 14, 86, 12, 5, 0.6, 1.2)), (4, [bolt(62, 40, 14, 0.8, 1.4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['speciation'] = [(0, [P('M50 84 L50 58 L30 30 M50 58 L70 30', None, 1.4)]), (4, [fish(30, 26, 8, 0.6, 1)]), (6, [fish(70, 26, 8, 0.6, 1)])]
D['adaptive_radiation'] = [(0, [P('M50 84 L50 56 L20 30 M50 56 L38 30 M50 56 L62 30 M50 56 L80 30', None, 1.3)]), (4, [C(20, 26, 3, 0.6, 1), C(38, 26, 3, 0.6, 1), C(62, 26, 3, 0.6, 1), C(80, 26, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['convergent_evolution'] = [(0, [fish(30, 46, 12, None, 1.3), fish(70, 46, 12, None, 1.3)]), (4, [P('M14 70 L86 70', 0.4, 1)]), (6, [P('M30 62 L30 50 M70 62 L70 50', 0.5, 1)])]
D['coevolution'] = [(0, [leaf(34, 50, 14, None, 1.3)]), (4, [C(68, 50, 9, None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sexual_selection'] = [(0, [C(40, 46, 12, None, 1.3), C(64, 46, 8, None, 1.2)]), (4, [P('M40 60 L30 80 M64 54 L70 80', 0.5, 1)]), (6, [sun(56, 26, 4, 0.6, 1)])]
D['kin_selection'] = [(0, [C(34, 44, 8, None, 1.2), C(56, 44, 8, None, 1.2), C(76, 56, 6, None, 1.2)]), (4, [P('M34 58 L76 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['inclusive_fitness'] = [(0, [C(40, 46, 10, None, 1.3), C(60, 46, 10, None, 1.3)]), (4, [P('M40 46 L60 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['punctuated_equilibrium'] = [(0, [P('M14 80 L30 80 L30 60 L46 60 L46 40 L62 40 L62 70 L78 70 L78 30 L86 30', None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M20 24 L80 24', 0.4, 1)])]
D['phylogenetic_tree'] = [(0, branch_tree(50, 84, 3, 18, None, 1.2)), (4, [C(50, 84, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cladistics'] = [(0, branch_tree(44, 84, 3, 18, None, 1.2)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(70, 30, 2, 0.6, 1)])]
D['linnaean_taxonomy'] = [(0, [R(22, 22, 56, 16, 2, None, 1.3), R(26, 42, 48, 16, 2, None, 1.3), R(30, 62, 40, 16, 2, None, 1.3)]), (4, [P('M50 38 L50 42 M50 58 L50 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['binomial_nomenclature'] = [(0, [R(20, 36, 60, 14, 2, None, 1.3), R(20, 54, 40, 14, 2, None, 1.3)]), (4, [P('M24 42 L64 42 M24 60 L50 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mendelian_inheritance'] = [(0, [C(36, 50, 10, None, 1.3), C(64, 50, 10, None, 1.3)]), (4, [P('M36 50 L64 50', 0.5, 1)]), (6, [C(50, 30, 6, 0.6, 1), P('M14 86 L86 86', 0.4, 1)])]
D['chromosome_theory_of_inheritance'] = [(0, [P('M40 22 L40 84 M60 22 L60 84', None, 1.4)]), (4, [C(40, 40, 4, 0.5, 1), C(60, 64, 4, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rna_world_hypothesis'] = [(0, [P('M30 80 L40 60 L60 66 L70 40 L56 28', None, 1.4)]), (4, [C(30, 80, 3, 0.6, 1), C(70, 40, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['central_dogma_of_molecular_biology'] = [(0, [R(14, 40, 20, 20, 2, None, 1.3), R(42, 40, 20, 20, 2, None, 1.3), R(70, 40, 16, 20, 2, None, 1.3)]), (4, [P('M34 50 L42 50 M62 50 L70 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['epigenetics'] = [(0, helix(50, 14, 86, 10, 5, 0.6, 1.2)), (4, [P('M62 36 L76 36 M62 60 L76 60 M62 82 L76 82', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[850:900]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_018.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 18 written', len(out))
