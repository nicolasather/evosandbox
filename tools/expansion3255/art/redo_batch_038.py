"""Batch 38 (items 1850-1899). Epics, novels, philosophical and scientific books, and artworks.
Books are drawn as open-book or closed-book glyphs; artworks as framed compositions. Layered line glyphs."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, house, tent
from redo_batch_036 import shield, sword, spear
from redo_batch_035 import parchment

ROOT = Path(__file__).resolve().parents[3]

def book_closed(x=26, y=28, w=48, h=50, o=None):
    return [R(x, y, w, h, 2, None, 1.3), P(f'M{x + 6} {y} L{x + 6} {y + h}', 0.5, 1), P(f'M{x + 12} {y + 14} L{x + w - 6} {y + 14} M{x + 12} {y + 24} L{x + w - 6} {y + 24}', 0.4, 1)]

def book_open(cx=50, cy=50, w=60):
    return [P(f'M{cx} {cy - 14} C{cx - w * 0.2} {cy - 22} {cx - w * 0.4} {cy - 22} {cx - w / 2} {cy - 16} L{cx - w / 2} {cy + 18} C{cx - w * 0.4} {cy + 12} {cx - w * 0.2} {cy + 12} {cx} {cy + 18} Z', None, 1.3), P(f'M{cx} {cy - 14} C{cx + w * 0.2} {cy - 22} {cx + w * 0.4} {cy - 22} {cx + w / 2} {cy - 16} L{cx + w / 2} {cy + 18} C{cx + w * 0.4} {cy + 12} {cx + w * 0.2} {cy + 12} {cx} {cy + 18}', None, 1.3), P(f'M{cx - w * 0.35} {cy - 6} L{cx - 6} {cy - 6} M{cx - w * 0.35} {cy + 2} L{cx - 6} {cy + 2} M{cx + 6} {cy - 6} L{cx + w * 0.35} {cy - 6}', 0.4, 1)]

def frame(x=22, y=22, w=56, h=56, o=None):
    return [R(x, y, w, h, 1, None, 1.4), R(x + 4, y + 4, w - 8, h - 8, 0, 0.4, 1)]

def stack_books(cx=50, cy=60):
    return [R(cx - 24, cy - 8, 48, 8, 1, None, 1.2), R(cx - 20, cy - 16, 44, 8, 1, None, 1.2), R(cx - 22, cy - 24, 40, 8, 1, None, 1.2)]

def chariot_epic(cx=50, cy=50):
    return [P('M30 70 L70 70 M34 70 L28 52 L60 52 L66 70', None, 1.3), C(38, 74, 5, None, 1.2), C(62, 74, 5, None, 1.2), P('M44 52 L44 36 M52 52 L52 36', 0.5, 1)]

def sea_epic(cx=50, cy=50):
    return [P('M14 66 C30 60 40 72 50 66 C60 60 70 72 86 66', None, 1.3), P('M30 66 L30 46 L70 46 L70 66', 0.5, 1), P('M50 46 L50 26', None, 1.2)]

def sword_book(cx=50, cy=50):
    return [book_closed(28, 36, 44, 36), P('M44 30 L44 22 M44 26 L56 26', None, 1.2)]

def lamp_book(cx=50, cy=50):
    return [book_open(50, 60, 50), P('M50 40 C44 34 56 30 50 22 C44 14 56 10 50 6', 0.5, 1)]

def opera_mask(cx=50, cy=50):
    return [P('M22 36 C34 28 66 28 78 36 C74 60 60 70 50 70 C40 70 26 60 22 36 Z', None, 1.3), P('M34 44 C38 48 42 48 44 44 M56 44 C58 48 62 48 66 44', 0.5, 1), P('M36 60 C44 56 56 56 64 60', 0.5, 1)]

def scroll_glyph(cx=50, cy=50):
    return [P('M30 24 C22 24 22 34 30 34 L70 34 C78 34 78 24 70 24 Z', None, 1.2), P('M30 34 L30 66 L70 66 L70 34', None, 1.2), P('M30 66 C22 66 22 76 30 76 L70 76 C78 76 78 66 70 66', None, 1.2)]

def camel_book(cx=50, cy=50):
    return [book_closed(24, 26, 52, 48), P('M34 44 C40 38 46 50 52 44 C58 38 62 50 66 44', 0.5, 1)]

def dante(cx=50, cy=50):
    return [P('M20 80 L50 20 L80 80 Z', None, 1.2), P('M36 60 L64 60 M32 46 L68 46', 0.4, 1), C(50, 38, 3, 0.6, 1)]

def canterbury(cx=50, cy=50):
    return [C(36, 40, 7, None, 1.2), C(64, 40, 7, None, 1.2), P('M30 54 L42 54 L44 74 M56 54 L70 54 L66 74', None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def quixote(cx=50, cy=50):
    return [P('M26 74 L50 26 L74 74', None, 1.2), C(50, 30, 4, None, 1.1), P('M38 60 L62 60', 0.4, 1), P('M16 80 L84 80', 0.4, 1)]

def hamlet_skull(cx=50, cy=50):
    return [C(50, 44, 14, None, 1.3), C(44, 42, 3, 0.6, 1), C(56, 42, 3, 0.6, 1), P('M46 54 L54 54', 0.4, 1)]

def macbeth_dagger(cx=50, cy=50):
    return [P('M50 20 L50 60', None, 1.4), P('M40 60 L60 60', None, 1.3), C(50, 70, 3, None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def pride(cx=50, cy=50):
    return [P('M20 60 C34 36 66 36 80 60', None, 1.3), C(50, 34, 6, None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def frank(cx=50, cy=50):
    return [C(50, 44, 14, None, 1.3), P('M42 44 L46 40 M58 44 L54 40', 0.5, 1), P('M44 60 L56 60 M38 72 L62 72', 0.4, 1)]

def misera(cx=50, cy=50):
    return [P('M30 28 L30 78 M70 28 L70 78', None, 1.2), P('M30 28 L70 28 M30 78 L70 78', 0.4, 1), P('M42 60 L58 46', 0.5, 1)]

def war_peace(cx=50, cy=50):
    return [C(40, 50, 14, None, 1.2), C(62, 40, 10, None, 1.2), P('M30 70 L50 70 M54 66 L76 66', 0.4, 1)]

def gatsby(cx=50, cy=50):
    return [P('M30 66 L70 66 M36 66 L36 44 L64 44 L64 66', None, 1.2), P('M30 44 L70 44 M50 30 L50 44', 0.4, 1), C(50, 24, 3, 0.6, 1)]

def orwell(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M30 50 L70 50', 0.5, 1), P('M50 30 L50 44 M50 56 L50 70', 0.4, 1)]

def brave(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M34 42 A16 16 0 0 1 66 42', 0.5, 1), C(42, 50, 2, 0.6, 1), C(58, 50, 2, 0.6, 1)]

def solitude(cx=50, cy=50):
    return [P('M14 60 C30 40 46 74 60 56 C70 44 80 60 86 56', None, 1.3), P('M14 72 L86 72', 0.4, 1), C(40, 44, 3, 0.6, 1)]

def falls(cx=50, cy=50):
    return [P('M30 30 L50 60 L74 36', None, 1.3), P('M14 86 L86 86', 0.4, 1), C(40, 50, 2, 0.6, 1)]

def genji(cx=50, cy=50):
    return [P('M20 60 C34 40 46 58 58 44 C66 34 74 42 80 36', None, 1.3), C(36, 36, 4, 0.6, 1), C(66, 62, 3, 0.6, 1)]

def monkey(cx=50, cy=50):
    return [C(50, 40, 12, None, 1.3), P('M42 34 L38 26 M58 34 L62 26', 0.6, 1), P('M50 52 L50 74 M40 60 L60 60', 0.4, 1)]

def red_chamber(cx=50, cy=50):
    return [R(30, 30, 40, 40, 2, None, 1.3), P('M30 42 L70 42 M30 54 L70 54', 0.4, 1), C(50, 30, 3, 0.6, 1)]

def art_of_war(cx=50, cy=50):
    return [P('M30 70 L70 30', None, 1.4), P('M28 34 L36 36 L34 44 M64 66 L72 64 L70 72', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def republic(cx=50, cy=50):
    return [P('M22 70 L78 70 M30 70 L30 40 M50 70 L50 40 M70 70 L70 40', None, 1.2), P('M22 40 L50 26 L78 40', None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def principia(cx=50, cy=50):
    return [C(50, 50, 20, None, 1.2), P('M30 50 C40 40 60 60 70 50', 0.5, 1), P('M50 30 L50 70', 0.3, 0.8)]

def origin(cx=50, cy=50):
    return [P('M50 80 L50 40 M50 60 L36 48 M50 52 L64 36 M50 44 L40 26', None, 1.2), C(36, 46, 2, None, 1.1), C(64, 34, 2, None, 1.1)]

def silent(cx=50, cy=50):
    return [P('M24 60 C40 40 60 40 76 60', None, 1.3), P('M14 76 L86 76', 0.4, 1), P('M36 66 L36 52 M50 66 L50 48 M64 66 L64 54', 0.4, 1)]

def paradigm(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2), C(50, 50, 12, 0.5, 1), P('M40 40 L60 60', 0.4, 1)]

def wealth(cx=50, cy=50):
    return [P('M20 70 L40 44 L60 70 L80 44', None, 1.3), C(40, 44, 2, 0.6, 1), C(80, 44, 2, 0.6, 1), P('M14 86 L86 86', 0.4, 1)]

def capital(cx=50, cy=50):
    return [R(26, 30, 48, 40, 2, None, 1.3), P('M34 42 L66 42 M34 54 L66 54 M34 66 L56 66', 0.4, 1), P('M50 24 L50 30', 0.5, 1)]

def manifesto(cx=50, cy=50):
    return [P('M26 26 L74 26 L74 74 L26 74 Z', None, 1.3), P('M30 36 L70 36 M30 46 L70 46 M30 56 L60 56', 0.4, 1), P('M34 66 L50 66', 0.5, 1)]

def dreams(cx=50, cy=50):
    return [C(50, 50, 18, None, 1.2), C(54, 40, 10, 0.4, 1), C(24, 24, 3, 0.6, 1)]

def gene(cx=50, cy=50):
    return [P('M44 80 C30 60 30 40 44 20 M56 80 C70 60 70 40 56 20', None, 1.2), P('M44 40 L56 40 M44 56 L56 56 M44 70 L56 70', 0.4, 1)]

def gedel(cx=50, cy=50):
    return [C(40, 50, 10, None, 1.2), C(62, 50, 10, None, 1.2), P('M50 40 L50 60 M46 44 L54 56', 0.4, 1)]

def prince(cx=50, cy=50):
    return [C(50, 40, 6, None, 1.2), P('M44 48 L44 62 M56 48 L56 62 M50 46 L50 66', None, 1.1), P('M32 76 L68 76', 0.4, 1)]

def alice(cx=50, cy=50):
    return [P('M30 70 L30 40 A20 20 0 0 1 70 40 L70 70', None, 1.3), C(40, 46, 2, 0.6, 1), C(60, 46, 2, 0.6, 1)]

def hobbit(cx=50, cy=50):
    return [P('M22 66 C30 54 38 60 46 52 C54 44 66 52 78 62', None, 1.3), C(32, 40, 6, None, 1.2), P('M14 86 L86 86', 0.4, 1)]

def rings(cx=50, cy=50):
    return [E(50, 50, 22, 22, None, 1.4), E(50, 50, 22, 9, 0.5, 1), C(50, 50, 4, None, 1.2)]

def dune(cx=50, cy=50):
    return [P('M14 66 C30 60 40 72 50 66 C60 60 70 72 86 66', None, 1.3), P('M14 80 C30 74 40 86 50 80 C60 74 70 86 86 80', 0.5, 1), C(70, 40, 4, 0.6, 1)]

def foundation(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.2), E(50, 50, 24, 8, 0.5, 1), E(50, 50, 8, 24, 0.5, 1)]

def neuromancer(cx=50, cy=50):
    return [R(22, 30, 56, 40, 2, None, 1.2), P('M30 40 L42 40 L42 52 L54 52 L54 40 L70 40', 0.5, 1), P('M30 60 L70 60', 0.4, 1)]

def snow_crash(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2), P('M30 40 L70 40 M30 56 L70 56', 0.4, 1), P('M40 34 L40 66 M60 34 L60 66', 0.3, 0.8)]

def three_body(cx=50, cy=50):
    return [C(36, 46, 8, None, 1.2), C(64, 40, 8, None, 1.2), C(50, 66, 8, None, 1.2), P('M44 44 L56 42 M44 52 L56 60', 0.4, 1)]

def last_supper(cx=50, cy=50):
    return [R(20, 24, 60, 52, 2, None, 1.3), P('M24 66 L76 66 M50 40 L50 66', 0.4, 1), C(36, 46, 3, 0.6, 1), C(64, 46, 3, 0.6, 1), C(50, 38, 3, 0.6, 1)]

def guernica(cx=50, cy=50):
    return [R(22, 26, 56, 48, 2, None, 1.3), P('M30 38 L50 48 L70 38 M34 66 L50 56 L66 66', 0.5, 1), C(50, 46, 4, 0.6, 1)]

def clock_melt(cx=50, cy=50):
    return [R(20, 30, 60, 40, 2, None, 1.3), P('M24 46 C40 40 50 56 76 48 M24 58 C36 56 50 66 76 58', 0.5, 1), C(50, 56, 3, 0.6, 1)]

def pearl(cx=50, cy=50):
    return [R(24, 24, 52, 52, 2, None, 1.3), C(50, 42, 8, None, 1.2), P('M44 60 C44 52 56 52 56 60', 0.4, 1), C(60, 52, 3, 0.6, 1)]

def venus(cx=50, cy=50):
    return [P('M50 30 C60 30 64 40 60 46 C56 52 50 60 50 70', None, 1.3), P('M30 54 C40 40 60 40 70 54', 0.4, 1), P('M30 70 C36 60 44 58 50 70', 0.3, 0.8)]

def thinker(cx=50, cy=50):
    return [C(44, 36, 8, None, 1.2), P('M40 46 L34 70 L56 70 L54 56 L44 56', None, 1.2), P('M40 70 L40 80 M54 70 L54 80', 0.4, 1)]

D = {}
D['iliad'] = [(0, book_open(50, 50, 60)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['odyssey'] = [(0, sea_epic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['aeneid'] = [(0, book_closed(26, 28, 48, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mahabharata'] = [(0, chariot_epic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ramayana'] = [(0, chariot_epic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['one_thousand_and_one_nights'] = [(0, lamp_book(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['divine_comedy'] = [(0, dante(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['canterbury_tales'] = [(0, canterbury(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['don_quixote'] = [(0, quixote(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['hamlet'] = [(0, hamlet_skull(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['macbeth'] = [(0, macbeth_dagger(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['pride_and_prejudice'] = [(0, pride(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['frankenstein_novel'] = [(0, frank(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['les_miserables'] = [(0, misera(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['war_and_peace'] = [(0, war_peace(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_great_gatsby'] = [(0, gatsby(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nineteen_eighty_four'] = [(0, orwell(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['brave_new_world'] = [(0, brave(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['one_hundred_years_of_solitude'] = [(0, solitude(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['things_fall_apart'] = [(0, falls(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_tale_of_genji'] = [(0, genji(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['journey_to_the_west'] = [(0, monkey(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dream_of_the_red_chamber'] = [(0, red_chamber(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_art_of_war'] = [(0, art_of_war(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_republic_by_plato'] = [(0, republic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['principia_mathematica_by_newton'] = [(0, principia(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['on_the_origin_of_species'] = [(0, origin(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['silent_spring'] = [(0, silent(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_structure_of_scientific_revolutions'] = [(0, paradigm(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_wealth_of_nations'] = [(0, wealth(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['capital_by_marx'] = [(0, capital(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_communist_manifesto'] = [(0, manifesto(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_interpretation_of_dreams'] = [(0, dreams(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_selfish_gene'] = [(0, gene(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['godel_escher_bach'] = [(0, gedel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_little_prince'] = [(0, prince(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['alice_s_adventures_in_wonderland'] = [(0, alice(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_hobbit'] = [(0, hobbit(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_lord_of_the_rings'] = [(0, rings(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dune_novel'] = [(0, dune(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['foundation_novel'] = [(0, foundation(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['neuromancer'] = [(0, neuromancer(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['snow_crash'] = [(0, snow_crash(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_three_body_problem'] = [(0, three_body(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_last_supper'] = [(0, last_supper(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['guernica'] = [(0, guernica(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_persistence_of_memory'] = [(0, clock_melt(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['girl_with_a_pearl_earring'] = [(0, pearl(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_birth_of_venus'] = [(0, venus(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['the_thinker_sculpture'] = [(0, thinker(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1850:1900]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_038.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 38 written', len(out))
