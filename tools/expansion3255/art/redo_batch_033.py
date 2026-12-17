"""Batch 33 (items 1600-1649). Ancient infrastructure sites, money and banking, financial markets,
economic schools and policy, taxation and credit instruments. Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, drop, house, tree
from redo_batch_032 import aqueduct, terrace, field3, scroll, disc
from redo_batch_023 import graph


ROOT = Path(__file__).resolve().parents[3]

def terraces_inca(cx=50, cy=50):
    return [P('M14 80 L86 80', None, 1.2), P('M18 72 L40 62 L62 72 L82 62', None, 1.3), P('M18 56 L40 46 L62 56 L82 46', 0.5, 1), P('M22 40 L44 30 L66 40', 0.5, 1)]

def lines_glyph(cx=50, cy=50):
    return [P('M14 60 L40 46 L70 62 L86 52', 0.5, 1), P('M30 80 L80 80', 0.4, 1), C(50, 30, 3, 0.6, 1), P('M46 34 L54 34', 0.4, 1)]

def zimbabwe(cx=50, cy=50):
    return [P('M24 84 L24 50 A26 22 0 0 1 76 50 L76 84', None, 1.3), P('M34 84 L34 62 A16 12 0 0 1 66 62 L66 84', 0.5, 1)]

def canal(cx=50, cy=50):
    return [P('M14 50 C30 40 40 60 50 50 C60 40 70 60 86 50', None, 1.3), P('M14 66 C30 56 40 76 50 66 C60 56 70 76 86 66', 0.5, 1)]

def barter(cx=50, cy=50):
    return [R(14, 40, 28, 20, 2, None, 1.2), R(58, 40, 28, 20, 2, None, 1.2), P('M42 50 L58 50 M54 46 L58 50 L54 54', 0.6, 1.1)]

def coin_glyph(cx=50, cy=50, r=18):
    return [C(cx, cy, r, None, 1.4), C(cx, cy, r - 5, 0.5, 1), P(f'M{cx - 6} {cy} L{cx + 6} {cy}', 0.5, 1)]

def coin_stamp(cx=50, cy=50):
    return [C(cx, cy, 18, None, 1.4), P(f'M{cx - 10} {cy - 4} L{cx} {cy + 6} L{cx + 10} {cy - 4}', 0.6, 1), C(cx, cy - 10, 2, 0.6, 1)]

def paper_bill(x=18, y=36, w=64, h=28):
    return [R(x, y, w, h, 2, None, 1.3), C(x + w / 2, y + h / 2, 7, 0.6, 1), P(f'M{x + 6} {y + 6} L{x + 14} {y + 6} M{x + w - 14} {y + h - 6} L{x + w - 6} {y + h - 6}', 0.4, 1)]

def bank_build(cx=50, cy=50):
    return [P('M20 40 L50 22 L80 40 Z', None, 1.3), R(24, 40, 52, 36, 0, None, 1.2), P('M34 40 L34 76 M50 40 L50 76 M66 40 L66 76', 0.4, 1), P('M14 80 L86 80', 0.4, 1)]

def reserve(cx=50, cy=50):
    return [R(20, 40, 60, 30, 2, None, 1.2), R(30, 46, 20, 18, 1, 0.5, 1), P('M58 46 L74 46 M58 56 L74 56 M58 64 L68 64', 0.4, 1)]

def fraction(cx=50, cy=50):
    return [R(20, 44, 60, 24, 2, None, 1.2), R(24, 48, 14, 16, 1, 0.5, 1), R(44, 48, 32, 16, 1, None, 1.1), P('M36 56 L44 56', 0.5, 1)]

def stock_company(cx=50, cy=50):
    return [C(34, 40, 8, None, 1.2), C(66, 40, 8, None, 1.2), C(50, 66, 8, None, 1.2), P('M42 42 L58 42 M40 46 L46 60 M60 46 L54 60', 0.5, 1)]

def exchange(cx=50, cy=50):
    return [P('M14 70 L30 50 L44 60 L60 36 L76 46 L86 28', None, 1.4), P('M14 80 L86 80', 0.4, 1), P('M14 86 L86 86', 0.4, 1)]

def bond_mkt(cx=50, cy=50):
    return [R(22, 30, 56, 40, 2, None, 1.3), P('M30 44 L70 44 M30 54 L70 54 M30 64 L56 64', 0.4, 1), C(64, 64, 4, 0.6, 1)]

def gov_bond(cx=50, cy=50):
    return [R(22, 28, 56, 44, 2, None, 1.3), C(50, 50, 10, 0.6, 1), P('M30 36 L38 36 M62 64 L70 64', 0.4, 1)]

def insurance(cx=50, cy=50):
    return [P('M50 20 L72 30 L72 52 C72 66 60 76 50 80 C40 76 28 66 28 52 L28 30 Z', None, 1.3), P('M42 50 L48 56 L60 42', 0.6, 1.1)]

def actuary(cx=50, cy=50):
    return [R(20, 24, 60, 52, 2, None, 1.2), P('M20 36 L80 36 M20 48 L80 48 M20 60 L80 60 M36 24 L36 76 M56 24 L56 76', 0.3, 0.8)]

def llc(cx=50, cy=50):
    return [R(30, 34, 40, 36, 2, None, 1.3), R(38, 40, 10, 10, 0, 0.5, 1), P('M30 34 L50 22 L70 34', None, 1.2)]

def capitalism(cx=50, cy=50):
    return [R(20, 52, 16, 26, 1, None, 1.2), R(42, 40, 16, 38, 1, None, 1.2), R(64, 28, 16, 50, 1, None, 1.2), P('M14 80 L86 80', 0.4, 1)]

def mercantile(cx=50, cy=50):
    return [P('M14 70 L86 70 L76 84 L24 84 Z', None, 1.3), P('M30 70 L30 40 L40 40 L40 70 M50 70 L50 30 L60 30 L60 70', 0.6, 1.1), P('M20 44 L60 44', 0.4, 1)]

def physio(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.2), P('M28 50 L72 50 M50 28 L50 72', 0.4, 1), P('M28 36 L50 50 L72 36', 0.5, 1)]

def laissez(cx=50, cy=50):
    return [C(50, 50, 16, None, 1.2), P('M14 84 L40 56 M86 84 L60 56', 0.5, 1), C(20, 20, 3, 0.6, 1)]

def keynes(cx=50, cy=50):
    return [P('M14 66 C30 56 40 50 50 40 C60 30 70 28 86 22', None, 1.4), P('M14 84 L86 84', 0.4, 1), P('M14 56 L40 60 L86 52', 0.3, 0.8)]

def monetarist(cx=50, cy=50):
    return [R(20, 40, 60, 28, 2, None, 1.2), P('M30 54 L70 54', 0.5, 1), C(50, 30, 6, None, 1.2), P('M14 80 L86 80', 0.4, 1)]

def austrian(cx=50, cy=50):
    return [P('M14 70 L30 40 L50 56 L70 36 L86 60', None, 1.3), C(30, 40, 2, 0.6, 1), C(70, 36, 2, 0.6, 1), P('M14 84 L86 84', 0.4, 1)]

def marx(cx=50, cy=50):
    return [P('M22 80 L22 50 L36 50 L36 80', None, 1.2), P('M44 80 L44 40 L58 40 L58 80', None, 1.2), P('M66 80 L66 60 L80 60 L80 80', None, 1.2), P('M14 84 L86 84', 0.4, 1)]

def gt_econ(cx=50, cy=50):
    return [R(20, 24, 26, 20, 2, None, 1.2), R(54, 24, 26, 20, 2, None, 1.2), R(20, 56, 26, 20, 2, None, 1.2), R(54, 56, 26, 20, 2, None, 1.2)]

def behavioral(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M40 42 L40 46 M60 42 L60 46 M40 60 C46 66 54 66 60 60', 0.6, 1.1)]

def devecon(cx=50, cy=50):
    return [P('M14 70 L30 60 L46 62 L62 46 L78 40 L86 30', None, 1.3), P('M14 84 L86 84', 0.4, 1), C(74, 56, 3, 0.6, 1)]

def circular(cx=50, cy=50):
    return [P(f'M{50 + 24 * math.cos(a):.1f} {50 + 24 * math.sin(a):.1f} A24 24 0 0 1 {50 + 24 * math.cos(a + 1.9):.1f} {50 + 24 * math.sin(a + 1.9):.1f}', None, 1.4) for a in [0.2, 2.4, 4.6]]

def sharing(cx=50, cy=50):
    return [C(34, 50, 8, None, 1.2), C(66, 50, 8, None, 1.2), P('M42 50 L58 50 M50 44 L50 56', 0.5, 1)]

def platform(cx=50, cy=50):
    return [R(22, 36, 56, 16, 3, None, 1.2), C(30, 66, 5, None, 1.1), C(50, 66, 5, None, 1.1), C(70, 66, 5, None, 1.1), P('M30 52 L30 61 M50 52 L50 61 M70 52 L70 61', 0.5, 1)]

def gig(cx=50, cy=50):
    return [C(50, 36, 8, None, 1.2), P('M42 46 L38 70 L50 60 L62 70 L58 46', None, 1.2), R(30, 74, 40, 6, 1, 0.5, 1)]

def ubi(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3), P('M50 36 L50 64 M42 42 L58 42 L58 50 L42 50 L42 58 L58 58', 0.6, 1.1)]

def prog_tax(cx=50, cy=50):
    return [P('M20 80 L20 70 L40 70 L40 56 L60 56 L60 40 L80 40 L80 24', None, 1.3), P('M14 84 L86 84', 0.4, 1)]

def vat(cx=50, cy=50):
    return [R(22, 30, 56, 40, 3, None, 1.3), P('M32 46 L68 46 M32 56 L56 56', 0.5, 1), C(62, 62, 4, 0.6, 1)]

def carbon_tax(cx=50, cy=50):
    return [P('M30 40 C22 34 30 22 40 26 C46 16 60 22 58 32 C68 32 70 46 60 48 L32 48 C24 48 24 42 30 40 Z', None, 1.3), P('M30 58 L70 58 M30 68 L62 68', 0.5, 1), C(70, 74, 4, 0.6, 1)]

def cap_trade(cx=50, cy=50):
    return [C(36, 50, 14, None, 1.2), C(64, 50, 14, None, 1.2), P('M50 42 L50 58 M46 46 L54 54', 0.5, 1)]

def microfin(cx=50, cy=50):
    return [C(40, 46, 10, None, 1.2), P('M36 46 L44 46 M40 42 L40 50', 0.6, 1), R(56, 42, 24, 20, 2, 0.5, 1), P('M14 80 L86 80', 0.4, 1)]

def cu(cx=50, cy=50):
    return [C(40, 40, 8, None, 1.2), C(56, 40, 8, None, 1.2), C(48, 56, 8, None, 1.2), P('M32 70 L68 70', 0.4, 1)]

def mortgage(cx=50, cy=50):
    return [P('M20 52 L50 26 L80 52 L80 80 L20 80 Z', None, 1.3), R(42, 60, 16, 20, 0, 0.5, 1), P('M14 84 L86 84', 0.4, 1)]

def credit_score(cx=50, cy=50):
    return [P('M20 66 A30 30 0 0 1 80 66', None, 1.3), P('M50 66 L66 46', None, 1.4), C(50, 66, 3, None, 1.2), P('M24 66 L28 64 M76 66 L72 64', 0.5, 1)]

def cds(cx=50, cy=50):
    return [C(30, 40, 8, None, 1.2), C(70, 40, 8, None, 1.2), C(50, 66, 8, None, 1.2), P('M38 40 L62 40 M34 48 L46 60 M66 48 L54 60', 0.5, 1)]

def mbs(cx=50, cy=50):
    return [R(18, 30, 26, 22, 2, None, 1.2), R(56, 30, 26, 22, 2, None, 1.2), R(18, 56, 26, 22, 2, None, 1.2), R(56, 56, 26, 22, 2, None, 1.2), P('M44 41 L56 41 M44 67 L56 67', 0.5, 1)]

def qe(cx=50, cy=50):
    return [P('M14 70 L86 70', 0.4, 1), P('M20 40 L40 40 L40 56 L70 56 M70 56 L86 30', None, 1.3), R(62, 24, 16, 12, 1, 0.5, 1)]

def infl(cx=50, cy=50):
    return [P('M14 60 L86 60', 0.4, 1), P('M14 46 L86 46', 0.3, 1), P('M20 74 C34 64 40 52 52 52 C64 52 66 40 80 34', None, 1.3)]

def gold(cx=50, cy=50):
    return [P('M22 60 L36 44 L64 44 L78 60 L64 76 L36 76 Z', None, 1.3), P('M36 44 L50 60 L64 44 M50 60 L50 76', 0.4, 1)]

def bretton(cx=50, cy=50):
    return [C(36, 50, 12, None, 1.2), C(64, 50, 12, None, 1.2), P('M48 50 L52 50 M40 42 L60 58', 0.3, 0.8), P('M14 84 L86 84', 0.4, 1)]

D = {}
D['petra_water_system'] = [(0, [P('M14 70 L86 70', None, 1.2), P('M20 60 L30 40 L40 60 M46 56 L58 42 L70 56', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['machu_picchu_terraces'] = [(0, terraces_inca(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nazca_lines'] = [(0, lines_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['great_zimbabwe'] = [(0, zimbabwe(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['angkor_hydraulic_system'] = [(0, canal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['grand_canal_of_china'] = [(0, canal(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['barter_economy'] = [(0, barter(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['coinage'] = [(0, coin_glyph(50, 50, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['lydian_electrum_coin'] = [(0, coin_stamp(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['paper_money'] = [(0, paper_bill(18, 36, 64, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['banknote'] = [(0, paper_bill(18, 36, 64, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['central_bank'] = [(0, bank_build(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['fractional_reserve_banking'] = [(0, fraction(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['joint_stock_company'] = [(0, stock_company(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['stock_exchange'] = [(0, exchange(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bond_market'] = [(0, bond_mkt(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['government_bond'] = [(0, gov_bond(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['insurance_contract'] = [(0, insurance(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['actuarial_table'] = [(0, actuary(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['limited_liability_corporation'] = [(0, llc(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['industrial_capitalism'] = [(0, capitalism(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mercantilism'] = [(0, mercantile(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['physiocracy'] = [(0, physio(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['laissez_faire_economics'] = [(0, laissez(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['keynesian_economics'] = [(0, keynes(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['monetarism'] = [(0, monetarist(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['austrian_school_of_economics'] = [(0, austrian(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['marxian_economics'] = [(0, marx(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['game_theory_in_economics'] = [(0, gt_econ(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['behavioral_economics'] = [(0, behavioral(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['development_economics'] = [(0, devecon(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['circular_economy'] = [(0, circular(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['sharing_economy'] = [(0, sharing(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['platform_economy'] = [(0, platform(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gig_economy'] = [(0, gig(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['universal_basic_income'] = [(0, ubi(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['progressive_taxation'] = [(0, prog_tax(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['value_added_tax'] = [(0, vat(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['carbon_tax'] = [(0, carbon_tax(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cap_and_trade_system'] = [(0, cap_trade(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['microfinance'] = [(0, microfin(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['credit_union'] = [(0, cu(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mortgage'] = [(0, mortgage(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['credit_score'] = [(0, credit_score(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['credit_default_swap'] = [(0, cds(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mortgage_backed_security'] = [(0, mbs(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['quantitative_easing'] = [(0, qe(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['inflation_targeting'] = [(0, infl(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gold_standard'] = [(0, gold(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bretton_woods_system'] = [(0, bretton(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1600:1650]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_033.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 33 written', len(out))
