"""Props for the early-material / food / animal-part / tool-part families (local 100x100 frame)."""
from __future__ import annotations
from comp import *  # noqa: F401,F403


# ---------------------------------------------------------------- animal parts
def claw(a, L=52, curve=.55, ridges=3, thick=11, v=0):
    x0, y0 = 50 - L * .3, 50 + L * .35
    pts = [(x0 - thick / 2, y0), (x0 - thick * .35, y0 - L * .35), (x0 + L * .2 * curve * 2, y0 - L * .8), (x0 + L * .62 * curve * 2, y0 - L * .98)]
    pts2 = [(x0 + thick / 2, y0), (x0 + thick * .5, y0 - L * .3), (x0 + L * .34 * curve * 2, y0 - L * .72), pts[-1]]
    a.path(smooth_d(pts), 0, 1.9)
    a.path(smooth_d(pts2), 0, 1.9)
    a.path(f"M{n(x0-thick/2)} {n(y0)} Q{n(x0)} {n(y0+thick*.5)} {n(x0+thick/2)} {n(y0)}", 0, 1.7)
    for i in range(ridges):
        t = (i + 1) / (ridges + 1)
        a.path(smooth_d([(x0 - thick * .2 + t * 3, y0 - 2 - t * L * .55), (x0 + thick * .2 + t * L * .3 * curve, y0 - 2 - t * L * .7)]), 3, 1.0, .5)
    a.path(f"M{n(x0-thick*.6)} {n(y0+4)} Q{n(x0)} {n(y0+thick*.9)} {n(x0+thick*.6)} {n(y0+4)}", 3, 1.0, .5)


def tooth(a, kind="molar", cusps=3, roots=2, v=0, L=46):
    cx = 50
    if kind == "molar":
        top = 30
        w = 32
        crown = [(cx - w / 2, 54), (cx - w / 2, 44), (cx - w / 2 + 4, 34)]
        d = f"M{cx-w/2} 56 L{cx-w/2} 40"
        pts = [(cx - w / 2, 56), (cx - w / 2 + 2, 42)]
        for k in range(cusps):
            x = cx - w / 2 + w * (k + .5) / cusps
            pts += [(x - w / (cusps * 2) + 1, 36 - (k % 2) * 3), (x, 30 - (k % 2) * 3), (x + w / (cusps * 2) - 1, 36 - (k % 2) * 3)]
        pts += [(cx + w / 2 - 2, 42), (cx + w / 2, 56)]
        a.path(poly_d(pts), 0, 1.8)
        a.path(f"M{cx-w/2} 56 L{cx+w/2} 56", 0, 1.8)
        for k in range(roots):
            x = cx - w / 2 + w * (k + .5) / roots
            a.path(f"M{n(x-w/(roots*2)+2)} 56 C{n(x-3)} 66 {n(x-2)} 74 {n(x)} 84 C{n(x+2)} 74 {n(x+3)} 66 {n(x+w/(roots*2)-2)} 56", 0, 1.7)
        a.path(f"M{cx-8} 36 L{cx-8} 50 M{cx+4} 34 L{cx+4} 52", 3, 1.0, .5)
        a.path(f"M{cx-w/2+3} 48 Q{cx} 54 {cx+w/2-3} 48", 3, 1.0, .45)
    elif kind == "fang":
        a.path(smooth_d([(34, 74), (36, 56), (46, 38), (62, 18)]), 0, 1.9)
        a.path(smooth_d([(58, 74), (58, 56), (62, 38), (62, 18)]), 0, 1.9)
        a.path("M34 74 Q46 82 58 74", 0, 1.7)
        a.path("M38 62 Q48 52 56 40", 3, 1.0, .5)
        a.path("M38 74 C38 82 42 88 46 90", 3, 1.0, .5)
    elif kind == "blade":  # carnassial
        a.path("M26 66 L34 38 L48 30 L56 44 L70 36 L74 66 Z", 0, 1.8)
        a.path("M34 38 L40 66 M56 44 L58 66 M48 30 L48 52", 3, 1.0, .5)
        a.path("M30 66 C32 76 36 84 40 88 M58 66 C60 76 64 84 68 88", 0, 1.6)
    else:  # incisor
        a.path("M38 20 L62 20 L64 56 C64 64 60 66 50 66 C40 66 36 64 36 56 Z", 0, 1.8)
        a.path("M42 24 L42 58 M58 24 L58 58", 3, 1.0, .5)
        a.path("M42 66 C42 76 46 84 50 90 C54 84 58 76 58 66", 0, 1.6)
        a.path("M36 56 Q50 62 64 56", 3, 1.0, .5)


