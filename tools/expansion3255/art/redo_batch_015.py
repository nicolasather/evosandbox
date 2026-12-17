"""Batch 15 (items 700-749). Epidemiology (line glyphs, no gore), financial crises (charts),
famines and disasters (landscape / symbol glyphs). Each item has its own layered drawing."""
import json
from pathlib import Path
from render import render, P, C, E, R

ROOT = Path(__file__).resolve().parents[3]

def curve(x0, y0, x1, y1, bend=20):
    return P(f'M{x0} {y0} C{x0 + bend} {y0} {x1 - bend} {y1} {x1} {y1}', None, 1.6)

def chart(x0=16, y0=80, w=68, h=50, n=6, seed=0):
    """Rising/falling bar chart with axes, bar heights from a fixed pattern."""
    hs = [0.3, 0.55, 0.42, 0.8, 0.35, 0.65, 0.9, 0.5][seed:seed + n]
    bars = []
    for i, f in enumerate(hs):
        bx = x0 + 4 + i * (w - 8) / n
        bars.append(R(round(bx, 1), round(y0 - h * f, 1), round((w - 8) / n - 3, 1), round(h * f, 1), 0, 0.5, 1))
    return [P(f'M{x0} {y0 - h} L{x0} {y0} L{x0 + w} {y0}', None, 1.2)] + bars

def virus(cx=50, cy=50, r=18):
    spikes = [P(f'M{cx + dx * r:.0f} {cy + dy * r:.0f} L{cx + dx * (r + 9):.0f} {cy + dy * (r + 9):.0f}', 0.7, 1.4)
              for dx, dy in [(0, -1), (0.7, -0.7), (1, 0), (0.7, 0.7), (0, 1), (-0.7, 0.7), (-1, 0), (-0.7, -0.7)]]
    return [C(cx, cy, r, None, 1.6), C(cx, cy, 5, 0.6, 1.2)] + spikes

def cross(cx, cy, s, o=None, w=1.2):
    return P(f'M{cx - s} {cy} L{cx + s} {cy} M{cx} {cy - s} L{cx} {cy + s}', o, w)

def bottle(cx=50, top=24, bottom=82):
    return P(f'M{cx - 6} {top} L{cx - 6} {top + 10} C{cx - 20} {top + 16} {cx - 20} {bottom - 6} {cx - 14} {bottom} L{cx + 14} {bottom} C{cx + 20} {bottom - 6} {cx + 20} {top + 16} {cx + 6} {top + 10} L{cx + 6} {top} Z', None, 1.6)

def wave(y, x0=10, x1=90, amp=6, n=4, o=0.6, w=1.2):
    step = (x1 - x0) / (2 * n)
    d = f'M{x0} {y}'
    for i in range(2 * n):
        d += f' Q{x0 + step * (i + 0.5):.1f} {y - amp if i % 2 == 0 else y + amp} {x0 + step * (i + 1):.1f} {y}'
    return P(d, o, w)

def drop(cx, cy, s=10, o=None, w=1.4):
    return P(f'M{cx} {cy - s} C{cx + s * 0.6} {cy - s * 0.2} {cx + s * 0.7} {cy + s * 0.5} {cx} {cy + s * 0.7} C{cx - s * 0.7} {cy + s * 0.5} {cx - s * 0.6} {cy - s * 0.2} {cx} {cy - s} Z', o, w)

def sun(cx, cy, r, o=None, w=1.4):
    rays = [P(f'M{cx + dx * (r + 4):.0f} {cy + dy * (r + 4):.0f} L{cx + dx * (r + 10):.0f} {cy + dy * (r + 10):.0f}', 0.7, 1.2)
            for dx, dy in [(0, -1), (0.7, -0.7), (1, 0), (0.7, 0.7), (0, 1), (-0.7, 0.7), (-1, 0), (-0.7, -0.7)]]
    return [C(cx, cy, r, o, w)] + rays

def house(x, y, s=18, o=None, w=1.4):
    return P(f'M{x} {y} L{x + s} {y} L{x + s} {y + s} L{x} {y + s} Z M{x} {y} L{x + s / 2} {y - s * 0.6} L{x + s} {y}', o, w)

