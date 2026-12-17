"""Batch 25 (items 1200-1249). Environmental change and hazards, weather observation and storms,
cosmology, galaxies, black holes. Layered line glyphs with shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, drop, house, tree, cloud_shape
from redo_batch_022 import swirl, flow_lines
from redo_batch_024 import volcano, cyclone, glacier, cliff, ripples

ROOT = Path(__file__).resolve().parents[3]

def ozone_shield(cx=50, cy=60, rx=34, ry=22):
    return [E(cx, cy, rx, ry, None, 1.3), E(cx + 4, cy - 2, rx * 0.4, ry * 0.35, 0.5, 1)]

def spiral_galaxy(cx=50, cy=50, r=24):
    pts = []
    for t in range(1, 50):
        a = t * 0.32
        rr = r * t / 50
        pts.append(f'{cx + rr * math.cos(a):.1f} {cy + rr * math.sin(a) * 0.5:.1f}')
    return [P('M' + ' L'.join(pts), None, 1.2), C(cx, cy, 3, None, 1.2)]

def radar_dish(cx=50, cy=56, r=20):
    return [P(f'M{cx - r} {cy} A{r} {r} 0 0 1 {cx + r} {cy}', None, 1.4), P(f'M{cx} {cy} L{cx} {cy + 18} M{cx - 8} {cy + 18} L{cx + 8} {cy + 18}', None, 1.3)]

def satellite(cx=50, cy=50, s=12):
    return [R(cx - 4, cy - 4, 8, 8, 1, None, 1.2), R(cx - s * 2.2, cy - 4, s, 8, 0, None, 1.1), R(cx + s * 1.2, cy - 4, s, 8, 0, None, 1.1), P(f'M{cx} {cy - 4} L{cx} {cy - 12}', 0.6, 1)]

def eye(cx=50, cy=50, r=20):
    return [C(cx, cy, r, None, 1.3), C(cx, cy, 6, 0.6, 1)] + [P(f'M{cx + r * math.cos(a * 0.9):.1f} {cy + r * math.sin(a * 0.9):.1f} L{cx + r * 0.4 * math.cos(a):.1f} {cy + r * 0.4 * math.sin(a):.1f}', 0.4, 1) for a in [0.5, 2.0, 3.5]]

def funnel(cx=50, top=24, bottom=82, w=24):
    return P(f'M{cx - w} {top} C{cx - w * 0.3} {top + 20} {cx - 2} {bottom - 20} {cx} {bottom} C{cx + 2} {bottom - 20} {cx + w * 0.3} {top + 20} {cx + w} {top}', None, 1.3)

def storm_cell(cx=50, cy=50, r=20):
    return [C(cx, cy, r, None, 1.3), P(f'M{cx - r} {cy} C{cx - r * 0.5} {cy - r * 0.6} {cx + r * 0.5} {cy + r * 0.6} {cx + r} {cy}', 0.5, 1)]

def bang(cx=50, cy=50):
    return [C(cx, cy, 4, None, 1.3)] + [P(f'M{cx} {cy} L{cx + 24 * math.cos(a):.1f} {cy + 24 * math.sin(a):.1f}', 0.4, 1) for a in [0.3, 1.6, 2.9, 4.3, 5.5]]

def hubble_arrow(x0=18, y0=72, x1=82, y1=30):
    return [P(f'M{x0} {y0} L{x1} {y1}', None, 1.3), P(f'M{x1} {y1} L{x1 - 6} {y1 + 2} M{x1} {y1} L{x1 - 2} {y1 + 6}', None, 1.1)]

def galaxy_disc(cx=50, cy=50, rx=30, ry=12):
    return [E(cx, cy, rx, ry, None, 1.2), E(cx, cy, rx * 0.4, ry * 0.4, 0.6, 1)]

def black_hole(cx=50, cy=50, r=10):
    return [C(cx, cy, r, None, 1.5), E(cx, cy, r * 2.2, r * 0.6, 0.6, 1.1)]

def photon_ring(cx=50, cy=50, r=20):
    return [C(cx, cy, r, 0.6, 1)]

def lightning_bolt(x=50, y=20, s=40):
    return P(f'M{x} {y} L{x - 6} {y + s * 0.4} L{x + 4} {y + s * 0.45} L{x - 4} {y + s} L{x + 6} {y + s * 0.5} L{x} {y + s * 0.45}', None, 1.5)

def bulb_spark(cx=50, cy=50, r=10):
    return [C(cx, cy, r, None, 1.3), spark_small(cx, cy)]

def spark_small(cx, cy):
    return P(f'M{cx} {cy - 4} L{cx} {cy + 4} M{cx - 4} {cy} L{cx + 4} {cy}', 0.6, 1)

D = {}
D['ozone_hole'] = [(0, ozone_shield(50, 56, 34, 20)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 56, 6, 0.6, 1)])]
D['acid_rain'] = [(0, cloud_shape(50, 30, 14, None, 1.3)), (4, [drop(34, 56, 5, 0.6, 1.1), drop(50, 62, 5, 0.6, 1.1), drop(66, 56, 5, 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['desertification'] = [(0, [P('M14 66 L86 66', 0.4, 1)]), (4, [C(30, 56, 2, 0.6, 1), C(60, 60, 2, 0.6, 1), C(44, 46, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['soil_salinization'] = [(0, [P('M14 60 L86 60', None, 1.2), P('M14 80 L86 80', 0.4, 1)]), (4, [C(30, 52, 2, 0.8, 1), C(50, 56, 2, 0.8, 1), C(70, 50, 2, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['groundwater_depletion'] = [(0, [P('M14 46 L86 46', None, 1.2), P('M14 60 L86 60', 0.4, 1)]), (4, [P('M50 46 L50 74', 0.5, 1), P('M46 74 L54 74', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['aquifer'] = [(0, [P('M14 40 C30 30 50 50 86 36 L86 76 L14 76 Z', None, 1.2)]), (4, [P('M20 60 C34 56 50 66 80 58', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['watershed'] = [(0, [P('M14 76 C30 60 40 40 50 24 C60 40 70 60 86 76', None, 1.3)]), (4, [P('M50 24 L50 76 M30 56 L38 70 M70 56 L62 70', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['river_delta'] = [(0, [P('M50 20 L50 50', None, 1.4), P('M50 50 L30 74 M50 50 L44 80 M50 50 L56 80 M50 50 L70 74', 0.6, 1.1)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M14 70 L86 70', 0.3, 0.8)])]
D['estuary'] = [(0, [P('M14 30 L46 30 C50 40 56 46 60 50 C56 56 50 62 46 70 L14 70', None, 1.3)]), (4, [wave(56, 14, 46, 3, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['seamount'] = [(0, [P('M14 80 L86 80', None, 1.2), P('M24 80 L44 44 L56 44 L76 80', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 30, 1, 0.6, 1)])]
D['abyssal_plain'] = [(0, [P('M14 70 C30 66 40 74 60 68 C70 66 80 70 86 68', None, 1.2)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [C(40, 60, 2, 0.5, 1)])]
D['ocean_trench'] = [(0, [P('M14 46 L40 46 L48 80 L60 80 L68 46 L86 46', None, 1.3)]), (4, [wave(38, 14, 86, 2, 3, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['methane_hydrate'] = [(0, [R(24, 44, 52, 28, 3, None, 1.2)]), (4, [P('M30 52 L40 60 L50 52 L60 60 L70 52', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['permafrost'] = [(0, [P('M14 60 L86 60 L86 84 L14 84 Z', None, 1.2)]), (4, [P('M26 66 L40 66 M56 70 L72 70', 0.4, 1)]), (6, [P('M14 50 L86 50', 0.3, 0.8)])]
D['permafrost_carbon_feedback'] = [(0, [P('M14 64 L86 64 L86 84 L14 84 Z', None, 1.2)]), (4, [drop(40, 52, 5, 0.6, 1)]), (6, [C(70, 30, 6, 0.5, 1)])]
D['sea_level_rise'] = [(0, [P('M14 60 C30 52 60 66 86 58', None, 1.4)]), (4, [P('M14 46 L86 46', 0.4, 1)]), (6, [P('M48 46 L48 30 M44 34 L52 34', 0.5, 1), P('M14 86 L86 86', 0.4, 1)])]
D['coastal_erosion'] = [(0, cliff(50, 84, 50, 36)), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [wave(78, 14, 86, 3, 3, 0.5, 1)])]
D['managed_retreat'] = [(0, house(22, 50, 14, None, 1.3)), (4, [P('M46 58 L76 58 M70 52 L76 58 L70 64', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['geoengineering'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [P('M50 28 L50 36 M50 64 L50 72 M28 50 L36 50 M64 50 L72 50', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['stratospheric_aerosol_injection'] = [(0, [P('M14 30 L86 30', 0.4, 1), P('M14 22 L86 22', 0.3, 0.8)]), (4, [C(40, 44, 2, 0.6, 1), C(56, 56, 2, 0.6, 1), C(68, 42, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['marine_cloud_brightening'] = [(0, cloud_shape(50, 40, 16, None, 1.3)), (4, [P('M28 66 L72 66 M32 74 L68 74', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['carbon_budget'] = [(0, [R(20, 30, 60, 44, 3, None, 1.2)]), (4, [R(20, 56, 40, 18, 0, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['planetary_boundaries'] = [(0, [C(50, 50, 28, None, 1.3)]), (4, [C(50, 50, 18, 0.5, 1)]), (6, [C(50, 50, 8, 0.4, 1), P('M14 86 L86 86', 0.4, 1)])]
D['earth_system_model'] = [(0, [C(50, 50, 24, None, 1.3)]), (4, [E(50, 50, 24, 9, 0.6, 1), P('M26 50 C40 36 60 64 74 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['weather_radar'] = [(0, radar_dish(50, 56, 20)), (4, [P('M30 34 L24 24 M70 34 L76 24', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['doppler_weather_radar'] = [(0, radar_dish(50, 56, 20)), (4, [P('M30 34 L24 24 M70 34 L76 24', 0.5, 1), P('M44 24 L56 24', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['weather_satellite'] = [(0, satellite(50, 50, 12)), (4, [E(50, 50, 30, 10, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['numerical_weather_prediction'] = [(0, [R(20, 26, 60, 48, 2, None, 1.2)]), (4, [P('M26 40 C36 34 40 52 50 44 C60 36 64 56 74 48', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hurricane_eye'] = [(0, eye(50, 50, 22)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 30 L86 30', 0.3, 0.8)])]
D['tornado_vortex'] = [(0, funnel(50, 24, 82, 24)), (4, [cloud_shape(50, 22, 14, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['supercell_thunderstorm'] = [(0, storm_cell(50, 40, 24)), (4, [funnel(50, 56, 84, 14)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['lightning'] = [(0, [lightning_bolt(50, 22, 50)]), (4, [cloud_shape(50, 18, 14, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ball_lightning'] = [(0, [C(50, 50, 12, None, 1.3)]), (4, [C(50, 50, 18, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['volcanic_lightning'] = [(0, volcano(50, 84, 30, 34)), (4, [lightning_bolt(50, 22, 22)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['big_bang_theory'] = [(0, bang(50, 50)), (4, [C(50, 50, 22, 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hubble_lemaitre_law'] = [(0, hubble_arrow(18, 72, 82, 30)), (4, [C(24, 70, 3, 0.6, 1), C(70, 40, 3, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['observable_universe'] = [(0, [C(50, 50, 30, None, 1.3)]), (4, [C(50, 50, 20, 0.4, 1)]), (6, [C(40, 42, 2, 0.6, 1), C(60, 58, 2, 0.6, 1)])]
D['cosmic_inflation'] = [(0, [C(50, 50, 6, None, 1.2), C(50, 50, 18, 0.5, 1), C(50, 50, 32, 0.3, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(50, 50, 3, 0.7, 1)])]
D['cosmic_web'] = [(0, [P('M14 30 L40 50 L30 74 M40 50 L70 36 M70 36 L86 68 M70 36 L74 14 M40 50 L56 80', None, 1.2)]), (4, [C(40, 50, 2, 0.6, 1), C(70, 36, 2, 0.6, 1), C(30, 74, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['galaxy_formation'] = [(0, spiral_galaxy(50, 50, 24)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['milky_way'] = [(0, spiral_galaxy(50, 50, 26)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(30, 74, 2, 0.6, 1)])]
D['andromeda_galaxy'] = [(0, galaxy_disc(50, 50, 30, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 30, 2, 0.6, 1)])]
D['local_group'] = [(0, [C(36, 46, 8, None, 1.2), C(64, 40, 6, None, 1.2), C(56, 66, 4, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(78, 62, 2, 0.6, 1)])]
D['virgo_supercluster'] = [(0, [C(30, 40, 5, None, 1.2), C(46, 56, 5, None, 1.2), C(62, 36, 5, None, 1.2), C(74, 60, 5, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M30 40 L46 56 L62 36 L74 60', 0.4, 1)])]
D['supermassive_black_hole'] = [(0, black_hole(50, 50, 10)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 28, 2, 0.6, 1)])]
D['stellar_black_hole'] = [(0, black_hole(50, 50, 8)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(28, 30, 2, 0.6, 1)])]
D['event_horizon'] = [(0, [C(50, 50, 12, None, 1.5)]), (4, [C(50, 50, 22, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['accretion_disk'] = [(0, [E(50, 50, 30, 10, None, 1.3), E(50, 50, 20, 6, 0.6, 1)]), (4, [C(50, 50, 6, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hawking_radiation'] = [(0, [C(50, 50, 10, None, 1.4)]), (4, [P('M60 36 L76 28 M62 50 L80 50 M58 64 L72 76', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['magnetar'] = [(0, [C(50, 50, 10, None, 1.3)]), (4, [E(50, 50, 26, 10, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1200:1250]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_025.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 25 written', len(out))
