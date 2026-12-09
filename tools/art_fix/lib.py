"""Drawing helpers for the art-fix pass. Built on tools/expansion/art/core.py (same grammar as data/art.json):
100x100 box, stroke-only, <g data-z> depth layers (the 3D plate extrudes by these), hairline detail at opacity<1."""
from __future__ import annotations

import math
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools" / "expansion"))
from art.core import Art, arc_back, arc_front, lerp, n, poly_d, rot, smooth_d, wave_d, zigzag  # noqa: E402,F401
from art.kit import RY, blob, blob_pts, bowl_prof, disc, droplet, flame, iso_box, knob, sparkle, vessel  # noqa: E402,F401

REG: dict[str, callable] = {}


def item(id_: str):
    def deco(fn):
        REG[id_] = fn
        return fn
    return deco


def R(seed) -> random.Random:
    return random.Random(str(seed))


def scatter(a: Art, x0, y0, x1, y1, count, seed, r=0.9, z=3, o=None, avoid=None):
    rnd = R(seed)
    k = 0
    tries = 0
    while k < count and tries < count * 20:
        tries += 1
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if avoid and avoid(x, y):
            continue
        a.dot(x, y, r * rnd.uniform(0.7, 1.25), z, o)
        k += 1


def lump(a: Art, cx, cy, rx, ry, seed=1, z=0, k=8, wob=0.2, w=None, o=None):
    return blob(a, cx, cy, rx, ry, k, seed, wob, z, w, o)


def grain(a: Art, cx, cy, s, seed, z=0, w=None, o=None):
    """One angular grain / chip: a 4-5 point closed polygon."""
    rnd = R(seed)
    k = rnd.choice([4, 5, 5])
    pts = []
    for i in range(k):
        t = 2 * math.pi * i / k + rnd.uniform(-.35, .35)
        rr = s * rnd.uniform(.6, 1.1)
        pts.append((cx + rr * math.cos(t), cy + rr * math.sin(t) * .8))
    a.poly(pts, z, w, o, close=True)


def flake(a: Art, cx, cy, s, ang, seed=1, z=0, w=None):
    """A struck flake: leaf outline with a bulb arc and ripple hairlines."""
    L, W = s, s * .46
    pts = [(-L, 0), (-L * .2, -W), (L * .8, -W * .55), (L, 0), (L * .5, W * .8), (-L * .3, W * .7)]
    pts = [rot((cx + x, cy + y), ang, (cx, cy)) for x, y in pts]
    a.path(smooth_d(pts, close=True, tension=.5), z, w)
    p1 = rot((cx - L * .55, cy - W * .1), ang, (cx, cy))
    p2 = rot((cx + L * .25, cy - W * .2), ang, (cx, cy))
    p3 = rot((cx + L * .25, cy + W * .25), ang, (cx, cy))
    a.path(f"M{n(p1[0])} {n(p1[1])} Q{n((p1[0]+p2[0])/2)} {n(p1[1]-W*.6)} {n(p2[0])} {n(p2[1])}", z + 3, 1.0, .5)
    a.path(f"M{n(p1[0])} {n(p1[1])} Q{n((p1[0]+p3[0])/2)} {n(p1[1]+W*.6)} {n(p3[0])} {n(p3[1])}", z + 3, 1.0, .4)


def stick(a: Art, x1, y1, x2, y2, th=3.2, z=0, w=None, o=None, cap=True):
    """A rod: two parallel edges + rounded end caps."""
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L * th / 2, dx / L * th / 2
    a.line(x1 + nx, y1 + ny, x2 + nx, y2 + ny, z, w, o)
    a.line(x1 - nx, y1 - ny, x2 - nx, y2 - ny, z, w, o)
    if cap:
        a.path(f"M{n(x1+nx)} {n(y1+ny)} Q{n(x1-dx/L*th*.5)} {n(y1-dy/L*th*.5)} {n(x1-nx)} {n(y1-ny)}", z, w, o)
        a.path(f"M{n(x2+nx)} {n(y2+ny)} Q{n(x2+dx/L*th*.5)} {n(y2+dy/L*th*.5)} {n(x2-nx)} {n(y2-ny)}", z, w, o)


def mound(a: Art, cx, by, w, h, z=0, lw=None, o=None):
    """A heap outline sitting on baseline by."""
    d = f"M{n(cx-w/2)} {n(by)} C{n(cx-w*.34)} {n(by-h*.2)} {n(cx-w*.2)} {n(by-h)} {n(cx)} {n(by-h)} C{n(cx+w*.2)} {n(by-h)} {n(cx+w*.34)} {n(by-h*.2)} {n(cx+w/2)} {n(by)}"
    a.path(d, z, lw, o)
    return d


