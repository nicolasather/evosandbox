"""Lot 24 fix (v46): magnetar and milky_way refined; imports v44 candidate set."""
import json, re, math
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import L
import redo_v44_lot24_fix4 as v44
from redo_v38_lot24_fix2 import poly, spiral
from redo_v36_lot24 import F
D = v44.D
G = v44.G
# magnetar: neutron star with poles, jets along axis, curved dipole field lines
D['magnetar'] = F([C(50, 50, 10, 0.9, 1.4), P('M50 40 L50 6 M50 60 L50 94', 0.7, 1.1), P('M46 10 L50 6 L54 10 M46 90 L50 94 L54 90', 0.6, 1.0)],
    [P('M26 50 Q18 30 36 36', 0.5, 0.9), P('M74 50 Q82 70 64 64', 0.5, 0.9), P('M30 34 Q50 18 70 34 M30 66 Q50 82 70 66', 0.4, 0.8), C(50, 50, 3, 0.9, 1.2)],
    G, [C(18, 20, 2, 0.8, 1.0), C(82, 80, 2, 0.8, 1.0), P('M18 20 L24 26', 0.4, 0.8)], [P('M46 92 L54 92', 0.4, 0.8)])
# milky_way: face-on barred spiral, two arms with dust lanes, bright bulge
D['milky_way'] = F([P(poly(spiral(50, 50, 42, 1.25, 0.2, 18)), 0.8, 1.3), P(poly(spiral(50, 50, 42, 1.25, 0.2 + math.pi, 18)), 0.8, 1.3), E(50, 50, 9, 6, 0.7, 1.2)],
    [C(50, 50, 4, 0.9, 1.3), P('M42 50 L58 50', 0.6, 1.0), P(poly(spiral(50, 50, 24, 1.0, 0.2 + 0.5, 12)), 0.4, 0.8), P('M30 36 Q40 30 46 40', 0.5, 0.9)],
    G, [C(22, 24, 1.4, 0.8, 1.0), C(82, 76, 1.4, 0.8, 1.0), C(80, 24, 1.2, 0.8, 1.0), C(20, 76, 1.2, 0.8, 1.0)], [P('M46 92 L54 92', 0.4, 0.8)])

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
