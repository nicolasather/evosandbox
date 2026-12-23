"""Bộ vẽ nét cho kho danh từ (data/art-library.json). Hộp 100x100, chỉ nét, lớp sâu theo z (số lớn = gần người xem).
Mỗi hàm thêm một bộ phận; độ dày và độ đậm cuối cùng do lib/ai-gen/art/system/depth.ts quyết định."""
import math

def f(v): return f"{round(float(v), 1):g}"

class A:
    def __init__(s): s.L = {}
    def raw(s, z, x): s.L.setdefault(z, []).append(x); return s
    def p(s, d, z=0, o=1): return s.raw(z, f'<path d="{d}"' + (f' opacity="{o}"' if o < 1 else '') + '/>')
    def c(s, x, y, r, z=0, o=1): return s.raw(z, f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}"' + (f' opacity="{o}"' if o < 1 else '') + '/>')
    def e(s, x, y, rx, ry, z=0, o=1, rot=0): return s.raw(z, f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}"' + (f' transform="rotate({rot} {f(x)} {f(y)})"' if rot else '') + (f' opacity="{o}"' if o < 1 else '') + '/>')
    def dot(s, x, y, r=1, z=4, o=1): return s.raw(z, f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="currentColor" stroke="none"' + (f' opacity="{o}"' if o < 1 else '') + '/>')
    def ln(s, *q, z=3, o=.55): return s.p('M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in q), z, o)
    def pg(s, *q, z=0, o=1): return s.p('M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in q) + ' Z', z, o)
    def r(s, x, y, w, h, z=0, o=1): return s.p(f'M{f(x)} {f(y)} H{f(x+w)} V{f(y+h)} H{f(x)} Z', z, o)
    def out(s): return ''.join(f'<g data-z="{z}">{"".join(s.L[z])}</g>' for z in sorted(s.L))
    # ---- bộ phận dùng chung
    def ground(s, y=90, a=14, b=86): return s.ln((a, y), (b, y), z=-6, o=.4)
    def box(s, x, y, w, h, d=12, z=0):
        """Hộp phối cảnh: mặt trước + nắp + hông phải."""
        k = d * .7
        return s.r(x, y, w, h, z).p(f'M{f(x)} {f(y)} L{f(x+d)} {f(y-k)} H{f(x+w+d)} L{f(x+w)} {f(y)} M{f(x+w+d)} {f(y-k)} V{f(y+h-k)} L{f(x+w)} {f(y+h)}', z - 2)
    def cyl(s, x, y, rx, h, ry=None, z=0, bot=True):
        """Trụ đứng, tâm nắp (x, y)."""
        ry = ry or rx * .3
        s.p(f'M{f(x-rx)} {f(y)} V{f(y+h)} A{f(rx)} {f(ry)} 0 0 0 {f(x+rx)} {f(y+h)} V{f(y)} A{f(rx)} {f(ry)} 0 0 1 {f(x-rx)} {f(y)} Z', z)
        return s.e(x, y, rx, ry, z + 1)
    def hcyl(s, x, y, ry, w, rx=None, z=0):
        """Trụ nằm, miệng bên trái tại (x, y)."""
        rx = rx or ry * .35
        s.p(f'M{f(x)} {f(y-ry)} H{f(x+w)} A{f(rx)} {f(ry)} 0 0 1 {f(x+w)} {f(y+ry)} H{f(x)} A{f(rx)} {f(ry)} 0 0 0 {f(x)} {f(y-ry)} Z', z)
        return s.e(x, y, rx, ry, z + 2)
    def wheel(s, x, y, R, n=8, z=2, hub=.16):
        s.c(x, y, R, z).c(x, y, R * .84, z, .6).c(x, y, max(1.4, R * hub), z + 1)
        q = ''.join(f'M{f(x+R*hub*math.cos(t))} {f(y+R*hub*math.sin(t))} L{f(x+R*.84*math.cos(t))} {f(y+R*.84*math.sin(t))} ' for t in (2 * math.pi * i / n + .2 for i in range(n)))
        return s.p(q.strip(), z, .8)
    def waves(s, y, a=10, b=90, n=2, gap=5, z=4):
        for i in range(n):
            k = int((b - a) / 10); s.p(f'M{f(a+i*4)} {f(y+i*gap)} ' + ' '.join('q2.5 -3 5 0 t5 0' for _ in range(k - (i > 0))), z, .6)
        return s
    def flame(s, x, y, h, z=3):
        k = h / 30
        s.p(f'M{f(x)} {f(y)} C{f(x-13*k)} {f(y-2*k)} {f(x-12*k)} {f(y-14*k)} {f(x-4*k)} {f(y-20*k)} C{f(x-4*k)} {f(y-14*k)} {f(x)} {f(y-14*k)} {f(x+1*k)} {f(y-30*k)} C{f(x+8*k)} {f(y-22*k)} {f(x+14*k)} {f(y-10*k)} {f(x)} {f(y)} Z', z)
        return s.p(f'M{f(x)} {f(y-2*k)} C{f(x-5*k)} {f(y-5*k)} {f(x-2*k)} {f(y-10*k)} {f(x+1*k)} {f(y-14*k)} C{f(x+5*k)} {f(y-9*k)} {f(x+4*k)} {f(y-4*k)} {f(x)} {f(y-2*k)} Z', z + 1, .6)
    def steam(s, *xs, y=20, h=12, z=2):
        for x in xs: s.p(f'M{f(x)} {f(y)} q-3 {f(-h/4)} 0 {f(-h/2)} t0 {f(-h/2)}', z, .55)
        return s
    def coil(s, x0, x1, y, r, n, z=4):
        """Các vòng dây ôm một lõi nằm ngang."""
        for i in range(n): s.e(x0 + (x1 - x0) * i / max(1, n - 1), y, r * .3, r, z)
        return s
    def person(s, x, y, h, z=2, arm=None):
        """Người đứng, chân tại y."""
        k = h / 40
        s.c(x, y - 35 * k, 4.6 * k, z).p(f'M{f(x-7*k)} {f(y-13*k)} V{f(y-24*k)} Q{f(x-7*k)} {f(y-29*k)} {f(x)} {f(y-29*k)} Q{f(x+7*k)} {f(y-29*k)} {f(x+7*k)} {f(y-24*k)} V{f(y-13*k)} Z', z)
        s.p(f'M{f(x-3.5*k)} {f(y-13*k)} V{f(y)} M{f(x+3.5*k)} {f(y-13*k)} V{f(y)}', z, .9)
        if arm: s.ln((x + 6 * k, y - 25 * k), arm, z=z + 1, o=.9)
        return s
    def tree(s, x, y, h, z=0):
        k = h / 40
        return s.p(f'M{f(x-2*k)} {f(y)} V{f(y-14*k)} M{f(x+2*k)} {f(y)} V{f(y-14*k)}', z).p(f'M{f(x-12*k)} {f(y-16*k)} q{f(-5*k)} {f(-8*k)} {f(3*k)} {f(-12*k)} q{f(2*k)} {f(-11*k)} {f(10*k)} {f(-10*k)} q{f(9*k)} {f(1*k)} {f(10*k)} {f(10*k)} q{f(8*k)} {f(5*k)} {f(1*k)} {f(12*k)} q{f(-12*k)} {f(4*k)} {f(-24*k)} 0 Z', z + 2)
    def stars(s, *q):
        for x, y in q: s.dot(x, y, .8, -8, .6)
        return s

REG = {}
def lib(key, *nouns):
    """@lib('kiln', 'kiln', 'pottery kiln'): đăng ký một thân hình và các danh từ dùng nó."""
    def deco(fn):
        a = A(); fn(a); assert key not in REG, key
        REG[key] = dict(nouns=list(nouns) or [key.replace('_', ' ')], svg=a.out()); return fn
    return deco