def pebbles(a: Art, cx, cy, rx, ry, count, seed, z=0, size=(3.2, 5.2), w=None):
    rnd = R(seed)
    placed = []
    tries = 0
    while len(placed) < count and tries < 400:
        tries += 1
        x, y = cx + rnd.uniform(-rx, rx), cy + rnd.uniform(-ry, ry)
        if (x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 > 1:
            continue
        r = rnd.uniform(*size)
        if any((x - px) ** 2 + (y - py) ** 2 < (r + pr) ** 2 * .72 for px, py, pr in placed):
            continue
        placed.append((x, y, r))
    for i, (x, y, r) in enumerate(sorted(placed, key=lambda p: p[1])):
        a.ellipse(x, y, r, r * rnd.uniform(.62, .85), z, w, rot=rnd.uniform(-25, 25))
    return placed


def curl(a: Art, cx, cy, r0, turns, seed=1, z=0, w=None, o=None, grow=1.0, start=0.0):
    """Spiral ribbon (wood shaving)."""
    pts = []
    steps = int(14 * turns)
    for i in range(steps + 1):
        t = start + i / 14 * 2 * math.pi
        rr = r0 * (1 + grow * i / 14)
        pts.append((cx + rr * math.cos(t), cy + rr * math.sin(t) * .8))
    a.path(smooth_d(pts), z, w, o)


def waves(a: Art, x0, x1, y, count, amp=1.8, period=9, z=3, w=1.0, o=.5, gap=4):
    for i in range(count):
        a.path(wave_d(x0 + (i % 2) * 2, x1, y + i * gap, amp, period), z, w, o)


def puff(a: Art, x, y, r=3, z=3, o=.6):
    a.circle(x, y, r, z, 1.0, o)
    a.circle(x + r * 1.2, y - r * .5, r * .7, z, 1.0, o)


def smoke(a: Art, x, y, h=22, z=3, o=.55, sway=4):
    a.path(f"M{n(x)} {n(y)} C{n(x-sway)} {n(y-h*.3)} {n(x+sway)} {n(y-h*.55)} {n(x)} {n(y-h*.75)} C{n(x-sway*.7)} {n(y-h*.9)} {n(x+sway*.5)} {n(y-h*.95)} {n(x+sway*.2)} {n(y-h)}", z, 1.2, o)


def heat(a: Art, x, y, h=14, z=3, o=.55):
    a.path(f"M{n(x)} {n(y)} q-3 -{n(h*.25)} 0 -{n(h*.5)} t0 -{n(h*.5)}", z, 1.1, o)


def twist(a: Art, x1, y1, x2, y2, th=3.0, z=0, w=None, o=None, ticks=True):
    """A twisted cord: two edges plus slanted lay marks."""
    stick(a, x1, y1, x2, y2, th, z, w, o, cap=False)
    if ticks:
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        m = max(3, int(L / 3.6))
        for i in range(m):
            t = (i + .5) / m
            px, py = x1 + dx * t, y1 + dy * t
            ux, uy = dx / L, dy / L
            nx, ny = -uy * th / 2, ux * th / 2
            a.line(px - nx - ux * 1.2, py - ny - uy * 1.2, px + nx + ux * 1.2, py + ny + uy * 1.2, z + 3, .9, .5)


def ground(a: Art, y=86, x0=10, x1=90):
    a.ground(y, x0, x1)


def bone(a: Art, x1, y1, x2, y2, th=3.4, knob_r=3.2, z=0, w=None, o=None):
    """A long bone: shaft + knobbed ends."""
    stick(a, x1, y1, x2, y2, th, z, w, o, cap=False)
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    for (px, py, s) in ((x1, y1, -1), (x2, y2, 1)):
        for k in (-1, 1):
            cx, cy = px + nx * k * th * .55 + ux * s * knob_r * .3, py + ny * k * th * .55 + uy * s * knob_r * .3
            a.circle(cx, cy, knob_r * .72, z, w, o)


def slab(a: Art, x, y, w, h, d=6, z=0, lw=None):
    iso_box(a, x, y, w, h, d, z, lw)


def facets(a: Art, pts, z=3, o=.45, w=1.1):
    """Cross-facet hairlines joining opposite points of an outline."""
    k = len(pts)
    for i in range(0, k // 2):
        a.line(pts[i][0], pts[i][1], pts[(i + k // 2) % k][0], pts[(i + k // 2) % k][1], z, w, o)
