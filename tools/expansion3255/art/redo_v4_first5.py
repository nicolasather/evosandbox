"""Redo v4, items 0-4, to the references: hafted_tool, stone_knife, cordage, wood.
Traits used: curved Q/C outlines, offset echo outlines (depth), parallel hatch lines for shading,
ring/end ellipses for perspective, and aligned grids (abacus beads sit on their rod x-positions)."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]

def hatch(x0, y0, x1, y1, n, o=0.35, w=0.9):
    """parallel diagonal hatch lines inside a box"""
    d = ''
    for i in range(n):
        t = (i + 0.5) / n
        x = x0 + (x1 - x0) * t
        d += f'M{x:.1f} {y0} L{x - 6:.1f} {y1} '
    return P(d, o, w)

D = {}
# 0 chopsticks: two tapered sticks crossing into a holder, echo outline, hatch on the sticks
D['chopsticks'] = [
 (0, [P('M28 88 Q36 58 50 32 Q58 18 68 10 Q70 12 66 16 Q56 34 46 60 Q38 80 36 90 Q32 92 28 88 Z', None, 1.4),
      P('M40 90 Q48 64 60 40 Q68 24 78 12 Q80 16 76 22 Q66 40 56 66 Q50 82 48 92 Q44 94 40 90 Z', None, 1.4)]),
 (2, [P('M32 84 Q40 60 52 38 M44 88 Q52 66 64 44', 0.5, 1), hatch(36, 60, 60, 84, 4, 0.35, 0.8)]),
 (4, [P('M22 90 Q44 84 66 90 Q76 90 88 86', 0.35, 1.0), P('M62 56 Q70 50 76 46 M66 62 Q72 58 78 54', 0.4, 0.9),
      C(54, 66, 1.4, 0.6, 1), C(70, 78, 1.2, 0.5, 1)]),
 (6, [P('M26 60 Q24 66 30 68 M70 44 Q78 48 76 56', 0.3, 0.9)]),
]
# 1 pocket_watch: case with echo ring, crown, hatched rim, hands
D['pocket_watch'] = [
 (0, [P('M50 26 C66 26 76 38 76 54 C76 70 66 80 50 80 C34 80 24 70 24 54 C24 38 34 26 50 26 Z', None, 1.4),
      P('M46 26 L54 26 L55 18 Q50 14 45 18 Z', None, 1.2), P('M50 18 L50 14 M46 14 L54 14', None, 1.0)]),
 (2, [P('M51 30 C64 30 72 40 72 54 C72 68 64 76 51 76 C38 76 30 68 30 54 C30 40 38 30 51 30 Z', 0.45, 1),
      hatch(30, 44, 72, 66, 4, 0.3, 0.8)]),
 (4, [P('M50 54 Q52 42 50 34 M50 54 Q60 58 66 62', None, 1.2), C(50, 54, 2, None, 1.1),
      P('M50 36 L50 38 M50 70 L50 72 M32 54 L34 54 M68 54 L66 54', 0.6, 1.0)]),
 (6, [P('M24 40 Q20 30 30 24 M76 68 Q80 78 70 84', 0.3, 0.9), C(28, 32, 1.4, 0.6, 1), C(72, 76, 1.2, 0.5, 1)]),
]
# 2 astrolabe: rete ring with echo rim, plate, spider-star pointers and hatch
D['astrolabe'] = [
 (0, [C(50, 50, 34, None, 1.4), C(50, 50, 30, 0.5, 1), P('M50 12 L50 20 M50 80 L50 88 M12 50 L20 50 M80 50 L88 50', None, 1.1)]),
 (2, [P('M50 20 Q74 30 74 50 Q74 70 50 80 Q26 70 26 50 Q26 30 50 20 Z', 0.4, 1), E(50, 50, 24, 9, 0.4, 1)]),
 (4, [P('M50 50 L74 26 M50 50 Q62 40 70 30 M50 50 L26 70 M50 50 Q38 60 28 72', 0.55, 1), C(50, 50, 4, None, 1.2),
      P('M40 34 Q50 26 60 34 M38 66 L62 66 M44 44 L44 52 M56 58 L56 50', 0.35, 1)]),
 (6, [C(72, 36, 1.5, 0.6, 1), C(28, 64, 1.5, 0.6, 1), C(50, 14, 1.2, 0.5, 1)]),
]
# 3 abacus: rods at x=28,48,68; beads centred on the rods; frame with echo outline and hatch
RODS = [28, 48, 68]
D['abacus'] = [
 (0, [R(16, 20, 68, 62, 6, None, 1.4), R(20, 24, 60, 54, 3, 0.4, 1)]),
 (2, [P('M16 36 L84 36 M16 52 L84 52 M16 68 L84 68', None, 1.1)]),
 (3, [P(''.join(f'M{x} 26 L{x} 76 ' for x in RODS), 0.5, 1.0)]),
 (4, [C(RODS[0], 32, 3.6, None, 1.2), C(RODS[0], 42, 3.6, None, 1.2),
      C(RODS[1], 46, 3.6, None, 1.2), C(RODS[1], 60, 3.6, None, 1.2),
      C(RODS[2], 30, 3.6, None, 1.2), C(RODS[2], 72, 3.6, None, 1.2)]),
 (5, [hatch(18, 22, 82, 80, 5, 0.25, 0.7)]),
 (6, [P('M16 86 Q50 82 84 86', 0.35, 1.0), C(88, 26, 1.3, 0.6, 1)]),
]
# 4 printing_press: frame with echo, screw, platen, bed and hatch
D['printing_press'] = [
 (0, [P('M20 58 Q20 50 30 50 L70 50 Q80 50 80 58 L80 76 Q80 82 70 82 L30 82 Q20 82 20 76 Z', None, 1.4),
      P('M28 50 L28 30 Q28 24 36 24 L64 24 Q72 24 72 30 L72 50', None, 1.3)]),
 (2, [P('M24 58 Q24 54 32 54 L68 54 Q76 54 76 58 L76 74 Q76 78 68 78 L32 78 Q24 78 24 74 Z', 0.4, 1),
      hatch(20, 52, 80, 82, 6, 0.25, 0.7)]),
 (3, [P('M38 24 L38 14 Q50 8 62 14 L62 24', None, 1.1), R(42, 36, 16, 8, 1, 0.5, 1), P('M50 24 L50 14', 0.5, 1)]),
 (4, [P('M32 66 Q50 60 68 66 M32 72 Q50 66 68 72', 0.4, 1)]),
 (6, [P('M24 88 Q50 84 76 88', 0.35, 1.0), C(84, 34, 1.3, 0.6, 1), C(12, 72, 1.3, 0.5, 1)]),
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
    print('first5 redone v4', ids)
