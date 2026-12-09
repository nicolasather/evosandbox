"""Batch B — reaction by-products: fibre, earth, liquid, flame, living, tool, edge, place, idea rows (45) + generic (5)."""
from __future__ import annotations
from lib import *  # noqa: F401,F403


def strand(a, pts, z=0, w=1.5, o=None):
    a.path(smooth_d(pts), z, w, o)


# ----------------------------------------------------------------------------- FIBRE
@item("rx_twisted_strand")
def _():
    a = Art()
    twist(a, 14, 70, 66, 44, 7, 0, 1.7)
    twist(a, 30, 78, 82, 52, 5, 3, 1.4)
    a.path("M66 44 q6 -6 12 -4 M66 44 q8 0 12 6", 3, 1.1, .6)
    a.path("M82 52 q5 -2 8 2", 3, 1.0, .5)
    a.rect(8, 66, 8, 14, 0, 1.4, rx=2)
    ground(a, 86)
    return a


@item("rx_fibre_daub")
def _():
    a = Art()
    lump(a, 50, 62, 32, 16, 4, 0, 9, .15, 1.8)
    for i, (x1, y1, x2, y2) in enumerate([(26, 56, 52, 50), (34, 66, 66, 58), (44, 52, 70, 64), (30, 62, 48, 70), (52, 70, 74, 56)]):
        a.path(f"M{x1} {y1} Q{(x1+x2)/2} {(y1+y2)/2-6} {x2} {y2}", 3, 1.1, .6)
    a.path("M70 40 q8 -8 14 -2 q-6 6 -14 2", 8, 1.5)
    a.path("M76 42 q4 6 2 14", 8, 1.2, .6)
    ground(a, 86)
    return a


@item("rx_wet_fibre")
def _():
    a = Art()
    for i, dy in enumerate((-8, -2, 4, 10)):
        a.path(f"M14 {50+dy} C30 {44+dy} 40 {58+dy} 56 {52+dy} C70 {48+dy} 78 {60+dy} 88 {54+dy}", 0, 1.5)
    for (x, y, s) in [(26, 28, 3), (44, 24, 3.4), (60, 30, 2.8), (76, 26, 3)]:
        droplet(a, x, y, s, 6, 1.1)
    for (x, y) in [(30, 70), (52, 74), (74, 70)]:
        droplet(a, x, y, 2.6, 3, 1.0, .6)
    a.path("M20 80 q10 -3 20 0 t20 0 t20 0", 3, 1.0, .4)
    ground(a, 88)
    return a


@item("rx_tinder_fluff")
def _():
    a = Art()
    rnd = R("fluff")
    lump(a, 46, 60, 26, 14, 3, 0, 11, .3, 1.7)
    for i in range(9):
        x, y = 22 + i * 6.5, 44 + rnd.uniform(-4, 6)
        a.path(f"M{n(x)} {n(y)} c3 -4 7 -3 6 1 c-1 3 -5 3 -6 -1", 3, 1.0, .6)
    spark = [(70, 40), (78, 32), (84, 44)]
    for x, y in spark:
        sparkle(a, x, y, 3, 6, .9)
    a.path("M60 52 L74 40", 6, 1.0, .5)
    ground(a, 86)
    return a


@item("rx_rough_felt")
def _():
    a = Art()
    a.poly([(16, 40), (66, 34), (86, 48), (36, 56)], 0, 1.7, close=True)
    a.poly([(16, 40), (36, 56), (36, 62), (16, 46)], 0, 1.6, close=True)
    a.poly([(36, 56), (86, 48), (86, 54), (36, 62)], 0, 1.6, close=True)
    for i in range(7):
        x = 26 + i * 8
        a.path(f"M{x} {44+i*.6} l5 -3 m-2 6 l6 -3", 3, 1.0, .55)
    for i in range(3):
        a.path(f"M20 {52+i*3} q5 -2 9 1", 6, 1.0, .45)
    pebbles(a, 54, 74, 22, 4, 3, 2, 3, (2, 3), 1.0)
    ground(a, 86)
    return a


@item("rx_fibre_shreds")
def _():
    a = Art()
    rnd = R("shreds")
    for i in range(10):
        x, y = 16 + rnd.uniform(0, 60), 34 + rnd.uniform(0, 44)
        L = rnd.uniform(14, 26)
        ang = rnd.uniform(-40, 40)
        p0 = (x, y)
        p1 = rot((x + L, y), ang, p0)
        a.path(f"M{n(p0[0])} {n(p0[1])} Q{n((p0[0]+p1[0])/2)} {n((p0[1]+p1[1])/2-5)} {n(p1[0])} {n(p1[1])}", 0 if i % 3 else 3, 1.3 if i % 3 else 1.0, None if i % 3 else .6)
    a.poly([(70, 20), (80, 16), (86, 26), (76, 30)], 8, 1.5, close=True)
    a.path("M74 22 L82 26", 8, 1.0, .5)
    ground(a, 86)
    return a


