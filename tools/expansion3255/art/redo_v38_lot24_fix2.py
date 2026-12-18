"""Lot 24 fix pass 2 (v38): redraw the 7 items still failing review (milky_way, andromeda_galaxy, galaxy_formation,
local_group, magnetar, hawking_radiation, event_horizon) with recognisable composition; regenerate candidate."""
import json, re, math
from render import render, P, C, E, R
from redo_batch_015 import flat
from redo_v17_lot10 import ROOT
from redo_v19_lot9 import L
from redo_v36_lot24 import F, D
import redo_v37_lot24_fix  # applies v37 overrides first

def poly(pts):
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)

def spiral(cx, cy, r0, turns, rot, n=14, grow=1.0):
    pts = []
    for i in range(n + 1):
        t = i / n
        a = rot + t * turns * 2 * math.pi
        r = r0 * (0.25 + 0.75 * t) * grow
        pts.append((cx + r * math.cos(a), cy + r * 0.55 * math.sin(a)))
    return pts

D['milky_way'] = F(
    [P(poly(spiral(50, 50, 40, 1.1, 0.2)), 0.8, 1.3), P(poly(spiral(50, 50, 40, 1.1, 0.2 + math.pi)), 0.8, 1.3),
     E(50, 50, 10, 9, 0.6, 1.1)],
    [C(50, 50, 4, 0.9, 1.4), P(poly(spiral(50, 50, 22, 0.8, 1.2, 10)), 0.5, 0.9), P(poly(spiral(50, 50, 22, 0.8, 1.2 + math.pi, 10)), 0.5, 0.9),
     P('M40 46 L46 42 M54 58 L60 54', 0.4, 0.8)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 12, 80, 16, 0.3, 0.6)],
    [C(22, 26, 1.4, 0.8, 1.0), C(80, 72, 1.4, 0.8, 1.0), C(78, 24, 1.2, 0.8, 1.0), C(24, 76, 1.2, 0.8, 1.0)],
    [P('M46 22 L50 18 L54 22', 0.4, 0.8)])
D['andromeda_galaxy'] = F(
    [E(50, 50, 40, 14, 0.5, 1.2), E(50, 50, 28, 8, 0.7, 1.0), P(poly(spiral(50, 50, 40, 0.9, 0.1, 12)), 0.6, 1.0), P(poly(spiral(50, 50, 40, 0.9, 0.1 + math.pi, 12)), 0.6, 1.0)],
    [C(50, 50, 6, 0.9, 1.4), P('M30 52 L70 52', 0.3, 0.6), P('M34 46 L66 46', 0.4, 0.7), E(50, 50, 16, 4, 0.5, 0.9)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 14, 80, 18, 0.3, 0.6)],
    [C(80, 26, 3, 0.8, 1.2), C(22, 72, 2, 0.8, 1.0), P('M76 28 L70 34', 0.4, 0.8)],
    [P('M48 80 L52 76', 0.4, 0.8)])
D['galaxy_formation'] = F(
    [P(poly([(14, 46), (24, 30), (40, 26), (52, 34), (62, 26), (76, 32), (84, 48), (76, 62), (62, 66), (48, 60), (34, 68), (20, 62), (14, 46)]), None, 1.3),
     P('M24 46 Q40 40 56 46 Q70 52 80 46', 0.4, 0.8)],
    [P(poly(spiral(50, 50, 22, 0.9, 0.5, 10)), 0.6, 1.0), C(50, 50, 4, 0.9, 1.2)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(50, 12, 50, 22, 0.4, 0.8), P('M42 18 L50 12 L58 18', 0.5, 0.9), P('M18 18 L30 26 M82 18 L70 26', 0.4, 0.8)],
    [C(28, 60, 2, 0.8, 1.0), C(74, 60, 2, 0.8, 1.0), P('M24 74 L26 72 M70 74 L74 72', 0.4, 0.8)],
    [P('M46 84 L50 80 L54 84', 0.4, 0.8)])
D['local_group'] = F(
    [P(poly(spiral(30, 40, 12, 0.9, 0.3, 10)), 0.7, 1.1), E(68, 36, 9, 5, None, 1.3), P(poly([(56, 66), (62, 60), (70, 62), (76, 70), (72, 78), (64, 76), (56, 66)]), None, 1.2)],
    [C(30, 40, 2, 0.9, 1.0), E(68, 36, 4, 2, 0.6, 1.0), P('M56 70 L62 68 M66 72 L72 74', 0.5, 0.9)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 14, 80, 18, 0.3, 0.6)],
    [P('M38 50 L56 60 M58 40 L62 34', 0.3, 0.7), C(20, 66, 2, 0.8, 1.0), C(86, 60, 2, 0.8, 1.0)],
    [P('M40 22 L46 26', 0.4, 0.8)])
D['magnetar'] = F(
    [C(50, 50, 14, 0.9, 1.4), P('M42 36 L36 14 L50 22 L64 14 L58 36', 0.6, 1.0), P('M50 36 L50 14 M50 64 L50 86', 0.8, 1.2)],
    [P(poly(spiral(50, 50, 26, 0.5, 1.2, 10)), 0.6, 1.0), P(poly(spiral(50, 50, 26, 0.5, 1.2 + math.pi, 10)), 0.6, 1.0), C(50, 50, 3, 0.9, 1.2)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 14, 80, 18, 0.3, 0.6)],
    [P('M44 14 L38 6 M56 14 L62 6', 0.5, 0.9), C(20, 40, 1.5, 0.8, 1.0), C(80, 60, 1.5, 0.8, 1.0)],
    [P('M46 86 L50 92 L54 86', 0.4, 0.8)])
D['hawking_radiation'] = F(
    [C(50, 50, 16, 0.9, 1.4), P(poly([(36, 44), (42, 38), (50, 36), (58, 38), (64, 44)]), 0.5, 0.9)],
    [C(50, 50, 6, 0.9, 1.2), P(poly([(20, 60), (28, 66), (36, 60), (44, 66)]), 0.5, 0.9), P(poly([(66, 22), (74, 28), (82, 22), (90, 28)]), 0.6, 1.0)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 80, 80, 76, 0.3, 0.6)],
    [C(24, 30, 2.2, 0.8, 1.0), C(38, 22, 1.5, 0.8, 1.0), C(78, 66, 2.2, 0.8, 1.0), C(64, 80, 1.5, 0.8, 1.0)],
    [P('M86 40 L92 36', 0.4, 0.8)])
D['event_horizon'] = F(
    [C(50, 50, 16, 0.9, 1.4), P('M20 46 Q50 6 80 46', 0.7, 1.2), P('M20 54 Q50 94 80 54', 0.7, 1.2), P('M14 50 Q50 26 86 50 Q50 74 14 50', 0.4, 0.8)],
    [C(50, 50, 22, 0.5, 0.9), C(50, 50, 4, 0.9, 1.2), P('M30 60 Q50 72 70 60', 0.5, 0.9)],
    [L(12, 90, 88, 90, 0.45, 0.8), L(20, 94, 80, 94, 0.3, 0.6), L(20, 14, 30, 18, 0.3, 0.6), L(72, 14, 80, 18, 0.3, 0.6)],
    [C(16, 28, 2, 0.8, 1.0), C(84, 72, 2, 0.8, 1.0), P('M76 26 L82 32', 0.4, 0.8)],
    [P('M46 84 L50 88', 0.4, 0.8)])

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
