from dsl_craft import B, curve, pts
import math, random
def bowl(a, y=46, r=42, d=36, foot=1, z=2, ry=9, k=0):
    """Bát: thân + miệng bầu dục; đồ ăn vẽ ở lớp z+2 trở lên."""
    x0, x1 = 50 - r, 50 + r
    a.s(f'{x0},{y}! {x0+3},{y+d*.45} {50-r*.55},{y+d*.88} {50-r*.38},{y+d}! {50+r*.38},{y+d}! {50+r*.55},{y+d*.88} {x1-3},{y+d*.45} {x1},{y}!', z)
    if foot: a.s(f'{50-r*.38},{y+d}! {50+r*.38},{y+d}! {50+r*.42},{y+d+6}! {50-r*.42},{y+d+6}!', z - .5)
    a.e(50, y, r, ry, z + 1)
    if k == 1: a.l(f'{x0+3},{y+d*.36} {50},{y+d*.36+8} {x1-3},{y+d*.36}', z + 1.5, .8)
    if k == 2: a.p(' '.join(f'M{x0+8+i*(2*r-16)/8:.0f} {y+16} l3 5 l3 -5' for i in range(8)), z + 1.5, .75)
    return a
def plate(a, y=70, r=46, ry=13, z=0): return a.e(50, y, r, ry, z).e(50, y - 1.5, r * .72, ry * .66, z + .5, .75).p(f'M{50-r} {y+1} Q{50-r+4} {y+ry+5} 50 {y+ry+5} Q{50+r-4} {y+ry+5} {50+r} {y+1}', z - 1)
def chop(a, z=8, x=62, y=8): return a.pg((x, y+34), (x+34, y-4), (x+36, y-2), (x+3, y+36), z=z).pg((x+8, y+38), (x+38, y+3), (x+40, y+5), (x+11, y+40), z=z)
def grains(a, x0, y0, x1, y1, n, z=5, seed=3, l=3, shape=None):
    R = random.Random(seed); d = ''; q = []
    for _ in range(n * 30):
        x, y = R.uniform(x0, x1), R.uniform(y0, y1)
        if shape and not shape(x, y): continue
        if any(math.hypot(x - u, y - v) < l * 1.7 for u, v in q): continue
        q.append((x, y)); t = R.uniform(0, 3.1); d += f'M{x-l/2*math.cos(t):.1f} {y-l/2*math.sin(t):.1f} l{l*math.cos(t):.1f} {l*math.sin(t):.1f} '
        if len(q) >= n: break
    return a.p(d.strip(), z, .9)
def mound(a, x0, x1, y, h, z=4): return a.s(f'{x0},{y} {x0+(x1-x0)*.18},{y-h*.7} {(x0+x1)/2},{y-h} {x1-(x1-x0)*.18},{y-h*.7} {x1},{y} {(x0+x1)/2},{y+5}', z)
def leaf(a, x, y, L, rot, w=.42, z=4, veins=2, o=1):
    """Lá có gân, cuống tại (x, y), dài L, hướng rot độ (0 = sang phải, -90 = lên)."""
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); P = lambda u, v: (x + u*L*c - v*L*s, y + u*L*s + v*L*c)
    q = [P(0, 0) + (1,), P(.3, w*.5), P(.65, w*.42), P(1, 0) + (1,), P(.65, -w*.42), P(.3, -w*.5)]
    a.s(q, z, o); a.ln(P(0, 0), P(.86, 0), z=z+.3, o=.8)
    if veins: a.p(' '.join('M%.1f %.1f L%.1f %.1f M%.1f %.1f L%.1f %.1f' % (*P(t, 0), *P(t+.16, w*.34), *P(t, 0), *P(t+.16, -w*.34)) for t in ([.22, .46, .66] if veins > 2 else [.28, .54])), z + .3, .6)
    return a
def stem(a, q, z=1): return a.l(q, z, 1)
def glass(a, y0=14, y1=90, w0=28, w1=20, fill=26, z=2):
    a.s(f'{50-w0},{y0}! {50+w0},{y0}! {50+w1},{y1}! {50-w1},{y1}!', z).e(50, y0, w0, 5, z + 1)
    if fill: k = (fill - y0) / (y1 - y0); w = w0 + (w1 - w0) * k; a.e(50, fill, w - 1.5, 4.4, z + 1.2, .9)
    return a
def bottle(a, kind='wine', z=2):
    q = {'wine': '50,4 56,4! 56,26 58,32 68,42 69,54 69,94! 50,94!', 'squat': '50,10 58,10! 58,22 70,32 74,46 72,84 66,92 50,92', 'sauce': '50,6 54,6! 55,22 60,34 66,46 66,94! 50,94!', 'jar': '50,20 70,20! 70,27 76,34 76,88 70,94 50,94', 'milk': '50,8 60,8! 60,24 64,36 70,46 70,90 66,94 50,94', 'round': '50,10 57,10! 57,34 70,42 80,58 76,80 62,92 50,93', 'jug': '50,8 57,8! 57,22 72,34 78,52 78,88 72,94 50,94', 'dropper': '50,28 60,28! 60,34 70,42 70,92! 50,94!'}[kind]
    return a.sym(q, z)
def label(a, x, y, w, h, z=4): return a.r(x, y, w, h, z)
def slice_(b): pass
def flask(a, fill=64, z=2):
    a.sym(f'50,8 58,8! 58,34 84,82 82,92 50,93', z).rr(39, 3, 22, 6, 2, z + 1); w = 8 + (fill - 34) / 48 * 25
    return a.l(f'{50-w:.0f},{fill} 50,{fill+3} {50+w:.0f},{fill}', z + 1, .98)
def cube(b):
    b.pg((50, 10), (90, 26), (90, 72), (50, 92), (10, 72), (10, 26), z=2).p('M10 26 L50 44 L90 26 M50 44 V92', 3, .98).dots('24,46 36,58 22,66 38,74 62,56 76,48 64,72 78,66 50,22 38,28 62,28', 2, 4, .9)
