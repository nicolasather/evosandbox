"""Lot 22 fix (v42): redraw the weak items from the v41 review (game_theory, linear_algebra, information_theory, cryptography, percolation_theory)."""
import json, re
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import L
from redo_v36_lot24 import F, D
import redo_v41_lot22 as v41
D = v41.D
from redo_v38_lot24_fix2 import poly
G = v41.G
D['game_theory'] = F([R(14, 22, 36, 34, 2, None, 1.3), R(50, 22, 36, 34, 2, None, 1.3), P('M32 39 L68 39 M50 22 L50 56', 0.3, 0.6)],
    [P('M22 30 L28 38 M58 30 L64 38 M22 64 L28 72', 0.5, 0.9), C(32, 40, 4, 0.9, 1.1), C(68, 40, 4, 0.9, 1.1), P('M52 62 L60 70 M60 62 L52 70', 0.5, 0.9)],
    G + [P('M14 66 L50 66 M50 66 L50 80', 0.3, 0.6)], [C(32, 72, 2.5, 0.9, 1.0), C(68, 72, 2.5, 0.9, 1.0)], [P('M36 84 L44 84', 0.4, 0.8)])
D['linear_algebra'] = F([P('M22 30 L36 30 M22 30 L22 44 M36 30 L36 44 M22 44 L36 44 M36 44 L46 56', None, 1.2), P('M54 30 L78 30 M54 30 L54 44 M78 30 L78 44 M54 44 L78 44', None, 1.2), P('M22 60 L36 72 M36 60 L22 72 M54 64 L78 64 M66 56 L66 74', 0.6, 1.0)],
    [C(46, 56, 2, 0.9, 1.0), C(22, 72, 2, 0.9, 1.0), C(78, 64, 2, 0.9, 1.0), P('M40 80 L72 80', 0.4, 0.8)], G, [C(84, 16, 2, 0.8, 1.0)], [P('M46 88 L54 88', 0.4, 0.8)])
D['information_theory'] = F([P('M16 44 L28 44 L28 56 L16 56 Z', None, 1.3), P('M72 44 L84 44 L84 56 L72 56 Z', None, 1.3), P('M32 50 Q40 40 48 50 Q56 60 64 50', 0.6, 1.0), P('M58 46 L64 50 L58 54', 0.5, 0.9), P('M20 30 L30 30 M70 70 L80 70 M20 66 L26 66', 0.4, 0.8)],
    [C(22, 50, 1.5, 0.9, 1.0), C(78, 50, 1.5, 0.9, 1.0), P('M40 62 L56 62', 0.4, 0.8)], G, [C(50, 22, 2, 0.8, 1.0)], [P('M30 84 L70 84', 0.4, 0.8)])
D['cryptography'] = F([R(26, 46, 48, 36, 2, None, 1.3), P('M36 46 L36 34 Q36 20 50 20 Q64 20 64 34 L64 46', None, 1.3), C(50, 62, 4, 0.9, 1.2), P('M50 66 L50 74', 0.6, 1.0)],
    [C(50, 62, 1.5, 0.9, 1.0), P('M34 52 L40 52 M60 52 L66 52 M34 74 L40 74 M60 74 L66 74', 0.4, 0.8)], G, [C(16, 26, 2, 0.8, 1.0), C(84, 84, 2, 0.8, 1.0)], [P('M46 88 L54 88', 0.4, 0.8)])
D['percolation_theory'] = F([R(18, 18, 64, 64, 0, None, 1.2), P('M18 36 L38 36 L38 50 L58 50 L58 68 L82 68', 0.7, 1.1), P('M28 18 L28 36 M68 18 L68 30 L82 30', 0.5, 0.9), C(28, 50, 2.5, 0.9, 1.0), C(46, 60, 2, 0.9, 1.0), C(70, 40, 2, 0.9, 1.0)],
    [P('M24 60 L32 60 M60 26 L76 26', 0.4, 0.8)], G, [C(84, 84, 2, 0.8, 1.0)], [P('M46 90 L54 90', 0.4, 0.8)])

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1100:1150]
    ids = [i['id'] for i in items]
    out = {k: render(k, [(z, flat(e)) for z, e in D[k]]) for k in ids}
    def measure(svg):
        return (len(re.findall(r'\bL', svg)), len(set(re.findall(r'opacity="([^"]+)"', svg))), len(re.findall(r'data-z=', svg)))
    fails = [(k, measure(out[k])) for k in out if not (measure(out[k])[0] >= 10 and measure(out[k])[1] >= 6 and measure(out[k])[2] >= 6)]
    strip = lambda s: re.sub(r'<circle[^>]*r="0\.8"[^>]*/>', '', s)
    seen = {}
    for k in out: seen.setdefault(strip(out[k]), []).append(k)
    print('items', len(out), 'threshold fails', fails, 'dups', [v for v in seen.values() if len(v) > 1])
    (ROOT / 'tools/expansion3255/art/candidate_lot22.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('candidate_lot22.json updated')
