"""Lot 24 fix pass 3 (v39): denser redraw of galaxy_formation, local_group, hawking_radiation."""
import json, re, math
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import L
from redo_v36_lot24 import F, D
import redo_v38_lot24_fix2 as v38
from redo_v38_lot24_fix2 import poly, spiral

D['galaxy_formation'] = F(
    [P(poly([(12, 50), (20, 34), (36, 26), (50, 30), (64, 24), (80, 32), (88, 50), (80, 66), (64, 72), (50, 66), (36, 74), (20, 66), (12, 50)]), None, 1.3),
     P(poly([(18, 50), (30, 42), (44, 46), (56, 40), (72, 46), (82, 50)]), 0.4, 0.8),
     P(poly([(24, 60), (36, 56), (50, 60), (66, 56), (76, 60)]), 0.4, 0.8)],
    [P(poly(spiral(50, 50, 20, 1.0, 0.5, 14)), 0.6, 1.0), P(poly(spiral(50, 50, 20, 1.0, 0.5 + math.pi, 14)), 0.6, 1.0), C(50, 50, 4, 0.9, 1.2)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(50, 12, 50, 22, 0.4, 0.8), P('M42 18 L50 12 L58 18', 0.5, 0.9), P('M14 18 L24 26 M86 18 L76 26', 0.4, 0.8)],
    [C(28, 60, 2, 0.8, 1.0), C(74, 40, 2, 0.8, 1.0), P('M22 74 L26 72 M70 76 L76 72', 0.4, 0.8), P('M30 30 L36 34 M64 30 L70 36', 0.4, 0.8)],
    [P('M46 84 L50 80 L54 84', 0.4, 0.8)])
D['local_group'] = F(
    [P(poly(spiral(26, 40, 12, 1.0, 0.3, 14)), 0.7, 1.1), P(poly(spiral(26, 40, 12, 1.0, 0.3 + math.pi, 14)), 0.5, 0.9),
     E(66, 34, 10, 5, None, 1.3), E(66, 34, 6, 3, 0.5, 0.9),
     P(poly([(54, 66), (60, 58), (70, 60), (78, 68), (74, 78), (62, 80), (54, 74), (54, 66)]), None, 1.2)],
    [C(26, 40, 2, 0.9, 1.0), E(66, 34, 2, 1.2, 0.6, 1.0), P('M58 70 L64 66 M66 72 L72 74 M60 76 L68 78', 0.5, 0.9)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 14, 80, 18, 0.3, 0.6)],
    [P('M38 46 L54 56 M44 36 L58 40', 0.3, 0.7), C(20, 66, 2, 0.8, 1.0), C(86, 60, 2, 0.8, 1.0), P('M14 56 L20 52 M80 22 L86 26', 0.4, 0.8)],
    [P('M40 22 L46 26', 0.4, 0.8)])
D['hawking_radiation'] = F(
    [C(50, 50, 16, 0.9, 1.4), C(50, 50, 22, 0.4, 0.8), P(poly([(34, 46), (42, 40), (50, 38), (58, 40), (66, 46)]), 0.5, 0.9)],
    [C(50, 50, 6, 0.9, 1.2), P(poly([(20, 62), (26, 68), (32, 62), (38, 68), (44, 62)]), 0.5, 0.9), P(poly([(60, 76), (66, 82), (72, 76), (78, 82), (84, 76)]), 0.5, 0.9)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 16, 80, 20, 0.3, 0.6)],
    [C(84, 26, 2.2, 0.8, 1.0), C(86, 44, 1.6, 0.8, 1.0), P('M74 24 L84 26 M76 42 L86 44', 0.6, 1.0), C(14, 40, 2, 0.8, 1.0), P('M16 36 L26 38', 0.5, 0.9)],
    [P('M46 14 L50 10 L54 14', 0.4, 0.8)])

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1200:1250]
    ids = [i['id'] for i in items]
    out = {k: render(k, [(z, flat(e)) for z, e in D[k]]) for k in ids}
    def measure(svg):
        return (len(re.findall(r'\bL', svg)), len(set(re.findall(r'opacity="([^"]+)"', svg))), len(re.findall(r'data-z=', svg)))
    fails = [(k, measure(out[k])) for k in out if not (measure(out[k])[0] >= 10 and measure(out[k])[1] >= 6 and measure(out[k])[2] >= 6)]
    strip = lambda s: re.sub(r'<circle[^>]*r="0\.8"[^>]*/>', '', s)
    seen = {}
    for k in out: seen.setdefault(strip(out[k]), []).append(k)
    print('items', len(out), 'threshold fails', fails, 'dups', [v for v in seen.values() if len(v) > 1])
    (ROOT / 'tools/expansion3255/art/candidate_lot24.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('candidate_lot24.json updated')
