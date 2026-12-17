"""Batch 26 (items 1250-1299). Stars and planets, small bodies, solar activity, propulsion,
launch vehicles, stations, and space probes. Layered line glyphs with shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, house
from redo_batch_022 import flow_lines
from redo_batch_024 import ripples, volcano
from redo_batch_025 import satellite, radar_dish, spiral_galaxy

ROOT = Path(__file__).resolve().parents[3]

def star(cx=50, cy=50, r=18, rays=8, o=0.6):
    out = [C(cx, cy, r, None, 1.3)]
    for k in range(rays):
        a = k * 2 * math.pi / rays
        out.append(P(f'M{cx + (r + 3) * math.cos(a):.1f} {cy + (r + 3) * math.sin(a):.1f} L{cx + (r + 9) * math.cos(a):.1f} {cy + (r + 9) * math.sin(a):.1f}', o, 1))
    return out

def planet(cx=50, cy=50, r=16, rings=False):
    out = [C(cx, cy, r, None, 1.4)]
    if rings:
        out.append(E(cx, cy, r * 1.8, r * 0.4, 0.6, 1.1))
    return out

def disk(cx=50, cy=50, rx=30, ry=10):
    return [E(cx, cy, rx, ry, None, 1.2), E(cx, cy, rx * 0.5, ry * 0.5, 0.5, 1), C(cx, cy, 4, None, 1.3)]

def shell(cx=50, cy=50, rs=(30, 40, 50)):
    return [E(cx, cy, r, r * 0.4, 0.4, 1) for r in rs] + [C(cx, cy, 4, None, 1.3)]

def asteroid(cx=50, cy=50, r=10):
    pts = [(cx + r * math.cos(a) * (0.8 + 0.2 * ((k * 7) % 3) / 2), cy + r * math.sin(a) * (0.8 + 0.2 * ((k * 5) % 3) / 2)) for k, a in enumerate([i * math.pi / 4 for i in range(8)])]
    return P('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z', None, 1.4)

def comet(x=30, y=30, tail=36):
    return [C(x, y, 6, None, 1.4), P(f'M{x + 6} {y - 2} L{x + tail} {y + tail * 0.5}', 0.5, 1), P(f'M{x + 5} {y + 2} L{x + tail * 0.8} {y + tail * 0.7}', 0.4, 1)]

def rocket_body(cx=50, top=18, h=60, w=12):
    return [P(f'M{cx - w} {top + h * 0.2} C{cx - w} {top} {cx + w} {top} {cx + w} {top + h * 0.2} L{cx + w} {top + h} L{cx - w} {top + h} Z', None, 1.4), P(f'M{cx - w} {top + h * 0.85} L{cx - w - 8} {top + h + 6} L{cx - w} {top + h + 2}', None, 1.1), P(f'M{cx + w} {top + h * 0.85} L{cx + w + 8} {top + h + 6} L{cx + w} {top + h + 2}', None, 1.1)]

def flame_tail(cx=50, y=84, s=10):
    return [P(f'M{cx - 6} {y} C{cx - 10} {y + s} {cx - 2} {y + s * 1.6} {cx} {y + s * 2} C{cx + 2} {y + s * 1.6} {cx + 10} {y + s} {cx + 6} {y}', 0.6, 1.1)]

def probe(cx=50, cy=50, r=12):
    return [C(cx, cy, r * 0.5, None, 1.3), P(f'M{cx - r * 1.6} {cy} L{cx + r * 1.6} {cy} M{cx} {cy - r * 1.2} L{cx} {cy + r * 1.2}', None, 1.2), R(cx - r * 1.6 - 4, cy - 3, 8, 6, 1, 0.6, 1), R(cx + r * 1.6 - 4, cy - 3, 8, 6, 1, 0.6, 1)]

def station(cx=50, cy=50, s=12):
    return [R(cx - s * 2, cy - 3, s * 4, 6, 2, None, 1.3), P(f'M{cx - s * 2} {cy} L{cx - s * 3} {cy - s} L{cx - s * 3} {cy + s} Z', None, 1.1), R(cx + s * 2, cy - s, 3, 2 * s, 1, None, 1.1)]

def capsule(cx=50, cy=50, w=16):
    return [P(f'M{cx - w} {cy + 8} L{cx} {cy - 14} L{cx + w} {cy + 8} Z', None, 1.4), P(f'M{cx - w} {cy + 8} L{cx + w} {cy + 8}', None, 1.2)]

def sail(cx=50, cy=50, s=22):
    return [P(f'M{cx - s} {cy - s} L{cx + s} {cy - s} L{cx + s} {cy + s} L{cx - s} {cy + s} Z', None, 1.3), P(f'M{cx} {cy - s} L{cx} {cy + s} M{cx - s} {cy} L{cx + s} {cy}', 0.4, 1)]

def thruster(cx=50, cy=40, w=24):
    return [P(f'M{cx - w} {cy} L{cx + w} {cy - 6} L{cx + w} {cy + 6} Z', None, 1.3)] + [P(f'M{cx + w} {cy + k} L{cx + w + 14} {cy + k}', 0.5, 1) for k in (-3, 0, 3)]

def sunspot_glyph(cx=50, cy=50):
    return [C(cx, cy, 10, None, 1.3), C(cx, cy, 4, 0.8, 1), C(cx, cy, 20, 0.4, 1)]

def coronal(cx=50, cy=50, r=16):
    return [C(cx, cy, r, None, 1.3)] + [P(f'M{cx + (r + 2) * math.cos(a):.1f} {cy + (r + 2) * math.sin(a):.1f} Q{cx + (r + 14) * math.cos(a + 0.2):.1f} {cy + (r + 14) * math.sin(a + 0.2):.1f} {cx + (r + 8) * math.cos(a + 0.4):.1f} {cy + (r + 8) * math.sin(a + 0.4):.1f}', 0.5, 1) for a in [0.3, 1.9, 3.5, 5.0]]

def rover(cx=50, y=70, w=32):
    return [R(cx - w / 2, y - 10, w, 12, 2, None, 1.3), P(f'M{cx - 10} {y - 10} L{cx - 10} {y - 24} M{cx + 10} {y - 10} L{cx + 10} {y - 24}', None, 1.1), C(cx - 10, y - 26, 3, 0.6, 1), C(cx + 10, y - 26, 3, 0.6, 1), C(cx - w / 2 + 2, y + 4, 4, None, 1.2), C(cx + w / 2 - 2, y + 4, 4, None, 1.2)]

def curiosity_arm(cx=50, y=70):
    return [P(f'M{cx + 10} {y - 14} L{cx + 24} {y - 26} L{cx + 34} {y - 14}', None, 1.1)]

D = {}
D['red_supergiant'] = [(0, star(50, 50, 22, 8, 0.6)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 10, 0.5, 1)])]
D['blue_supergiant'] = [(0, star(50, 50, 16, 8, 0.6)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 8, 0.8, 1)])]
D['wolf_rayet_star'] = [(0, star(50, 50, 14, 6, 0.6)), (4, [P('M20 50 C30 30 40 70 50 50 M50 50 C60 30 70 70 80 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hot_jupiter'] = [(0, planet(50, 52, 22, False)), (4, [C(30, 26, 4, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['super_earth'] = [(0, planet(50, 50, 16, False)), (4, [P('M36 40 L44 36 M58 58 L66 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ocean_world'] = [(0, planet(50, 50, 20, False)), (4, [wave(54, 34, 66, 2, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['protoplanetary_disk'] = [(0, disk(50, 50, 32, 10)), (4, [C(50, 50, 4, None, 1.3)]), (6, [C(30, 46, 2, 0.6, 1), C(70, 54, 2, 0.6, 1)])]
D['oort_cloud'] = [(0, shell(50, 50, (28, 38, 46))), (4, [C(50, 50, 4, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['kuiper_belt'] = [(0, disk(50, 50, 36, 12)), (4, [C(50, 50, 4, None, 1.2)]), (6, [C(30, 42, 2, 0.6, 1), C(70, 60, 2, 0.6, 1), C(56, 36, 2, 0.6, 1)])]
D['scattered_disc'] = [(0, disk(50, 50, 30, 18)), (4, [C(50, 50, 4, None, 1.2)]), (6, [C(76, 34, 3, 0.6, 1)])]
D['asteroid_belt'] = [(0, disk(50, 50, 34, 10)), (4, [C(50, 50, 4, None, 1.2)]), (6, [asteroid(30, 42, 3), asteroid(68, 58, 3)])]
D['trojan_asteroid'] = [(0, planet(50, 50, 10, False)), (4, [asteroid(28, 30, 4), asteroid(72, 30, 4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['near_earth_object'] = [(0, asteroid(50, 50, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M20 24 L40 40', 0.5, 1)])]
D['comet_nucleus'] = [(0, [C(44, 44, 10, None, 1.3)]), (4, [P('M52 50 L80 70', 0.5, 1), P('M50 46 L78 58', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['interstellar_object'] = [(0, [P('M14 60 L86 40', None, 1.2)]), (4, [asteroid(50, 50, 8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['oumuamua'] = [(0, [E(50, 50, 26, 8, None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['bennu_asteroid'] = [(0, asteroid(50, 50, 18)), (4, [P('M36 40 L60 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chicxulub_impactor'] = [(0, comet(30, 30, 30)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(70, 74, 12, 0.6, 1)])]
D['meteor_shower'] = [(0, [P('M20 24 L46 46', 0.5, 1), P('M40 20 L62 42', 0.5, 1), P('M56 26 L78 48', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(70, 22, 2, 0.6, 1)])]
D['perseid_meteor_shower'] = [(0, [P('M18 22 L44 44', 0.5, 1), P('M36 18 L58 40', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(70, 24, 2, 0.6, 1)])]
D['solar_flare'] = [(0, sunspot_glyph(40, 46)), (4, [P('M56 46 C64 30 74 30 80 46', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['coronal_mass_ejection'] = [(0, coronal(40, 48, 14)), (4, [C(72, 40, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['solar_wind'] = [(0, [C(22, 50, 8, None, 1.3)]), (4, [P('M32 50 L86 50', 0.5, 1), P('M32 44 L86 44 M32 56 L86 56', 0.3, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['heliosphere'] = [(0, [C(50, 50, 14, None, 1.3)]), (4, [C(50, 50, 26, 0.5, 1), E(50, 50, 34, 20, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['solar_cycle'] = [(0, [P('M14 60 C26 30 38 30 50 60 C62 90 74 90 86 60', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 60, 2, 0.6, 1)])]
D['sunspot'] = [(0, sunspot_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 3, 0.5, 1)])]
D['solar_sail'] = [(0, sail(50, 46, 22)), (4, [P('M50 68 L50 84 M44 84 L56 84', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ion_thruster'] = [(0, thruster(40, 46, 22)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(70, 46, 3, 0.6, 1)])]
D['hall_effect_thruster'] = [(0, thruster(40, 46, 22)), (4, [C(30, 46, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nuclear_thermal_rocket'] = [(0, rocket_body(50, 16, 50, 12)), (4, flame_tail(50, 74, 10)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nuclear_electric_propulsion'] = [(0, [C(30, 50, 8, None, 1.2)]), (4, [P('M38 50 L60 50', 0.5, 1), P('M70 44 L84 50 L70 56 Z', None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['chemical_rocket'] = [(0, rocket_body(50, 16, 56, 12)), (4, flame_tail(50, 76, 10)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['reusable_launch_vehicle'] = [(0, rocket_body(44, 14, 56, 10)), (4, [P('M30 84 L58 84', 0.5, 1)]), (6, flame_tail(44, 74, 8))]
D['space_capsule'] = [(0, capsule(50, 50, 16)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 32, 2, 0.6, 1)])]
D['space_shuttle'] = [(0, [P('M20 60 L56 60 L82 50 L56 48 L20 48 Z', None, 1.4), P('M40 48 L30 30 L44 48', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(64, 54, 2, 0.6, 1)])]
D['space_station'] = [(0, station(50, 50, 8)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(20, 24, 2, 0.6, 1)])]
D['international_space_station'] = [(0, station(50, 50, 10)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(24, 24, 2, 0.6, 1)])]
D['lunar_gateway'] = [(0, [C(50, 50, 20, None, 1.2)]), (4, [E(50, 50, 30, 10, 0.5, 1), R(44, 44, 12, 12, 1, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['apollo_program'] = [(0, capsule(50, 50, 14)), (4, [C(30, 40, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['artemis_program'] = [(0, capsule(50, 50, 14)), (4, [C(30, 40, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['voyager_probes'] = [(0, probe(50, 50, 10)), (4, [C(78, 28, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['pioneer_probes'] = [(0, probe(50, 50, 9)), (4, [C(78, 28, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['new_horizons_probe'] = [(0, probe(50, 50, 9)), (4, [C(78, 28, 2, 0.6, 1), P('M14 86 L86 86', 0.4, 1)]), (6, [C(30, 30, 2, 0.6, 1)])]
D['cassini_huygens_mission'] = [(0, [C(50, 50, 10, None, 1.3), E(50, 50, 26, 9, 0.6, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(24, 30, 2, 0.6, 1)])]
D['juno_mission'] = [(0, probe(50, 50, 10)), (4, [E(50, 50, 30, 8, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['europa_clipper'] = [(0, probe(50, 50, 10)), (4, [C(76, 30, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['dragon_spacecraft'] = [(0, capsule(50, 50, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(24, 30, 2, 0.6, 1)])]
D['starship'] = [(0, rocket_body(50, 12, 66, 10)), (4, flame_tail(50, 80, 8)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mars_rover'] = [(0, rover(50, 74, 32)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, curiosity_arm(50, 74))]
D['curiosity_rover'] = [(0, rover(50, 74, 36)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, curiosity_arm(50, 74))]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1250:1300]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_026.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 26 written', len(out))