@item("rx_cut_lengths")
def _():
    a = Art()
    for i, (y, L) in enumerate([(34, 62), (46, 48), (58, 70), (70, 40)]):
        a.path(f"M16 {y} L{16+L} {y}", 0, 2.2)
        a.line(16, y - 3, 16, y + 3, 3, 1.2, .6)
        a.line(16 + L, y - 3, 16 + L, y + 3, 3, 1.2, .6)
    for i, y in enumerate((34, 46, 58, 70)):
        a.path(f"M20 {y+4} L{20+ (i%2)*10+8} {y+4}", 6, 1.0, .35)
    a.path("M76 24 L80 40 M82 22 L84 42", 8, 1.2, .55)
    a.poly([(70, 12), (88, 20), (82, 26), (68, 20)], 8, 1.5, close=True)
    ground(a, 86)
    return a


@item("rx_bedding")
def _():
    a = Art()
    a.path("M12 70 C12 54 30 48 50 48 C70 48 88 54 88 70", 0, 1.8)
    a.path("M12 70 C30 76 70 76 88 70", 0, 1.6)
    for i in range(8):
        x = 20 + i * 8.5
        a.path(f"M{x} 64 q4 -10 8 -2 M{x+2} 70 q6 -8 10 0", 3, 1.1, .6)
    a.ellipse(50, 62, 14, 6, 6, 1.5)
    a.path("M40 66 C40 62 44 60 48 62", 6, 1.0, .5)
    scatter(a, 24, 54, 76, 66, 5, "bed", .9, 6, .55)
    ground(a, 86)
    return a


@item("rx_knot")
def _():
    a = Art()
    a.path("M14 60 C30 60 36 40 50 40 C64 40 66 60 50 62 C36 64 36 38 56 36 C70 34 76 52 88 50", 0, 3.2)
    a.path("M14 60 C30 60 36 40 50 40 C64 40 66 60 50 62 C36 64 36 38 56 36 C70 34 76 52 88 50", 3, 1.0, .4)
    a.path("M14 68 C32 68 40 52 52 50", 3, 1.0, .35)
    a.path("M10 56 l-4 -4 M10 64 l-5 3 M92 46 l5 -3 M92 54 l5 3", 6, 1.2, .6)
    ground(a, 86)
    return a


# ----------------------------------------------------------------------------- EARTH
@item("rx_packed_earth")
def _():
    a = Art()
    a.poly([(14, 52), (62, 44), (88, 56), (40, 66)], 0, 1.8, close=True)
    a.poly([(14, 52), (40, 66), (40, 78), (14, 64)], 0, 1.7, close=True)
    a.poly([(40, 66), (88, 56), (88, 68), (40, 78)], 0, 1.7, close=True)
    for i in range(5):
        a.path(f"M{20+i*8} {60-i*1.2} l7 4", 3, 1.0, .45)
    for y in (68, 73):
        a.path(f"M44 {y} L84 {y-9}", 3, 1.0, .4)
    scatter(a, 30, 52, 70, 60, 8, "pe", .8, 6, .6)
    stick(a, 74, 14, 62, 44, 6, 8, 1.7)
    a.ellipse(60, 46, 8, 3, 8, 1.4)
    ground(a, 88)
    return a


@item("rx_mud")
def _():
    a = Art()
    lump(a, 50, 68, 36, 10, 2, 0, 10, .2, 1.8)
    for (x, y, r) in [(34, 62, 4), (52, 60, 5), (66, 64, 3.4)]:
        a.circle(x, y, r, 3, 1.2)
        a.circle(x, y, r * .5, 3, 1.0, .5)
    a.path("M20 70 q10 -4 20 0 t20 0 t18 0", 3, 1.0, .45)
    a.path("M30 50 C28 42 34 38 38 44 M60 48 C62 40 70 40 70 48", 6, 1.2, .6)
    droplet(a, 46, 32, 3, 6, 1.1)
    ground(a, 86)
    return a


@item("rx_baked_clod")
def _():
    a = Art()
    lump(a, 50, 58, 26, 18, 9, 0, 9, .2, 1.8)
    a.path("M34 54 L42 58 L38 66 M54 46 L56 56 L64 58 M60 64 L52 68", 3, 1.2, .65)
    heat(a, 36, 34, 14, 6)
    heat(a, 50, 30, 18, 6)
    heat(a, 64, 34, 14, 6)
    flame(a, 40, 84, 8, 3, 1.2)
    flame(a, 60, 84, 8, 3, 1.2)
    ground(a, 88)
    return a


