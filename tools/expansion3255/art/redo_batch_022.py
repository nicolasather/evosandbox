"""Batch 22 (items 1050-1099). Analytical instruments, classical and modern physics concepts,
thermodynamics, fluids and chaos. Layered line glyphs built from shared helpers."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, drop, sun, bolt, wave, curve
from redo_batch_018 import lens
from redo_batch_020 import flask, atom, molecule
from redo_batch_021 import tank, magnet

ROOT = Path(__file__).resolve().parents[3]

def orbit_set(cx, cy, rs=(14, 22, 30), o=0.5):
    return [E(cx, cy, r, r * 0.45, o, 1) for r in rs] + [C(cx, cy, 3, None, 1.2)]

def pendulum(x=50, top=20, L=50, o=None):
    return [P(f'M{x} {top} L{x + 20} {top + L}', None, 1.3), C(x + 20, top + L, 5, None, 1.3)]

def pendulum_bob(x=50, top=20, L=50):
    return pendulum(x, top, L)

def wavefn(x0=10, x1=90, y=50, amp=8, n=3, o=0.6):
    return wave(y, x0, x1, amp, n, o, 1.1)

def tunnel(x0=14, x1=86, y=60, w=10):
    return [P(f'M{x0} {y} L40 {y} L40 {y - 24} L{60} {y - 24} L60 {y} L{x1} {y}', None, 1.4), P(f'M40 {y - 12} L60 {y - 12}', 0.5, 1)]

def swirl(cx, cy, r=14, o=0.6):
    return P(f'M{cx} {cy} C{cx + r} {cy - r} {cx + r} {cy + r} {cx} {cy + r * 0.4} C{cx - r * 0.6} {cy} {cx - r * 0.4} {cy - r * 0.6} {cx} {cy - r * 0.2}', o, 1.1)

def hourglass(cx=50, top=20, h=60, o=None):
    return P(f'M{cx - 16} {top} L{cx + 16} {top} L{cx} {top + h / 2} L{cx + 16} {top + h} L{cx - 16} {top + h} L{cx} {top + h / 2} Z', None, 1.4)

def flow_lines(x0=14, x1=86, y=50, n=4):
    return [P(f'M{x0} {y - 12 + i * 8} C{x0 + 20} {y - 12 + i * 8 - 4} {x1 - 20} {y - 12 + i * 8 + 4} {x1} {y - 12 + i * 8}', 0.5, 1) for i in range(n)]

def strange(cx=50, cy=50, r=20):
    return [P(f'M{cx - r} {cy} C{cx - r} {cy - r} {cx} {cy - r * 0.2} {cx} {cy} C{cx} {cy + r * 0.2} {cx + r} {cy + r} {cx + r} {cy}', None, 1.3), P(f'M{cx - r * 0.6} {cy + r * 0.5} C{cx} {cy - r * 0.2} {cx + r * 0.5} {cy + r * 0.3} {cx + r * 0.8} {cy - r * 0.4}', 0.6, 1)]

D = {}
D['x_ray_diffraction'] = [(0, [R(20, 56, 60, 14, 2, None, 1.3), P('M50 56 L50 20', 0.4, 1)]), (4, [P('M30 40 L30 46 M40 36 L40 46 M60 36 L60 46 M70 40 L70 46', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mass_spectrometry'] = [(0, [R(24, 40, 52, 22, 4, None, 1.3), P('M50 40 L50 20', None, 1.2)]), (4, [P('M30 74 L30 60 M42 74 L42 46 M54 74 L54 56 M66 74 L66 40 M78 74 L78 64', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nuclear_magnetic_resonance_spectroscopy'] = [(0, magnet(50, 40, 18, None, 1.3)), (4, [P('M34 66 C38 72 62 72 66 66', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chromatography'] = [(0, [R(38, 20, 24, 60, 8, None, 1.3)]), (4, [P('M44 50 L56 50', 0.6, 1), C(50, 60, 3, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['titration'] = [(0, [R(38, 20, 24, 36, 6, None, 1.3), P('M50 56 L50 72', None, 1.3)]), (4, [P('M42 64 L58 64', None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ph_indicator'] = [(0, flask(50, 22, None)), (4, [C(50, 60, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['buffer_solution'] = [(0, flask(50, 22, None)), (4, [P('M36 54 L64 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['supercritical_fluid'] = [(0, [R(36, 24, 28, 56, 10, None, 1.3)]), (4, [C(50, 44, 4, 0.6, 1), C(50, 62, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['classical_mechanics'] = [(0, pendulum(50, 20, 48, None)), (4, [P('M30 84 L70 84', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['universal_gravitation'] = [(0, [C(36, 50, 10, None, 1.3), C(68, 50, 6, None, 1.2)]), (4, [P('M46 50 L62 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['kepler_s_laws'] = [(0, [E(50, 50, 34, 20, None, 1.3)]), (4, [C(56, 50, 3, None, 1.2), C(50, 50, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lagrangian_mechanics'] = [(0, [P('M20 60 C36 40 60 40 80 60', None, 1.3)]), (4, [C(50, 40, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hamiltonian_mechanics'] = [(0, [E(50, 50, 30, 20, None, 1.3)]), (4, [P('M50 30 L50 70 M30 50 L70 50', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['noether_s_theorem'] = [(0, [P('M14 50 C30 36 40 64 50 50 C60 36 70 64 86 50', None, 1.3)]), (4, [P('M14 66 L86 66', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['spacetime_curvature'] = [(0, [P('M14 56 L86 56 M14 68 L86 68 M14 80 L86 80', 0.4, 1)]), (4, [P('M14 56 C34 56 40 74 50 74 C60 74 66 56 86 56', None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lorentz_transformation'] = [(0, [P('M14 70 L60 30 M14 50 L40 30', None, 1.2), P('M60 30 L86 22', 0.5, 1)]), (4, [C(50, 46, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mass_energy_equivalence'] = [(0, [R(24, 40, 22, 22, 2, None, 1.3)]), (4, [P('M46 51 L60 51 M56 46 L62 51 L56 56', 0.6, 1.1), C(74, 51, 6, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_mechanics'] = [(0, orbit_set(50, 50, (14, 24, 34), 0.5)), (4, [C(50, 50, 3, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['schrodinger_equation'] = [(0, wavefn(14, 86, 50, 8, 3, 0.6)), (4, [P('M14 30 L86 30', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['heisenberg_uncertainty_principle'] = [(0, [E(40, 50, 14, 22, None, 1.2)]), (4, [E(64, 50, 22, 10, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['pauli_exclusion_principle'] = [(0, [R(18, 44, 16, 26, 2, None, 1.2), R(40, 44, 16, 26, 2, None, 1.2), R(62, 44, 16, 26, 2, None, 1.2)]), (4, [P('M26 50 L26 60 M48 50 L48 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['born_rule'] = [(0, [R(20, 40, 60, 28, 2, None, 1.2)]), (4, [P('M28 60 L30 46 L40 62 L50 44 L60 58 L72 42', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_entanglement'] = [(0, [C(32, 50, 8, None, 1.3), C(68, 50, 8, None, 1.3)]), (4, [P('M40 50 C46 36 54 64 60 50', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_tunneling'] = [(0, tunnel(14, 86, 60, 10)), (4, [C(30, 52, 3, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_superposition'] = [(0, [C(36, 50, 12, None, 1.3)]), (4, [C(64, 50, 12, None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_decoherence'] = [(0, [E(50, 50, 24, 12, None, 1.3)]), (4, [P('M26 40 L40 60 M46 36 L58 64 M68 40 L76 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_field_theory'] = [(0, wavefn(14, 86, 46, 8, 3, 0.5)), (4, [P('M14 66 C26 58 40 74 50 66 C60 58 74 74 86 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['standard_model_of_particle_physics'] = [(0, [C(30, 40, 6, None, 1.2), C(50, 40, 6, None, 1.2), C(70, 40, 6, None, 1.2)]), (4, [C(40, 60, 6, None, 1.2), C(60, 60, 6, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['higgs_mechanism'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [P('M30 46 L70 54 M40 34 L60 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['electroweak_theory'] = [(0, [C(36, 50, 8, None, 1.2), C(64, 50, 8, None, 1.2)]), (4, [bolt(50, 30, 10, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_chromodynamics'] = [(0, [C(40, 40, 8, None, 1.2), C(60, 40, 8, None, 1.2), C(50, 60, 8, None, 1.2)]), (4, [P('M40 40 L60 40 L50 60 Z', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['string_theory'] = [(0, [P('M14 40 C30 30 40 60 50 50 C60 40 70 60 86 50', None, 1.2), P('M14 56 C30 46 40 76 50 66 C60 56 70 76 86 66', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(30, 24, 3, 0.5, 1)])]
D['loop_quantum_gravity'] = [(0, [E(50, 50, 24, 24, None, 1.2), E(50, 50, 16, 16, 0.5, 1)]), (4, [P('M32 32 L50 50 M68 32 L50 50 M32 68 L50 50 M68 68 L50 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['inflationary_cosmology'] = [(0, [C(50, 50, 6, None, 1.2)]), (4, [C(50, 50, 16, 0.6, 1), C(50, 50, 28, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['dark_matter_hypothesis'] = [(0, [C(44, 46, 10, None, 1.2)]), (4, [C(44, 46, 22, 0.4, 1), C(44, 46, 32, 0.3, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['dark_energy_hypothesis'] = [(0, [C(50, 50, 8, None, 1.2)]), (4, [P('M14 70 L86 30', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mond_theory'] = [(0, [P('M14 70 C30 50 60 50 86 30', None, 1.3)]), (4, [P('M14 58 C30 42 60 42 86 26', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['thermodynamics'] = [(0, [R(30, 30, 40, 44, 3, None, 1.3)]), (4, [P('M30 56 L70 56', 0.5, 1), P('M50 30 L50 20', 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['zeroth_law_of_thermodynamics'] = [(0, [C(36, 50, 12, None, 1.2), C(64, 50, 12, None, 1.2)]), (4, [P('M48 50 L52 50', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['first_law_of_thermodynamics'] = [(0, [R(30, 30, 40, 44, 3, None, 1.3)]), (4, [P('M46 50 L56 40 M56 50 L46 40', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['second_law_of_thermodynamics'] = [(0, [C(30, 50, 10, None, 1.2)]), (4, [P('M46 40 L60 60 M60 40 L46 60', 0.5, 1)]), (6, [C(76, 50, 8, 0.6, 1.1), P('M14 86 L86 86', 0.4, 1)])]
D['third_law_of_thermodynamics'] = [(0, [C(50, 50, 22, None, 1.2)]), (4, [C(50, 50, 4, None, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['entropy'] = [(0, [C(30, 50, 10, None, 1.2)]), (4, [C(46, 40, 4, 0.6, 1), C(60, 56, 4, 0.6, 1), C(72, 36, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['statistical_mechanics'] = [(0, [C(26, 40, 2, 0.6, 1), C(40, 60, 2, 0.6, 1), C(58, 40, 2, 0.6, 1), C(72, 60, 2, 0.6, 1), C(50, 30, 2, 0.6, 1), C(46, 70, 2, 0.6, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(60, 74, 2, 0.5, 1)])]
D['brownian_motion'] = [(0, [P('M14 60 L24 46 L34 62 L44 40 L54 58 L64 44 L74 60 L86 46', None, 1.1)]), (4, [C(50, 46, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['kinetic_theory_of_gases'] = [(0, [R(24, 26, 52, 52, 2, None, 1.3)]), (4, [C(36, 40, 2, 0.6, 1), C(56, 56, 2, 0.6, 1), C(66, 36, 2, 0.6, 1), C(44, 66, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fluid_dynamics'] = [(0, flow_lines(14, 86, 50, 4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 30 L86 30', 0.3, 0.8)])]
D['navier_stokes_equations'] = [(0, [swirl(50, 50, 18, 0.6)]), (4, flow_lines(14, 86, 66, 3)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chaos_theory'] = [(0, strange(50, 50, 24)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.5, 1)])]
D['butterfly_effect'] = [(0, [E(36, 50, 6, 4, None, 1.2)]), (4, [P('M46 50 C54 40 64 60 72 46', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1050:1100]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_022.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 22 written', len(out))
