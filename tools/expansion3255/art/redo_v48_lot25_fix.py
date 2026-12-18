"""Lot 25 (items 1250-1299), v48: rewrites the 11 weak items of v47 that were concentric-circle compositions.
Imports the v47 dictionary and overrides only those 11 keys. Writes candidate_lot25.json."""
import json, re, math
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v36_lot24 import F
from redo_v38_lot24_fix2 import poly, spiral
import redo_v47_lot25 as v47

D = dict(v47.D)
G = v47.G

D['red_supergiant'] = F(
    [P(poly([(18, 52), (24, 30), (40, 18), (62, 16), (78, 28), (84, 50), (76, 72), (58, 84), (34, 82), (20, 70), (18, 52)]), 0.5, 1.3)],
    [P('M32 40 q5 -5 10 0 M50 36 q5 -5 10 0 M60 56 q5 -5 10 0 M30 62 q5 -5 10 0', 0.4, 0.9), P('M44 22 Q52 28 58 22', 0.3, 0.7)],
    G, [C(34, 40, 2.2, 0.9, 1.1), C(68, 40, 1.6, 0.9, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

D['blue_supergiant'] = F(
    [C(42, 54, 5, None, 1.4), E(58, 46, 30, 9, 0.4, 0.9)],
    [P('M42 54 L42 16 M42 54 L42 88 M42 54 L10 54 M42 54 L74 30', 0.6, 1.0), P('M36 52 L40 52 M44 48 L44 54', 0.4, 0.8)],
    G, [C(74, 30, 1.8, 0.9, 1.0), C(16, 84, 1.5, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

D['wolf_rayet_star'] = F(
    [P(poly(spiral(50, 50, 8, 2.2, 0.2, 36)), 0.6, 1.0), C(50, 50, 6, 0.9, 1.4)],
    [P('M50 50 L16 24 M50 50 L84 76', 0.6, 1.0), P('M24 40 Q30 34 36 40', 0.3, 0.7)],
    G, [C(50, 50, 1.8, 0.9, 1.0), C(84, 22, 1.6, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

D['trojan_asteroid'] = F(
    [C(50, 62, 12, None, 1.4), E(50, 62, 38, 12, 0.5, 0.9)],
    [P(poly([(66, 48), (72, 47), (74, 53), (68, 56), (65, 52), (66, 48)]), 0.6, 1.0), P(poly([(66, 70), (72, 68), (74, 74), (68, 76), (66, 70)]), 0.6, 1.0)],
    G, [P('M40 60 L44 56', 0.4, 0.8), C(84, 40, 1.8, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

D['kuiper_belt'] = F(
    [P('M10 70 Q50 40 90 70', 0.5, 0.9), P('M14 82 Q50 54 86 84', 0.4, 0.8)],
    [C(20, 66, 1.6, 0.9, 1.0), C(42, 56, 1.4, 0.9, 1.0), C(64, 60, 1.8, 0.9, 1.0), C(78, 74, 1.4, 0.9, 1.0), C(34, 74, 1.3, 0.9, 1.0)],
    G, [C(14, 22, 4, 0.9, 1.2), P('M14 12 L14 6 M24 22 L30 18', 0.4, 0.8)], [P('M46 92 L54 92', 0.4, 0.8)])

D['scattered_disc'] = F(
    [P('M14 50 Q50 10 86 50', 0.5, 0.9), P('M24 72 Q60 92 80 30', 0.4, 0.8), P('M40 84 Q70 40 92 60', 0.3, 0.6)],
    [C(30, 36, 1.8, 0.9, 1.0), C(70, 60, 1.8, 0.9, 1.0), C(54, 88, 1.6, 0.9, 1.0), C(84, 46, 1.4, 0.9, 1.0)],
    G, [C(22, 68, 3, 0.9, 1.1)], [P('M46 92 L54 92', 0.4, 0.8)])

D['oort_cloud'] = F(
    [C(50, 50, 4, 0.9, 1.4), P('M14 50 Q30 22 50 14 M86 50 Q70 78 50 86', 0.3, 0.6)],
    [C(20, 36, 1.4, 0.9, 1.0), C(78, 30, 1.6, 0.9, 1.0), C(72, 72, 1.2, 0.9, 1.0), C(30, 76, 1.5, 0.9, 1.0), C(60, 14, 1.2, 0.9, 1.0), C(88, 56, 1.3, 0.9, 1.0), C(12, 62, 1.2, 0.9, 1.0), C(46, 90, 1.3, 0.9, 1.0), C(64, 42, 1.0, 0.9, 1.0)],
    G, [C(84, 84, 2, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

D['asteroid_belt'] = F(
    [P('M10 40 Q30 30 50 42 T90 40', 0.5, 0.9), P('M10 62 Q30 72 50 60 T90 62', 0.5, 0.9)],
    [P(poly([(22, 52), (28, 49), (32, 55), (26, 58), (22, 52)]), 0.6, 1.0), P(poly([(60, 48), (66, 46), (68, 51), (62, 54)]), 0.6, 1.0), P(poly([(44, 70), (50, 68), (53, 74), (46, 76)]), 0.6, 1.0), P(poly([(76, 56), (82, 54), (84, 60), (78, 62)]), 0.6, 1.0)],
    G, [C(8, 50, 3, 0.9, 1.2)], [P('M46 92 L54 92', 0.4, 0.8)])

D['sunspot'] = F(
    [P('M14 30 Q50 6 86 30', 0.4, 0.8), P(poly([(40, 50), (46, 44), (56, 46), (60, 54), (52, 58), (44, 56), (40, 50)]), None, 1.4)],
    [P('M36 50 L28 46 M64 50 L72 46 M50 44 L50 36 M50 58 L50 66 M40 56 L34 62 M60 46 L66 40', 0.4, 0.9), P('M10 84 Q18 78 26 84 T42 84 T58 84 T74 84 T90 84', 0.4, 0.8)],
    G, [C(20, 60, 1.5, 0.9, 1.0), C(78, 66, 1.5, 0.9, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

D['heliosphere'] = F(
    [C(30, 50, 6, 0.9, 1.4), P('M36 20 Q80 22 90 50 Q80 78 36 80', 0.6, 1.1)],
    [P('M46 30 Q64 36 66 50 Q64 64 46 70', 0.4, 0.8), P('M30 44 L22 50 L30 56', 0.3, 0.7)],
    G, [C(88, 18, 1.5, 0.8, 1.0)], [P('M92 50 L98 50 M84 10 L70 10', 0.4, 0.8)])

D['solar_flare'] = F(
    [P('M20 84 Q50 66 80 84', 0.5, 1.0), P('M30 56 Q50 40 70 56', 0.4, 0.9)],
    [P('M66 46 Q88 18 76 12 Q70 30 62 46', 0.8, 1.2), P('M30 36 Q18 20 34 14', 0.5, 0.9)],
    G, [C(50, 60, 3, 0.9, 1.1), C(84, 36, 1.6, 0.9, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1250:1300]
    ids = [i['id'] for i in items]
    missing = set(ids) - set(D)
    print('missing', sorted(missing))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k]]) for k in ids if k in D}

    def measure(svg):
        return (len(re.findall(r'\bL', svg)), len(set(re.findall(r'opacity="([^"]+)"', svg))), len(re.findall(r'data-z=', svg)))
    fails = [(k, measure(out[k])) for k in out if not (measure(out[k])[0] >= 10 and measure(out[k])[1] >= 6 and measure(out[k])[2] >= 6)]
    strip = lambda s: re.sub(r'<circle[^>]*r="0\.8"[^>]*/>', '', s)
    seen = {}
    for k in out:
        seen.setdefault(strip(out[k]), []).append(k)
    print('items', len(out), 'threshold fails', fails, 'dups', [v for v in seen.values() if len(v) > 1])
    (ROOT / 'tools/expansion3255/art/candidate_lot25.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('candidate_lot25.json written')
