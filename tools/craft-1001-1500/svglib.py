"""Thư viện vẽ nét 100x100 (stroke currentColor, không fill) cho craft 1001-1500."""
import math
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def P(d): return f'<path d="{d}"/>'
def C(x, y, r): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>'
def E(x, y, rx, ry, rot=0):
    t = f' transform="rotate({f(rot)} {f(x)} {f(y)})"' if rot else ''
    return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}"{t}/>'
def R(x, y, w, h, r=0): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(r)}"/>'
def L(*pts, close=False):
    d = 'M' + ' L'.join(f'{f(a)} {f(b)}' for a, b in pts) + (' Z' if close else '')
    return P(d)
def poly(*pts): return L(*pts, close=True)
def G(z, *items): return f'<g data-z="{z}">' + ''.join(items) + '</g>'
def pol(cx, cy, r, a): return (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
def star(cx, cy, r1, r2, n=5, rot=-90):
    pts = []
    for i in range(2 * n): pts.append(pol(cx, cy, r1 if i % 2 == 0 else r2, rot + i * 180 / n))
    return poly(*pts)
def arc(cx, cy, r, a0, a1):
    x0, y0 = pol(cx, cy, r, a0); x1, y1 = pol(cx, cy, r, a1)
    large = 1 if (a1 - a0) % 360 > 180 else 0
    return P(f'M{f(x0)} {f(y0)} A{f(r)} {f(r)} 0 {large} 1 {f(x1)} {f(y1)}')
def wedge(cx, cy, r0, r1, a0, a1):
    p0 = pol(cx, cy, r0, a0); p1 = pol(cx, cy, r1, a0); p2 = pol(cx, cy, r1, a1); p3 = pol(cx, cy, r0, a1)
    return P(f'M{f(p0[0])} {f(p0[1])} L{f(p1[0])} {f(p1[1])} A{f(r1)} {f(r1)} 0 0 1 {f(p2[0])} {f(p2[1])} L{f(p3[0])} {f(p3[1])} A{f(r0)} {f(r0)} 0 0 0 {f(p0[0])} {f(p0[1])} Z')
def rays(cx, cy, r0, r1, n, rot=0):
    return P(' '.join('M%s %s L%s %s' % (f(pol(cx,cy,r0,rot+i*360/n)[0]), f(pol(cx,cy,r0,rot+i*360/n)[1]), f(pol(cx,cy,r1,rot+i*360/n)[0]), f(pol(cx,cy,r1,rot+i*360/n)[1])) for i in range(n)))
def bust(cx=50, cy=34, r=13, feature=None, body=True):
    """đầu + vai; feature: beard, glasses, hat, hair, bun, mustache, brim"""
    out = [C(cx, cy, r)]
    if body: out.append(P(f'M{f(cx-26)} 92 Q{f(cx-26)} {f(cy+r+8)} {f(cx)} {f(cy+r+8)} Q{f(cx+26)} {f(cy+r+8)} {f(cx+26)} 92'))
    feats = feature or []
    if 'beard' in feats: out.append(P(f'M{f(cx-r)} {f(cy+2)} Q{f(cx-r)} {f(cy+r+12)} {f(cx)} {f(cy+r+13)} Q{f(cx+r)} {f(cy+r+12)} {f(cx+r)} {f(cy+2)}'))
    if 'glasses' in feats: out += [C(cx-5.5, cy-1, 4), C(cx+5.5, cy-1, 4), L((cx-1.5, cy-1), (cx+1.5, cy-1))]
    if 'mustache' in feats: out.append(P(f'M{f(cx-8)} {f(cy+6)} Q{f(cx)} {f(cy+2)} {f(cx+8)} {f(cy+6)}'))
    if 'hat' in feats: out += [P(f'M{f(cx-r-6)} {f(cy-8)} L{f(cx+r+6)} {f(cy-8)}'), P(f'M{f(cx-r+2)} {f(cy-8)} Q{f(cx)} {f(cy-r-14)} {f(cx+r-2)} {f(cy-8)}')]
    if 'hair' in feats: out.append(P(f'M{f(cx-r)} {f(cy+4)} Q{f(cx-r-6)} {f(cy-r-4)} {f(cx)} {f(cy-r-4)} Q{f(cx+r+6)} {f(cy-r-4)} {f(cx+r)} {f(cy+4)}'))
    if 'bun' in feats: out += [C(cx, cy-r-6, 5), P(f'M{f(cx-r)} {f(cy)} Q{f(cx)} {f(cy-r-4)} {f(cx+r)} {f(cy)}')]
    if 'longhair' in feats: out.append(P(f'M{f(cx-r)} {f(cy)} Q{f(cx-r-6)} {f(cy+r+10)} {f(cx-r-2)} {f(cy+r+16)} M{f(cx+r)} {f(cy)} Q{f(cx+r+6)} {f(cy+r+10)} {f(cx+r+2)} {f(cy+r+16)}'))
    if 'crown' in feats: out.append(P(f'M{f(cx-9)} {f(cy-r)} L{f(cx-9)} {f(cy-r-9)} L{f(cx-4.5)} {f(cy-r-4)} L{f(cx)} {f(cy-r-10)} L{f(cx+4.5)} {f(cy-r-4)} L{f(cx+9)} {f(cy-r-9)} L{f(cx+9)} {f(cy-r)} Z'))
    return ''.join(out)
def wave(x0, x1, y, amp=3, n=4):
    w = (x1 - x0) / n; d = f'M{f(x0)} {f(y)}'
    for i in range(n): d += f' q{f(w/4)} {f(-amp)} {f(w/2)} 0 t{f(w/2)} 0'
    return P(d)
def cloud(x, y, s=1):
    return P(f'M{f(x-20*s)} {f(y+8*s)} Q{f(x-28*s)} {f(y+8*s)} {f(x-26*s)} {f(y)} Q{f(x-24*s)} {f(y-8*s)} {f(x-14*s)} {f(y-6*s)} Q{f(x-10*s)} {f(y-18*s)} {f(x+2*s)} {f(y-14*s)} Q{f(x+8*s)} {f(y-24*s)} {f(x+18*s)} {f(y-12*s)} Q{f(x+30*s)} {f(y-10*s)} {f(x+26*s)} {f(y+2*s)} Q{f(x+30*s)} {f(y+8*s)} {f(x+20*s)} {f(y+8*s)} Z')
def sun(x, y, r=9, n=10, r1=None):
    return C(x, y, r) + rays(x, y, r + 3, r1 or r + 9, n)