def horn(a, curve=1.0, rings=5, v=0, tines=0, L=76):
    pts = [(24, 76), (28, 52), (44, 34), (66, 24), (82, 26)]
    if curve < 0:
        pts = [(24, 76), (22, 52), (34, 30), (56, 20), (80, 30)]
    pts2 = [(p[0] + 10, p[1] + 2 if i else p[1]) for i, p in enumerate(pts)]
    pts2[-1] = (pts[-1][0] + 1, pts[-1][1] + 1)
    a.path(smooth_d(pts), 0, 1.9)
    a.path(smooth_d(pts2), 0, 1.9)
    a.path("M24 76 Q29 82 34 76", 0, 1.7)
    for i in range(rings):
        t = .15 + .6 * i / max(rings, 1)
        k = int(t * (len(pts) - 1))
        p, q = pts[k], pts2[k]
        a.line(p[0], p[1], q[0], q[1], 3, 1.1, .55)
    for i in range(tines):
        p = pts[1 + i % 3]
        a.path(f"M{n(p[0])} {n(p[1])} l-8 -12 l4 -4", 0, 1.6)


def antler(a, tines=4, v=0):
    a.path("M46 88 L46 50 C46 40 40 34 30 28 M46 50 C46 40 54 30 66 24 M38 34 L28 16 M54 36 L58 14 M64 26 L80 16", 0, 1.9)
    a.path("M50 88 L50 52", 0, 1.9)
    a.path("M30 28 L24 22 M66 24 L72 12", 0, 1.7)
    a.path("M40 44 l-6 -4 M56 40 l6 -6", 3, 1.0, .5)
    a.path("M42 88 Q48 92 54 88", 0, 1.6)


def bone_piece(a, kind="long", v=0):
    if kind == "long":
        bone(a, 16, 70, 84, 30, 9, 6, 0, 1.9)
        a.path("M24 62 L72 38", 3, 1.0, .5)
    elif kind == "rib":
        a.path("M22 80 C14 52 34 24 80 22 C84 22 86 26 82 28 C46 32 32 52 32 82 Z", 0, 1.9)
        a.path("M26 70 C28 54 40 40 70 30", 3, 1.0, .5)
    elif kind == "shell":  # turtle plate
        a.poly([(20, 56), (30, 34), (50, 26), (70, 34), (80, 56), (66, 74), (34, 74)], 0, 1.9, close=True)
        a.path("M30 34 L40 56 L34 74 M50 26 L50 50 M70 34 L60 56 L66 74 M40 56 L60 56 M50 50 L40 56 M50 50 L60 56", 3, 1.1, .6)
    elif kind == "small":
        bone(a, 24, 60, 70, 44, 5, 3.6, 0, 1.8)
        a.dots([(32, 74), (60, 70)], 1.2, 3)
    else:  # jaw / broken
        a.path("M16 60 C20 40 50 34 80 44 L84 52 C60 52 40 60 24 72 C18 72 14 68 16 60 Z", 0, 1.9)
        for i in range(4):
            a.path(f"M{34+i*10} {46-i*1.5} l2 -8 l3 8", 3, 1.4)
        a.path("M22 66 C40 56 60 52 78 52", 3, 1.0, .5)


# ---------------------------------------------------------------- tool parts
def head_adze(a, v=0):
    a.path("M20 36 C40 28 66 30 80 46 L74 52 C56 42 40 44 24 50 Z", 0, 1.9)
    a.path("M24 44 C42 38 58 38 74 48", 3, 1.0, .5)
    a.path("M20 36 L24 50", 0, 1.7)
    a.path("M40 54 L40 76 M58 52 L58 76", 3, 1.4, .8)


def head_arrow(a, v=0):
    a.path("M50 12 L66 46 L56 44 L56 66 L44 66 L44 44 L34 46 Z", 0, 1.9)
    a.path("M50 18 L50 62", 3, 1.0, .5)
    a.path("M44 62 L56 62 M44 68 L56 68", 3, 1.2, .7)
    a.path("M40 80 L60 80", 3, 1.0, .35)


def head_awl(a, v=0):
    a.path("M50 10 L56 50 L44 50 Z", 0, 1.9)
    a.path("M46 50 L46 82 C46 88 54 88 54 82 L54 50", 0, 1.8)
    a.path("M46 62 L54 62 M46 70 L54 70", 3, 1.2, .6)
    a.path("M50 16 L50 48", 3, 1.0, .5)


def head_blade(a, v=0):
    a.path("M30 78 C28 50 40 24 62 12 C70 36 70 62 58 78 Z", 0, 1.9)
    a.path("M62 12 L44 78", 3, 1.0, .55)
    a.path("M36 66 C44 60 52 50 58 38", 3, 1.0, .4)
    a.path("M30 78 L58 78", 0, 1.8)


def head_burin(a, v=0):
    a.path("M20 70 L34 36 L58 30 L82 50 L66 72 Z", 0, 1.9)
    a.path("M58 30 L74 62 M34 36 L58 56 L66 72", 3, 1.1, .6)
    a.path("M82 50 L90 44", 0, 1.8)
    a.path("M70 44 l6 -2", 3, 1.0, .5)


