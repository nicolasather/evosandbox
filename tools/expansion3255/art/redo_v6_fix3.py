"""Redo v6: fixes chopsticks (round tapered rods, rounded tips), pocket_watch (crown, dial ticks, hands,
engraved rim), astrolabe (rete rings, rim ticks, pointer). Replaces only these three entries."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]

def rod(x0, y0, x1, y1, wd, o=None, sw=1.3):
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    a = (x0 + nx * wd, y0 + ny * wd); b = (x0 - nx * wd, y0 - ny * wd)
    t = (x1 + nx * wd * 0.4, y1 + ny * wd * 0.4); u = (x1 - nx * wd * 0.4, y1 - ny * wd * 0.4)
    d = (f'M{a[0]:.1f} {a[1]:.1f} L{t[0]:.1f} {t[1]:.1f} Q{x1 + dx/L*1.6:.1f} {y1 + dy/L*1.6:.1f} {u[0]:.1f} {u[1]:.1f} '
         f'L{b[0]:.1f} {b[1]:.1f}')
    return P(d, o, sw)

def ticks(cx, cy, r0, r1, n, o=0.5, w=0.9):
    d = ''
    for i in range(n):
        a = 2 * math.pi * i / n
        d += f'M{cx + r0*math.cos(a):.1f} {cy + r0*math.sin(a):.1f} L{cx + r1*math.cos(a):.1f} {cy + r1*math.sin(a):.1f} '
    return P(d, o, w)

D = {}
D['chopsticks'] = [
 (0, [rod(40, 90, 62, 10, 3.2, None, 1.3), rod(50, 90, 74, 16, 3.2, None, 1.3)]),
 (2, [P('M46 74 L58 30 M56 80 L68 36', 0.5, 0.9), P('M42 60 Q40 66 46 70', 0.4, 0.8)]),
 (3, [P('M30 58 Q34 54 38 58 M60 46 Q64 42 68 46', 0.35, 0.8), rod(30, 90, 36, 60, 0.6, 0.3, 0.8)]),
 (4, [C(64, 22, 1.2, 0.6, 1), C(74, 30, 1.0, 0.5, 1), P('M68 70 Q76 66 82 70', 0.3, 0.9)]),
]
D['pocket_watch'] = [
 (0, [C(50, 52, 28, None, 1.5), C(50, 52, 24, 0.35, 0.8),
      P('M46 24 L54 24 L55 16 Q50 12 45 16 Z', None, 1.2), C(50, 14, 2.5, None, 1.0)]),
 (2, [ticks(50, 52, 19, 22, 12, 0.5, 0.9), P('M48 52 L48 38 M50 52 L62 58', None, 1.3)]),
 (4, [P('M50 52 L50 34 M50 52 L64 52', None, 1.4), C(50, 52, 2, None, 1.1),
      P('M28 52 Q28 36 40 30 M72 52 Q72 68 60 74', 0.35, 0.8)]),
 (6, [P('M24 40 Q20 30 28 24 M76 64 Q80 74 72 80', 0.3, 0.9), C(24, 46, 1.2, 0.6, 1), C(76, 58, 1.1, 0.5, 1)]),
]
D['astrolabe'] = [
 (0, [C(50, 50, 36, None, 1.5), C(50, 50, 32, 0.4, 0.9), ticks(50, 50, 32, 36, 36, 0.6, 0.8)]),
 (2, [C(50, 50, 26, 0.5, 1), C(50, 50, 20, 0.4, 0.9), C(50, 50, 12, 0.35, 0.8)]),
 (4, [P('M50 50 L76 24 M50 50 L26 76', 0.55, 1.1), P('M50 50 L50 14 M50 50 L86 50', 0.4, 0.9),
      C(50, 50, 3, None, 1.2), P('M44 36 Q50 30 56 36 M40 64 Q50 70 60 64', 0.35, 0.9)]),
 (6, [C(72, 36, 1.4, 0.6, 1), C(28, 66, 1.4, 0.6, 1), C(50, 12, 1.2, 0.5, 1)]),
]

if __name__ == '__main__':
    path = ROOT / 'data/expansion/art_redraw/batch_001.json'
    out = json.loads(path.read_text(encoding='utf8'))
    for k in ['chopsticks', 'pocket_watch', 'astrolabe']:
        out[k] = render(k, [(z, flat(e)) for z, e in D[k]])
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('v6 written')
