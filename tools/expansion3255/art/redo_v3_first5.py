"""Redo v3, items 0-4 only, to the hafted_tool standard (curved Q/C paths, 4 depth layers, hatching,
facet lines, graded opacity). Replaces those 5 entries in batch_001.json; other 45 entries untouched."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]
GROUND = (-4, [P('M10 88 C30 86 60 86 90 84', 0.35, 1.1)])

D = {}
D['chopsticks'] = [
 (0, [P('M26 86 Q34 60 50 34 Q58 22 66 12 L72 14 Q64 28 56 42 Q44 66 34 88 Q30 90 26 86 Z', None, 1.3),
      P('M38 88 Q48 62 60 40 Q68 26 76 16 L80 18 Q72 32 64 46 Q54 68 46 88 Q42 90 38 88 Z', None, 1.3)]),
 (3, [P('M34 78 Q44 56 56 36 M48 80 Q58 58 68 40', 0.5, 1.1),
      P('M30 70 Q36 66 40 72 M44 62 Q50 58 54 64', 0.4, 1)]),
 (5, [P('M22 90 Q40 86 60 88 Q74 88 88 86', 0.35, 1.0), P('M62 36 L74 26 M66 42 L78 32', 0.4, 1),
      C(58, 62, 1.4, 0.6, 1), C(68, 74, 1.2, 0.5, 1)]),
 (6, [P('M26 58 Q24 64 30 66 M70 48 Q76 52 74 58', 0.3, 0.9)]),
]
D['pocket_watch'] = [
 (0, [E(50, 52, 27, 27, None, 1.4), P('M45 22 L55 22 L56 16 Q50 12 44 16 Z', None, 1.2), P('M50 25 L50 18', None, 1.0)]),
 (3, [E(50, 52, 21, 21, 0.5, 1), P('M50 52 Q52 42 50 36 M50 52 Q60 56 66 60', None, 1.2),
      P('M31 52 Q33 40 42 34 M69 52 Q67 64 58 70', 0.35, 1)]),
 (5, [P('M50 34 L50 36 M50 68 L50 70 M32 52 L34 52 M66 52 L68 52', 0.6, 1.1), C(50, 52, 2.2, None, 1.1),
      P('M28 40 Q24 30 34 24 M72 64 Q76 74 66 80', 0.3, 1)]),
 (6, [C(34, 26, 1.4, 0.6, 1), C(70, 78, 1.4, 0.6, 1)]),
]
D['astrolabe'] = [
 (0, [C(50, 50, 33, None, 1.4), C(50, 50, 26, 0.6, 1), P('M50 14 L50 22 M50 78 L50 86 M14 50 L22 50 M78 50 L86 50', None, 1.1)]),
 (3, [E(50, 50, 33, 12, 0.4, 1), P('M22 40 Q50 26 78 40 M22 60 Q50 74 78 60', 0.35, 1)]),
 (5, [P('M50 50 L72 30 M50 50 Q60 38 66 26 M50 50 L28 66', 0.5, 1), C(50, 50, 4, None, 1.2),
      P('M40 30 Q50 22 60 30 M36 72 L64 72 M44 36 L44 44 M56 62 L56 56', 0.35, 1)]),
 (6, [C(70, 40, 1.5, 0.6, 1), C(30, 62, 1.5, 0.6, 1), C(50, 16, 1.2, 0.5, 1)]),
]
D['abacus'] = [
 (0, [P('M18 26 Q18 20 24 20 L76 20 Q82 20 82 26 L82 78 Q82 84 76 84 L24 84 Q18 84 18 78 Z', None, 1.4)]),
 (3, [P('M18 36 L82 36 M18 52 L82 52 M18 68 L82 68', None, 1.1), P('M28 20 Q30 52 28 84 M48 20 Q50 52 48 84 M68 20 Q70 52 68 84', 0.45, 1)]),
 (4, [E(40, 28, 4.5, 4, None, 1.2), E(62, 28, 4.5, 4, None, 1.2), E(40, 44, 4.5, 4, None, 1.2),
      E(62, 60, 4.5, 4, None, 1.2), E(40, 76, 4.5, 4, None, 1.2)]),
 (6, [P('M24 74 Q40 70 56 74 M30 42 Q46 40 62 42', 0.35, 1), C(74, 28, 1.3, 0.6, 1), C(76, 74, 1.3, 0.6, 1)]),
]
D['printing_press'] = [
 (0, [P('M22 60 Q22 54 30 54 L70 54 Q78 54 78 60 L78 74 Q78 80 70 80 L30 80 Q22 80 22 74 Z', None, 1.4),
      P('M30 54 L30 34 Q30 28 36 28 L64 28 Q70 28 70 34 L70 54', None, 1.3)]),
 (3, [P('M38 28 L38 18 Q50 12 62 18 L62 28', None, 1.1), R(42, 40, 16, 8, 1, 0.5, 1),
      P('M50 28 L50 18', 0.5, 1)]),
 (4, [P('M30 64 Q50 58 70 64 M30 72 Q50 66 70 72', 0.4, 1), P('M26 86 Q50 82 74 86', 0.35, 1)]),
 (6, [C(82, 36, 1.4, 0.6, 1), C(14, 70, 1.3, 0.5, 1)]),
]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[0:5]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    path = ROOT / 'data/expansion/art_redraw/batch_001.json'
    out = json.loads(path.read_text(encoding='utf8'))
    for k in ids:
        layers = [(z, flat(e)) for z, e in D[k]]
        out[k] = render(k, layers)
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('first5 redone', ids)