def tree(x, y, s=14, o=None, w=1.4):
    return [P(f'M{x} {y + s} L{x} {y + s * 1.6}', o, w), C(x, y, s * 0.6, o, w)]

def ground(y=86, x0=10, x1=90):
    return P(f'M{x0} {y} L{x1} {y}', 0.4, 1)

def tent(cx, y, s=20, o=None, w=1.4):
    return P(f'M{cx - s} {y} L{cx} {y - s} L{cx + s} {y} Z M{cx} {y - s} L{cx} {y}', o, w)

def bolt(x, y, s=14, o=None, w=1.6):
    return P(f'M{x} {y} L{x + s * 0.5} {y + s * 0.8} L{x - s * 0.1} {y + s * 0.8} L{x + s * 0.4} {y + s * 1.6}', o, w)

def cloud_shape(cx, cy, s=14, o=None, w=1.4):
    return P(f'M{cx - s} {cy + s * 0.4} C{cx - s * 1.4} {cy - s * 0.4} {cx - s * 0.2} {cy - s * 0.8} {cx} {cy - s * 0.2} C{cx + s * 0.4} {cy - s * 1.0} {cx + s * 1.4} {cy - s * 0.2} {cx + s} {cy + s * 0.4} Z', o, w)

D = {}
# --- Epidemiology (700-719): disease-related, drawn as glyphs/curves ---
D['leprosy'] = [(0, [C(50, 46, 18, None, 1.6), P('M38 40 C44 50 56 50 62 40', 0.5, 1.2)]), (6, [P('M32 66 L68 66', 0.4, 1)]), (2, tree(22, 30, 8, 0.4, 1))]
D['plague_doctor'] = [(0, [C(50, 34, 12, None, 1.6), P('M50 46 L50 56 M40 56 L60 56 M46 56 L36 72 M54 56 L64 72', None, 1.5)]), (4, [P('M40 26 C42 14 58 14 60 26', 0.6, 1.2), P('M44 34 L34 36 L44 40 M56 34 L66 36 L56 40', 0.5, 1)]), (6, [P('M28 84 L72 84', 0.4, 1)])]
D['quarantine_station'] = [(0, [house(30, 50, 26, None, 1.6), P('M22 50 L56 50', None, 1.4)]), (4, [P('M60 40 L60 84 M70 40 L70 84 M60 62 L70 62', 0.5, 1.2)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['lazaretto'] = [(0, [tent(50, 72, 26, None, 1.6)]), (4, [P('M30 40 L70 40', 0.5, 1), cross(50, 30, 6, 0.6, 1.2)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['contact_tracing'] = [(0, [C(30, 36, 6, None, 1.5), C(70, 36, 6, None, 1.5), C(50, 70, 6, None, 1.5)]), (4, [P('M36 40 L64 40 M34 42 L46 64 M66 42 L54 64', 0.6, 1.2)]), (6, [C(50, 52, 2, 0.5, 1)])]
D['vaccination_campaign'] = [(0, [R(38, 30, 24, 46, 6, None, 1.6)]), (4, [P('M38 42 L62 42', 0.5, 1), P('M50 22 L50 30', 0.6, 1.2)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['herd_immunity'] = [(0, [C(26, 50, 5, None, 1.4), C(42, 40, 5, None, 1.4), C(58, 40, 5, None, 1.4), C(74, 50, 5, None, 1.4), C(50, 62, 5, None, 1.4)]), (4, [C(50, 50, 22, 0.35, 1)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['epidemiological_curve'] = [(0, [P('M14 80 L86 80 M14 80 L14 18', None, 1.2)]), (4, [curve(16, 74, 84, 28, 12)]), (6, [P('M28 80 L28 66 M40 80 L40 46 M52 80 L52 34 M64 80 L64 46 M76 80 L76 62', 0.5, 1.1)])]
D['patient_zero_concept'] = [(0, [C(50, 50, 20, None, 1.6)]), (4, [C(50, 50, 6, 0.6, 1.2)]), (6, [P('M50 18 L50 30 M50 70 L50 82 M18 50 L30 50 M70 50 L82 50', 0.5, 1.2)])]
D['pathogen_surveillance'] = [(0, [C(44, 44, 20, None, 1.6), P('M58 58 L80 80', None, 1.8)]), (4, virus(44, 44, 8)), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['wastewater_epidemiology'] = [(0, [P('M30 20 L70 20 L70 40 C70 60 56 68 56 84 L44 84 C44 68 30 60 30 40 Z', None, 1.6)]), (4, [wave(54, 34, 66, 4, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['one_health_surveillance'] = [(0, [house(16, 52, 18, None, 1.4)]), (4, [C(62, 44, 8, None, 1.4), C(78, 60, 7, None, 1.4)]), (6, [P('M14 84 L86 84', 0.4, 1), P('M36 48 L56 48', 0.5, 1)])]
D['pandemic_preparedness'] = [(0, [R(24, 28, 52, 54, 4, None, 1.6)]), (4, [P('M36 44 L64 44 M36 56 L64 56 M36 68 L56 68', 0.5, 1)]), (6, [P('M30 20 L70 20', 0.6, 1.2)])]
D['field_hospital'] = [(0, [tent(50, 72, 28, None, 1.6)]), (4, [cross(50, 40, 8, 0.7, 1.3)]), (6, [P('M14 84 L86 84', 0.4, 1)])]
D['mobile_testing_laboratory'] = [(0, [R(18, 46, 50, 26, 3, None, 1.6), C(36, 78, 6, None, 1.4), C(56, 78, 6, None, 1.4)]), (4, [R(68, 54, 14, 18, 2, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['vaccine_cold_chain'] = [(0, [R(22, 30, 40, 50, 3, None, 1.6)]), (4, [P('M22 50 L62 50 M42 30 L42 50', 0.5, 1)]), (6, [cross(74, 36, 6, 0.6, 1.2), cross(74, 70, 6, 0.6, 1.2)])]
D['public_health_emergency'] = [(0, [P('M50 16 L86 80 L14 80 Z', None, 1.6)]), (4, [P('M50 36 L50 58', None, 1.6), C(50, 68, 2, 0.7, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['international_health_regulations'] = [(0, [C(50, 50, 26, None, 1.4)]), (4, [E(50, 50, 26, 10, 0.6, 1), P('M24 50 L76 50', 0.5, 1)]), (6, [P('M50 24 L50 76', 0.5, 1)])]
# --- Financial crises (718-739): charts and symbols ---
D['great_depression'] = [(0, chart(16, 80, 68, 52, 7, 0)), (4, [P('M18 40 C30 40 40 66 54 66 C66 66 76 56 84 56', None, 1.4)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['long_depression'] = [(0, [P('M14 30 C30 30 40 46 60 60 C70 68 80 70 88 72', None, 1.6)]), (4, [P('M14 60 L86 60', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['panic_of_1873'] = [(0, [P('M14 84 L86 84 M14 84 L14 20', None, 1.2)]), (4, [P('M22 54 L36 54 L36 72 L22 72 Z M44 42 L58 42 L58 72 L44 72 Z M66 62 L80 62 L80 72 L66 72 Z', 0.6, 1.1)]), (6, [P('M14 30 L86 30', 0.4, 1)])]
D['panic_of_1893'] = [(0, [P('M14 84 L86 84 M14 84 L14 20', None, 1.2)]), (4, [P('M22 60 L36 60 L36 72 L22 72 Z M44 40 L58 40 L58 72 L44 72 Z M66 50 L80 50 L80 72 L66 72 Z', 0.6, 1.1)]), (6, [P('M14 30 L86 30', 0.4, 1)])]
D['panic_of_1907'] = [(0, [P('M14 84 L86 84 M14 84 L14 20', None, 1.2)]), (4, [P('M22 44 L36 44 L36 72 L22 72 Z M44 60 L58 60 L58 72 L44 72 Z M66 30 L80 30 L80 72 L66 72 Z', 0.6, 1.1)]), (6, [P('M14 28 L86 28', 0.4, 1)])]
D['wall_street_crash_of_1929'] = [(0, [P('M14 86 L86 86', None, 1.2)]), (4, [P('M18 30 L30 52 L42 40 L54 66 L66 48 L78 74 L86 60', None, 1.6)]), (6, [C(50, 20, 3, 0.7, 1)])]
D['global_financial_crisis_of_2008'] = [(0, [house(22, 48, 20, None, 1.4)]), (4, [P('M56 50 L78 50 M56 62 L78 62 M56 74 L70 74', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['asian_financial_crisis'] = [(0, [P('M14 60 C30 50 40 66 56 56 C66 50 76 60 86 52', None, 1.6)]), (4, [P('M14 76 L86 76', 0.4, 1)]), (6, [P('M30 30 L44 30 L44 40 L30 40 Z M56 30 L70 30 L70 40 L56 40 Z', 0.6, 1.1)])]
D['latin_american_debt_crisis'] = [(0, [R(20, 40, 60, 40, 3, None, 1.6)]), (4, [P('M20 50 L80 50 M20 64 L80 64', 0.4, 1)]), (6, [P('M30 30 L70 30 M50 22 L50 40', 0.6, 1.2)])]
D['dot_com_crash'] = [(0, [P('M14 84 L86 84 M14 84 L14 20', None, 1.2)]), (4, [P('M18 22 L40 40 L58 34 L80 70', None, 1.6)]), (6, [R(62, 22, 18, 12, 2, 0.5, 1)])]
D['oil_crisis_of_1973'] = [(0, [drop(40, 60, 16, None, 1.6)]), (4, [P('M60 40 L80 40 L80 74 L60 74 Z', None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['oil_crisis_of_1979'] = [(0, [drop(40, 60, 16, None, 1.6)]), (4, [P('M60 36 L84 36 L84 74 L60 74 Z', None, 1.3)]), (6, [P('M14 86 L86 86', 0.4, 1), bolt(66, 20, 10, 0.6, 1.1)])]
D['european_sovereign_debt_crisis'] = [(0, [P('M20 70 L40 40 L60 56 L80 24', None, 1.6)]), (4, [cross(72, 48, 6, 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tulip_mania'] = [(0, [P('M50 52 C38 46 36 30 50 20 C64 30 62 46 50 52 Z', None, 1.6), P('M50 52 L50 80', None, 1.4)]), (4, [P('M50 66 C42 62 40 56 44 52 M50 70 C58 66 60 60 56 56', 0.5, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['south_sea_bubble'] = [(0, [P('M16 66 C30 54 46 74 60 64 C70 56 78 64 86 60', None, 1.6), P('M22 74 L78 74', None, 1.2)]), (4, [P('M24 54 L36 46 L60 54 L72 40', 0.5, 1.1)]), (6, [C(64, 24, 4, 0.6, 1)])]
D['mississippi_bubble'] = [(0, [P('M14 76 C30 70 40 80 52 72 C64 64 74 74 86 66', None, 1.6)]), (4, [P('M26 44 L26 62 M40 36 L40 62 M54 42 L54 62 M68 30 L68 62', 0.5, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['hyperinflation_in_weimar_germany'] = [(0, [R(16, 30, 68, 40, 3, None, 1.6)]), (4, [C(50, 50, 12, 0.6, 1.2), P('M40 40 L60 60 M60 40 L40 60', 0.4, 1)]), (6, [P('M24 22 L76 22', 0.4, 1)])]
D['german_hyperinflation_of_1923'] = [(0, [R(18, 30, 64, 40, 3, None, 1.6)]), (4, [C(50, 50, 10, 0.6, 1.2)]), (6, [P('M24 24 L76 24 M24 80 L76 80', 0.4, 1), P('M18 60 L82 40', 0.4, 1)])]
D['zimbabwe_hyperinflation'] = [(0, [R(16, 36, 68, 30, 2, None, 1.6)]), (4, [P('M26 46 L74 46 M26 56 L74 56', 0.5, 1)]), (6, [P('M14 76 C30 66 50 86 86 70', 0.5, 1)])]
D['venezuelan_economic_crisis'] = [(0, [P('M14 84 L86 84 M14 84 L14 20', None, 1.2)]), (4, [P('M18 36 L40 50 L60 66 L82 82', None, 1.6)]), (6, [wave(22, 20, 80, 4, 3, 0.4, 1)])]
D['great_recession'] = [(0, [P('M14 86 L86 86', None, 1.2)]), (4, [P('M18 26 L40 40 L54 46 L86 74', None, 1.6)]), (6, [P('M20 74 L34 74 M46 74 L60 74 M72 74 L86 74', 0.4, 1)])]
D['covid_19_recession'] = [(0, [P('M14 86 L86 86', None, 1.2)]), (4, [P('M18 30 L40 70 L56 40 L86 66', None, 1.6)]), (6, [virus(74, 26, 8)])]
# --- Famines and disasters (740-749) ---
D['dust_bowl'] = [(0, [P('M10 66 L90 66', None, 1.4)]), (4, [C(34, 52, 8, 0.6, 1), C(52, 44, 10, 0.6, 1), C(70, 56, 7, 0.6, 1)]), (6, [P('M14 80 L86 80', 0.4, 1), wave(24, 14, 86, 4, 3, 0.4, 1)])]
D['irish_great_famine'] = [(0, [P('M36 84 L36 56 L64 56 L64 84 Z M30 56 L50 36 L70 56', None, 1.6)]), (4, [P('M28 84 L72 84', 0.4, 1)]), (6, [P('M50 34 L50 22', 0.5, 1.1), C(50, 18, 2, 0.6, 1)])]
D['bengal_famine_of_1943'] = [(0, [C(50, 50, 22, None, 1.4)]), (4, [P('M14 84 L86 84', 0.4, 1)]), (6, [P('M28 58 L72 58', 0.5, 1), P('M32 42 L68 42', 0.4, 1)])]
D['great_chinese_famine'] = [(0, [P('M14 84 L86 84', 0.4, 1), P('M20 84 L20 40 L40 26 L60 40 L60 84', None, 1.4)]), (4, [P('M30 84 L30 62 L48 62 L48 84', 0.5, 1)]), (6, [C(76, 36, 6, 0.6, 1.2)])]
D['ethiopian_famine_of_1983_1985'] = [(0, [P('M14 84 L86 84', 0.4, 1)]), (4, [P('M22 84 L40 60 L58 84 M48 84 L66 58 L84 84', None, 1.4)]), (6, [sun(50, 30, 7, 0.6, 1.2)])]
D['holodomor'] = [(0, [P('M30 84 L30 54 L70 54 L70 84 Z M26 54 L50 30 L74 54', None, 1.6)]), (4, [P('M40 84 L40 68 L60 68 L60 84', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sahel_drought'] = [(0, [sun(50, 40, 12, None, 1.5)]), (4, [P('M14 76 L86 76', 0.4, 1)]), (6, [P('M24 76 L24 66 M40 76 L42 62 M60 76 L60 68', 0.5, 1)])]
D['chernobyl_disaster'] = [(0, [P('M46 84 L46 34 L54 34 L54 84', None, 1.6), P('M40 30 L60 30 L66 24 L34 24 Z', None, 1.4)]), (4, [sun(50, 50, 4, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['fukushima_daiichi_nuclear_disaster'] = [(0, [wave(62, 10, 90, 6, 3, 0.5, 1.2), C(50, 40, 14, None, 1.4)]), (4, [P('M46 40 L54 40 M50 34 L50 46', 0.6, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['bhopal_disaster'] = [(0, [cloud_shape(50, 40, 18, None, 1.5)]), (4, [P('M26 66 C30 74 34 60 38 70 M50 66 C54 74 58 60 62 70', 0.5, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]

def flat(xs):
    r = []
    for x in xs:
        if isinstance(x, list):
            r.extend(flat(x))
        else:
            r.append(x)
    return r


if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[700:750]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_015.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 15 written', len(out))
