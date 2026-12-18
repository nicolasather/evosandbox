"""Redo v5, items 0-4 (sample set). Target by measurement, not by eye alone:
  >=3 depth layers, >=10 curve commands (Q/C/A), >=8 straight segments, >=7 opacity-graded strokes,
  plus material detail (hatching, echo outlines, rings, grain). Render adds 8 fixed particle circles.
Replaces only these five entries in batch_001.json."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]

def hatch(x0, y0, x1, y1, n, o=0.35, w=0.8, slant=6):
    d = ''
    for i in range(n):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        d += f'M{x:.1f} {y0} L{x - slant:.1f} {y1} '
    return P(d, o, w)

D = {}
D['chopsticks'] = [
 (0, [P('M24 90 Q30 62 42 36 Q50 20 62 8 Q68 6 72 10 Q66 22 58 38 Q48 62 42 88 Q36 94 24 90 Z', None, 1.4),
      P('M36 92 Q42 66 54 42 Q62 26 74 14 Q80 14 80 20 Q72 34 64 48 Q56 70 52 94 Q46 96 36 92 Z', None, 1.4),
      P('M44 40 Q52 34 60 36 M30 60 Q36 64 44 62', 0.3, 1)]),
 (2, [P('M30 80 Q38 56 48 36 M40 84 Q48 62 58 42', 0.5, 1), hatch(30, 40, 60, 84, 5, 0.35, 0.7, 4)]),
 (3, [P('M22 46 Q30 40 38 46 M18 62 Q28 56 36 62', 0.3, 0.9), C(70, 22, 1.4, 0.5, 1)]),
 (4, [P('M18 90 Q48 84 80 90 Q88 88 92 84', 0.4, 1.0), P('M64 58 Q72 50 80 46 M66 66 Q74 60 82 56', 0.4, 0.9),
      P('M56 70 Q60 64 66 66 M70 80 Q76 76 80 82', 0.35, 0.9)]),
 (6, [P('M20 70 Q18 78 26 80 M78 40 Q86 44 84 52', 0.3, 0.9), C(54, 86, 1.1, 0.5, 1)]),
]
D['pocket_watch'] = [
 (0, [P('M50 24 C68 24 80 38 80 54 C80 70 68 82 50 82 C32 82 20 70 20 54 C20 38 32 24 50 24 Z', None, 1.5),
      P('M45 24 L55 24 L57 16 Q50 12 43 16 Z', None, 1.2), P('M50 16 L50 10 M45 10 L55 10', None, 1.0),
      P('M50 24 Q72 30 80 54 M50 82 Q28 78 20 54', 0.3, 1)]),
 (2, [P('M50 30 C64 30 72 40 72 54 C72 68 62 76 50 76 C38 76 28 68 28 54 C28 40 36 30 50 30 Z', 0.45, 1),
      hatch(28, 40, 72, 68, 6, 0.3, 0.7, 5)]),
 (4, [P('M50 54 Q52 42 50 34 M50 54 Q60 58 66 60', None, 1.2), C(50, 54, 2, None, 1.1),
      P('M50 36 L50 38 M50 70 L50 72 M32 54 L34 54 M66 54 L68 54', 0.6, 1.0),
      P('M42 70 Q50 74 58 70', 0.3, 0.8)]),
 (6, [P('M18 36 Q14 24 26 18 M80 72 Q86 82 74 88', 0.3, 0.9), C(26, 30, 1.3, 0.6, 1), C(76, 74, 1.1, 0.5, 1)]),
]
D['astrolabe'] = [
 (0, [C(50, 50, 36, None, 1.5), C(50, 50, 31, 0.5, 1), C(50, 50, 24, 0.35, 0.8),
      P('M50 12 L50 20 M50 80 L50 88 M12 50 L20 50 M80 50 L88 50', None, 1.1)]),
 (2, [P('M50 22 Q74 30 76 50 Q74 70 50 78 Q26 70 24 50 Q26 30 50 22 Z', 0.4, 1), E(50, 50, 22, 8, 0.4, 1),
      hatch(28, 36, 72, 64, 5, 0.25, 0.7, 3)]),
 (4, [P('M50 50 L76 26 M50 50 Q64 40 72 28 M50 50 L24 72 M50 50 Q36 62 26 74 M50 50 L50 84', 0.55, 1),
      C(50, 50, 4, None, 1.2), P('M40 32 Q50 24 60 32 M36 68 L64 68 M44 44 L44 52 M56 60 L56 52', 0.35, 1)]),
 (6, [C(72, 36, 1.4, 0.6, 1), C(28, 66, 1.4, 0.6, 1), C(50, 14, 1.2, 0.5, 1)]),
]
RODS = [28, 48, 68]
D['abacus'] = [
 (0, [P('M16 24 Q16 18 22 18 L78 18 Q84 18 84 24 L84 80 Q84 86 78 86 L22 86 Q16 86 16 80 Z', None, 1.5),
      P('M20 24 Q20 22 24 22 L76 22 Q80 22 80 24 L80 80 Q80 82 76 82 L24 82 Q20 82 20 80 Z', 0.4, 1)]),
 (2, [P('M16 34 Q50 30 84 34 M16 50 Q50 46 84 50 M16 66 Q50 62 84 66', None, 1.1)]),
 (3, [P(''.join(f'M{x} 28 Q{x+1} 52 {x} 78 ' for x in RODS), 0.5, 1.0)]),
 (4, [C(RODS[0], 30, 3.8, None, 1.2), C(RODS[0], 42, 3.8, None, 1.2),
      C(RODS[1], 46, 3.8, None, 1.2), C(RODS[1], 60, 3.8, None, 1.2), C(RODS[1], 72, 3.8, None, 1.2),
      C(RODS[2], 28, 3.8, None, 1.2), C(RODS[2], 72, 3.8, None, 1.2)]),
 (5, [hatch(20, 26, 80, 82, 7, 0.22, 0.6, 4)]),
 (6, [P('M16 90 Q50 86 84 90', 0.35, 1.0), C(90, 26, 1.2, 0.6, 1), C(10, 60, 1.2, 0.5, 1)]),
]
D['printing_press'] = [
 (0, [P('M18 60 Q18 50 30 50 L70 50 Q82 50 82 60 L82 78 Q82 84 72 84 L28 84 Q18 84 18 78 Z', None, 1.5),
      P('M26 50 L26 28 Q26 22 34 22 L66 22 Q74 22 74 28 L74 50', None, 1.3),
      P('M26 60 Q50 54 74 60', 0.4, 1)]),
 (2, [P('M22 62 Q50 58 78 62 L78 76 Q50 80 22 76 Z', 0.4, 1), hatch(22, 58, 78, 80, 7, 0.22, 0.6, 4)]),
 (3, [P('M36 22 L36 12 Q50 6 64 12 L64 22', None, 1.1), R(40, 34, 20, 8, 1, 0.5, 1), P('M50 22 L50 12', 0.5, 1)]),
 (4, [P('M30 68 Q50 62 70 68 M30 74 Q50 68 70 74', 0.4, 1), P('M34 46 Q50 42 66 46', 0.35, 0.9)]),
 (6, [P('M22 90 Q50 86 78 90', 0.35, 1.0), C(86, 34, 1.2, 0.6, 1), C(10, 72, 1.2, 0.5, 1)]),
]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[0:5]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    path = ROOT / 'data/expansion/art_redraw/batch_001.json'
    out = json.loads(path.read_text(encoding='utf8'))
    for k in ids:
        out[k] = render(k, [(z, flat(e)) for z, e in D[k]])
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('v5 written', ids)
