"""Batch 17 (items 800-849). Medicine and biomedical devices: line glyphs of instruments,
cells, vaccines (vial/syringe), scanners and prostheses. Reuses batch 15/16 helpers."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, virus, cross, bottle, tree, tent, wave, drop, house, sun, cloud_shape, curve, bolt
from redo_batch_016 import gear, skull_mask

ROOT = Path(__file__).resolve().parents[3]

def syringe(cx=50, top=24, bottom=80, o=None, w=1.5):
    return [R(cx - 6, top + 10, 12, bottom - top - 16, 2, None, w), P(f'M{cx} {top + 10} L{cx} {top}', o, w), P(f'M{cx - 4} {top} L{cx + 4} {top}', o, w), P(f'M{cx} {bottom - 6} L{cx} {bottom + 6}', o, w), P(f'M{cx - 6} {top + 22} L{cx + 6} {top + 22} M{cx - 6} {top + 34} L{cx + 6} {top + 34}', 0.5, 1)]

def cell(cx, cy, r=18, o=None, w=1.4):
    return [C(cx, cy, r, None, w), C(cx, cy, r * 0.35, 0.6, 1.1)]

def heart(cx, cy, s=14, o=None, w=1.5):
    return P(f'M{cx} {cy + s} C{cx - s * 1.4} {cy} {cx - s * 0.6} {cy - s * 1.1} {cx} {cy - s * 0.3} C{cx + s * 0.6} {cy - s * 1.1} {cx + s * 1.4} {cy} {cx} {cy + s} Z', o, w)

def ecg(x0=10, x1=90, y=56, o=0.6, w=1.2):
    return P(f'M{x0} {y} L{x0 + 20} {y} L{x0 + 24} {y - 16} L{x0 + 28} {y + 14} L{x0 + 32} {y} L{x1} {y}', o, w)

def pill(cx, cy, s=10, o=None, w=1.4):
    return P(f'M{cx - s} {cy - s * 0.5} L{cx + s} {cy + s * 0.5}', o, w) + C(cx, cy, 2, 0.4, 1) if False else P(f'M{cx - s} {cy - s * 0.4} A{s * 0.4} {s * 0.4} 0 0 1 {cx - s} {cy + s * 0.4} L{cx + s} {cy + s * 0.4} A{s * 0.4} {s * 0.4} 0 0 1 {cx + s} {cy - s * 0.4} Z', o, w)

def dna(x0=30, y0=14, y1=86, o=0.6, w=1.2, n=6):
    d1, d2 = [], []
    for i in range(n + 1):
        y = y0 + (y1 - y0) * i / n
        dx = 14 if i % 2 == 0 else -14
        d1.append(f'{x0 + dx} {y:.1f}'); d2.append(f'{x0 - dx} {y:.1f}')
    out = [P('M' + ' L'.join(d1), None, 1.4), P('M' + ' L'.join(d2), None, 1.4)]
    for i in range(n + 1):
        y = y0 + (y1 - y0) * i / n
        out.append(P(f'M{x0 - 12} {y:.1f} L{x0 + 12} {y:.1f}', o, w))
    return out

def xray_bone(cx=50, cy=50, s=26, o=None, w=1.5):
    return [P(f'M{cx - s} {cy - s} L{cx + s} {cy + s} M{cx - s} {cy + s} L{cx + s} {cy - s}', o, w), C(cx - s, cy - s, 5, None, w), C(cx + s, cy + s, 5, None, w), C(cx - s, cy + s, 5, None, w), C(cx + s, cy - s, 5, None, w)]

def prosthesis(x=50, top=20, s=60, o=None, w=1.5):
    return [P(f'M{x - 10} {top} L{x + 10} {top} L{x + 8} {top + s * 0.5} L{x + 14} {top + s} L{x + 4} {top + s} L{x} {top + s * 0.6} L{x - 4} {top + s} L{x - 14} {top + s} L{x - 8} {top + s * 0.5} Z', None, w)]

def scanner_ring(cx, cy, r=26, o=None, w=1.5):
    return [E(cx, cy, r, r * 0.8, None, w), E(cx, cy, r * 0.5, r * 0.4, 0.6, 1.1), P(f'M{cx - r} {cy} L{cx + r} {cy}', 0.4, 1)]

D = {}
D['anesthesia'] = [(0, [C(50, 44, 12, None, 1.4)]), (4, [P('M36 60 C36 76 64 76 64 60', 0.6, 1.1)]), (6, [P('M30 84 L70 84', 0.4, 1)])]
D['antiseptic_surgery'] = [(0, [C(50, 46, 18, None, 1.4)]), (4, [cross(50, 46, 8, 0.6, 1.2)]), (6, [C(30, 30, 3, 0.5, 1), C(70, 30, 3, 0.5, 1)])]
D['aseptic_technique'] = [(0, [R(22, 22, 56, 58, 3, None, 1.4)]), (4, [cross(50, 50, 10, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['germ_free_surgery'] = [(0, [R(22, 22, 56, 58, 3, None, 1.4)]), (4, [P('M30 30 L70 70 M70 30 L30 70', 0.5, 1)]), (6, [C(40, 60, 2, 0.5, 1)])]
D['blood_typing'] = [(0, [R(18, 30, 64, 46, 4, None, 1.4)]), (4, [C(34, 52, 8, 0.6, 1.1), C(52, 52, 8, 0.6, 1.1), C(70, 52, 8, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rh_factor'] = [(0, [drop(50, 44, 18, None, 1.5)]), (4, [cross(50, 44, 6, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['organ_transplantation'] = [(0, [P('M30 30 C30 60 40 70 50 80 C60 70 70 60 70 30', None, 1.5)]), (4, [P('M40 44 L60 44 M42 56 L58 56', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['kidney_dialysis'] = [(0, [P('M40 24 C26 40 30 66 46 74 C54 78 56 60 58 40 C58 30 50 20 40 24 Z', None, 1.5)]), (4, [P('M14 30 L30 34 M14 42 L30 46 M70 60 L86 56 M70 72 L86 68', 0.5, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['heart_lung_machine'] = [(0, [heart(50, 42, 16, None, 1.5)]), (4, [P('M20 60 L30 60 L36 50 M70 60 L80 60 L86 66', 0.5, 1.1)]), (6, [C(30, 76, 6, 0.6, 1.1), C(70, 76, 6, 0.6, 1.1)])]
D['cardiac_pacemaker'] = [(0, [heart(50, 44, 16, None, 1.5)]), (4, [bolt(70, 30, 10, 0.6, 1.1)]), (6, [ecg(12, 88, 74, 0.5, 1)])]
D['insulin_therapy'] = [(0, [drop(50, 42, 14, None, 1.5)]), (4, [cross(50, 42, 6, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['streptomycin'] = [(0, [virus(50, 46, 16)[0]]), (4, [P('M30 46 L70 46 M50 26 L50 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sulfonamide_drugs'] = [(0, [P('M22 50 L40 50 L40 60 L60 60 L60 40 L78 40', None, 1.5)]), (4, [C(30, 30, 4, 0.5, 1), C(68, 70, 4, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['antibiotic_resistance'] = [(0, [C(40, 50, 14, None, 1.4), C(64, 46, 14, None, 1.4)]), (4, [P('M36 40 L30 30 M68 42 L76 30', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['antiviral_therapy'] = [(0, virus(50, 46, 16)), (4, [cross(50, 46, 26, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['antiretroviral_therapy'] = [(0, virus(46, 46, 14)), (4, [P('M68 30 L84 30 L84 70 L68 70 Z', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chemotherapy'] = [(0, [drop(50, 44, 14, None, 1.5)]), (4, [C(72, 30, 4, 0.5, 1), C(74, 64, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['radiotherapy'] = [(0, [C(50, 50, 24, None, 1.4)]), (4, [P('M50 26 L50 74 M26 50 L74 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['immunotherapy'] = [(0, [C(40, 50, 16, None, 1.4)]), (4, [C(40, 50, 6, 0.6, 1.1), P('M56 40 L70 30 M56 56 L72 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['car_t_cell_therapy'] = [(0, cell(42, 50, 16, None, 1.4)), (4, [P('M58 50 L80 40 M58 56 L80 66', 0.5, 1), C(84, 40, 4, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['monoclonal_antibody'] = [(0, [P('M22 60 C22 40 36 36 50 46 M78 60 C78 40 64 36 50 46 M50 46 L50 74', None, 1.5)]), (4, [C(38, 60, 3, 0.6, 1), C(62, 60, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mrna_vaccine'] = [(0, dna(50, 16, 84, 0.5, 1, 4)), (4, [P('M30 40 L70 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['attenuated_vaccine'] = [(0, [R(42, 30, 16, 46, 3, None, 1.4)]), (4, [C(50, 48, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['inactivated_vaccine'] = [(0, [R(42, 30, 16, 46, 3, None, 1.4)]), (4, [cross(50, 52, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['toxoid_vaccine'] = [(0, [R(42, 30, 16, 46, 3, None, 1.4)]), (4, [P('M46 48 C50 42 54 52 58 46', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['viral_vector_vaccine'] = [(0, virus(40, 48, 14)), (4, [P('M56 48 L76 48 M70 42 L76 48 L70 54', 0.6, 1.1)]), (6, [C(84, 48, 4, 0.5, 1), P('M14 86 L86 86', 0.4, 1)])]
D['smallpox_vaccination'] = [(0, [C(50, 50, 22, None, 1.4)]), (4, [P('M50 30 L50 70 M30 50 L70 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bcg_vaccine'] = [(0, [R(38, 30, 24, 46, 4, None, 1.4)]), (4, [P('M38 44 L62 44', 0.5, 1), C(50, 60, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['polio_vaccine'] = [(0, [C(50, 50, 22, None, 1.4)]), (4, [cross(50, 50, 8, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rabies_vaccine'] = [(0, [P('M30 30 L70 30 L70 78 L30 78 Z', None, 1.4)]), (4, [P('M40 50 L60 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tetanus_vaccine'] = [(0, [R(38, 30, 24, 46, 4, None, 1.4)]), (4, [P('M42 44 L58 44 M42 56 L58 56', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hpv_vaccine'] = [(0, [C(50, 46, 20, None, 1.4)]), (4, [C(50, 46, 6, 0.6, 1), C(40, 30, 3, 0.5, 1), C(62, 62, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['malaria_vaccine'] = [(0, [C(50, 46, 20, None, 1.4)]), (4, [P('M50 22 L50 14 M40 24 L36 16 M60 24 L64 16', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['crispr_gene_therapy'] = [(0, dna(50, 14, 86, 0.5, 1, 6)), (4, [P('M36 40 L64 40 M36 60 L64 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['gene_editing_therapy'] = [(0, dna(46, 14, 86, 0.5, 1, 6)), (4, [P('M60 36 L80 36 L80 56', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['stem_cell_therapy'] = [(0, [C(50, 50, 6, 0.8, 1.2), C(50, 50, 18, None, 1.4)]), (4, [C(24, 34, 4, 0.5, 1), C(76, 66, 4, 0.5, 1), C(74, 30, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['regenerative_medicine'] = [(0, [P('M50 20 L50 80 M30 50 C40 40 60 60 70 50', None, 1.4)]), (4, [C(50, 50, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tissue_engineering'] = [(0, [R(20, 30, 60, 46, 4, None, 1.4)]), (4, [P('M30 30 L30 76 M50 30 L50 76 M70 30 L70 76', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['organoid'] = [(0, [C(50, 50, 22, None, 1.4)]), (4, [C(42, 44, 8, None, 1.1), C(60, 56, 6, None, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bioprinting'] = [(0, [R(30, 22, 40, 14, 2, None, 1.4), R(44, 36, 12, 10, 0, None, 1.2)]), (4, [P('M50 46 L50 74', 0.5, 1), C(50, 80, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['prosthetic_limb'] = [(0, prosthesis(46, 20, 60, None, 1.4)), (4, [P('M30 84 L60 84', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bionic_eye'] = [(0, [E(50, 50, 24, 16, None, 1.5)]), (4, [C(50, 50, 8, 0.6, 1.1), C(50, 50, 3, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['insulin_pump'] = [(0, [R(36, 26, 28, 46, 4, None, 1.4)]), (4, [R(42, 32, 16, 8, 0, 0.6, 1), P('M50 52 L50 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['continuous_glucose_monitor'] = [(0, [R(30, 40, 40, 24, 3, None, 1.4)]), (4, [P('M50 40 L50 24 M42 24 L58 24', 0.5, 1)]), (6, [ecg(14, 86, 74, 0.5, 1)])]
D['pulse_oximeter'] = [(0, [R(26, 40, 48, 24, 3, None, 1.4)]), (4, [P('M40 52 L44 52 L48 44 L52 58 L56 52 L62 52', 0.5, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electrocardiogram'] = [(0, [R(14, 30, 72, 44, 3, None, 1.4)]), (4, [ecg(18, 82, 52, 0.7, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electroencephalogram'] = [(0, [C(50, 44, 22, None, 1.4)]), (4, [P('M30 44 C40 30 50 58 60 44 C66 38 70 48 70 52', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ct_scanner'] = [(0, scanner_ring(50, 50, 28, None, 1.5)), (4, [C(50, 50, 8, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['pet_scanner'] = [(0, scanner_ring(50, 50, 28, None, 1.5)), (4, [C(50, 50, 4, 0.8, 1), C(38, 40, 2, 0.6, 1), C(64, 60, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ultrasound_imaging'] = [(0, [P('M30 20 L70 20 L84 84 L16 84 Z', None, 1.4)]), (4, [P('M30 40 A30 30 0 0 1 70 40', 0.5, 1), P('M24 56 A44 44 0 0 1 76 56', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[800:850]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_017.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 17 written', len(out))
