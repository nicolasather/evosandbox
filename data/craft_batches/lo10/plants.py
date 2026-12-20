# Mẫu hình thực vật dùng chung cho lô 9–10 (DSL 100×100 nét).
import math
def F(v): return f'{v:.1f}'.rstrip('0').rstrip('.')
def clamp(v): return min(max(v, 0), 100)
def leaf(x, y, ang, ln, w=0.28, sw=1.4, vein=True, op=None):
    a = math.radians(ang); tx, ty = x + ln * math.cos(a), y + ln * math.sin(a)
    px, py = -math.sin(a) * ln * w, math.cos(a) * ln * w
    mx, my = x + ln * 0.5 * math.cos(a), y + ln * 0.5 * math.sin(a)
    o = f' @{op}' if op else ''
    out = [f'Q {F(x)},{F(y)} {F(clamp(mx+px))},{F(clamp(my+py))} {F(clamp(tx))},{F(clamp(ty))} ~{sw}{o}',
           f'Q {F(clamp(tx))},{F(clamp(ty))} {F(clamp(mx-px))},{F(clamp(my-py))} {F(x)},{F(y)} ~{sw}{o}']
    if vein: out.append(f'L {F(x)},{F(y)} {F(clamp(x+(tx-x)*0.8))},{F(clamp(y+(ty-y)*0.8))} ~0.8 @0.6')
    return out
def stem(x0, y0, x1, y1, sw=1.6): return [f'L {F(x0)},{F(y0)} {F(x1)},{F(y1)} ~{sw}']
def circle(cx, cy, r, sw=1.8): return [f'C {F(cx)},{F(cy)} {F(r)} ~{sw}']
def ell(cx, cy, rx, ry, n=24, rot=0, sw=1.8, op=None):
    p = []; r = math.radians(rot)
    for i in range(n):
        a = 2 * math.pi * i / n; x, y = rx * math.cos(a), ry * math.sin(a)
        p.append((clamp(cx + x * math.cos(r) - y * math.sin(r)), clamp(cy + x * math.sin(r) + y * math.cos(r))))
    o = f' @{op}' if op else ''
    return [f'G {" ".join(F(x)+","+F(y) for x,y in p)} ~{sw}{o}']
def tuft(x, y, n=3, ln=22, spread=50, sw=1.4):
    out = []
    for i in range(n):
        ang = -90 - spread / 2 + spread * i / max(n - 1, 1)
        out += leaf(x, y, ang, ln, 0.25, sw, False)
    return out
def ear(cx, top, bot, n=5, side=10, awn=False):
    out = stem(cx, bot, cx, top, 1.6)
    for i in range(n):
        y = bot - (bot - top) * (i + 0.5) / n
        out += [f'G {F(cx)},{F(y)} {F(clamp(cx-side))},{F(y-6)} {F(cx-side+2)},{F(y-12)} {F(cx)},{F(y-4)} ~1.2',
                f'G {F(cx)},{F(y)} {F(clamp(cx+side))},{F(y-6)} {F(cx+side-2)},{F(y-12)} {F(cx)},{F(y-4)} ~1.2']
        if awn: out += [f'L {F(cx-side+2)},{F(y-12)} {F(cx-side-2)},{F(y-22)} ~0.8', f'L {F(cx+side-2)},{F(y-12)} {F(cx+side+2)},{F(y-22)} ~0.8']
    return out
def pod(x0, y0, x1, y1, w=8, n=4, bumps=True):
    dx, dy = x1 - x0, y1 - y0; ln = math.hypot(dx, dy); nx, ny = -dy / ln * w, dx / ln * w
    out = [f'Q {F(x0)},{F(y0)} {F(clamp((x0+x1)/2+nx))},{F(clamp((y0+y1)/2+ny))} {F(x1)},{F(y1)} ~1.8', f'Q {F(x1)},{F(y1)} {F(clamp((x0+x1)/2-nx))},{F(clamp((y0+y1)/2-ny))} {F(x0)},{F(y0)} ~1.8']
    if bumps:
        for i in range(n):
            t = (i + 1) / (n + 1); out.append(f'C {F(x0+dx*t)},{F(y0+dy*t)} {F(w*0.4)} ~1.2')
    return out
def head(cx, cy, r, rings=3, sw=1.8):
    out = [f'C {F(cx)},{F(cy)} {F(r)} ~{sw}']
    for i in range(1, rings + 1):
        out.append(f'Q {F(cx-r*0.8*i/rings)},{F(cy-r*0.2)} {F(cx)},{F(cy-r*0.6*i/rings)} {F(cx+r*0.8*i/rings)},{F(cy-r*0.2)} ~1 @0.7')
    return out
def carrot(cx, top, bot, w=12, leaves=3):
    out = [f'P {F(cx-w)},{F(top)} {F(cx)},{F(bot)} {F(cx+w)},{F(top)} {F(cx-w)},{F(top)} ~1.8']
    for i in range(3): out.append(f'L {F(cx-w*0.7+i*w*0.5)},{F(top+10+i*12)} {F(cx-w*0.2+i*w*0.3)},{F(top+10+i*12)} ~1 @0.6')
    out += tuft(cx, top, leaves, 20, 60)
    return out
def bulb(cx, cy, r, top=True, rings=2):
    out = ell(cx, cy + 4, r, r * 0.92, 24, 0, 1.8)
    if top: out += [f'P {F(cx-r*0.4)},{F(cy-r*0.7)} {F(cx-r*0.12)},{F(cy-r*1.35)} {F(cx+r*0.12)},{F(cy-r*1.35)} {F(cx+r*0.4)},{F(cy-r*0.7)} ~1.6']
    for i in range(rings):
        k = (i + 1) / (rings + 1); dx = r * (0.9 * k + 0.1)
        out.append(f'Q {F(cx-dx)},{F(cy+4)} {F(cx-dx*0.5)},{F(cy-r*0.9)} {F(cx)},{F(cy-r*0.8)} ~0.9 @0.6')
    return out
