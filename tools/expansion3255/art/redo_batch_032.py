"""Batch 32 (items 1550-1599). Record keeping and writing systems, timekeeping, ancient materials,
construction, agriculture, printing and navigation instruments, and ancient sites. Layered line glyphs."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, drop, house, tree, tent
from redo_batch_027 import gear
from redo_batch_020 import flask

ROOT = Path(__file__).resolve().parents[3]

def rods(x=20, y=36, n=6):
    return [R(x + i * 9, y, 4, 40, 0, None, 1.2) for i in range(n)]

def quipu_cords(cx=50, y0=22, n=5):
    return [P(f'M{cx - 30 + i * 14} {y0} C{cx - 30 + i * 14} 50 {cx - 30 + i * 14 + 6} 60 {cx - 30 + i * 14} 84', None, 1.1) for i in range(n)] + [C(cx - 30 + i * 14, 60 + i * 2, 2, 0.6, 1) for i in range(n)]

def stone_slab(x=18, y=30, w=64, h=44):
    return [R(x, y, w, h, 4, None, 1.3), P(f'M{x + 8} {y + 10} L{x + w - 8} {y + 10} M{x + 8} {y + 20} L{x + w - 8} {y + 20} M{x + 8} {y + 30} L{x + w - 16} {y + 30}', 0.5, 1)]

def disc(cx=50, cy=50, r=28):
    return [C(cx, cy, r, None, 1.4), C(cx, cy, r * 0.6, 0.5, 1), P(f'M{cx} {cy - r} L{cx} {cy - r * 0.6}', 0.6, 1)]

def scroll(x=20, y=26, w=60, h=48):
    return [R(x, y, w, h, 4, None, 1.3), P(f'M{x + 10} {y + 14} L{x + w - 10} {y + 14} M{x + 10} {y + 26} L{x + w - 10} {y + 26} M{x + 10} {y + 38} L{x + w - 20} {y + 38}', 0.5, 1)]

def codex_book(x=22, y=24, w=56, h=52):
    return [R(x, y, w, h, 2, None, 1.3), P(f'M{x + w / 2} {y} L{x + w / 2} {y + h}', 0.6, 1), P(f'M{x + 6} {y + 12} L{x + w / 2 - 6} {y + 12} M{x + 6} {y + 22} L{x + w / 2 - 6} {y + 22}', 0.4, 1)]

def candle(cx=50, cy=50):
    return [R(40, 46, 20, 34, 2, None, 1.3), P(f'M50 46 L50 40', None, 1.2), P('M48 36 C46 30 54 30 52 24', 0.6, 1.1)]

def incense(cx=50, cy=50):
    return [E(50, 66, 24, 8, None, 1.3), P('M50 58 L50 36 M46 34 L54 34', 0.6, 1), P('M50 26 C44 24 50 18 46 14', 0.5, 1)]

def mech_clock(cx=50, cy=50):
    return [C(cx, cy, 24, None, 1.4), P(f'M{cx} {cy} L{cx} {cy - 16} M{cx} {cy} L{cx + 12} {cy + 4}', None, 1.3), C(cx, cy, 2, None, 1.1)] + [P(f'M{cx + 22 * math.cos(a):.1f} {cy + 22 * math.sin(a):.1f} L{cx + 19 * math.cos(a):.1f} {cy + 19 * math.sin(a):.1f}', None, 1) for a in [0, 1.57, 3.14, 4.71]]

def tower_clock(cx=50, cy=44):
    return [R(40, 52, 20, 30, 2, None, 1.3), C(50, 44, 12, None, 1.3), P('M50 44 L50 36 M50 44 L56 46', None, 1.1)]

def mayan_cal(cx=50, cy=50):
    return [C(cx, cy, 22, None, 1.3), C(cx, cy, 13, 0.6, 1)] + [P(f'M{cx} {cy - 13} L{cx} {cy - 22}', 0.5, 1)] + [C(cx + 22 * math.cos(a), cy + 22 * math.sin(a), 2, 0.6, 1) for a in [0.5, 2.1, 3.7, 5.3]]

def ballcourt(cx=50, cy=60):
    return [P('M14 66 L86 66', None, 1.3), P('M14 48 C30 38 70 38 86 48', 0.5, 1), C(50, 56, 6, None, 1.2), P('M14 66 L14 46 M86 66 L86 46', 0.5, 1)]

def roman_concrete(cx=50, cy=50):
    return [R(20, 40, 60, 40, 2, None, 1.3), C(32, 50, 3, 0.6, 1), C(46, 60, 4, 0.6, 1), C(62, 50, 3, 0.6, 1), C(56, 68, 3, 0.6, 1)]

def greek_fire(cx=50, cy=50):
    return [P('M30 64 L46 46 L50 58 L70 40', None, 1.2), P('M52 30 C60 26 66 34 60 40 C56 44 50 36 52 30 Z', None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def damascus(cx=50, cy=50):
    return [P('M20 70 L80 30', None, 1.4), P('M20 62 C40 50 50 56 80 36', 0.5, 1), P('M20 56 C40 46 50 52 80 32', 0.4, 1)]

def wootz(cx=50, cy=50):
    return [P('M20 70 L80 30', None, 1.4), P('M24 66 L76 34', 0.5, 1), P('M30 58 L70 42', 0.3, 0.8)]

def lost_wax(cx=50, cy=50):
    return [P('M30 40 C34 28 66 28 70 40 C74 56 64 72 50 74 C36 72 26 56 30 40 Z', None, 1.3), P('M38 50 L62 50', 0.4, 1), P('M50 74 L50 84', None, 1.2)]

def furnace(cx=50, cy=50):
    return [P('M36 84 L40 34 L60 34 L64 84 Z', None, 1.4), P('M44 52 L56 52 M46 66 L54 66', 0.5, 1), P('M50 34 L50 22', None, 1.2)]

def aqueduct(cx=50, cy=50):
    return [P('M14 66 L14 40 M86 66 L86 40', None, 1.2), P('M14 40 A16 16 0 0 1 46 40 A16 16 0 0 1 78 40 A16 16 0 0 1 86 40', None, 1.3), P('M14 86 L86 86', 0.4, 1)]

def roman_road(cx=50, cy=50):
    return [P('M14 80 L86 60 L86 50 L14 70 Z', None, 1.3), P('M24 74 L76 56', 0.4, 1)]

def arch_bridge(cx=50, cy=50):
    return [P('M14 66 L86 66', None, 1.3), P('M24 66 A26 26 0 0 1 76 66', None, 1.4), P('M14 58 L14 66 M86 58 L86 66', 0.5, 1)]

def corbel(cx=50, cy=50):
    return [P('M20 70 L20 40 L30 30 L40 26 L40 74', None, 1.3), P('M60 74 L60 26 L70 30 L80 40 L80 70', None, 1.3), P('M14 74 L86 74', 0.4, 1)]

def gothic(cx=50, cy=50):
    return [P('M30 84 L30 40 L50 16 L70 40 L70 84', None, 1.4), P('M42 84 L42 56 A8 8 0 0 1 58 56 L58 84', 0.6, 1), C(50, 36, 3, 0.6, 1)]

def pyramid_ramp(cx=50, cy=50):
    return [P('M14 80 L60 80 L60 20 L86 80', None, 1.3), P('M14 80 L86 80', 0.4, 1), P('M40 66 L60 56', 0.5, 1)]

def noria(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3)] + [P(f'M50 50 L{50 + 24 * math.cos(a):.1f} {50 + 24 * math.sin(a):.1f}', 0.5, 1) for a in [0.4, 2.0, 3.6, 5.2]] + [C(50, 50, 4, 0.6, 1)]

def qanat(cx=50, cy=50):
    return [P('M14 40 L86 60', None, 1.2), C(30, 46, 3, None, 1.2), C(50, 52, 3, None, 1.2), C(70, 58, 3, None, 1.2), P('M14 70 L86 70', 0.4, 1)]

def terrace(cx=50, cy=50):
    return [P('M14 70 L86 70 L86 84 L14 84 Z', None, 1.2), P('M14 54 L86 54 L86 66 L14 66 Z', None, 1.2), P('M14 38 L86 38 L86 50 L14 50 Z', None, 1.2)]

def chinampa(cx=50, cy=50):
    return [R(20, 40, 24, 36, 1, None, 1.2), R(48, 40, 24, 36, 1, None, 1.2), P('M44 40 L44 76 M20 58 L72 58', 0.4, 1)]

def field3(cx=50, cy=50):
    return [R(16, 30, 26, 46, 1, None, 1.2), R(44, 30, 26, 46, 1, 0.6, 1), R(72, 30, 12, 46, 1, 0.5, 1)]

def rotation(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2)] + [P(f'M50 50 L{50 + 22 * math.cos(a):.1f} {50 + 22 * math.sin(a):.1f}', 0.5, 1) for a in [0.3, 2.4, 4.4]]

def silk(cx=50, cy=50):
    return [P('M50 20 C30 30 70 40 50 56 C30 70 70 76 50 84', None, 1.3), C(50, 20, 4, None, 1.2), P('M44 50 L56 50', 0.5, 1)]

def paper(cx=50, cy=50):
    return [R(22, 26, 56, 48, 2, None, 1.3), P('M30 40 L70 40 M30 52 L70 52 M30 64 L58 64', 0.4, 1), P('M22 26 L30 18 L78 18 L70 26', 0.4, 1)]

def woodblock(cx=50, cy=50):
    return [R(20, 30, 60, 40, 2, None, 1.3), R(30, 40, 16, 20, 0, 0.5, 1), P('M54 40 L70 40 M54 50 L70 50 M54 60 L66 60', 0.4, 1)]

def movable(cx=50, cy=50):
    return [R(18, 30, 64, 44, 2, None, 1.3)] + [R(26 + (i % 4) * 14, 38 + (i // 4) * 12, 8, 8, 0, 0.5, 1) for i in range(8)]

def porcelain(cx=50, cy=50):
    return [P('M36 30 L64 30 C70 40 72 64 66 74 L34 74 C28 64 30 40 36 30 Z', None, 1.3), P('M34 40 L66 40', 0.4, 1), P('M40 30 L40 24 L60 24 L60 30', None, 1.1)]

def compass_nav(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M50 28 L56 50 L50 72 L44 50 Z', None, 1.2), C(50, 50, 3, 0.6, 1)]

def quadrant_i(cx=50, cy=50):
    return [P('M20 80 A60 60 0 0 1 80 20 L80 80 Z', None, 1.3), P('M20 80 L80 20', 0.4, 1), P('M50 80 L50 60 M65 65 L80 50', 0.5, 1)]

def ptolemy(cx=50, cy=50):
    return [C(50, 50, 30, None, 1.3), C(50, 50, 20, 0.5, 1), C(50, 50, 6, None, 1.2), C(50, 26, 3, 0.6, 1), C(74, 50, 3, 0.6, 1)]

def copernicus_sys(cx=50, cy=50):
    return [C(50, 50, 6, None, 1.3), C(50, 50, 20, 0.5, 1), C(50, 50, 34, 0.3, 1), C(70, 50, 3, 0.6, 1), C(50, 16, 2, 0.6, 1)]

def antikythera(cx=50, cy=50):
    return [C(50, 50, 26, None, 1.3), C(50, 50, 16, 0.5, 1), P('M50 24 L50 76 M24 50 L76 50', 0.3, 0.8), C(50, 50, 4, None, 1.2)]

def observatory_stones(cx=50, cy=50):
    return [C(40, 70, 6, None, 1.2), C(60, 70, 6, None, 1.2), C(50, 40, 14, None, 1.2), P('M14 84 L86 84', 0.4, 1)]

def stonehenge(cx=50, cy=50):
    return [R(22, 36, 6, 40, 0, None, 1.3), R(38, 36, 6, 40, 0, None, 1.3), R(54, 36, 6, 40, 0, None, 1.3), P('M18 36 L40 28 L62 36', None, 1.2), P('M14 84 L86 84', 0.4, 1)]

def gobekli(cx=50, cy=50):
    return [C(50, 60, 14, None, 1.3), C(30, 66, 10, None, 1.2), C(70, 66, 10, None, 1.2), P('M46 46 L46 36 M54 46 L54 36', 0.6, 1), P('M14 84 L86 84', 0.4, 1)]

def catal(cx=50, cy=50):
    return [R(18, 40, 30, 34, 1, None, 1.2), R(50, 34, 30, 40, 1, None, 1.2), P('M18 52 L48 52 M50 46 L80 46', 0.4, 1), P('M14 84 L86 84', 0.4, 1)]

def mohenjo(cx=50, cy=50):
    return [R(18, 48, 22, 28, 1, None, 1.2), R(44, 40, 22, 36, 1, None, 1.2), R(70, 52, 14, 24, 1, None, 1.2), P('M24 58 L34 58 M50 52 L60 52', 0.4, 1), P('M14 84 L86 84', 0.4, 1)]

D = {}
D['counting_rods'] = [(0, rods(20, 36, 6)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['quipu'] = [(0, quipu_cords(50, 22, 5)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['rosetta_stone'] = [(0, stone_slab(18, 30, 64, 44)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['phaistos_disc'] = [(0, disc(50, 50, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['indus_script'] = [(0, stone_slab(22, 34, 56, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['linear_b_tablet'] = [(0, stone_slab(20, 28, 60, 44)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['codex'] = [(0, codex_book(22, 24, 56, 52)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bamboo_slips'] = [(0, [R(24, 26, 10, 50, 2, None, 1.2), R(40, 26, 10, 50, 2, None, 1.2), R(56, 26, 10, 50, 2, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['clay_tablet'] = [(0, [P('M20 30 L80 30 L80 74 L20 74 Z', None, 1.3)]), (4, [P('M28 42 L44 42 M52 42 L72 42 M28 54 L40 54 M48 54 L72 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['oracle_bone_script'] = [(0, [P('M30 24 C20 40 22 62 36 78 C50 66 56 60 70 66 C74 50 66 34 54 24 C46 30 36 28 30 24 Z', None, 1.3)]), (4, [P('M40 40 L56 40 M42 54 L58 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hieroglyphic_inscription'] = [(0, stone_slab(18, 26, 64, 48)), (4, [C(32, 40, 4, 0.6, 1), C(52, 52, 4, 0.6, 1), C(68, 40, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['candle_clock'] = [(0, candle(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['incense_clock'] = [(0, incense(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mechanical_clock'] = [(0, mech_clock(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['tower_clock'] = [(0, tower_clock(50, 44)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mayan_calendar'] = [(0, mayan_cal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mesoamerican_ballgame'] = [(0, ballcourt(50, 60)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['roman_concrete'] = [(0, roman_concrete(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['greek_fire'] = [(0, greek_fire(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['damascus_steel'] = [(0, damascus(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['wootz_steel'] = [(0, wootz(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['lost_wax_casting'] = [(0, lost_wax(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['blast_furnace_ancient_china'] = [(0, furnace(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['aqueduct'] = [(0, aqueduct(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['roman_road'] = [(0, roman_road(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['arch_bridge'] = [(0, arch_bridge(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['corbel_vault'] = [(0, corbel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gothic_cathedral'] = [(0, gothic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['pyramid_construction_ramp'] = [(0, pyramid_ramp(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['noria_water_wheel'] = [(0, noria(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['qanat_irrigation'] = [(0, qanat(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['terrace_farming'] = [(0, terrace(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['chinampa_agriculture'] = [(0, chinampa(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['three_field_system'] = [(0, field3(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['crop_rotation'] = [(0, rotation(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['silk_production'] = [(0, silk(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['paper_making'] = [(0, paper(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['woodblock_printing'] = [(0, woodblock(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['movable_type'] = [(0, movable(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['porcelain'] = [(0, porcelain(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['compass_navigation'] = [(0, compass_nav(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['quadrant'] = [(0, quadrant_i(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ptolemaic_model'] = [(0, ptolemy(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['copernican_heliocentric_model'] = [(0, copernicus_sys(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['antikythera_eclipse_prediction'] = [(0, antikythera(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['megalithic_observatory'] = [(0, observatory_stones(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['stonehenge'] = [(0, stonehenge(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gobekli_tepe'] = [(0, gobekli(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['catalhoyuk'] = [(0, catal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mohenjo_daro'] = [(0, mohenjo(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1550:1600]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_032.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 32 written', len(out))
