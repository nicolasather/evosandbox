"""Batch 27 (items 1300-1349). Planetary rovers and telescopes, space habitats and concepts,
planetary defense, SETI and cosmic-scale ideas, early computers, interfaces and software."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, house
from redo_batch_026 import rover, probe, capsule, station, star, planet, asteroid, shell, disk, thruster, sail, rocket_body, flame_tail
from redo_batch_025 import radar_dish, satellite, spiral_galaxy

ROOT = Path(__file__).resolve().parents[3]

def drone(cx=50, cy=40, r=14):
    return [P(f'M{cx - r} {cy} L{cx + r} {cy} M{cx} {cy - r * 0.2} L{cx} {cy + r * 0.2}', None, 1.2), C(cx - r, cy, 4, 0.6, 1), C(cx + r, cy, 4, 0.6, 1), C(cx, cy, 2, None, 1)]

def telescope(cx=50, cy=50, r=16):
    return [E(cx, cy, r, r * 0.5, None, 1.3), C(cx, cy, r * 0.6, 0.5, 1), P(f'M{cx} {cy} L{cx + 10} {cy + 26} M{cx} {cy} L{cx - 10} {cy + 26}', None, 1.2)]

def array_dish(cx=50, cy=60, n=4):
    return [P(f'M{cx - 20} {cy} A20 12 0 0 1 {cx + 20} {cy}', None, 1.3)] + [P(f'M{cx - 30 + 20 * i} {cy + 14} L{cx - 30 + 20 * i} {cy + 26}', 0.6, 1) for i in range(n)]

def lagrange(cx=50, cy=50):
    return [C(cx, cy, 12, 0.5, 1), C(cx - 30, cy, 5, None, 1.1), C(cx + 30, cy, 5, None, 1.1), C(cx + 15, cy + 26, 3, 0.6, 1)]

def cylinder_habitat(cx=50, cy=50, r=20):
    return [E(cx, cy, r, r * 0.5, None, 1.3), P(f'M{cx - r} {cy} L{cx - r} {cy + r * 1.5} M{cx + r} {cy} L{cx + r} {cy + r * 1.5}', None, 1.2), E(cx, cy + r * 1.5, r, r * 0.5, None, 1.3)]

def torus(cx=50, cy=50, r=24, rr=8):
    return [E(cx, cy, r, r * 0.45, None, 1.3), E(cx, cy, r - rr * 2, (r - rr * 2) * 0.45, 0.5, 1)]

def sphere_ring(cx=50, cy=50, r=20):
    return [C(cx, cy, r, None, 1.3), E(cx, cy, r * 1.1, r * 0.3, 0.6, 1)]

def ring_of_sails(cx=50, cy=50, r=28, n=6):
    return [C(cx, cy, r, 0.5, 1)] + [P(f'M{cx + r * math.cos(k * 2 * math.pi / n):.1f} {cy + r * math.sin(k * 2 * math.pi / n):.1f} L{cx + r * 1.1 * math.cos(k * 2 * math.pi / n):.1f} {cy + r * 1.1 * math.sin(k * 2 * math.pi / n):.1f}', 0.5, 1) for k in range(n)]

def mining(cx=50, cy=60):
    return [P(f'M{cx - 18} {cy} L{cx - 10} {cy - 14} L{cx + 10} {cy - 14} L{cx + 18} {cy} Z', None, 1.3), P(f'M{cx} {cy - 14} L{cx} {cy - 28} M{cx - 6} {cy - 28} L{cx + 6} {cy - 28}', 0.6, 1)]

def debris(cx=50, cy=50):
    return [C(cx - 14, cy, 4, None, 1.1), C(cx + 6, cy - 8, 3, None, 1.1), C(cx + 10, cy + 10, 2, None, 1), P(f'M{cx - 22} {cy + 16} L{cx + 22} {cy - 16}', 0.4, 1)]

def cascade(cx=50, cy=50):
    return [C(cx - 16, cy, 4, None, 1.1), C(cx, cy - 6, 4, None, 1.1), C(cx + 16, cy + 4, 4, None, 1.1), P(f'M{cx - 16} {cy} L{cx} {cy - 6} L{cx + 16} {cy + 4}', 0.5, 1)]

def fork_sign(cx=50, cy=50):
    return [C(cx, cy, 20, None, 1.2), P(f'M{cx} {cy - 20} L{cx} {cy - 6} M{cx} {cy + 6} L{cx} {cy + 20}', None, 1.2)]

def gravity_slingshot(cx=50, cy=50):
    return [C(cx, cy, 8, None, 1.3), P(f'M14 30 C30 20 50 60 70 30 C78 20 86 34 90 40', 0.6, 1.1)]

def oberth(cx=50, cy=50):
    return [C(cx, cy, 16, None, 1.2), P(f'M{cx + 16} {cy} L{cx + 34} {cy - 10}', None, 1.3), P(f'M{cx + 30} {cy - 10} L{cx + 40} {cy - 14} L{cx + 36} {cy - 4}', 0.6, 1)]

def seed_pods(cx=50, cy=50):
    return [C(cx, cy, 10, None, 1.2)] + [C(cx + 22 * math.cos(a), cy + 22 * math.sin(a), 3, None, 1.1) for a in [0.4, 1.7, 3.0, 4.6]] + [P(f'M{cx} {cy} L{cx + 22 * math.cos(0.4):.1f} {cy + 22 * math.sin(0.4):.1f}', 0.4, 1)]

def drake(cx=50, cy=50):
    return [C(cx, cy, 6, None, 1.2)] + [P(f'M{cx} {cy - 16} L{cx} {cy + 16} M{cx - 16} {cy} L{cx + 16} {cy}', 0.5, 1)] + [C(cx + 10, cy + 10, 2, 0.6, 1)]

def fermi_q(cx=50, cy=50):
    return [C(cx, cy, 16, None, 1.2), P(f'M{cx - 8} {cy - 8} Q{cx} {cy - 16} {cx + 8} {cy - 8} Q{cx + 16} {cy} {cx} {cy + 8}', 0.5, 1), P(f'M{cx} {cy + 8} L{cx} {cy + 14}', None, 1.1)]

def tech_scale(cx=50, cy=50):
    return [C(cx, cy, 24, None, 1.2), C(cx, cy, 16, 0.6, 1), C(cx, cy, 8, 0.4, 1)]

def gear(cx=50, cy=50, r=16):
    return [C(cx, cy, r, None, 1.3), C(cx, cy, r / 3, 0.6, 1)] + [P(f'M{cx + (r - 2) * math.cos(a):.1f} {cy + (r - 2) * math.sin(a):.1f} L{cx + (r + 5) * math.cos(a):.1f} {cy + (r + 5) * math.sin(a):.1f}', None, 1.8) for a in [0, 1.57, 3.14, 4.71]]

def punch_card(x=22, y=26, w=56, h=44):
    return [R(x, y, w, h, 2, None, 1.3)] + [C(x + 6 + i * 6, y + 8, 1.5, 0.6, 1) for i in range(7)] + [C(x + 6 + i * 6, y + 20, 1.5, 0.6, 1) for i in range(7)]

def tubes(cx=50, cy=50):
    return [R(cx - 20, cy - 24, 12, 40, 6, None, 1.3), R(cx + 8, cy - 24, 12, 40, 6, None, 1.3), P(f'M{cx - 8} {cy - 4} L{cx + 8} {cy - 4}', 0.5, 1)]

def mouse(cx=50, cy=50):
    return [R(cx - 10, cy - 14, 20, 28, 10, None, 1.3), P(f'M{cx} {cy - 14} L{cx} {cy} M{cx - 10} {cy} L{cx + 10} {cy}', 0.5, 1)]

def keyboard(x=18, y=40, w=64, h=28):
    rows = [R(x + 4 + c * 6, y + 4 + r * 7, 4, 4, 0, 0.5, 1) for r in range(3) for c in range(9)]
    return [R(x, y, w, h, 3, None, 1.3)] + rows

def terminal(cx=50, cy=50):
    return [R(cx - 20, cy - 16, 40, 30, 3, None, 1.3), P(f'M{cx - 12} {cy - 6} L{cx - 6} {cy - 2} L{cx - 12} {cy + 2}', 0.6, 1), R(cx - 4, cy - 4, 14, 2, 0, 0.6, 1)]

def chip(cx=50, cy=50):
    return [R(cx - 14, cy - 14, 28, 28, 2, None, 1.3)] + [P(f'M{cx - 14} {cy - 8 + i * 8} L{cx - 22} {cy - 8 + i * 8} M{cx + 14} {cy - 8 + i * 8} L{cx + 22} {cy - 8 + i * 8}', 0.5, 1) for i in range(3)]

D = {}
D['perseverance_rover'] = [(0, rover(50, 74, 36)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['ingenuity_helicopter'] = [(0, drone(50, 40, 16)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(74, 28, 2, 0.6, 1)])]
D['viking_lander'] = [(0, probe(50, 50, 10)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['venera_lander'] = [(0, capsule(50, 50, 12)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['huygens_probe'] = [(0, capsule(50, 50, 12)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['hayabusa_sample_return'] = [(0, capsule(50, 40, 12)), (4, [asteroid(72, 62, 6)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['osiris_rex'] = [(0, probe(50, 50, 9)), (4, [asteroid(76, 66, 5)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['james_webb_space_telescope'] = [(0, telescope(50, 40, 20)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['hubble_space_telescope'] = [(0, telescope(50, 40, 16)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['chandra_x_ray_observatory'] = [(0, telescope(50, 40, 16)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M20 30 L30 20', 0.5, 1)])]
D['event_horizon_telescope'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [C(50, 50, 10, 0.6, 1), C(50, 50, 14, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['very_large_telescope'] = [(0, telescope(50, 42, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['square_kilometre_array'] = [(0, array_dish(50, 56, 4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['lagrange_point'] = [(0, lagrange(50, 46)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(20, 24, 2, 0.6, 1)])]
D['lunar_regolith'] = [(0, [P('M14 66 C30 60 40 72 50 66 C60 60 70 72 86 66', None, 1.2)]), (4, [C(30, 74, 3, 0.6, 1), C(60, 78, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mars_terraforming_concept'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [P('M30 50 C40 40 60 60 70 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bernal_sphere'] = [(0, sphere_ring(50, 50, 22)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(20, 24, 2, 0.6, 1)])]
D['stanford_torus'] = [(0, torus(50, 50, 26, 8)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bishop_ring'] = [(0, torus(50, 50, 24, 6)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dyson_swarm'] = [(0, ring_of_sails(50, 50, 24, 6)), (4, [C(50, 50, 5, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['interstellar_ark'] = [(0, cylinder_habitat(50, 40, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['laser_sail'] = [(0, sail(50, 46, 18)), (4, [P('M50 20 L50 30', None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['breakthrough_starshot'] = [(0, sail(50, 46, 12)), (4, [P('M50 22 L50 34', None, 1.3), P('M14 30 L30 30', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['rotating_habitat'] = [(0, torus(50, 50, 24, 8)), (4, [C(50, 50, 4, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lunar_lava_tube_base'] = [(0, [P('M14 60 C30 40 70 40 86 60', None, 1.3)]), (4, [R(34, 52, 32, 12, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mars_orbital_habitat'] = [(0, cylinder_habitat(50, 40, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['asteroid_mining'] = [(0, asteroid(40, 50, 12)), (4, mining(70, 66)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['in_situ_resource_utilization'] = [(0, mining(50, 62)), (4, [R(30, 40, 16, 16, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['space_debris_removal'] = [(0, debris(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(78, 24, 2, 0.6, 1)])]
D['kessler_syndrome'] = [(0, cascade(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(78, 24, 2, 0.6, 1)])]
D['planetary_defense'] = [(0, [C(50, 50, 24, None, 1.3)]), (4, [asteroid(80, 24, 5)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['dart_mission'] = [(0, probe(50, 50, 8)), (4, [asteroid(74, 30, 6)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['gravity_assist'] = [(0, gravity_slingshot(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['oberth_effect'] = [(0, oberth(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['panspermia'] = [(0, seed_pods(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['fermi_paradox'] = [(0, fermi_q(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['drake_equation'] = [(0, drake(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['great_filter_hypothesis'] = [(0, [P('M30 20 L70 20 L62 40 L38 40 Z', None, 1.3), P('M38 40 L62 40 L56 80 L44 80 Z', 0.6, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['kardashev_scale'] = [(0, tech_scale(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['technosignature'] = [(0, [P('M14 50 L86 50', 0.4, 1), P('M22 50 L30 36 L38 50 L46 30 L54 50 L62 40 L70 50 L78 36', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['difference_engine'] = [(0, gear(38, 50, 12)), (4, gear(62, 50, 10)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['eniac'] = [(0, tubes(50, 50)), (4, [R(20, 26, 12, 46, 2, 0.5, 1), R(68, 26, 12, 46, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['univac_i'] = [(0, tubes(50, 50)), (4, [R(20, 26, 12, 46, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['transistor_computer'] = [(0, chip(50, 50)), (4, [R(30, 30, 40, 40, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['intel_4004'] = [(0, chip(50, 50)), (4, [R(42, 42, 16, 16, 1, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['graphical_user_interface'] = [(0, [R(18, 24, 64, 46, 3, None, 1.3)]), (4, [R(24, 32, 26, 16, 2, 0.6, 1), R(54, 52, 22, 12, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['computer_mouse'] = [(0, mouse(50, 52)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['qwerty_keyboard'] = [(0, keyboard(18, 40, 64, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['unix'] = [(0, terminal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['linux_kernel'] = [(0, [C(50, 50, 20, None, 1.3), C(50, 50, 8, 0.6, 1)] + [P(f'M{50 + 20 * math.cos(a):.1f} {50 + 20 * math.sin(a):.1f} L{50 + 28 * math.cos(a):.1f} {50 + 28 * math.sin(a):.1f}', 0.5, 1) for a in [0.4, 1.9, 3.4, 4.9]]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1300:1350]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_027.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 27 written', len(out))
