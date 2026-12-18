"""Lot 24 fix (v44): clearer redraw of galaxy_formation, local_group, hawking_radiation. Imports v39 candidate set and overrides these three."""
import json, re, math
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import L
import redo_v39_lot24_fix3 as v39
from redo_v38_lot24_fix2 import poly, spiral
from redo_v36_lot24 import F
D = v39.D
G = [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 16, 30, 20, 0.3, 0.6), L(72, 14, 80, 18, 0.3, 0.6)]
# galaxy formation: gas cloud (cluster of blobs) collapsing inward, arrows, forming disk
D['galaxy_formation'] = F([C(24, 40, 7, None, 1.1), C(74, 34, 6, None, 1.1), C(70, 70, 7, None, 1.1), C(30, 72, 6, None, 1.1), P('M24 40 L44 50 M74 34 L56 46 M70 70 L56 60 M30 72 L44 62', 0.5, 0.9)],
    [E(50, 52, 12, 5, 0.6, 1.1), E(50, 52, 6, 2.5, 0.9, 1.0), P('M42 48 Q50 40 58 48', 0.4, 0.8)],
    G, [C(24, 40, 2, 0.9, 1.0), C(70, 70, 2, 0.9, 1.0), P('M34 40 L38 46', 0.5, 0.9)], [P('M46 92 L54 92', 0.4, 0.8)])
# local group: spiral, elliptical, irregular, with faint links
D['local_group'] = F([P(poly(spiral(24, 40, 16, 1.2, 0.3, 18)), 0.7, 1.2), P(poly(spiral(24, 40, 16, 1.2, 0.3 + math.pi, 18)), 0.5, 1.0), E(68, 32, 10, 6, None, 1.2), E(68, 32, 5, 2.5, 0.6, 1.0), P(poly([(50, 70), (56, 64), (64, 66), (70, 72), (66, 80), (56, 82), (50, 70)]), 0.6, 1.1), P(poly([(80, 60), (84, 66), (80, 74), (76, 68), (80, 60)]), None, 1.0)],
    [C(24, 40, 2, 0.9, 1.0), C(68, 34, 1.5, 0.9, 1.0), P('M50 36 L58 36 M50 46 L60 56', 0.3, 0.7)],
    G, [P('M30 46 L48 58 M76 42 L78 52', 0.3, 0.7), C(20, 70, 2, 0.8, 1.0), C(86, 66, 2, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])
# hawking radiation: black hole with horizon, one particle falling in, one escaping (wavy)
D['hawking_radiation'] = F([C(44, 52, 16, 0.9, 1.4), C(44, 52, 22, 0.4, 0.8), P('M44 36 L44 30 M30 52 L24 52 M58 52 L64 52', 0.4, 0.8)],
    [C(44, 52, 4, 0.9, 1.2), P('M30 60 Q24 66 30 72', 0.5, 0.9), P('M60 44 Q70 38 78 44 Q86 50 80 58', 0.6, 1.0)],
    G, [C(70, 30, 2.5, 0.9, 1.1), C(36, 74, 2, 0.8, 1.0), C(82, 66, 2, 0.8, 1.0), P('M66 26 L76 34', 0.4, 0.8)], [P('M44 92 L52 92', 0.4, 0.8)])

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