@item("rx_dung_cake")
def _():
    a = Art()
    a.ellipse(50, 62, 32, 12, 0, 1.8)
    a.path("M18 62 L18 70 C18 78 82 78 82 70 L82 62", 0, 1.7)
    a.path("M30 62 q8 -5 16 0 t16 0 M36 68 q7 -3 14 0", 3, 1.1, .5)
    a.path("M26 66 q-3 -4 0 -6", 6, 1.0, .5)
    scatter(a, 28, 58, 74, 66, 8, "dc", .85, 6, .6)
    for x in (30, 50, 70):
        a.path(f"M{x} 54 q-4 -6 0 -12 q4 -6 0 -12", 3, 1.0, .35)
    ground(a, 88)
    return a


@item("rx_spoil_heap")
def _():
    a = Art()
    mound(a, 36, 80, 58, 34, 0, 1.8)
    stick(a, 76, 20, 60, 60, 3, 8, 1.6)
    a.path("M52 62 L70 56 L74 66 L58 72 Z", 8, 1.7)
    a.path("M58 72 L56 78", 8, 1.2)
    scatter(a, 14, 54, 58, 78, 11, "sh", .9, 3, .6)
    a.path("M30 62 q4 -8 12 -8 M24 72 l12 -6", 6, 1.0, .45)
    a.path("M70 70 L88 70 M72 76 L86 76", 3, 1.0, .35)
    ground(a, 88)
    return a


@item("rx_furrow")
def _():
    a = Art()
    for i, y in enumerate((50, 60, 70, 80)):
        a.path(f"M10 {y+4} C28 {y-4} 40 {y+4} 54 {y-1} C68 {y-6} 80 {y+2} 92 {y-3}", 0, 1.8)
        a.path(f"M14 {y+8} C30 {y} 44 {y+8} 58 {y+3} C70 {y-1} 82 {y+6} 94 {y+2}", 3, 1.0, .45)
    a.path("M62 30 L74 34 M70 22 L82 28", 6, 1.3, .55)
    a.line(66, 42, 74, 46, 6, 1.0, .5)
    stick(a, 26, 18, 40, 44, 3.4, 8, 1.6)
    a.path("M40 44 l8 6 l-12 2z", 8, 1.5)
    ground(a, 88)
    return a


@item("rx_levelled_ground")
def _():
    a = Art()
    a.poly([(10, 56), (50, 44), (90, 56), (50, 68)], 0, 1.7, close=True)
    a.path("M10 56 L10 64 L50 76 L90 64 L90 56", 0, 1.6)
    a.path("M50 68 L50 76", 0, 1.4)
    for i in range(4):
        a.path(f"M{24+i*10} {58-abs(i-1.5)*2} L{34+i*10} {64-abs(i-1.5)*2}", 3, 1.0, .4)
    a.rect(38, 26, 24, 5, 6, 1.7)
    a.path("M44 26 L44 31 M50 26 L50 31 M56 26 L56 31", 6, 1.0, .55)
    a.line(50, 31, 50, 44, 6, 1.4)
    a.circle(50, 28.5, 1.6, 8, 1.2)
    ground(a, 88)
    return a


@item("rx_clay_impression")
def _():
    a = Art()
    a.poly([(16, 34), (70, 28), (82, 70), (28, 78)], 0, 1.8, close=True)
    a.path("M26 44 L52 40 M30 54 L58 50 M34 64 L62 60", 3, 1.3, .8)
    for (x, y) in [(34, 48), (46, 46), (40, 58), (52, 56)]:
        a.path(f"M{x} {y} l4 -1 l1 4 l-4 1z", 3, 1.0, .6)
    a.path("M74 16 L56 36", 8, 1.8)
    a.path("M74 16 L80 12 L82 18 Z", 8, 1.5)
    a.path("M20 38 L26 74", 6, 1.0, .35)
    ground(a, 88)
    return a


