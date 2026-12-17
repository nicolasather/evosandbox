"""Batch 37 (items 1800-1849). Cold War and arms control, social movements and revolutions,
historical turning points, and trade routes and early literature. Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, house, tent
from redo_batch_035 import dove, globe, parchment, columns, stone_law
from redo_batch_036 import shield, sword, spear
from redo_batch_026 import rocket_body, capsule

ROOT = Path(__file__).resolve().parents[3]

def cross(cx, cy, s, o=None, w=1.2):
    return P(f'M{cx - s} {cy} L{cx + s} {cy} M{cx} {cy - s} L{cx} {cy + s}', o, w)

def split_globe(cx=50, cy=50, r=22):
    return [C(cx, cy, r, None, 1.3), P(f'M{cx} {cy - r} L{cx} {cy + r}', 0.5, 1), P(f'M{cx - r * 0.8} {cy} L{cx + r * 0.8} {cy}', 0.3, 0.8)]

def race_rocket(cx=50, cy=50):
    return [P(f'M{cx - 12} 72 L{cx} 20 L{cx + 12} 72 Z', None, 1.4), P(f'M{cx - 6} 72 L{cx} 62 L{cx + 6} 72', 0.5, 1), C(50, 36, 3, 0.6, 1)]

def arms(cx=50, cy=50):
    return [P('M30 70 L30 40 M50 70 L50 30 M70 70 L70 44', None, 1.3), P('M14 76 L86 76', 0.4, 1), P('M40 30 L60 30', 0.5, 1)]

def ban(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M36 64 L64 36', None, 1.4), P('M14 86 L86 86', 0.4, 1)]

def mine_ban(cx=50, cy=50):
    return [C(50, 56, 12, None, 1.3), P('M50 44 L50 30 M40 56 L28 56 M60 56 L72 56', 0.5, 1), P('M30 40 L70 70', None, 1.2)]

def peacekeep(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M30 70 L70 30', None, 1.4)] + [P('M44 36 L36 44 M56 64 L64 56', 0.5, 1)]

def corridor(cx=50, cy=50):
    return [P('M14 50 L86 50', None, 1.3), P('M24 42 L24 58 M76 42 L76 58', 0.6, 1), P('M46 44 L54 50 L46 56', 0.5, 1)]

def dmz(cx=50, cy=50):
    return [P('M14 50 L86 50', 0.4, 1), P('M22 40 L28 60 M34 40 L40 60 M46 40 L52 60 M58 40 L64 60 M70 40 L76 60', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def marshall_rec(cx=50, cy=50):
    return [R(20, 44, 22, 26, 2, None, 1.2), R(48, 36, 22, 34, 2, None, 1.2), P('M30 52 L36 52 M58 46 L64 46', 0.5, 1)]

def airlift(cx=50, cy=50):
    return [P('M14 40 L40 36 L60 40 L86 36', None, 1.3), P('M30 36 L30 26 M50 38 L50 28 M70 36 L70 26', 0.5, 1), P('M14 80 L86 80', 0.4, 1)]

def wall(cx=50, cy=50):
    return [R(16, 36, 68, 36, 0, None, 1.3), P('M24 36 L24 28 M36 36 L36 28 M48 36 L48 28 M60 36 L60 28 M72 36 L72 28', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def fallwall(cx=50, cy=50):
    return [P('M14 60 L30 60 L30 42 L40 42 L40 62 L52 62 L52 38 L64 38 L64 56 L86 56', None, 1.3), P('M14 86 L86 86', 0.4, 1)]

def satyagraha(cx=50, cy=50):
    return [P('M30 66 C30 54 40 46 50 46 C60 46 70 54 70 66', None, 1.3), C(50, 34, 6, None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def civil_dis(cx=50, cy=50):
    return [R(26, 30, 48, 40, 2, None, 1.3), P('M34 40 L66 60 M66 40 L34 60', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def fist_hand(cx=50, cy=50):
    return [R(34, 40, 32, 28, 4, None, 1.3), R(38, 26, 8, 16, 3, None, 1.1), R(48, 24, 8, 18, 3, None, 1.1), R(58, 26, 8, 16, 3, None, 1.1)]

def abolition(cx=50, cy=50):
    return [P('M30 80 L30 52 L40 40 L60 40 L70 52 L70 80', None, 1.3), P('M30 66 L70 66', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def suffrage(cx=50, cy=50):
    return [C(50, 36, 7, None, 1.2), P('M42 46 L40 70 L60 70 L58 46', None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def civil_rights(cx=50, cy=50):
    return [P('M22 80 L22 46 L40 46 L40 80 M60 80 L60 46 L78 46 L78 80', None, 1.2), P('M14 86 L86 86', 0.4, 1), P('M50 30 L50 60', 0.4, 1)]

def velvet(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2), C(50, 50, 6, 0.6, 1), P('M30 50 L36 50 M64 50 L70 50', 0.4, 1)]

def soli(cx=50, cy=50):
    return [C(36, 44, 6, None, 1.2), C(64, 44, 6, None, 1.2), P('M30 62 L70 62 M36 70 L64 70', 0.4, 1)]

def arab_spring(cx=50, cy=50):
    return [C(50, 50, 16, None, 1.2), P('M50 26 L50 34 M50 66 L50 74 M26 50 L34 50 M66 50 L74 50', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def decol(cx=50, cy=50):
    return [P('M24 80 L24 52 L40 40 L40 80 M56 80 L56 52 L72 40 L72 80', None, 1.2), P('M14 86 L86 86', 0.4, 1), cross(50, 30, 6, 0.6, 1)]

def partition(cx=50, cy=50):
    return [P('M50 20 L50 80', None, 1.4), P('M30 40 L44 40 L44 60 L30 60 Z', 0.6, 1), P('M56 40 L70 40 L70 60 L56 60 Z', 0.6, 1)]

def unif_ger(cx=50, cy=50):
    return [R(22, 40, 56, 28, 2, None, 1.2), P('M22 50 L78 50 M22 58 L78 58', 0.3, 0.8), P('M14 86 L86 86', 0.4, 1)]

def unif_italy(cx=50, cy=50):
    return [P('M30 80 L30 46 L50 26 L70 46 L70 80', None, 1.2), P('M42 80 L42 60 L58 60 L58 80', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def meiji(cx=50, cy=50):
    return [sun_glyph(50, 40, 12), P('M30 74 L70 74 M36 66 L64 66', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def sun_glyph(cx, cy, r):
    return C(cx, cy, r, None, 1.3)

def industrial(cx=50, cy=50):
    return [R(20, 52, 12, 26, 1, None, 1.2), R(36, 40, 12, 38, 1, None, 1.2), R(52, 30, 12, 48, 1, None, 1.2), P('M70 40 C76 30 76 24 70 22 M64 34 L70 22', 0.5, 1), P('M14 80 L86 80', 0.4, 1)]

def scirev(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2), P('M50 28 L50 72 M28 50 L72 50', 0.4, 1), P('M34 34 L66 66', 0.4, 1)]

def enlight(cx=50, cy=50):
    return [P('M50 20 L50 36 M50 64 L50 80', 0.5, 1), C(50, 50, 14, None, 1.3), P('M44 44 L50 38 L56 44', 0.5, 1)]

def renais(cx=50, cy=50):
    return [P('M30 80 L30 30 A20 20 0 0 1 70 30 L70 80', None, 1.3), P('M40 80 L40 50 A10 10 0 0 1 60 50 L60 80', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def reform(cx=50, cy=50):
    return [R(28, 26, 44, 48, 2, None, 1.3), P('M34 40 L66 40 M34 52 L66 52 M34 64 L56 64', 0.4, 1), P('M46 22 L50 18 L54 22', 0.5, 1)]

def frev(cx=50, cy=50):
    return [P('M24 80 L24 40 L50 24 L76 40 L76 80', None, 1.3), P('M40 80 L40 60 L60 60 L60 80', 0.5, 1), P('M50 24 L50 14', 0.6, 1)]

def haiti(cx=50, cy=50):
    return [P('M24 66 L50 30 L76 66 Z', None, 1.3), P('M40 66 L50 52 L60 66', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def amrev(cx=50, cy=50):
    return [R(30, 36, 40, 34, 2, None, 1.3), P('M30 36 L50 22 L70 36', None, 1.2), P('M42 70 L42 52 L58 52 L58 70', 0.5, 1)]

def russian_rev(cx=50, cy=50):
    return [P('M24 80 L24 52 L40 52 L40 34 L60 34 L60 52 L76 52 L76 80', None, 1.3), P('M14 86 L86 86', 0.4, 1)]

def chinese_rev(cx=50, cy=50):
    return [C(50, 50, 20, None, 1.2), P('M50 30 L56 44 L70 44 L58 52 L62 66 L50 58 L38 66 L42 52 L30 44 L44 44 Z', 0.6, 1), P('M14 86 L86 86', 0.4, 1)]

def cuban(cx=50, cy=50):
    return [P('M34 40 L66 40 L66 62 L34 62 Z', None, 1.2), P('M14 86 L86 86', 0.4, 1), P('M40 40 L50 30 L60 40', 0.5, 1)]

def iranian(cx=50, cy=50):
    return [P('M50 20 L60 50 L50 80 L40 50 Z', None, 1.3), P('M40 50 L60 50', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def glorious(cx=50, cy=50):
    return [P('M30 66 L30 40 L50 28 L70 40 L70 66', None, 1.3), P('M24 66 L76 66', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def oct_rev(cx=50, cy=50):
    return [P('M34 70 L40 40 L60 40 L66 70', None, 1.3), P('M46 40 L46 26 L54 26 L54 40', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def fourth_may(cx=50, cy=50):
    return [R(30, 30, 40, 40, 2, None, 1.2), P('M36 42 L64 42 M36 54 L64 54 M36 66 L54 66', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def constantinople(cx=50, cy=50):
    return [P('M22 80 L22 46 L30 36 L38 46 L38 80 M46 80 L46 36 L54 26 L62 36 L62 80 M70 80 L70 46 L78 36 L78 80', None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def zheng(cx=50, cy=50):
    return [P('M14 66 L60 66 L76 56 L86 56', None, 1.3), P('M30 66 L30 40 L44 40 L44 66', None, 1.2), P('M24 40 L44 40', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def discovery(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2), P('M28 50 L72 50 M50 28 L50 72', 0.4, 1), P('M44 34 L56 46 L44 56', 0.6, 1)]

def silk_road(cx=50, cy=50):
    return [P('M14 66 C30 50 40 74 50 60 C60 46 70 70 86 56', None, 1.4), C(20, 66, 2, 0.6, 1), C(80, 56, 2, 0.6, 1), P('M14 86 L86 86', 0.4, 1)]

def trans_sahara(cx=50, cy=50):
    return [P('M14 70 C30 66 40 74 60 68 C70 64 78 68 86 66', None, 1.3), C(40, 50, 4, None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def indian_ocean(cx=50, cy=50):
    return [P('M14 60 C30 52 40 68 50 60 C60 52 70 68 86 60', None, 1.3), P('M30 40 L70 40', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def hanseatic(cx=50, cy=50):
    return [P('M30 80 L30 50 L40 40 L50 50 L60 40 L70 50 L70 80', None, 1.3), P('M14 86 L86 86', 0.4, 1), C(50, 28, 3, 0.6, 1)]

def gilgamesh(cx=50, cy=50):
    return [R(24, 26, 52, 48, 2, None, 1.3), P('M30 40 L70 40 M30 50 L70 50 M30 60 L58 60', 0.4, 1), P('M14 86 L86 86', 0.4, 1), P('M30 26 L30 20 M70 26 L70 20', 0.5, 1)]

D = {}
D['cold_war'] = [(0, split_globe(50, 50, 22)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['space_race'] = [(0, race_rocket(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['arms_race'] = [(0, arms(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nuclear_test_ban'] = [(0, ban(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['land_mine_ban_treaty'] = [(0, mine_ban(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['peacekeeping'] = [(0, peacekeep(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['humanitarian_corridor'] = [(0, corridor(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['demilitarized_zone'] = [(0, dmz(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['marshall_plan_reconstruction'] = [(0, marshall_rec(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['berlin_airlift'] = [(0, airlift(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['berlin_wall'] = [(0, wall(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['fall_of_the_berlin_wall'] = [(0, fallwall(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nonviolent_resistance'] = [(0, dove(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['civil_disobedience'] = [(0, civil_dis(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gandhian_satyagraha'] = [(0, satyagraha(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['anti_apartheid_movement'] = [(0, fist_hand(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['abolitionism'] = [(0, abolition(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['women_s_suffrage_movement'] = [(0, suffrage(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['civil_rights_movement'] = [(0, civil_rights(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['velvet_revolution'] = [(0, velvet(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['solidarity_movement'] = [(0, soli(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['arab_spring'] = [(0, arab_spring(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['decolonization'] = [(0, decol(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['partition_of_india'] = [(0, partition(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['unification_of_germany'] = [(0, unif_ger(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['unification_of_italy'] = [(0, unif_italy(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['meiji_restoration'] = [(0, meiji(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['industrial_revolution'] = [(0, industrial(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['scientific_revolution'] = [(0, scirev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['enlightenment'] = [(0, enlight(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['renaissance'] = [(0, renais(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['reformation'] = [(0, reform(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['french_revolution'] = [(0, frev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['haitian_revolution'] = [(0, haiti(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['american_revolution'] = [(0, amrev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['russian_revolution'] = [(0, russian_rev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['chinese_revolution'] = [(0, chinese_rev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cuban_revolution'] = [(0, cuban(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['iranian_revolution'] = [(0, iranian(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['glorious_revolution'] = [(0, glorious(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['october_revolution'] = [(0, oct_rev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['may_fourth_movement'] = [(0, fourth_may(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['fall_of_constantinople'] = [(0, constantinople(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['voyages_of_zheng_he'] = [(0, zheng(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['age_of_discovery'] = [(0, discovery(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['silk_road'] = [(0, silk_road(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['trans_saharan_trade'] = [(0, trans_sahara(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['indian_ocean_trade_network'] = [(0, indian_ocean(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['hanseatic_league'] = [(0, hanseatic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['epic_of_gilgamesh'] = [(0, gilgamesh(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1800:1850]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_037.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 37 written', len(out))
