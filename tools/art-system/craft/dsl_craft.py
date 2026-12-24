"""Bộ vẽ cho nhóm craft (data/expansion/craft_art.json): dsl.py + đường cong mượt, hình đối xứng, hình lồng, bộ phận dùng chung.
Lớp z lớn nằm gần người xem; vật kín nét ở lớp gần tự che nét của lớp xa (craft_depth.ts lo việc cắt)."""
import math, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from dsl import A, f

def pts(q):
    """'10,20 30,40! 5,6' -> [(x, y, góc nhọn?)]"""
    if not isinstance(q, str): return [(p[0], p[1], len(p) > 2 and p[2]) for p in q]
    out = []
    for t in q.split():
        c = t.endswith('!'); x, y = t.rstrip('!').split(','); out.append((float(x), float(y), c))
    return out

def curve(q, close, k=.17):
    """Đường cong Catmull-Rom qua các điểm; điểm có '!' là góc nhọn."""
    q = pts(q); n = len(q); d = f'M{f(q[0][0])} {f(q[0][1])}'
    def tan(i):
        if q[i][2]: return 0, 0
        if not close and i in (0, n - 1): return 0, 0
        a, b = q[(i - 1) % n], q[(i + 1) % n]; return b[0] - a[0], b[1] - a[1]
    for i in range(n if close else n - 1):
        a, b = q[i], q[(i + 1) % n]; ta, tb = tan(i), tan((i + 1) % n)
        if ta == tb == (0, 0): d += f' L{f(b[0])} {f(b[1])}'; continue
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        def lim(t):
            m = math.hypot(*t); s = min(k * 2, .42 * L / m) if m else 0; return t[0] * s, t[1] * s
        ta, tb = lim(ta), lim(tb)
        d += f' C{f(a[0]+ta[0])} {f(a[1]+ta[1])} {f(b[0]-tb[0])} {f(b[1]-tb[1])} {f(b[0])} {f(b[1])}'
    return d + (' Z' if close else '')

class B(A):
    def raw(s, z, x): return s if re.search(r'opacity="0(\.0*)?"', x) else A.raw(s, z, x)
    def s(s, q, z=0, o=1, close=True): return s.p(curve(q, close), z, o)
    def l(s, q, z=3, o=.6): return s.p(curve(q, False), z, o)
    def sym(s, q, z=0, o=1, cx=50):
        """Nửa phải từ trên xuống dưới, tự lật sang trái quanh x = cx."""
        r = pts(q); m = [(2 * cx - x, y, c) for x, y, c in reversed(r) if abs(x - cx) > .05]
        return s.s(r + m, z, o)
    def ml(s, q, z=3, o=.6, cx=50):
        """Nét chi tiết và bản lật của nó."""
        r = pts(q); return s.p(curve(r, False) + ' ' + curve([(2 * cx - x, y, c) for x, y, c in r], False), z, o)
    def many(s, ds, z=3, o=.6): return s.p(' '.join(curve(q, False) for q in ds), z, o)
    def dots(s, q, r=1, z=4, o=1):
        for x, y, _ in pts(q): s.dot(x, y, r, z, o)
        return s
    def rings(s, q, r=3, z=4, o=1):
        for x, y, _ in pts(q): s.c(x, y, r, z, o)
        return s
    def at(s, fn, x, y, k=1, z=0, rot=0, flip=False, **kw):
        """Vẽ hình con (hộp 100x100) với tâm tại (x, y), thu k lần."""
        b = B(); fn(b, **kw)
        t = f'translate({f(x)} {f(y)})' + (f' rotate({f(rot)})' if rot else '') + f' scale({"-" if flip else ""}{round(k, 3):g}' + (f' {round(k, 3):g}' if flip else '') + ') translate(-50 -50)'
        for lz, items in b.L.items(): s.raw(z + lz * .1, f'<g transform="{t}">{"".join(items)}</g>')
        return s
    def rr(s, x, y, w, h, r=3, z=0, o=1):
        r = min(r, w / 2, h / 2)
        return s.p(f'M{f(x+r)} {f(y)} H{f(x+w-r)} Q{f(x+w)} {f(y)} {f(x+w)} {f(y+r)} V{f(y+h-r)} Q{f(x+w)} {f(y+h)} {f(x+w-r)} {f(y+h)} H{f(x+r)} Q{f(x)} {f(y+h)} {f(x)} {f(y+h-r)} V{f(y+r)} Q{f(x)} {f(y)} {f(x+r)} {f(y)} Z', z, o)
    def star(s, x, y, r, z=2, n=5, k=.42, o=1, a=-90):
        return s.pg(*[(x + (r if i % 2 == 0 else r * k) * math.cos(math.radians(a + i * 180 / n)), y + (r if i % 2 == 0 else r * k) * math.sin(math.radians(a + i * 180 / n))) for i in range(2 * n)], z=z, o=o)
    def rays(s, x, y, r0, r1, n=8, z=2, o=.7, a=0, a1=360):
        q = []
        for i in range(n):
            t = math.radians(a + (a1 - a) * i / (n if a1 - a == 360 else max(1, n - 1))); q.append(f'M{f(x+r0*math.cos(t))} {f(y+r0*math.sin(t))} L{f(x+r1*math.cos(t))} {f(y+r1*math.sin(t))}')
        return s.p(' '.join(q), z, o)
    def ball(s, x, y, r, z=2): return s.c(x, y, r, z).p(f'M{f(x-r*.6)} {f(y-r*.15)} Q{f(x-r*.5)} {f(y-r*.6)} {f(x-r*.05)} {f(y-r*.65)}', z + .1, .6)
    def out(s): return ''.join(f'<g data-z="{z:g}">{"".join(s.L[z])}</g>' for z in sorted(s.L))

REG = {}
ERR = []
FNS = {}
def ref(name): return FNS[name]  # dùng lại thân hình đã vẽ trong một hình khác
def it(name, mat='plain'):
    """@it('Wolf', 'fur'): thân hình của đúng một vật phẩm trong craft_art.json."""
    def deco(fn):
        a = B(); assert name not in REG, name
        try: fn(a)
        except Exception as e: ERR.append((name, repr(e))); FNS[name] = fn; return fn
        REG[name] = dict(mat=mat, svg=a.out()); FNS[name] = fn; return fn
    return deco
