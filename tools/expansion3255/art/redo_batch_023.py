"""Batch 23 (items 1100-1149). Mathematics, logic and computation concepts, cryptography and coding,
and physics effects. Layered line glyphs built from shared helpers."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, sun, bolt
from redo_batch_018 import lens
from redo_batch_022 import swirl, strange, pendulum, hourglass, flow_lines, tunnel
from redo_batch_020 import molecule
from redo_batch_021 import magnet

ROOT = Path(__file__).resolve().parents[3]

def grid(x0=24, y0=28, n=4, step=14, o=0.5):
    return [R(x0 + i * step, y0 + j * step, step - 2, step - 2, 0, o if (i + j) % 2 else None, 1) for i in range(n) for j in range(n)]

def knot(cx=50, cy=50, r=18):
    return P(f'M{cx - r} {cy} C{cx - r} {cy - r * 1.4} {cx + r} {cy - r * 1.4} {cx + r} {cy} C{cx + r} {cy + r * 1.4} {cx - r} {cy + r * 1.4} {cx - r * 0.2} {cy} C{cx + r * 0.6} {cy - r * 0.8} {cx + r * 0.6} {cy + r * 0.8} {cx - r * 0.5} {cy}', None, 1.5)

def graph(points, edges, r=4, o=None):
    out = [P(f'M{a[0]} {a[1]} L{b[0]} {b[1]}', 0.6, 1) for a, b in edges]
    out += [C(x, y, r, None, 1.3) for x, y in points]
    return out

def lock(cx=50, cy=50, s=14):
    return [R(cx - s, cy - 2, 2 * s, s + 6, 3, None, 1.4), P(f'M{cx - s * 0.6} {cy - 2} L{cx - s * 0.6} {cy - s * 0.8} A{s * 0.6} {s * 0.6} 0 0 1 {cx + s * 0.6} {cy - s * 0.8} L{cx + s * 0.6} {cy - 2}', None, 1.3)]

def key(x=30, y=50, s=14):
    return [C(x, y, s * 0.4, None, 1.3), P(f'M{x + s * 0.4} {y} L{x + s * 2} {y} M{x + s * 1.5} {y} L{x + s * 1.5} {y + s * 0.6} M{x + s * 1.8} {y} L{x + s * 1.8} {y + s * 0.4}', None, 1.3)]

def tape(x0=14, y=50, n=7, w=8):
    out = [R(x0, y - 8, 72, 16, 1, None, 1.3)]
    out += [R(x0 + 4 + i * w, y - 4, w - 2, 8, 0, 0.5, 1) for i in range(n - 1)]
    out.append(P(f'M{x0 + 40} {y - 12} L{x0 + 40} {y - 16} L{x0 + 44} {y - 14}', 0.8, 1.1))
    return out

def gate(x, y, s=10, o=None, w=1.3):
    return P(f'M{x} {y} L{x + s} {y} A{s} {s} 0 0 1 {x + s} {y + 2 * s} L{x} {y + 2 * s} Z', None, w)

def wave_lines(y0=30, n=4, step=12, o=0.5):
    return [wave(y0 + i * step, 12, 88, 3, 3, o, 1) for i in range(n)]

def snowflake(cx=50, cy=50, r=18):
    return [P(f'M{cx} {cy - r} L{cx} {cy + r} M{cx - r * 0.87} {cy - r / 2} L{cx + r * 0.87} {cy + r / 2} M{cx - r * 0.87} {cy + r / 2} L{cx + r * 0.87} {cy - r / 2}', None, 1.2)]

def spark(x, y, s=6):
    return P(f'M{x} {y - s} L{x} {y + s} M{x - s} {y} L{x + s} {y}', 0.6, 1)

def cone(cx=50, top=24, bottom=80, w=30, o=None):
    return P(f'M{cx} {top} L{cx - w / 2} {bottom} L{cx + w / 2} {bottom} Z', None, 1.3)

def fractal_tree(x=50, y=84, depth=4, s=16, o=0.6):
    out = []
    def rec(x, y, ang, s, d):
        if d == 0:
            return
        import math
        x2 = x + s * math.sin(ang); y2 = y - s * math.cos(ang)
        out.append(P(f'M{x:.1f} {y:.1f} L{x2:.1f} {y2:.1f}', o if d > 1 else None, 1.1))
        rec(x2, y2, ang - 0.5, s * 0.7, d - 1)
        rec(x2, y2, ang + 0.5, s * 0.7, d - 1)
    rec(x, y, 0, s, depth)
    return out

D = {}
D['fractal_geometry'] = [(0, fractal_tree(50, 84, 4, 16, 0.6))]
D['topology'] = [(0, [P('M30 50 C30 26 70 26 70 50 C70 74 30 74 30 50 Z', None, 1.3)]), (4, [P('M42 50 C42 40 58 40 58 50 C58 60 42 60 42 50 Z', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['knot_theory'] = [(0, [knot(50, 50, 18)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(80, 26, 2, 0.5, 1)])]
D['set_theory'] = [(0, [C(40, 50, 22, None, 1.3), C(60, 50, 22, None, 1.3)]), (4, [C(50, 50, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['godel_incompleteness_theorems'] = [(0, [R(20, 24, 60, 52, 3, None, 1.3)]), (4, [P('M30 40 L70 40 M30 52 L60 52 M30 64 L70 64', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['turing_machine'] = [(0, tape(14, 50, 7, 8)), (4, [R(42, 26, 16, 12, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['church_turing_thesis'] = [(0, tape(14, 52, 7, 8)), (4, [C(50, 30, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['p_versus_np_problem'] = [(0, graph([(30, 40), (50, 24), (70, 40), (50, 62), (30, 70), (70, 70)], [((30, 40), (50, 24)), ((50, 24), (70, 40)), ((70, 40), (50, 62)), ((50, 62), (30, 70)), ((30, 70), (70, 70)), ((70, 70), (30, 40))], 3))]
D['prime_number_theorem'] = [(0, [P('M14 80 L86 80 M14 80 L14 20', None, 1.2), P('M18 74 C40 70 60 50 80 30', None, 1.3)]), (4, [C(30, 30, 2, 0.6, 1), C(50, 40, 2, 0.6, 1), C(70, 52, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['euler_identity'] = [(0, [C(50, 46, 22, None, 1.3)]), (4, [P('M50 46 L72 46 M50 46 L62 26', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fourier_transform'] = [(0, wave_lines(40, 1, 0, 0.6)), (4, [P('M14 66 C26 50 38 82 50 66 C62 50 74 82 86 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['laplace_transform'] = [(0, [P('M14 80 C30 70 40 50 50 40 C60 30 70 24 86 22', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M30 60 L50 40', 0.4, 1)])]
D['calculus'] = [(0, [P('M14 80 C30 70 50 50 86 26', None, 1.3)]), (4, [P('M30 62 L60 42', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]), (6, [C(60, 42, 2, 0.6, 1)])]
D['differential_equations'] = [(0, [P('M14 50 C30 36 40 64 50 50 C60 36 70 64 86 50', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 66 L86 66', 0.3, 0.8)])]
D['complex_analysis'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [P('M14 50 L86 50 M50 26 L50 74', 0.4, 1), C(72, 40, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['linear_algebra'] = [(0, [P('M24 26 L24 74 M28 26 L28 74 M76 26 L76 74 M72 26 L72 74', None, 1.2)]), (4, [P('M34 36 L66 36 M34 50 L66 50 M34 64 L66 64', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tensor_calculus'] = [(0, [P('M22 30 L78 30 L78 70 L22 70 Z', None, 1.2), P('M22 50 L78 50 M50 30 L50 70', 0.4, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(64, 40, 2, 0.6, 1)])]
D['graph_theory'] = [(0, graph([(26, 34), (50, 22), (74, 36), (34, 62), (66, 62), (50, 80)], [((26, 34), (50, 22)), ((50, 22), (74, 36)), ((26, 34), (34, 62)), ((74, 36), (66, 62)), ((34, 62), (66, 62)), ((34, 62), (50, 80)), ((66, 62), (50, 80))], 3))]
D['game_theory'] = [(0, [R(20, 24, 26, 22, 2, None, 1.2), R(54, 24, 26, 22, 2, None, 1.2), R(20, 54, 26, 22, 2, None, 1.2), R(54, 54, 26, 22, 2, None, 1.2)]), (4, [P('M33 35 L33 65 M67 35 L67 65', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['information_theory'] = [(0, [R(14, 40, 26, 20, 2, None, 1.2), R(60, 40, 26, 20, 2, None, 1.2)]), (4, [P('M40 50 L60 50', 0.5, 1), P('M56 46 L60 50 L56 54', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['shannon_entropy'] = [(0, [P('M14 80 L86 80 M14 80 L14 24', None, 1.2), P('M24 76 L24 40 M38 76 L38 56 M52 76 L52 36 M66 76 L66 60 M78 76 L78 46', 0.6, 1.1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(80, 24, 2, 0.5, 1)])]
D['bayesian_inference'] = [(0, [P('M14 80 C30 60 40 40 50 30 C60 40 70 60 86 80', None, 1.3)]), (4, [P('M30 80 L70 80', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['monte_carlo_method'] = [(0, [R(20, 20, 60, 60, 2, None, 1.2)]), (4, [C(34, 36, 2, 0.6, 1), C(58, 60, 2, 0.6, 1), C(44, 70, 2, 0.6, 1), C(70, 32, 2, 0.6, 1), C(30, 58, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['finite_element_method'] = [(0, [P('M20 30 L80 30 L80 80 L20 80 Z', None, 1.2), P('M20 50 L80 50 M50 30 L50 80 M35 30 L65 80 M65 30 L35 80', 0.4, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(35, 40, 2, 0.6, 1)])]
D['cellular_automaton'] = [(0, grid(24, 28, 4, 14, 0.5)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 30 L86 30', 0.3, 0.8)])]
D['conway_s_game_of_life'] = [(0, grid(26, 28, 4, 14, 0.5)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 3, 0.7, 1)])]
D['percolation_theory'] = [(0, grid(24, 28, 4, 14, 0.4)), (4, [P('M24 36 L52 36 L52 64 L80 64', 0.7, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['optimal_control_theory'] = [(0, [P('M14 70 C30 60 40 40 60 30 C70 26 80 26 86 26', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 50 L86 50', 0.3, 0.8)])]
D['operations_research'] = [(0, [R(20, 20, 60, 60, 2, None, 1.2)]), (4, [P('M20 40 L80 40 M20 60 L80 60 M40 20 L40 80 M60 20 L60 80', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cryptography'] = [(0, lock(50, 50, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 40, 2, 0.6, 1)])]
D['public_key_cryptography'] = [(0, key(20, 40, 12)), (4, lock(64, 56, 12)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rsa_algorithm'] = [(0, [R(26, 26, 48, 48, 2, None, 1.2)]), (4, [P('M36 40 L64 40 M36 54 L64 54 M36 68 L50 68', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['elliptic_curve_cryptography'] = [(0, [P('M20 60 C30 30 34 32 40 40 C46 48 50 52 56 50 C64 46 66 30 80 60', None, 1.3)]), (4, [C(40, 40, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['error_correcting_code'] = [(0, [R(20, 24, 60, 52, 2, None, 1.2)]), (4, [P('M20 40 L80 40 M20 56 L80 56 M50 24 L50 76', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hamming_code'] = [(0, [C(30, 36, 6, None, 1.2), C(70, 36, 6, None, 1.2), C(50, 60, 6, None, 1.2), C(50, 36, 5, None, 1.1)]), (4, [P('M36 36 L44 36 M56 36 L64 36 M44 42 L50 54 M56 42 L50 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['reed_solomon_code'] = [(0, [R(20, 30, 60, 42, 2, None, 1.2)]), (4, [C(34, 42, 2, 0.6, 1), C(50, 52, 2, 0.6, 1), C(66, 42, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fuzzy_logic'] = [(0, [P('M14 74 L30 74 L40 40 L60 40 L70 74 L86 74', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 58 L86 58', 0.3, 0.8)])]
D['category_theory'] = [(0, [C(30, 40, 8, None, 1.2), C(70, 40, 8, None, 1.2), C(50, 68, 8, None, 1.2)]), (4, [P('M38 40 L62 40 M34 46 L46 62 M66 46 L54 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['numerical_analysis'] = [(0, [P('M14 80 L86 80 M14 80 L14 20', None, 1.2), P('M18 70 L30 56 L44 60 L58 40 L72 44 L84 30', None, 1.3)]), (4, [C(30, 56, 2, 0.6, 1), C(58, 40, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['computational_fluid_dynamics'] = [(0, flow_lines(14, 86, 50, 4)), (4, grid(30, 30, 3, 16, 0.3)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['finite_difference_method'] = [(0, [P('M14 80 L86 80 M14 80 L14 20', None, 1.2)]), (4, [C(24, 66, 2, 0.6, 1), C(38, 54, 2, 0.6, 1), C(52, 46, 2, 0.6, 1), C(66, 40, 2, 0.6, 1), C(80, 34, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['wave_particle_duality'] = [(0, wave_lines(40, 2, 14, 0.5)), (4, [C(70, 62, 5, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['doppler_effect'] = [(0, [C(44, 50, 6, None, 1.2), C(44, 50, 14, 0.5, 1), C(44, 50, 24, 0.3, 1)]), (4, [P('M68 50 L84 50 M74 44 L84 50 L74 56', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['photoelectric_effect'] = [(0, [P('M14 66 L86 66', None, 1.2), P('M30 66 L44 40', None, 1.2)]), (4, [spark(60, 30, 5), spark(72, 42, 4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['compton_scattering'] = [(0, [C(30, 50, 6, None, 1.2)]), (4, [P('M36 50 L64 50', 0.5, 1), C(70, 40, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['casimir_effect'] = [(0, [R(20, 30, 60, 6, 0, None, 1.2), R(20, 64, 60, 6, 0, None, 1.2)]), (4, [P('M30 40 C40 50 50 50 60 40 M30 62 C40 52 50 52 60 62', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['cherenkov_radiation'] = [(0, [P('M14 60 L86 60', 0.4, 1), C(40, 56, 4, None, 1.2)]), (4, [P('M46 56 L70 36 M46 56 L78 40 M46 56 L60 24', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['meissner_effect'] = [(0, magnet(50, 40, 12, None, 1.3)), (4, [E(50, 72, 22, 5, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['josephson_effect'] = [(0, [R(20, 44, 24, 12, 2, None, 1.2), R(56, 44, 24, 12, 2, None, 1.2)]), (4, [P('M44 50 L56 50', 0.6, 1), bolt(50, 30, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hall_effect'] = [(0, [R(24, 34, 52, 32, 2, None, 1.2)]), (4, [P('M24 50 L76 50', 0.5, 1), P('M50 34 L50 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1100:1150]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_023.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 23 written', len(out))
