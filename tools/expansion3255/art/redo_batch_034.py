"""Batch 34 (items 1650-1699). Global economics and trade blocs, markets and indices, economic
indicators, economic models and market concepts, labour and social policy, payments and digital money,
trading and financial failures. Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, drop, house, tree
from redo_batch_033 import coin_glyph, paper_bill, bank_build, exchange, gold, cu, microfin

ROOT = Path(__file__).resolve().parents[3]

def ring_flags(cx=50, cy=50, r=24, n=6):
    return [C(cx + r * math.cos(k * 2 * math.pi / n), cy + r * math.sin(k * 2 * math.pi / n), 5, None, 1.2) for k in range(n)]

def barrel(cx=50, cy=50):
    return [E(cx, 36, 16, 6, None, 1.3), P('M34 36 L34 64 M66 36 L66 64', None, 1.3), E(cx, 64, 16, 6, None, 1.3), P('M46 40 L54 40 M46 50 L54 50', 0.4, 1)]

def bars(x0=20, base=80, vals=(30, 44, 26, 52, 38), w=10, o=None):
    out = []
    for i, v in enumerate(vals):
        out.append(R(x0 + i * (w + 4), base - v, w, v, 1, 0.5 if i % 2 else None, 1.1))
    return out

def index_line(cx=50, cy=50):
    return [P('M14 80 L14 20 M14 80 L86 80', None, 1.2), P('M18 70 L32 56 L44 62 L58 40 L72 46 L84 28', None, 1.4)]

def stock_ticker(x=18, y=36, w=64, h=28):
    return [R(x, y, w, h, 2, None, 1.2), P(f'M{x + 6} {y + h - 6} L{x + 20} {y + 12} L{x + 32} {y + 18} L{x + 46} {y + 8} L{x + w - 6} {y + 4}', 0.5, 1.1)]

def ppp(cx=50, cy=50):
    return [C(34, 50, 12, None, 1.2), C(66, 50, 12, None, 1.2), P('M44 50 L56 50 M50 44 L50 56', 0.5, 1)]

def gdp_bars(cx=50, cy=50):
    return bars(18, 80, (20, 34, 48, 62), 12, None)

def hdi(cx=50, cy=50):
    return [P('M20 70 A30 30 0 0 1 80 70', None, 1.3), P('M50 70 L66 48', None, 1.4), C(50, 70, 3, None, 1.2), P('M28 70 L32 68 M72 70 L68 68', 0.5, 1)]

def gini(cx=50, cy=50):
    return [P('M14 80 L86 80 M14 80 L14 20', None, 1.2), P('M14 80 C40 78 60 60 86 20', None, 1.4), P('M14 80 L86 20', 0.4, 1)]

def lorenz(cx=50, cy=50):
    return [P('M14 80 L86 80 M14 80 L14 20', None, 1.2), P('M14 80 C40 76 60 66 86 20', None, 1.4), P('M14 80 L86 20', 0.4, 1)]

def phillips(cx=50, cy=50):
    return [P('M14 80 L14 20 M14 80 L86 80', None, 1.2), P('M22 30 C34 46 46 62 80 72', None, 1.4), C(34, 46, 2, 0.6, 1)]

def laffer(cx=50, cy=50):
    return [P('M14 80 L86 80 M14 80 L14 20', None, 1.2), P('M18 74 C34 40 46 30 50 26 C54 30 66 40 82 74', None, 1.4), P('M50 26 L50 80', 0.4, 1)]

def supply_demand(cx=50, cy=50):
    return [P('M14 80 L14 20 M14 80 L86 80', None, 1.2), P('M20 26 L80 74', None, 1.3), P('M20 74 L80 26', None, 1.3), C(50, 50, 3, None, 1.2)]

def comp_adv(cx=50, cy=50):
    return [R(14, 56, 30, 22, 2, None, 1.2), R(56, 40, 30, 38, 2, None, 1.2), P('M20 66 L36 66 M62 58 L80 58', 0.5, 1)]

def dilemma(cx=50, cy=50):
    return [R(20, 22, 24, 24, 2, None, 1.2), R(56, 22, 24, 24, 2, None, 1.2), R(20, 54, 24, 24, 2, None, 1.2), R(56, 54, 24, 24, 2, None, 1.2), P('M32 34 L68 66 M68 34 L32 66', 0.4, 1)]

def commons(cx=50, cy=50):
    return [E(50, 56, 32, 14, None, 1.2), P('M24 56 L34 46 M40 56 L48 44 M56 56 L64 46 M72 56 L76 48', 0.5, 1), C(50, 36, 3, None, 1.1)]

def public_goods(cx=50, cy=50):
    return [C(50, 50, 20, None, 1.3), P('M50 30 L50 70 M30 50 L70 50', 0.4, 1), P('M14 84 L86 84', 0.4, 1)]

def externality(cx=50, cy=50):
    return [C(36, 50, 10, None, 1.2), C(68, 50, 10, None, 1.2), P('M48 50 C52 40 58 60 62 50', 0.5, 1), P('M14 84 L86 84', 0.4, 1)]

def market_fail(cx=50, cy=50):
    return [P('M20 36 L40 36 M46 40 L80 40 M20 56 L56 56 M62 60 L80 60', 0.5, 1.1), P('M14 84 L86 84', 0.4, 1), P('M50 22 L56 16 L44 16 Z', None, 1.2)]

def creative_destr(cx=50, cy=50):
    return [P('M20 80 L32 56 L44 70 L56 40 L68 60 L80 26', None, 1.4), P('M14 84 L86 84', 0.4, 1), P('M60 30 L56 40 L66 36', 0.5, 1)]

def scale_econ(cx=50, cy=50):
    return [R(20, 56, 12, 22, 1, None, 1.2), R(40, 46, 12, 32, 1, None, 1.2), R(60, 34, 12, 44, 1, None, 1.2), P('M14 80 L86 80', 0.4, 1)]

def network_eff(cx=50, cy=50):
    pts = [(30, 30), (70, 30), (30, 70), (70, 70), (50, 50)]
    return [C(x, y, 4, None, 1.2) for x, y in pts] + [P(f'M{pts[4][0]} {pts[4][1]} L{x} {y}', 0.4, 1) for x, y in pts[:4]]

def union(cx=50, cy=50):
    return [C(30, 40, 7, None, 1.2), C(50, 34, 7, None, 1.2), C(70, 40, 7, None, 1.2), P('M24 58 L76 58 M30 62 L70 62 M40 68 L60 68', 0.4, 1)]

def clock_work(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M50 50 L50 34 M50 50 L62 56', None, 1.3), C(50, 50, 2, None, 1.1), P('M14 84 L86 84', 0.4, 1)]

def min_wage(cx=50, cy=50):
    return [R(24, 40, 52, 30, 2, None, 1.2), P('M24 40 L76 40', 0.4, 1), P('M36 50 L44 58 L64 44', 0.6, 1.1)]

def safety_net(cx=50, cy=50):
    return [P('M14 40 L86 40', None, 1.2), P('M20 40 C24 60 40 66 50 66 C60 66 76 60 80 40', 0.5, 1), P('M30 40 L30 54 M42 40 L42 62 M58 40 L58 62 M70 40 L70 54', 0.4, 1)]

def welfare(cx=50, cy=50):
    return [R(30, 40, 40, 34, 2, None, 1.2), P('M30 40 L50 26 L70 40', None, 1.2), R(44, 56, 12, 18, 0, 0.5, 1)]

def soc_sec(cx=50, cy=50):
    return [R(24, 30, 52, 44, 2, None, 1.2), C(50, 46, 10, None, 1.2), P('M36 66 L64 66', 0.4, 1)]

def pension(cx=50, cy=50):
    return [R(24, 30, 52, 44, 2, None, 1.2), P('M24 46 L76 46 M24 60 L76 60', 0.4, 1), C(40, 38, 3, 0.6, 1), C(60, 38, 3, 0.6, 1)]

def coop(cx=50, cy=50):
    return [C(36, 40, 8, None, 1.2), C(64, 40, 8, None, 1.2), C(50, 62, 8, None, 1.2), P('M44 44 L56 44 M42 52 L46 56 M58 52 L54 56', 0.4, 1)]

def microcredit(cx=50, cy=50):
    return [C(40, 46, 10, None, 1.2), P('M36 46 L44 46 M40 42 L40 50', 0.6, 1), R(56, 36, 24, 20, 2, 0.5, 1), P('M14 80 L86 80', 0.4, 1)]

def remit(cx=50, cy=50):
    return [R(14, 44, 26, 20, 2, None, 1.2), R(60, 44, 26, 20, 2, None, 1.2), P('M42 54 C48 40 52 66 58 54', None, 1.2), P('M54 52 L58 54 L56 58', 0.6, 1)]

def digital_pay(cx=50, cy=50):
    return [R(30, 22, 40, 56, 5, None, 1.3), R(36, 32, 28, 12, 1, 0.5, 1), C(50, 62, 5, 0.6, 1)]

def mobile_money(cx=50, cy=50):
    return [R(34, 20, 32, 60, 6, None, 1.3), C(50, 66, 4, None, 1.1), R(40, 30, 20, 16, 1, 0.5, 1)]

def contactless(cx=50, cy=50):
    return [R(20, 34, 60, 34, 4, None, 1.3), P('M28 42 L44 42 M28 52 L36 52', 0.5, 1), P('M64 44 A6 6 0 0 1 64 58 M70 40 A12 12 0 0 1 70 62', 0.5, 1)]

def cbdc(cx=50, cy=50):
    return [C(50, 50, 22, None, 1.3), P('M50 36 L50 64 M42 42 L58 42 L58 50 L42 50 L42 58 L58 58', 0.6, 1.1), C(50, 50, 16, 0.4, 1)]

def stablecoin(cx=50, cy=50):
    return [C(50, 50, 20, None, 1.3), P('M40 50 L60 50 M50 40 L50 60', 0.5, 1), C(50, 50, 12, 0.4, 1)]

def algo_trade(cx=50, cy=50):
    return [R(20, 30, 60, 40, 2, None, 1.2), P('M28 60 L38 48 L48 54 L60 40 L72 46', 0.6, 1.1), P('M30 80 L70 80', 0.4, 1)]

def hft(cx=50, cy=50):
    return [P('M14 50 L40 50 M60 50 L86 50', 0.5, 1), P('M40 50 L60 50', None, 1.3), bolt(56, 26, 10, 0.6, 1)]

def futures(cx=50, cy=50):
    return [R(20, 32, 60, 40, 2, None, 1.2), P('M26 64 L40 52 L54 58 L74 40', None, 1.3), P('M26 40 L74 40', 0.3, 0.8)]

def tulip(cx=50, cy=50):
    return [P('M50 52 C38 46 36 30 50 20 C64 30 62 46 50 52 Z', None, 1.4), P('M50 52 L50 80', None, 1.2), P('M50 66 C42 62 40 56 44 52 M50 70 C58 66 60 60 56 56', 0.5, 1)]

def bank_run_glyph(cx=50, cy=50):
    return [R(24, 36, 52, 30, 2, None, 1.2), P('M30 66 L38 74 M46 66 L54 74 M62 66 L70 74', 0.6, 1), C(40, 46, 4, 0.6, 1)]

def debt_spiral(cx=50, cy=50):
    return [P('M50 50 C60 40 70 50 66 60 C62 70 40 70 36 56 C32 40 50 28 62 36', None, 1.4), P('M14 84 L86 84', 0.4, 1)]

D = {}
D['petrodollar_system'] = [(0, barrel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['european_single_market'] = [(0, ring_flags(50, 50, 24, 6)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['euro_currency'] = [(0, coin_glyph(50, 50, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['special_economic_zone'] = [(0, [R(20, 40, 60, 30, 2, None, 1.2), P('M30 40 L30 30 M50 40 L50 30 M70 40 L70 30', 0.5, 1)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['silicon_valley_startup_ecosystem'] = [(0, [R(22, 40, 20, 30, 2, None, 1.2), R(50, 30, 26, 40, 2, None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['venture_capital'] = [(0, [P('M50 20 L70 50 L50 80 L30 50 Z', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['initial_public_offering'] = [(0, [P('M20 70 L46 46 L60 56 L80 26', None, 1.4)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M70 20 L80 26 L74 34', 0.5, 1)])]
D['stock_index'] = [(0, index_line(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dow_jones_industrial_average'] = [(0, stock_ticker(18, 36, 64, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['s_p_500'] = [(0, stock_ticker(18, 36, 64, 28)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nikkei_225'] = [(0, index_line(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ftse_100'] = [(0, index_line(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['purchasing_power_parity'] = [(0, ppp(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gross_domestic_product'] = [(0, gdp_bars(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['human_development_index'] = [(0, hdi(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['gini_coefficient'] = [(0, gini(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['lorenz_curve'] = [(0, lorenz(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['phillips_curve'] = [(0, phillips(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['laffer_curve'] = [(0, laffer(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['supply_and_demand'] = [(0, supply_demand(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['comparative_advantage'] = [(0, comp_adv(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['prisoner_s_dilemma'] = [(0, dilemma(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['tragedy_of_the_commons'] = [(0, commons(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['public_goods'] = [(0, public_goods(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['externality'] = [(0, externality(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['market_failure'] = [(0, market_fail(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['creative_destruction'] = [(0, creative_destr(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['economies_of_scale'] = [(0, scale_econ(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['network_effect'] = [(0, network_eff(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['labor_union'] = [(0, union(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['eight_hour_workday'] = [(0, clock_work(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['minimum_wage'] = [(0, min_wage(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['social_safety_net'] = [(0, safety_net(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['welfare_state'] = [(0, welfare(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['social_security'] = [(0, soc_sec(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['pension_system'] = [(0, pension(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cooperative_movement'] = [(0, coop(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['microcredit'] = [(0, microcredit(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['remittance'] = [(0, remit(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['digital_payment'] = [(0, digital_pay(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mobile_money'] = [(0, mobile_money(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['contactless_payment'] = [(0, contactless(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['central_bank_digital_currency'] = [(0, cbdc(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['stablecoin'] = [(0, stablecoin(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['algorithmic_trading'] = [(0, algo_trade(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['high_frequency_trading'] = [(0, hft(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['commodity_futures'] = [(0, futures(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['tulip_speculation'] = [(0, tulip(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bank_run'] = [(0, bank_run_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['debt_spiral'] = [(0, debt_spiral(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1650:1700]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_034.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 34 written', len(out))