# ----------------------------------------------------------------------------- LIQUID
@item("rx_pooled_water")
def _():
    a = Art()
    a.ellipse(50, 64, 36, 12, 0, 1.8)
    a.ellipse(50, 64, 24, 7, 3, 1.2, .6)
    a.ellipse(50, 64, 12, 3.4, 3, 1.1, .5)
    a.path("M30 52 q8 -4 16 0 M58 48 q8 -4 14 0", 6, 1.1, .5)
    droplet(a, 50, 34, 4, 6, 1.4)
    a.path("M44 40 q6 4 12 0", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_steam_puff")
def _():
    a = Art()
    vessel(a, [(58, 18), (64, 20), (74, 18), (82, 12)], 50, 0, 1.8)
    for i, (x, y, r) in enumerate([(44, 46, 6), (56, 36, 8), (46, 24, 7), (60, 16, 5)]):
        a.circle(x, y, r, 3 + i % 2 * 3, 1.3, .8)
    a.path("M34 54 q-4 -6 0 -12 M66 52 q4 -6 0 -14", 6, 1.0, .45)
    ground(a, 88)
    return a


@item("rx_washed_pelt")
def _():
    a = Art()
    pts = [(14, 40), (30, 30), (50, 34), (70, 28), (86, 38), (80, 52), (86, 64), (66, 70), (50, 64), (32, 72), (18, 62), (22, 50)]
    a.path(smooth_d(pts, close=True), 0, 1.7)
    for i in range(5):
        a.path(f"M{26+i*10} {42+(i%2)*3} l-2 8 M{30+i*10} {50+(i%2)*3} l-2 8", 3, 1.0, .5)
    for (x, y) in [(30, 78), (50, 80), (70, 78)]:
        droplet(a, x, y, 3, 6, 1.1)
    a.path("M20 22 q6 -6 12 0 M60 18 q6 -6 12 0", 6, 1.1, .5)
    ground(a, 88)
    return a


@item("rx_clean_tool")
def _():
    a = Art()
    a.poly([(30, 70), (40, 34), (52, 28), (60, 38), (46, 72)], 0, 1.8, close=True)
    a.path("M38 62 L44 38", 3, 1.0, .5)
    a.path("M36 76 L56 76", 0, 1.4)
    for (x, y) in [(66, 40), (74, 52), (62, 56)]:
        droplet(a, x, y, 3.2, 6, 1.1)
    for (x, y) in [(20, 36), (22, 52)]:
        sparkle(a, x, y, 3.4, 8, .8)
    waves(a, 24, 76, 82, 2, 1.6, 10, 3, 1.0, .45, 4)
    ground(a, 88)
    return a


@item("rx_honing_water")
def _():
    a = Art()
    slab(a, 14, 62, 54, 7, 8, 0, 1.6)
    a.path("M20 60 L58 54 L58 58 L20 64 Z", 8, 1.5)
    a.path("M16 66 q10 4 22 0 t22 0", 3, 1.0, .5)
    vessel(a, [(30, 8), (34, 10), (46, 11), (54, 8)], 78, 0, 1.6)
    a.path("M70 44 q-6 6 -10 12", 6, 1.2, .6)
    for (x, y) in [(60, 52), (56, 58)]:
        droplet(a, x, y, 2.4, 6, 1.1)
    a.path("M70 40 l8 0", 6, 1.0, .4)
    ground(a, 88)
    return a


@item("rx_spring_seep")
def _():
    a = Art()
    a.path("M12 50 C26 40 40 44 50 38 C62 32 76 38 90 30", 0, 1.8)
    a.path("M12 60 C28 54 38 58 50 54", 0, 1.6)
    a.path("M12 50 L12 60", 0, 1.4)
    for i in range(4):
        a.path(f"M{44+i*3} {50+i*6} q{-3} 6 0 12", 3, 1.4)
    a.ellipse(54, 80, 20, 5, 0, 1.6)
    a.ellipse(54, 80, 10, 2.4, 3, 1.0, .5)
    droplet(a, 46, 72, 2.6, 6, 1.1)
    droplet(a, 52, 66, 2, 6, 1.0, .7)
    a.path("M20 46 l-4 -4 M26 42 l-4 -4", 3, 1.0, .4)
    ground(a, 88)
    return a


@item("rx_ripple")
def _():
    a = Art()
    for i, (rx, ry) in enumerate([(8, 3), (18, 7), (29, 11), (40, 15)]):
        a.ellipse(50, 62, rx, ry, 0 if i % 2 == 0 else 3, 1.8 - i * .25, None if i % 2 == 0 else .7)
    a.path("M50 56 L50 52", 6, 1.4)
    droplet(a, 50, 40, 4, 6, 1.5)
    a.path("M20 80 q6 -3 12 0 M68 78 q6 -3 12 0", 3, 1.0, .4)
    ground(a, 88)
    return a


# ----------------------------------------------------------------------------- FLAME
@item("rx_blaze")
def _():
    a = Art()
    flame(a, 50, 80, 56, 0, 1.9)
    flame(a, 32, 80, 34, 3, 1.5)
    flame(a, 68, 80, 38, 3, 1.5)
    flame(a, 50, 80, 28, 6, 1.2)
    for (x, y) in [(36, 30), (62, 24), (74, 40)]:
        a.dot(x, y, 1.2, 8, .8)
    stick(a, 22, 84, 78, 78, 4, 3, 1.5)
    stick(a, 24, 78, 76, 84, 4, 3, 1.5)
    ground(a, 88)
    return a


@item("rx_scorched_hide")
def _():
    a = Art()
    pts = [(14, 54), (26, 40), (44, 38), (60, 36), (78, 42), (86, 56), (74, 68), (56, 66), (40, 72), (22, 68)]
    a.path(smooth_d(pts, close=True), 0, 1.7)
    for (x, y) in [(40, 52), (58, 50), (70, 58)]:
        a.path(f"M{x} {y} q4 -6 8 0 q-4 6 -8 0", 3, 1.3)
        a.path(f"M{x+2} {y} l2 -1", 3, 1.0, .5)
    a.path("M24 56 L36 60 M50 62 L64 66", 6, 1.0, .45)
    flame(a, 28, 84, 8, 6, 1.3)
    smoke(a, 62, 30, 20, 6, .5, 4)
    ground(a, 88)
    return a


@item("rx_hardened_point")
def _():
    a = Art()
    a.path("M16 80 L72 30", 0, 3.4)
    a.path("M72 30 L86 14 L80 38 Z", 0, 1.8)
    a.path("M72 30 L86 14 L66 24", 3, 1.0, .5)
    flame(a, 30, 80, 12, 6, 1.4)
    flame(a, 44, 76, 10, 6, 1.4)
    a.path("M60 52 l-8 6 M66 58 l-6 8", 3, 1.0, .45)
    sparkle(a, 80, 24, 3, 8, .8)
    ground(a, 88)
    return a


@item("rx_dull_edge")
def _():
    a = Art()
    a.path("M14 64 L50 34 L86 64 L72 66 L60 60 L50 66 L38 60 L28 66 Z", 0, 1.8)
    a.path("M18 66 q8 -2 14 2 q8 -4 18 0 q10 -4 18 0 q8 -2 14 2", 3, 1.0, .5)
    a.path("M50 40 L50 56", 3, 1.0, .45)
    heat(a, 36, 28, 14, 6)
    heat(a, 64, 28, 14, 6)
    flame(a, 50, 88, 9, 6, 1.2)
    ground(a, 88)
    return a


@item("rx_ash_circle")
def _():
    a = Art()
    a.ellipse(50, 66, 34, 12, 0, 1.8)
    for i in range(9):
        t = i / 9 * 2 * math.pi
        grain(a, 50 + 34 * math.cos(t), 66 + 12 * math.sin(t), 3.2, 60 + i, 0, 1.5)
    a.ellipse(50, 66, 20, 6.6, 3, 1.0, .5)
    scatter(a, 34, 62, 66, 70, 14, "ash", .8, 3, .6)
    puff(a, 44, 48, 3, 6, .5)
    puff(a, 58, 42, 2.4, 6, .45)
    a.path("M48 66 l6 -2 M42 68 l5 1", 6, 1.2, .55)
    ground(a, 88)
    return a


@item("rx_smoke_signal")
def _():
    a = Art()
    mound(a, 30, 80, 36, 14, 0, 1.7)
    flame(a, 30, 76, 8, 3, 1.3)
    a.path("M30 66 C22 54 40 46 30 34 C22 24 40 18 34 8", 0, 1.7)
    a.path("M30 66 C24 54 42 46 32 34", 3, 1.0, .4)
    for i, (x, y, r) in enumerate([(54, 30, 7), (66, 22, 9), (80, 28, 7)]):
        a.circle(x, y, r, 6, 1.5)
    a.path("M52 38 L52 42 M64 32 L64 38", 6, 1.0, .4)
    a.path("M54 80 L88 80", 3, 1.0, .35)
    ground(a, 88)
    return a


# ----------------------------------------------------------------------------- LIVING
@item("rx_pelt_bundle")
def _():
    a = Art()
    for i, (y, dx) in enumerate([(40, 0), (52, 4), (64, -2)]):
        a.path(f"M{20+dx} {y} C{30+dx} {y-8} {70+dx} {y-8} {80+dx} {y} C{84+dx} {y+6} {76+dx} {y+12} {70+dx} {y+10} C{50+dx} {y+14} {34+dx} {y+14} {26+dx} {y+10} C{16+dx} {y+10} {16+dx} {y+4} {20+dx} {y}", 0 if i != 1 else 3, 1.6)
    for x in (34, 62):
        a.path(f"M{x-2} 32 C{x-4} 50 {x-4} 66 {x-2} 78 M{x+2} 32 C{x+4} 50 {x+4} 66 {x+2} 78", 6, 1.5)
    a.path("M26 46 q4 -2 8 0 M56 58 q4 -2 8 0", 3, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_raw_hide")
def _():
    a = Art()
    pts = [(12, 36), (24, 30), (36, 34), (50, 28), (64, 34), (78, 28), (90, 38), (82, 50), (90, 62), (76, 70), (62, 66), (50, 74), (38, 66), (24, 72), (14, 60), (20, 48)]
    a.path(smooth_d(pts, close=True), 0, 1.7)
    a.path("M30 48 q8 4 16 0 t18 0 M32 58 q8 4 16 0 t16 0", 3, 1.1, .5)
    scatter(a, 24, 42, 78, 62, 8, "rh", .9, 6, .55)
    a.path("M16 30 q-6 -6 -4 -12 M88 34 q6 -6 4 -12", 3, 1.0, .4)
    for (x, y) in [(30, 80), (60, 80)]:
        droplet(a, x, y, 2.8, 6, 1.1, .8)
    ground(a, 88)
    return a


@item("rx_meat_strips")
def _():
    a = Art()
    for i, y in enumerate((38, 50, 62, 74)):
        a.path(f"M{16+(i%2)*4} {y} C34 {y-6} 52 {y+6} 70 {y-2} C78 {y-4} 84 {y} 86 {y+4} C70 {y+8} 52 {y+14} 34 {y+8} C26 {y+6} 18 {y+6} {16+(i%2)*4} {y}", 0, 1.5)
        a.path(f"M26 {y+3} q10 -2 20 1 q12 3 24 0", 3, 1.0, .5)
    a.dots([(24, 30), (60, 30)], 1.0, 6)
    ground(a, 88)
    return a


@item("rx_game_trail")
def _():
    a = Art()
    a.path("M10 80 C30 72 36 56 52 52 C66 48 76 36 90 26", 0, 1.7)
    a.path("M10 70 C26 64 32 50 48 44 C62 40 72 30 88 18", 0, 1.7)
    for i, (x, y, ang) in enumerate([(24, 70, -30), (38, 62, -40), (52, 52, -30), (66, 44, -35), (80, 32, -40)]):
        a.path(f"M{x} {y} m-1.5 -2 q-1.5 2 0 4 m3 -4 q1.5 2 0 4", 3, 1.3)
    scatter(a, 14, 22, 70, 46, 7, "gt", 1.0, 6, .5)
    a.path("M20 40 q6 -8 12 0 M44 30 q6 -8 12 0", 6, 1.0, .4)
    ground(a, 88)
    return a


@item("rx_animal_totem")
def _():
    a = Art()
    a.rect(40, 24, 20, 56, 0, 1.8)
    a.path("M40 28 C42 18 58 18 60 28", 0, 1.8)
    a.path("M44 30 l-4 -10 l8 4 M56 30 l4 -10 l-8 4", 0, 1.5)
    a.circle(46, 36, 1.8, 3, 1.4)
    a.circle(54, 36, 1.8, 3, 1.4)
    a.path("M46 44 L50 48 L54 44", 3, 1.4)
    a.path("M42 56 l16 0 M42 62 l16 0 M44 68 l12 4", 3, 1.2, .6)
    a.path("M40 52 l-8 6 l8 4 M60 52 l8 6 l-8 4", 6, 1.5)
    mound(a, 50, 82, 36, 6, 3, 1.2, .6)
    ground(a, 88)
    return a


# ----------------------------------------------------------------------------- TOOL / EDGE / PLACE / IDEA
@item("rx_tool_chips")
def _():
    a = Art()
    a.poly([(14, 66), (22, 44), (34, 40), (38, 56), (30, 68)], 0, 1.8, close=True)
    a.path("M22 44 L30 68 M34 40 L22 60", 3, 1.0, .5)
    for (x, y, s, ang) in [(52, 54, 6, 10), (66, 68, 5, -30), (74, 48, 4.4, 40), (58, 76, 3.6, 70)]:
        flake(a, x, y, s, ang, int(x), 3, 1.4)
    sparkle(a, 50, 36, 3, 6, .8)
    a.path("M40 50 l8 -4", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_honed_edge")
def _():
    a = Art()
    slab(a, 12, 66, 66, 7, 10, 0, 1.6)
    a.poly([(20, 64), (60, 36), (74, 38), (70, 58), (26, 66)], 8, 1.7, close=True)
    a.path("M60 36 L70 58", 8, 1.0, .55)
    a.path("M24 66 L60 38", 8, 1.0, .6)
    a.path("M30 72 l20 0 M34 76 l16 0", 3, 1.0, .35)
    sparkle(a, 60, 30, 3.4, 8, .9)
    sparkle(a, 80, 46, 2.4, 8, .7)
    ground(a, 88)
    return a


@item("rx_work_spot")
def _():
    a = Art()
    a.ellipse(50, 66, 34, 11, 0, 1.6)
    a.path("M30 66 l-6 0 M70 66 l6 0 M50 58 l0 -6 M50 74 l0 6", 3, 1.4)
    a.circle(50, 66, 3, 6, 1.4)
    lump(a, 36, 60, 5, 3, 3, 6, 7, .1, 1.5)
    flake(a, 66, 70, 5, 20, 8, 6, 1.4)
    a.poly([(62, 24), (72, 24), (72, 34), (62, 34)], 8, 1.0, .6, True)
    a.path("M67 36 L67 52", 8, 1.2, .6)
    a.path("M60 22 L74 22 L67 10 Z", 8, 1.5)
    ground(a, 88)
    return a


@item("rx_rough_method")
def _():
    a = Art()
    a.path("M14 30 L40 30 L40 46 L14 46 Z", 0, 1.7)
    a.path("M60 54 L86 54 L86 70 L60 70 Z", 0, 1.7)
    a.path("M40 38 C54 38 54 62 60 62", 3, 1.5)
    a.path("M56 58 l4 4 l-6 1z", 3, 1.3)
    a.path("M20 36 l14 0 M20 41 l10 0", 3, 1.0, .5)
    a.path("M66 60 l14 0 M66 65 l10 0", 3, 1.0, .5)
    stick(a, 30, 78, 78, 24, 3, 8, 1.2, .5)
    a.dots([(18, 62), (28, 70), (46, 80)], 1.1, 6)
    ground(a, 88)
    return a


@item("rx_chipped_edge")
def _():
    a = Art()
    a.path("M14 68 L50 30 L86 68", 0, 1.8)
    a.path("M14 68 L22 66 L26 70 L34 64 L40 68 L48 62", 0, 1.6)
    a.path("M52 62 L56 66 L62 60 L68 66 L76 62 L86 68", 0, 1.6)
    a.path("M50 36 L50 60", 3, 1.0, .45)
    for (x, y, s, ang) in [(38, 82, 4, 10), (66, 80, 3.6, -30), (52, 76, 2.8, 60)]:
        flake(a, x, y, s, ang, int(x), 3, 1.3)
    a.path("M60 52 l8 -6 M62 44 l6 -4", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_blaze_mark")
def _():
    a = Art()
    a.rect(34, 18, 32, 64, 0, 1.8, rx=3)
    a.path("M34 30 C40 34 60 34 66 30 M34 70 C40 74 60 74 66 70", 3, 1.0, .5)
    a.poly([(40, 36), (60, 36), (60, 56), (40, 56)], 3, 1.6, close=True)
    a.path("M42 38 l16 16", 6, 1.2, .6)
    a.path("M70 40 L84 34 M72 50 L88 50", 6, 1.2, .55)
    stick(a, 76, 74, 90, 62, 2.6, 8, 1.4)
    a.path("M90 62 l-8 0 l3 8", 8, 1.4)
    ground(a, 88)
    return a


@item("rx_scored_line")
def _():
    a = Art()
    a.poly([(14, 56), (30, 36), (84, 36), (86, 60), (70, 72), (22, 72)], 0, 1.7, close=True)
    a.path("M24 54 L74 54", 3, 1.9)
    a.path("M24 54 L74 54", 6, 1.0, .5)
    a.path("M30 48 l0 12 M42 48 l0 12 M54 48 l0 12 M66 48 l0 12", 6, 1.0, .5)
    a.path("M74 54 L86 30", 8, 1.5)
    a.path("M86 30 l-8 2 l4 6 z", 8, 1.4)
    ground(a, 88)
    return a


@item("rx_worn_path")
def _():
    a = Art()
    a.path("M26 86 C30 66 44 62 46 46 C48 34 40 26 46 14", 0, 1.8)
    a.path("M54 86 C56 70 66 64 66 50 C66 38 58 30 60 16", 0, 1.8)
    for i, (x, y) in enumerate([(40, 76), (50, 68), (52, 56), (58, 44), (54, 32), (52, 22)]):
        a.ellipse(x, y, 2.4, 1.4, 3, 1.1, .6)
    scatter(a, 12, 20, 36, 84, 6, "wp1", 1.0, 6, .5)
    scatter(a, 70, 24, 90, 84, 6, "wp2", 1.0, 6, .5)
    a.path("M10 50 q6 -8 10 0 M76 40 q6 -8 10 0", 3, 1.0, .45)
    ground(a, 88)
    return a


@item("rx_landmark")
def _():
    a = Art()
    a.path("M40 80 L36 40 L44 18 L58 22 L64 44 L60 80", 0, 1.9)
    a.path("M44 28 L50 52 L46 76 M58 30 L54 60", 3, 1.0, .5)
    a.path("M36 40 C44 44 56 46 64 44", 3, 1.0, .5)
    stick(a, 80, 80, 80, 40, 3, 8, 1.5)
    a.path("M80 40 l12 6 l-12 6z", 8, 1.4)
    scatter(a, 14, 66, 34, 82, 6, "lm", 1.0, 3, .5)
    for x in (22, 86):
        a.path(f"M{x} 78 q-6 -10 0 -18 q6 8 0 18", 6, 1.2, .5)
    ground(a, 88)
    return a


@item("rx_hunch")
def _():
    a = Art()
    a.path("M30 52 C30 28 70 28 70 52 C70 62 62 64 60 72 L40 72 C38 64 30 62 30 52", 0, 1.8)
    a.path("M40 72 L60 72 M42 78 L58 78 M45 84 L55 84", 0, 1.5)
    a.path("M44 60 C44 50 56 50 56 44 C56 38 46 40 46 46", 3, 1.6)
    a.dot(48, 66, 1.4, 3, .9)
    for i, ang in enumerate(range(-60, 61, 30)):
        x1, y1 = 50 + 28 * math.sin(math.radians(ang)), 38 - 28 * math.cos(math.radians(ang)) + 18
        x2, y2 = 50 + 36 * math.sin(math.radians(ang)), 38 - 36 * math.cos(math.radians(ang)) + 18
        a.line(x1, y1 - 10, x2, y2 - 14, 6, 1.2, .6)
    ground(a, 88)
    return a


# ----------------------------------------------------------------------------- GENERIC
@item("rx_metal_filings")
def _():
    a = Art()
    slab(a, 14, 66, 58, 7, 9, 0, 1.6)
    mound(a, 44, 66, 30, 10, 3, 1.4)
    for i, (x, y, ang) in enumerate([(34, 62, 20), (42, 60, -30), (50, 62, 60), (56, 64, -10), (38, 64, 80), (46, 58, 40)]):
        a.line(x - 3, y, x + 3, y + (i % 3) - 1, 6, 1.5)
    a.path("M70 56 L84 30 L90 34 L76 62 Z", 8, 1.6)
    a.path("M72 58 L78 62", 8, 1.0, .5)
    scatter(a, 66, 40, 80, 62, 8, "mf", .8, 6, .6)
    ground(a, 88)
    return a


@item("rx_glass_shards")
def _():
    a = Art()
    a.poly([(20, 60), (36, 34), (48, 62)], 0, 1.8, close=True)
    a.poly([(50, 70), (62, 40), (82, 58), (74, 74)], 0, 1.8, close=True)
    a.poly([(30, 78), (44, 70), (52, 80)], 3, 1.6, close=True)
    a.path("M36 34 L34 54 M62 40 L66 66", 6, 1.0, .5)
    a.path("M26 56 L36 42", 6, 1.0, .6)
    for (x, y) in [(18, 40), (88, 44), (60, 26)]:
        sparkle(a, x, y, 3.2, 8, .85)
    ground(a, 88)
    return a


@item("rx_worn_parts")
def _():
    a = Art()
    a.path(gear_pts := "M14 52 l4 -2 l2 -5 l5 0 l3 4 l5 1 l1 5 l-3 4 l1 5 l-5 3 l-4 -2 l-5 2 l-3 -4 l-4 -3 Z", 0, 1.7)
    a.circle(28, 56, 5, 3, 1.4)
    a.poly([(52, 40), (68, 34), (84, 46), (78, 62), (60, 66), (50, 56)], 0, 1.7, close=True)
    a.path("M58 42 l8 6 M62 56 l10 -4", 3, 1.0, .5)
    a.path("M56 50 l-3 3 l5 2", 3, 1.3)
    a.poly([(34, 70), (50, 74), (46, 82), (30, 80)], 3, 1.5, close=True)
    scatter(a, 20, 66, 80, 82, 7, "wpa", .9, 6, .6)
    ground(a, 88)
    return a


@item("rx_static_spark")
def _():
    a = Art()
    a.path("M56 14 L38 46 L52 46 L40 86 L68 40 L54 40 L66 14 Z", 0, 1.9)
    a.path("M54 22 L44 44 M52 52 L46 74", 3, 1.0, .5)
    for (x, y) in [(22, 34), (78, 28), (84, 62), (20, 70)]:
        sparkle(a, x, y, 4, 6, .8)
    a.path("M14 50 q6 -6 10 0 M78 48 q6 -6 10 0", 6, 1.1, .5)
    ground(a, 90)
    return a


@item("rx_noise_burst")
def _():
    a = Art()
    a.circle(50, 52, 10, 0, 1.9)
    a.circle(50, 52, 22, 3, 1.3, .8)
    a.path("M50 52 m-34 0 a34 34 0 1 1 68 0", 3, 1.1, .55)
    for i in range(10):
        ang = i / 10 * 2 * math.pi
        a.line(50 + 28 * math.cos(ang), 52 + 28 * math.sin(ang), 50 + 38 * math.cos(ang), 52 + 38 * math.sin(ang), 6, 1.6 if i % 2 else 1.0, None if i % 2 else .5)
    a.path("M44 52 l3 -6 l3 12 l3 -12 l3 6", 6, 1.5)
    ground(a, 90)
    return a
