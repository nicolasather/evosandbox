"""Batch 36 (items 1750-1799). Legal and public-service institutions, intellectual property,
emergency services, and military history from Bronze Age warfare to nuclear deterrence.
Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, house, tent, bolt as _b
from redo_batch_035 import columns, scales, globe, ballot_box, parchment, stone_law, dove
from redo_batch_026 import capsule, rocket_body, flame_tail
from redo_batch_025 import radar_dish
from redo_batch_022 import flow_lines
from redo_batch_018 import lens
from render import P as _P
from redo_batch_030 import pylon
from redo_batch_033 import coin_glyph
cross = lambda cx, cy, s, o=None, w=1.2: P(f'M{cx - s} {cy} L{cx + s} {cy} M{cx} {cy - s} L{cx} {cy + s}', o, w)

ROOT = Path(__file__).resolve().parents[3]

def sword(cx=50, cy=50, s=26):
    return [P(f'M{cx} {cy - s} L{cx} {cy + s * 0.6}', None, 1.4), P(f'M{cx - 8} {cy + 2} L{cx + 8} {cy + 2}', None, 1.2), C(cx, cy + s * 0.8, 2, 0.6, 1)]

def shield(cx=50, cy=50, r=18):
    return [P(f'M{cx - r} {cy - r} L{cx + r} {cy - r} L{cx + r} {cy + r * 0.2} C{cx + r} {cy + r * 0.9} {cx} {cy + r * 1.2} {cx} {cy + r * 1.2} C{cx} {cy + r * 1.2} {cx - r} {cy + r * 0.9} {cx - r} {cy + r * 0.2} Z', None, 1.3)]

def spear(x=50, y1=20, y2=84):
    return [P(f'M{x} {y1} L{x} {y2}', None, 1.2), P(f'M{x - 4} {y1 + 8} L{x} {y1} L{x + 4} {y1 + 8}', None, 1.1)]

def chariot(cx=50, cy=50):
    return [P(f'M30 66 L70 66 M36 66 L30 46 L62 46 L70 66', None, 1.3), C(38, 72, 6, None, 1.2), C(64, 72, 6, None, 1.2), P('M30 46 L20 40', None, 1.1)]

def phalanx(cx=50, cy=50):
    rows = []
    for r in range(3):
        for c in range(5):
            rows.append(P(f'M{24 + c * 12} {34 + r * 14} L{24 + c * 12} {44 + r * 14}', 0.6, 1))
    return rows + [P('M14 80 L86 80', 0.4, 1)]

def legion(cx=50, cy=50):
    return [P('M24 66 L76 66 M24 50 L76 50 M24 34 L76 34', 0.5, 1), P('M30 24 L30 70 M50 24 L50 70 M70 24 L70 70', 0.4, 1), P('M46 22 L50 14 L54 22', None, 1.2)]

def castle_siege(cx=50, cy=50):
    return [P('M14 84 L86 84 M20 84 L20 50 L30 50 L30 40 L40 40 L40 50 L60 50 L60 40 L70 40 L70 50 L80 50 L80 84', None, 1.3), P('M46 72 L54 72 L54 84 L46 84 Z', 0.6, 1)]

def trebuchet_g(cx=50, cy=50):
    return [P('M24 80 L40 56 L70 56 L80 80', None, 1.3), P('M40 56 L70 30', None, 1.3), P('M70 30 L84 50 M74 26 L60 46', 0.5, 1), C(70, 60, 4, None, 1.1), P('M14 86 L86 86', 0.4, 1)]

def longbow(cx=50, cy=50):
    return [P('M36 20 C70 40 70 60 36 80', None, 1.4), P('M36 20 L36 80', 0.4, 1), P('M36 50 L80 50', None, 1.2), P('M80 50 L74 46 M80 50 L74 54', 0.6, 1)]

def pike(cx=50, cy=50):
    return [P('M30 80 L30 20', None, 1.2), P('M34 80 L34 20', 0.5, 1), P('M38 80 L38 20', 0.5, 1), P('M42 80 L42 20', 0.5, 1), P('M46 80 L46 20', 0.5, 1), P('M50 80 L50 20', 0.5, 1), P('M30 20 L34 14 L38 20', None, 1.1)]

def cannon(cx=50, cy=50):
    return [P('M22 58 L70 52 L76 62 L22 66 Z', None, 1.3), C(34, 70, 6, None, 1.2), C(60, 70, 6, None, 1.2), P('M70 52 L84 48', 0.6, 1)]

def star_fort(cx=50, cy=50):
    pts = [(50 + 30 * math.cos(k * math.pi / 4 + (0 if k % 2 == 0 else 0.4)), 50 + 30 * math.sin(k * math.pi / 4 + (0 if k % 2 == 0 else 0.4))) for k in range(8)]
    return [P('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z', None, 1.3), C(50, 50, 6, 0.6, 1)]

def trench(cx=50, cy=50):
    return [P('M14 50 L30 50 L34 62 L50 62 L54 50 L70 50 L74 62 L86 62', None, 1.3), P('M14 72 L86 72', 0.4, 1), P('M22 42 L22 36 M46 42 L46 34 M70 42 L70 36', 0.5, 1)]

def total_war(cx=50, cy=50):
    return [C(50, 50, 26, None, 1.3), P('M50 24 L50 76 M24 50 L76 50', 0.5, 1), P('M32 32 L68 68 M68 32 L32 68', 0.3, 0.8)]

def blitz(cx=50, cy=50):
    return [P('M14 66 L50 46 L86 66', None, 1.3), P('M30 80 L50 66 L70 80', 0.5, 1), bolt(50, 28, 10, 0.6, 1), P('M14 86 L86 86', 0.4, 1)]

def carrier(cx=50, cy=50):
    return [P('M14 66 L86 66 L80 74 L20 74 Z', None, 1.3), P('M30 66 L30 56 L60 56 L60 66', 0.5, 1), P('M68 56 L68 40', 0.5, 1)]

def dreadnought(cx=50, cy=50):
    return [P('M14 66 L86 66 L78 76 L22 76 Z', None, 1.3), P('M34 66 L34 54 L56 54 L56 66', 0.5, 1), P('M46 54 L46 40 M52 54 L52 42', 0.5, 1)]

def submarine(cx=50, cy=50):
    return [E(50, 56, 28, 10, None, 1.3), P('M44 46 L44 36 L54 36 L54 46', None, 1.1), P('M50 36 L50 24 M50 26 L60 24', 0.5, 1)]

def radar_war(cx=50, cy=50):
    return [P('M30 74 A20 20 0 0 1 70 74', None, 1.3), P('M50 74 L50 56', None, 1.2), P('M20 40 L30 48 M80 40 L70 48', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def bletchley(cx=50, cy=50):
    return [R(24, 28, 52, 44, 2, None, 1.3), P('M30 40 L38 40 M46 40 L54 40 M62 40 L70 40 M30 56 L38 56 M46 56 L54 56 M62 56 L70 56', 0.5, 1)]

def enigma(cx=50, cy=50):
    return [R(20, 30, 60, 40, 3, None, 1.3)] + [C(30 + 8 * i, 42, 3, 0.6, 1) for i in range(7)] + [C(30 + 8 * i, 58, 3, 0.6, 1) for i in range(7)]

def bomb(cx=50, cy=50):
    return [E(50, 56, 22, 26, None, 1.4), P('M46 30 L54 30 L50 22 Z', None, 1.2), P('M30 62 L22 74 M70 62 L78 74', 0.5, 1)]

def atomic_age_glyph(cx=50, cy=50):
    return [C(50, 50, 4, None, 1.3), E(50, 50, 24, 9, 0.5, 1), E(50, 50, 24, 9, 0.5, 1)]

def deterrence(cx=50, cy=50):
    return [rocket_body(50, 16, 56, 12), P('M14 84 L86 84', 0.4, 1), P('M30 80 L70 80', 0.4, 1)]

def mad(cx=50, cy=50):
    return [C(36, 50, 10, None, 1.2), C(64, 50, 10, None, 1.2), P('M46 50 L54 50 M50 46 L50 54', 0.4, 1), P('M14 84 L86 84', 0.4, 1)]

D = {}
D['common_law'] = [(0, columns(50, 80, 36, 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['civil_law_code'] = [(0, stone_law(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['napoleonic_code'] = [(0, stone_law(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['copyright'] = [(0, [C(50, 50, 20, None, 1.3), P('M42 50 C42 42 58 42 58 50 C58 58 42 58 42 50 Z', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['patent_system'] = [(0, [P('M30 40 L60 30 L70 46 L40 56 Z', None, 1.3), P('M40 56 L46 76 L52 74 L48 56', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['trademark'] = [(0, shield(50, 46, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['public_domain'] = [(0, [C(50, 50, 22, None, 1.3), P('M40 40 L40 60 M60 40 L60 60 M40 40 L60 40', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['freedom_of_the_press'] = [(0, [R(20, 30, 60, 44, 2, None, 1.3), P('M28 40 L72 40 M28 50 L72 50 M28 60 L56 60', 0.4, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['freedom_of_information_law'] = [(0, [R(20, 30, 60, 44, 2, None, 1.3), R(40, 42, 20, 16, 0, 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['census'] = [(0, [R(24, 26, 52, 48, 2, None, 1.3), C(40, 44, 4, 0.6, 1), C(56, 44, 4, 0.6, 1), C(48, 60, 4, 0.6, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['postal_service'] = [(0, [R(20, 40, 60, 34, 2, None, 1.3), P('M20 40 L50 58 L80 40', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['public_pension'] = [(0, [R(24, 30, 52, 44, 2, None, 1.3), C(50, 44, 9, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['national_park_system'] = [(0, [P('M14 72 L36 40 L50 56 L62 40 L86 72 Z', None, 1.3)]), (4, [C(74, 60, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['public_health_department'] = [(0, house(24, 44, 22, None, 1.3)), (4, [cross(64, 56, 8, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fire_brigade'] = [(0, [P('M24 84 L24 46 L76 46 L76 84', None, 1.3), P('M50 46 L50 30', None, 1.2)]), (4, [P('M46 30 C42 24 52 20 50 14 C58 20 58 28 54 30', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['police_force'] = [(0, shield(50, 50, 18)), (4, [C(50, 50, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['emergency_services'] = [(0, [P('M50 20 L80 76 L20 76 Z', None, 1.4), P('M50 40 L50 60', None, 1.6), C(50, 68, 2, 0.8, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['civil_defense'] = [(0, [R(30, 40, 40, 34, 2, None, 1.3), P('M30 40 L50 26 L70 40', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['disaster_relief_agency'] = [(0, [R(24, 40, 52, 34, 2, None, 1.3), P('M50 48 L50 66 M41 57 L59 57', None, 1.5)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ombudsman_institution'] = [(0, [C(40, 44, 14, None, 1.2), P('M34 44 L46 44 M40 38 L40 50', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['truth_and_reconciliation_commission'] = [(0, [P('M30 66 L50 40 L70 66', None, 1.3), P('M40 66 L50 52 L60 66', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]), (4, [C(50, 30, 4, 0.6, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['peacekeeping_mission'] = [(0, globe(50, 50, 22)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['diplomatic_passport'] = [(0, [R(30, 24, 40, 52, 3, None, 1.3), C(50, 46, 10, None, 1.2), P('M42 66 L58 66', 0.4, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['treaty'] = [(0, parchment(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['armistice'] = [(0, dove(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ceasefire_agreement'] = [(0, [P('M30 40 L70 60 M70 40 L30 60', None, 1.3), C(50, 50, 22, 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['international_arbitration'] = [(0, scales(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bronze_age_warfare'] = [(0, sword(50, 50, 26)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['chariot_warfare'] = [(0, chariot(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['phalanx_formation'] = [(0, phalanx(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['roman_legion'] = [(0, legion(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['castle_siege'] = [(0, castle_siege(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['trebuchet'] = [(0, trebuchet_g(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['longbow_warfare'] = [(0, longbow(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['pike_square'] = [(0, pike(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gunpowder_artillery'] = [(0, cannon(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['fortification_star_fort'] = [(0, star_fort(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['trench_warfare'] = [(0, trench(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['total_war'] = [(0, total_war(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['blitzkrieg_doctrine'] = [(0, blitz(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['aircraft_carrier'] = [(0, carrier(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dreadnought_battleship'] = [(0, dreadnought(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['submarine_warfare'] = [(0, submarine(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['radar_in_wartime'] = [(0, radar_war(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['codebreaking_at_bletchley_park'] = [(0, bletchley(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['enigma_machine'] = [(0, enigma(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['manhattan_project'] = [(0, bomb(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['atomic_age'] = [(0, atomic_age_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nuclear_deterrence'] = [(0, deterrence(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mutually_assured_destruction'] = [(0, mad(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1750:1800]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_036.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 36 written', len(out))