def head_chisel(a, v=0):
    a.path("M40 14 L60 14 L62 70 L50 82 L38 70 Z", 0, 1.9)
    a.path("M44 20 L44 66 M56 20 L56 66", 3, 1.0, .5)
    a.path("M38 70 L62 70", 3, 1.2)
    a.path("M36 12 L64 12", 0, 2.6)


def head_fishhook(a, v=0):
    a.path("M54 14 L54 62 C54 80 30 84 26 66 C24 58 32 54 36 58", 0, 2.4)
    a.path("M36 58 L30 50", 0, 1.9)
    a.path("M48 14 L60 14", 0, 1.8)
    a.path("M60 70 q6 -2 8 4 M66 62 q4 -2 6 2", 3, 1.0, .5)
    a.path("M54 20 L54 58", 3, 1.0, .4)


def head_hammer(a, v=0):
    a.path("M20 34 L72 34 L78 44 L72 54 L20 54 Z", 0, 1.9)
    a.path("M26 40 L66 40 M26 48 L66 48", 3, 1.0, .5)
    a.path("M44 54 L44 84 M52 54 L52 84", 0, 1.6)
    a.path("M20 34 L20 54", 3, 1.5)


def head_handaxe(a, v=0):
    a.path("M50 10 C64 26 74 50 66 74 C60 84 40 84 34 74 C26 50 36 26 50 10 Z", 0, 1.9)
    a.path("M50 16 C58 30 62 52 56 72 M50 16 C44 30 40 52 44 72", 3, 1.0, .55)
    a.path("M38 60 C44 66 56 66 62 60", 3, 1.0, .45)


def head_harpoon(a, v=0):
    a.path("M50 10 L62 30 L54 30 L54 38 L66 58 L54 58 L54 82 L46 82 L46 58 L34 58 L46 38 L46 30 L38 30 Z", 0, 1.8)
    a.path("M50 14 L50 80", 3, 1.0, .5)
    a.circle(50, 72, 2.4, 3, 1.3)


def head_hoe(a, v=0):
    a.path("M26 30 L74 30 L70 52 L30 52 Z", 0, 1.9)
    a.path("M34 36 L66 36 M36 44 L64 44", 3, 1.0, .5)
    a.path("M46 52 L46 84 M54 52 L54 84", 0, 1.6)
    a.path("M44 56 L56 60 M44 64 L56 68", 3, 1.4, .8)


def head_rake(a, v=0):
    a.path("M20 34 L80 34", 0, 2.4)
    for x in (24, 36, 48, 60, 72):
        a.path(f"M{x} 34 L{x} 58", 0, 1.8)
    a.path("M50 34 L50 14", 0, 1.8)
    a.path("M20 38 L80 38", 3, 1.0, .5)
    a.path("M46 14 L54 14", 0, 1.6)


def head_needle(a, v=0):
    a.path("M20 80 L72 22", 0, 2.2)
    a.path("M72 22 C76 14 84 16 82 24 C80 30 74 28 72 22", 0, 1.7)
    a.path("M76 20 L80 22", 3, 1.0, .5)
    a.path("M30 66 L36 60", 3, 1.0, .5)
    a.path("M80 30 C70 40 60 38 56 46 C52 54 60 60 66 58", 6, 1.5)


def head_shovel(a, v=0):
    a.path("M34 36 C34 62 42 74 50 78 C58 74 66 62 66 36 Z", 0, 1.9)
    a.path("M44 36 L44 66 M56 36 L56 66", 3, 1.0, .5)
    a.path("M46 36 L46 12 M54 36 L54 12", 0, 1.6)
    a.path("M42 12 L58 12", 0, 2.2)


def head_spokeshave(a, v=0):
    a.path("M16 50 L40 44 L60 44 L84 50", 0, 2.0)
    a.path("M16 50 C14 58 22 62 26 58 M84 50 C86 58 78 62 74 58", 0, 1.8)
    a.path("M40 44 L40 56 L60 56 L60 44", 3, 1.6)
    a.path("M46 56 L46 66 L54 66 L54 56", 3, 1.4)
    a.path("M20 40 L36 36 M64 36 L80 40", 6, 1.0, .5)


def handle(a, v=0, kind="plain"):
    stick(a, 14, 64, 86, 34, 8, 0, 1.9)
    if kind == "socket":
        a.path("M72 24 L88 40 L80 46 L66 32 Z", 0, 1.8)
        a.path("M70 28 L84 42 M74 26 L86 38", 3, 1.0, .5)
    elif kind == "split":
        a.path("M72 28 L88 22 M76 36 L90 34", 0, 1.8)
    elif kind == "knob":
        a.circle(88, 32, 6, 0, 1.8)
    a.path("M26 56 l8 -4 M42 50 l8 -4", 3, 1.2, .6)
    for t in (.2, .45):
        x, y = 14 + 72 * t, 64 - 30 * t
        a.path(f"M{n(x-4)} {n(y+3)} l8 -6", 6, 1.5)
