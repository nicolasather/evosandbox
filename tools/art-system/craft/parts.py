from dsl_craft import B, curve, pts
from food import *
import math, random
def ingot(b, z=3): b.pg((14, 74), (24, 44), (76, 44), (86, 74), z=z).pg((24, 44), (38, 30), (90, 30), (76, 44), z=z+1).pg((76, 44), (90, 30), (100, 58), (86, 74), z=z-1).pg((32, 52), (68, 52), (73, 66), (27, 66), z=z+1, o=.8)
def crystal(b, x, y, w, h, z=3, r=0):
    """Tinh thể lăng trụ, chân tại (x, y)."""
    c, s = math.cos(math.radians(r)), math.sin(math.radians(r)); P = lambda u, v: (x + u*c - v*s, y + u*s + v*c)
    b.pg(P(-w/2, 0), P(-w/2, -h*.76), P(-w*.1, -h), P(w/2, -h*.72), P(w/2, 0), z=z); b.ln(P(-w/2, -h*.76), P(w*.08, -h*.66), P(w/2, -h*.72), z=z+.2, o=.95).ln(P(w*.08, -h*.66), P(w*.08, 0), z=z+.2, o=.95).ln(P(-w*.1, -h), P(w*.08, -h*.66), z=z+.2, o=.95)
def rock(b, x, y, r, seed=1, z=3, n=9, facets=True):
    R = random.Random(seed); q = [(x + r*(.82 + .3*R.random())*math.cos(i*2*math.pi/n), y + r*.8*(.82 + .3*R.random())*math.sin(i*2*math.pi/n)) for i in range(n)]
    b.pg(*q, z=z)
    if facets: c = (x - r*.15, y - r*.1); b.p(' '.join(f'M{q[i][0]:.1f} {q[i][1]:.1f} L{c[0] + (q[i][0]-c[0])*.28:.1f} {c[1] + (q[i][1]-c[1])*.28:.1f}' for i in sorted({0, 3 % n, 5 % n, 7 % n})) + ' M' + ' L'.join(f'{c[0] + (q[i][0]-c[0])*.28:.1f} {c[1] + (q[i][1]-c[1])*.28:.1f}' for i in sorted({0, 3 % n, 5 % n, 7 % n})) + ' Z', z + .2, .85)
    return b
def drum(b, z=3): b.cyl(50, 22, 28, 62, 8, z).p('M22 42 A28 8 0 0 0 78 42 M22 62 A28 8 0 0 0 78 62', z + 1, .95).c(60, 21, 3, z + 2)
def trefoil(b): b.c(50, 50, 7, 4); [b.p(f'M{50+12*math.cos(a-.52):.1f} {50+12*math.sin(a-.52):.1f} L{50+40*math.cos(a-.52):.1f} {50+40*math.sin(a-.52):.1f} A40 40 0 0 1 {50+40*math.cos(a+.52):.1f} {50+40*math.sin(a+.52):.1f} L{50+12*math.cos(a+.52):.1f} {50+12*math.sin(a+.52):.1f} A12 12 0 0 0 {50+12*math.cos(a-.52):.1f} {50+12*math.sin(a-.52):.1f} Z', 3) for a in (-math.pi/2, math.pi/6, 5*math.pi/6)]
def drop(b): b.s('50,4! 66,34 78,58 72,82 50,94 28,82 22,58 34,34', 3).l('34,62 36,76 46,82', 4, .8)
def heap(a, x0, x1, y, h, z=2): return a.s([(x0, y, 1), (x0+(x1-x0)*.25, y-h*.55), ((x0+x1)/2-3, y-h*.96), ((x0+x1)/2+3, y-h*.96), (x1-(x1-x0)*.25, y-h*.55), (x1, y, 1), ((x0+x1)/2, y+5)], z)
def mol(a, atoms, bonds, z=3):
    """atoms: (x, y, r); bonds: (i, j, số nối)"""
    for i, j, n in bonds:
        (x, y, _), (u, v, _) = atoms[i], atoms[j]; L = math.hypot(u-x, v-y); nx, ny = -(v-y)/L, (u-x)/L
        for k in range(n): d = (k - (n-1)/2) * 6; a.ln((x+nx*d, y+ny*d), (u+nx*d, v+ny*d), z=z-1, o=1)
    for i, (x, y, r) in enumerate(atoms): a.ball(x, y, r, z + i * .01)
    return a
def person_fig(b, x, y, h, z=3): return b.person(x, y, h, z)
def jerry(b): b.s('16,24 26,14 74,14 84,24 84,88 76,96 24,96 16,88', 3).p('M34 14 V6 H66 V14 M28 32 L72 82 M72 32 L28 82', 4).rr(70, 4, 12, 10, 2, 2)
def cloud(b, x=50, y=40, k=1, z=3): return b.s([(x-34*k, y+12*k), (x-38*k, y), (x-26*k, y-10*k), (x-16*k, y-22*k), (x+2*k, y-24*k), (x+14*k, y-12*k), (x+28*k, y-12*k), (x+38*k, y+2*k), (x+30*k, y+13*k)], z)
def truss(b, x0, x1, y0, y1, n, z=2):
    d = ''
    for i in range(n): ya, yb = y0 + (y1-y0)*i/n, y0 + (y1-y0)*(i+1)/n; d += f'M{x0} {ya:.0f} L{x1} {yb:.0f} M{x1} {ya:.0f} L{x0} {yb:.0f} M{x0} {ya:.0f} H{x1} '
    return b.p(d.strip(), z, .95)
def bulk_bag(b): b.s('20,20 30,14 70,14 80,20 86,60 82,92 18,92 14,60', 3).l('22,22 50,28 78,22', 4, .98).p('M24 16 L18 8 L30 12 M76 16 L82 8 L70 12', 2)
def warn(b, k=0): b.pg((50, 10), (92, 84), (8, 84), z=3)
def house(b): pass
