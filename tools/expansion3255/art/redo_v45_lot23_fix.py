"""Lot 23 fix (v45): redraw five weak items (bose_einstein_condensate, fermi_gas, tree_ring_climate_record, paleomagnetism, polar_vortex)."""
import json, re, math
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import L
import redo_v43_lot23 as v43
from redo_v38_lot24_fix2 import poly, spiral
from redo_v36_lot24 import F
D = v43.D
G = v43.G
D['bose_einstein_condensate'] = F([E(50, 50, 22, 12, None, 1.2), E(50, 50, 14, 7, 0.6, 1.0), E(50, 50, 6, 3, 0.9, 1.3)],
    [C(38, 46, 1.2, 0.9, 1.0), C(44, 54, 1.2, 0.9, 1.0), C(56, 48, 1.2, 0.9, 1.0), C(62, 56, 1.2, 0.9, 1.0), C(50, 40, 1.2, 0.9, 1.0), P('M16 80 Q50 94 84 80', 0.5, 0.9)],
    G, [P('M18 30 Q50 14 82 30', 0.4, 0.8), C(20, 22, 2, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])
D['fermi_gas'] = F([P('M16 30 L84 30 M16 46 L84 46 M16 62 L84 62 M16 78 L84 78', 0.3, 0.6), P('M16 30 L16 78 M84 30 L84 78', 0.4, 0.8), P('M16 46 L40 46 M16 62 L40 62 M16 78 L40 78', 0.5, 0.9)],
    [C(22, 38, 2, 0.9, 1.0), C(32, 38, 2, 0.9, 1.0), C(22, 54, 2, 0.9, 1.0), C(32, 54, 2, 0.9, 1.0), C(44, 70, 2, 0.9, 1.0), C(60, 22, 1.5, 0.8, 1.0), P('M50 46 L84 46', 0.7, 1.2)],
    G, [P('M60 36 L84 36', 0.4, 0.8), P('M44 20 L50 26 L56 20', 0.4, 0.8)], [P('M46 92 L54 92', 0.4, 0.8)])
D['tree_ring_climate_record'] = F([P(poly([(50, 30), (60, 34), (66, 46), (64, 60), (56, 70), (44, 68), (36, 58), (36, 44), (42, 34), (50, 30)]), None, 1.2),
    P(poly([(50, 38), (56, 42), (58, 50), (54, 58), (46, 58), (42, 50), (46, 42), (50, 38)]), 0.6, 1.0), P('M50 46 L50 56', 0.4, 0.8)],
    [P('M16 84 L84 84', 0.5, 0.9), P('M20 78 L28 70 L36 74 L44 62 L52 66 L60 56 L68 60 L80 48', 0.7, 1.1), C(50, 46, 1.2, 0.9, 1.0)],
    G, [P('M20 22 L30 28 M70 20 L80 26', 0.4, 0.8), C(84, 30, 1.5, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])
D['paleomagnetism'] = F([R(26, 30, 48, 40, 3, None, 1.3), P('M34 40 L40 50 L60 46 L66 60 M34 58 L48 62', 0.5, 0.9), P('M36 62 L36 56 L40 56 M60 36 L60 30 L64 30', 0.4, 0.8)],
    [P('M46 34 L50 22 L54 34', 0.8, 1.2), C(50, 22, 1.5, 0.9, 1.0), P('M50 36 L50 60', 0.4, 0.8)],
    G, [P('M18 80 L82 80', 0.4, 0.8), P('M30 80 L34 74 M46 80 L50 74 M62 80 L66 74', 0.5, 0.9)], [P('M46 92 L54 92', 0.4, 0.8)])
D['polar_vortex'] = F([P(poly([(10, 50), (18, 30), (30, 20), (50, 16), (70, 20), (82, 30), (90, 50), (82, 70), (70, 80), (50, 84), (30, 80), (18, 70), (10, 50)]), None, 1.2),
    P(poly(spiral(50, 50, 28, 1.1, 0.2, 14)), 0.7, 1.1), C(50, 50, 3, 0.9, 1.2)],
    [P(poly([(24, 60), (36, 56), (46, 64), (60, 56), (72, 62)]), 0.5, 0.9), P('M60 36 L66 42 M34 36 L40 42', 0.4, 0.8)],
    G, [C(20, 38, 2, 0.8, 1.0), C(80, 66, 2, 0.8, 1.0), P('M50 14 L50 8', 0.4, 0.8)], [P('M46 92 L54 92', 0.4, 0.8)])

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1150:1200]
    ids = [i['id'] for i in items]
    out = {k: render(k, [(z, flat(e)) for z, e in D[k]]) for k in ids}
    def measure(svg):
        return (len(re.findall(r'\bL', svg)), len(set(re.findall(r'opacity="([^"]+)"', svg))), len(re.findall(r'data-z=', svg)))
    fails = [(k, measure(out[k])) for k in out if not (measure(out[k])[0] >= 10 and measure(out[k])[1] >= 6 and measure(out[k])[2] >= 6)]
    strip = lambda s: re.sub(r'<circle[^>]*r="0\.8"[^>]*/>', '', s)
    seen = {}
    for k in out: seen.setdefault(strip(out[k]), []).append(k)
    print('items', len(out), 'threshold fails', fails, 'dups', [v for v in seen.values() if len(v) > 1])
    (ROOT / 'tools/expansion3255/art/candidate_lot23.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('candidate_lot23.json updated')
