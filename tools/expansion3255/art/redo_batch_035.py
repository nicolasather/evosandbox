"""Batch 35 (items 1700-1749). Sovereign debt and aid, democratic and legal institutions, treaties,
international organizations, and public-sector institutions. Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, drop, house, tree, tent
from redo_batch_026 import capsule

ROOT = Path(__file__).resolve().parents[3]

def columns(cx=50, base=80, h=44, n=4):
    out = [P(f'M{cx - 24} {base} L{cx + 24} {base}', None, 1.3), P(f'M{cx - 24} {base - h} L{cx + 24} {base - h} L{cx} {base - h - 14} Z', None, 1.3)]
    for i in range(n):
        x = cx - 16 + i * 11
        out.append(P(f'M{x} {base - h} L{x} {base}', 0.5, 1))
    return out

def scales(cx=50, cy=50):
    return [P(f'M{cx} 22 L{cx} 76 M{cx - 26} 34 L{cx + 26} 34', None, 1.3), P(f'M{cx - 26} 34 L{cx - 34} 52 M{cx - 26} 34 L{cx - 18} 52', 0.6, 1), P(f'M{cx + 26} 34 L{cx + 34} 52 M{cx + 26} 34 L{cx + 18} 52', 0.6, 1), P(f'M{cx - 34} 52 A8 6 0 0 0 {cx - 18} 52 M{cx + 18} 52 A8 6 0 0 0 {cx + 34} 52', None, 1.1), P(f'M{cx - 12} 76 L{cx + 12} 76', None, 1.3)]

def ballot(cx=50, cy=50):
    return [R(22, 26, 56, 48, 2, None, 1.3), P('M30 40 L70 40 M30 52 L70 52 M30 64 L58 64', 0.4, 1), R(60, 58, 8, 8, 0, None, 1.1), P('M61 62 L66 66 L70 58', 0.6, 1.1)]

def ballot_box(cx=50, cy=50):
    return [R(26, 46, 48, 30, 2, None, 1.3), P('M36 46 L36 30 L64 30 L64 46', None, 1.2), P('M44 36 L56 36', 0.5, 1)]

def globe(cx=50, cy=50, r=24):
    return [C(cx, cy, r, None, 1.3), E(cx, cy, r, r * 0.4, 0.5, 1), P(f'M{cx} {cy - r} L{cx} {cy + r}', 0.4, 1)]

def dove(cx=50, cy=50):
    return [P('M30 56 C40 40 56 36 66 42 C74 46 78 40 80 34 C74 40 70 36 66 32 C60 26 46 30 40 40 C36 46 32 50 30 56 Z', None, 1.3), P('M30 56 L22 62', None, 1.1)]

def stone_law(cx=50, cy=50):
    return [R(30, 22, 40, 56, 14, None, 1.3), P('M38 34 L62 34 M38 46 L62 46 M38 58 L56 58 M38 70 L62 70', 0.4, 1)]

def parchment(cx=50, cy=50):
    return [P('M22 28 C30 24 70 24 78 28 L78 74 C70 70 30 70 22 74 Z', None, 1.3), P('M30 40 L70 40 M30 50 L70 50 M30 60 L60 60', 0.4, 1)]

def bill_rights(cx=50, cy=50):
    return [R(20, 26, 60, 48, 2, None, 1.3), P('M30 38 L66 38 M30 48 L66 48 M30 58 L56 58', 0.4, 1), C(68, 68, 6, 0.6, 1)]

def constitution(cx=50, cy=50):
    return [R(22, 24, 56, 52, 2, None, 1.3), P('M30 36 L70 36 M30 46 L70 46 M30 56 L70 56 M30 66 L58 66', 0.4, 1), P('M22 24 L30 16 L78 16 L70 24', 0.5, 1)]

def declaration(cx=50, cy=50):
    return [R(20, 30, 60, 42, 2, None, 1.3), P('M28 40 L72 40 M28 50 L72 50 M28 60 L56 60', 0.4, 1), C(64, 64, 6, None, 1.1)]

def rights_man(cx=50, cy=50):
    return [R(20, 26, 60, 48, 2, None, 1.3), C(50, 44, 8, None, 1.2), P('M36 60 L64 60', 0.4, 1)]

def udhr(cx=50, cy=50):
    return [R(18, 24, 64, 52, 2, None, 1.3), C(34, 40, 4, 0.6, 1), C(50, 40, 4, 0.6, 1), C(66, 40, 4, 0.6, 1), P('M30 56 L70 56 M30 66 L58 66', 0.4, 1)]

def geneva(cx=50, cy=50):
    return [R(24, 26, 52, 48, 2, None, 1.3), P('M50 26 L50 74 M24 50 L76 50', 0.4, 1), C(50, 50, 10, 0.6, 1)]

def icj(cx=50, cy=50):
    return [P('M14 70 L86 70', None, 1.3), columns(50, 70, 36, 3)[1], P('M30 70 L30 34 M70 70 L70 34', 0.5, 1)]

def un(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3)] + [P(f'M50 50 L{50 + 24 * math.cos(a):.1f} {50 + 24 * math.sin(a):.1f}', 0.4, 1) for a in [0.6, 2.7, 4.7]]

def leagues(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3), E(50, 50, 24, 9, 0.5, 1), P('M14 50 L86 50', 0.3, 0.8)]

def eu(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3)] + [C(50 + 24 * math.cos(a), 50 + 24 * math.sin(a), 3, None, 1.1) for a in [k * 2 * math.pi / 12 for k in range(12)]]

def au(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3), P('M50 26 L50 74 M26 50 L74 50', 0.4, 1), C(50, 50, 6, 0.6, 1)]

def asean(cx=50, cy=50):
    return [C(36, 46, 12, None, 1.2), C(64, 46, 12, None, 1.2), C(50, 70, 12, None, 1.2), P('M46 56 L42 64 M54 56 L58 64', 0.5, 1)]

def wto(cx=50, cy=50):
    return [P('M14 40 L50 26 L86 40', None, 1.3), P('M24 40 L24 66 M40 40 L40 66 M60 40 L60 66 M76 40 L76 66', 0.5, 1), P('M14 70 L86 70', None, 1.2)]

def who(cx=50, cy=50):
    return [R(40, 26, 20, 48, 2, None, 1.3), R(26, 40, 48, 20, 2, None, 1.3), P('M50 30 L50 70', 0.4, 1)]

def imf(cx=50, cy=50):
    return [P('M20 74 L80 74', None, 1.2), P('M26 74 L26 44 L50 28 L74 44 L74 74', None, 1.3), P('M42 74 L42 56 L58 56 L58 74', 0.5, 1)]

def world_bank(cx=50, cy=50):
    return [P('M20 74 L80 74', None, 1.2), P('M26 74 L26 44 M40 74 L40 44 M60 74 L60 44 M74 74 L74 44', 0.5, 1), P('M20 44 L50 24 L80 44 Z', None, 1.3)]

def nato_glyph(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3), P('M50 26 L50 74 M26 50 L74 50', 0.4, 1), P('M34 34 L66 66 M66 34 L34 66', 0.3, 0.8)]

def red_cross(cx=50, cy=50):
    return [R(20, 20, 60, 60, 4, None, 1.2), P('M50 30 L50 70 M30 50 L70 50', None, 1.8)]

def space_treaty(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M30 50 C40 36 60 36 70 50', 0.5, 1), P('M50 28 L50 72', 0.3, 0.8)]

def npt(cx=50, cy=50):
    return [C(50, 50, 16, None, 1.2), P('M28 50 L72 50 M50 28 L50 72', 0.4, 1), P('M24 74 L76 24', None, 1.4)]

def paris(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.2), P('M50 26 L50 74 M26 50 L74 50', 0.3, 1), P('M50 36 C40 40 40 60 50 64 C60 60 60 40 50 36 Z', 0.6, 1)]

def montreal(cx=50, cy=50):
    return [E(50, 40, 28, 10, None, 1.3), P('M30 40 L30 70 M70 40 L70 70 M30 70 C40 80 60 80 70 70', 0.4, 1), C(50, 40, 4, 0.6, 1)]

def kyoto(cx=50, cy=50):
    return [R(22, 30, 56, 44, 2, None, 1.2), P('M30 44 L70 44 M30 58 L70 58', 0.4, 1), P('M50 30 L50 74', 0.4, 1)]

def bio_div(cx=50, cy=50):
    return [P('M50 26 C30 36 30 66 50 76 C70 66 70 36 50 26 Z', None, 1.3), C(42, 46, 4, 0.6, 1), C(58, 56, 4, 0.6, 1)]

def civil_service(cx=50, cy=50):
    return [R(26, 26, 48, 48, 2, None, 1.3), P('M34 40 L66 40 M34 52 L66 52 M34 64 L56 64', 0.4, 1)]

def library(cx=50, cy=50):
    return [P('M20 74 L80 74 M24 74 L24 44 L50 24 L76 44 L76 74', None, 1.3), P('M34 74 L34 50 M46 74 L46 50 M58 74 L58 50 M70 74 L70 50', 0.4, 1)]

def school_sys(cx=50, cy=50):
    return [P('M22 44 L50 28 L78 44 L50 60 Z', None, 1.3), P('M34 52 L34 66 C40 70 60 70 66 66 L66 52', None, 1.2), P('M78 44 L78 62', 0.5, 1)]

def suffrage(cx=50, cy=50):
    return [C(36, 40, 8, None, 1.2), C(64, 40, 8, None, 1.2), P('M24 66 C24 56 34 54 36 54 M64 66 C64 56 74 54 76 54', 0.5, 1), P('M50 30 L50 58', 0.3, 0.8)]

def secret_ballot(cx=50, cy=50):
    return [R(30, 26, 40, 48, 2, None, 1.3), R(44, 26, 12, 22, 0, 0.6, 1), P('M46 30 L46 44', 0.5, 1)]

def rep_gov(cx=50, cy=50):
    return [C(36, 42, 7, None, 1.2), C(64, 42, 7, None, 1.2), C(50, 64, 7, None, 1.2), P('M42 46 L58 46 M42 56 L46 60 M58 56 L54 60', 0.4, 1)]

def separation(cx=50, cy=50):
    return [R(14, 30, 22, 44, 2, None, 1.2), R(39, 30, 22, 44, 2, None, 1.2), R(64, 30, 22, 44, 2, None, 1.2), P('M14 80 L86 80', 0.4, 1)]

def checks(cx=50, cy=50):
    return [P('M20 50 L80 50', None, 1.2), P('M30 40 L40 50 L30 60', 0.5, 1), P('M70 40 L60 50 L70 60', 0.5, 1), C(50, 50, 6, None, 1.2)]

def federal(cx=50, cy=50):
    return [C(36, 56, 14, None, 1.2), C(64, 56, 14, None, 1.2), C(50, 30, 10, None, 1.2), P('M42 52 L58 52', 0.4, 1)]

def monarchy(cx=50, cy=50):
    return [P('M30 66 L30 44 L38 34 L44 44 L50 26 L56 44 L62 34 L70 44 L70 66 Z', None, 1.3), P('M30 74 L70 74', None, 1.2)]

def republic(cx=50, cy=50):
    return [R(26, 26, 48, 48, 2, None, 1.3), P('M50 26 L50 74 M26 50 L74 50', 0.3, 0.8), C(50, 50, 6, 0.6, 1)]

def parliament(cx=50, cy=50):
    return [P('M20 70 L80 70', None, 1.2), P('M24 70 L24 50 L42 40 L58 40 L76 50 L76 70', None, 1.3), P('M34 70 L34 56 M50 70 L50 56 M66 70 L66 56', 0.4, 1)]

def presidential(cx=50, cy=50):
    return [R(30, 28, 40, 34, 2, None, 1.3), P('M30 36 L70 36', 0.4, 1), P('M30 62 L70 62 M40 62 L40 74 M60 62 L60 74', None, 1.2)]

def ombudsman(cx=50, cy=50):
    return [C(40, 44, 14, None, 1.2), P('M34 44 L46 44 M40 38 L40 50', 0.5, 1), P('M54 62 L70 62 L60 74', None, 1.2)]

def jury(cx=50, cy=50):
    return [C(34, 42, 6, None, 1.2), C(50, 42, 6, None, 1.2), C(66, 42, 6, None, 1.2), R(26, 56, 48, 16, 2, 0.5, 1)]

def habeas(cx=50, cy=50):
    return [R(40, 40, 20, 26, 2, None, 1.3), P('M44 40 L44 30 A6 6 0 0 1 56 30 L56 40', None, 1.2), P('M24 46 L36 46 M64 46 L76 46', 0.4, 1)]

def due_process(cx=50, cy=50):
    return [R(24, 26, 52, 48, 2, None, 1.3), P('M32 40 L68 40 M32 50 L68 50 M32 60 L56 60', 0.4, 1), P('M44 30 L50 26 L56 30', 0.5, 1)]

D = {}
D['sovereign_default'] = [(0, [P('M14 84 L86 84', None, 1.2), P('M22 84 L22 40 L40 50 L58 30 L78 56', None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(78, 26, 2, 0.6, 1)])]
D['austerity_policy'] = [(0, [R(22, 42, 56, 30, 2, None, 1.2), P('M30 52 L70 52', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['marshall_plan'] = [(0, [R(20, 44, 22, 26, 2, None, 1.2), R(48, 36, 22, 34, 2, None, 1.2), R(66, 28, 14, 42, 2, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['new_deal'] = [(0, columns(50, 80, 40, 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['democracy'] = [(0, ballot(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['athenian_democracy'] = [(0, columns(50, 80, 40, 4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['roman_republic'] = [(0, columns(50, 80, 40, 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['senate'] = [(0, columns(50, 80, 36, 4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['magna_carta'] = [(0, parchment(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['english_bill_of_rights'] = [(0, bill_rights(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['united_states_constitution'] = [(0, constitution(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['declaration_of_independence'] = [(0, declaration(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['declaration_of_the_rights_of_man'] = [(0, rights_man(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['universal_declaration_of_human_rights'] = [(0, udhr(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['geneva_conventions'] = [(0, geneva(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['international_court_of_justice'] = [(0, icj(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['united_nations'] = [(0, un(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['league_of_nations'] = [(0, leagues(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['european_union'] = [(0, eu(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['african_union'] = [(0, au(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['asean'] = [(0, asean(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['world_trade_organization'] = [(0, wto(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['world_health_organization'] = [(0, who(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['international_monetary_fund'] = [(0, imf(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['world_bank'] = [(0, world_bank(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nato'] = [(0, nato_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['red_cross'] = [(0, red_cross(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['international_space_treaty'] = [(0, space_treaty(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['non_proliferation_treaty'] = [(0, npt(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['paris_agreement'] = [(0, paris(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['montreal_protocol'] = [(0, montreal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['kyoto_protocol'] = [(0, kyoto(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['convention_on_biological_diversity'] = [(0, bio_div(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['civil_service'] = [(0, civil_service(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['public_library'] = [(0, library(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['public_school_system'] = [(0, school_sys(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['universal_suffrage'] = [(0, suffrage(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['secret_ballot'] = [(0, secret_ballot(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['representative_government'] = [(0, rep_gov(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['separation_of_powers'] = [(0, separation(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['checks_and_balances'] = [(0, checks(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['federalism'] = [(0, federal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['constitutional_monarchy'] = [(0, monarchy(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['republicanism'] = [(0, republic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['parliamentary_system'] = [(0, parliament(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['presidential_system'] = [(0, presidential(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ombudsman'] = [(0, ombudsman(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['jury_trial'] = [(0, jury(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['habeas_corpus'] = [(0, habeas(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['due_process'] = [(0, due_process(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1700:1750]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_035.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 35 written', len(out))
