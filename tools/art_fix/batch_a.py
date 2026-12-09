"""Batch A — reaction by-products: stone, wood and bone rows (33 items)."""
from __future__ import annotations
from lib import *  # noqa: F401,F403


# ----------------------------------------------------------------------------- STONE
@item("rx_stone_grit")
def _():
    a = Art()
    slab(a, 16, 66, 56, 8, 8, 0)
    mound(a, 44, 66, 36, 15, 3, 1.4)
    for i, (x, y, s) in enumerate([(34, 62, 2.6), (40, 58, 2.2), (47, 61, 2.8), (53, 63, 2.1), (43, 64, 1.8), (37, 65, 1.6), (50, 57, 1.7), (30, 65, 1.5)]):
        grain(a, x, y, s, 40 + i, 3)
    scatter(a, 62, 34, 86, 56, 11, "grit1", .9, 6, .7)
    a.path("M70 62 L60 52", 6, 1.0, .45)
    grain(a, 78, 70, 4, 9, 8, 1.4)
    grain(a, 84, 76, 2.8, 10, 8, 1.2)
    ground(a, 86)
    return a


@item("rx_wood_shavings")
def _():
    a = Art()
    for (cx, cy, r0, tn, sd, z, st) in [(30, 58, 5, 1.7, 1, 0, .4), (62, 62, 4.2, 1.5, 2, 0, 1.6), (46, 38, 3.6, 1.3, 3, 3, 2.4), (74, 36, 3, 1.1, 4, 3, .8)]:
        curl(a, cx, cy, r0, tn, sd, z, 1.5 if z == 0 else 1.1, None, .7, st)
        curl(a, cx, cy, r0 + 1.7, tn, sd, z, 1.1, .6, .7, st)
    a.path("M14 78 C28 72 40 77 54 73 C66 70 76 76 88 72", 0, 1.6)
    a.path("M22 82 C32 78 44 82 56 79", 3, 1.0, .45)
    stick(a, 10, 30, 28, 22, 4.4, 6, 1.6)
    a.path("M26 20 L31 25", 6, 1.2, .6)
    ground(a, 86)
    return a


@item("rx_bone_dust")
def _():
    a = Art()
    bone(a, 22, 40, 58, 28, 3.6, 3.2, 8, 1.6)
    mound(a, 48, 78, 52, 18, 0, 1.6)
    scatter(a, 30, 62, 66, 78, 14, "bd", .8, 3, .55)
    for i in range(3):
        puff(a, 70 + i * 6, 52 - i * 8, 2.4 - i * .3, 3, .55 - i * .08)
    scatter(a, 34, 36, 54, 60, 9, "bd2", .7, 6, .5)
    a.path("M38 44 L36 52 M46 40 L45 48 M54 37 L53 44", 6, 1.0, .45)
    ground(a, 86)
    return a


@item("rx_frayed_strands")
def _():
    a = Art()
    for i, dy in enumerate((-5, -2.5, 0, 2.5, 5)):
        x2 = 82 + (i % 2) * 4
        a.path(f"M16 {n(52+dy*.3)} C34 {n(50+dy)} 50 {n(52+dy*2)} 64 {n(52+dy*2.4)} C{n(70)} {n(52+dy*2.6)} {n(76)} {n(52+dy*3.6)} {n(x2)} {n(52+dy*4.2)}", 0, 1.5 if i % 2 == 0 else 1.2)
        a.path(f"M{n(x2)} {n(52+dy*4.2)} q3 -2 4 -6 M{n(x2)} {n(52+dy*4.2)} q4 2 6 5", 3, 1.0, .55)
    a.rect(10, 44, 10, 16, 0, 1.6, rx=2)
    a.path("M12 48 L18 47 M12 52 L18 51 M12 56 L18 55", 3, 1.0, .5)
    a.path("M26 70 q6 -4 12 0 t12 0", 3, 1.0, .4)
    ground(a, 86)
    return a


@item("rx_gritty_paste")
def _():
    a = Art()
    slab(a, 14, 62, 62, 7, 10, 0)
    lump(a, 42, 56, 22, 9, 5, 0, 9, .16, 1.6)
    a.path("M26 56 q8 -5 16 0 t16 0", 3, 1.1, .55)
    a.path("M30 61 q7 -3 14 0", 3, 1.0, .45)
    scatter(a, 28, 50, 58, 60, 10, "gp", .9, 6)
    grain(a, 78, 50, 3.4, 3, 8, 1.4)
    grain(a, 72, 44, 2.4, 4, 8, 1.2)
    a.path("M86 32 C80 40 74 42 70 46", 8, 1.6)
    a.path("M86 32 L90 28", 8, 1.6)
    ground(a, 86)
    return a


@item("rx_rinsed_gravel")
def _():
    a = Art()
    a.path("M12 54 C12 70 30 76 50 76 C70 76 88 70 88 54", 0, 1.8)
    a.path("M12 54 L88 54", 0, 1.4)
    pebbles(a, 50, 62, 30, 9, 9, 7, 3, (3.4, 5), 1.3)
    waves(a, 18, 84, 48, 2, 2, 12, 6, 1.1, .55, 5)
    droplet(a, 30, 34, 3, 6, 1.1)
    droplet(a, 70, 30, 2.6, 6, 1.1)
    droplet(a, 56, 24, 2.2, 6, 1.0, .6)
    ground(a, 86)
    return a


@item("rx_heated_stone")
def _():
    a = Art()
    lump(a, 50, 62, 20, 14, 8, 0, 8, .1, 1.8)
    a.path("M40 56 L46 62 L44 70 M58 54 L55 62 L60 68", 3, 1.1, .55)
    flame(a, 36, 78, 10, 6, 1.4)
    flame(a, 50, 80, 13, 6, 1.4)
    flame(a, 64, 78, 10, 6, 1.4)
    heat(a, 42, 44, 16, 3)
    heat(a, 52, 42, 20, 3)
    heat(a, 62, 44, 15, 3)
    ground(a, 86)
    return a


@item("rx_pounded_hide")
def _():
    a = Art()
    pts = [(14, 56), (22, 44), (34, 42), (46, 38), (58, 42), (72, 40), (84, 48), (80, 58), (86, 68), (74, 72), (66, 66), (52, 72), (40, 68), (28, 74), (22, 66)]
    a.path(smooth_d(pts, close=True), 0, 1.8)
    lump(a, 48, 52, 9, 7, 2, 8, 7, .1, 1.7)
    for ang in range(0, 360, 60):
        x1, y1 = 48 + 14 * math.cos(math.radians(ang)), 52 + 11 * math.sin(math.radians(ang))
        x2, y2 = 48 + 20 * math.cos(math.radians(ang)), 52 + 16 * math.sin(math.radians(ang))
        a.line(x1, y1, x2, y2, 3, 1.0, .5)
    a.path("M20 60 q6 -3 12 0 M62 62 q6 -3 12 0", 3, 1.0, .4)
    ground(a, 86)
    return a


@item("rx_knapping_flakes")
def _():
    a = Art()
    lump(a, 34, 62, 18, 13, 3, 0, 7, .12, 1.8)
    a.path("M24 58 L34 50 L44 58 M34 50 L34 62 M26 68 L42 66", 3, 1.1, .55)
    flake(a, 66, 44, 11, -22, 1, 0, 1.6)
    flake(a, 76, 62, 8, 18, 2, 0, 1.5)
    flake(a, 60, 74, 6, -50, 3, 0, 1.4)
    a.path("M52 46 L58 44 M54 54 L62 52", 6, 1.0, .5)
    sparkle(a, 50, 34, 3, 6, .7)
    sparkle(a, 84, 42, 2.2, 6, .6)
    ground(a, 86)
    return a


@item("rx_honing_dust")
def _():
    a = Art()
    slab(a, 12, 64, 64, 7, 10, 0, 1.6)
    a.path("M26 61 L70 52 L70 56 L26 65 Z", 8, 1.6)
    a.path("M28 63 L68 55", 8, 1.0, .5)
    scatter(a, 20, 54, 80, 64, 14, "hd", .75, 3, .6)
    puff(a, 78, 42, 2.4, 6, .5)
    puff(a, 84, 34, 1.9, 6, .45)
    a.path("M22 70 L70 70 M26 74 L66 74", 3, 1.0, .35)
    ground(a, 86)
    return a


@item("rx_stone_cairn")
def _():
    a = Art()
    for i, (cx, cy, rx, ry, sd) in enumerate([(50, 76, 26, 8, 1), (48, 63, 19, 7, 2), (52, 52, 14, 6, 3), (49, 43, 10, 5, 4), (51, 35, 6, 4, 5)]):
        lump(a, cx, cy, rx, ry, sd, 0 if i % 2 == 0 else 2, 8, .1, 1.6)
        a.path(f"M{n(cx-rx*.4)} {n(cy+ry*.2)} q{n(rx*.4)} {n(ry*.5)} {n(rx*.9)} 0", 5, 1.0, .45)
    scatter(a, 16, 78, 82, 84, 5, "ca", .9, 3, .6)
    ground(a, 86)
    return a


@item("rx_scratch_mark")
def _():
    a = Art()
    pts = [(14, 66), (22, 38), (46, 26), (72, 30), (88, 48), (84, 70), (50, 76)]
    a.path(smooth_d(pts, close=True), 0, 1.8)
    for i, (x1, y1, x2, y2) in enumerate([(30, 56, 56, 42), (32, 62, 62, 47), (34, 68, 66, 52)]):
        a.line(x1, y1, x2, y2, 3, 1.6)
    a.path("M52 62 L60 40 M58 64 L66 44", 6, 1.2, .6)
    a.path("M26 44 L40 36", 3, 1.0, .4)
    grain(a, 74, 24, 3.2, 7, 8, 1.4)
    a.line(74, 28, 66, 40, 8, 1.4)
    ground(a, 86)
    return a


# ----------------------------------------------------------------------------- WOOD
@item("rx_kindling")
def _():
    a = Art()
    for (x1, y1, x2, y2, t) in [(18, 72, 70, 50, 3.2), (24, 52, 78, 74, 3.0), (30, 78, 84, 62, 3.4), (22, 64, 74, 60, 2.6), (40, 44, 64, 78, 2.6)]:
        stick(a, x1, y1, x2, y2, t, 0, 1.5)
    a.path("M30 66 L36 63 M52 60 L58 57 M60 70 L66 67", 3, 1.0, .5)
    a.dots([(26, 74), (80, 70)], 1.1, 3)
    ground(a, 86)
    return a


@item("rx_wooden_peg")
def _():
    a = Art()
    a.path("M40 20 L60 20 L60 28 L56 30 L56 70 L50 84 L44 70 L44 30 L40 28 Z", 0, 1.8)
    a.path("M44 40 L56 40 M44 50 L56 50", 3, 1.0, .5)
    a.path("M46 60 L54 60", 3, 1.0, .45)
    a.line(50, 30, 50, 80, 6, 1.0, .4)
    stick(a, 72, 74, 86, 40, 3, 8, 1.4)
    a.path("M70 80 L84 46", 8, 1.0, .5)
    ground(a, 86)
    return a


@item("rx_tied_bundle")
def _():
    a = Art()
    for i, y in enumerate((38, 45, 52, 59, 66)):
        stick(a, 16, y + (i % 2), 84, y - (i % 2), 5.6, 0, 1.5, cap=True)
    for x in (34, 66):
        a.path(f"M{x-3} 34 C{x-5} 46 {x-5} 60 {x-3} 72 M{x+3} 34 C{x+5} 46 {x+5} 60 {x+3} 72", 3, 1.6)
        a.path(f"M{x-3} 52 L{x+3} 48", 6, 1.2, .6)
    a.path("M34 72 q-3 6 -6 10 M34 72 q4 6 6 10", 6, 1.2)
    ground(a, 86)
    return a


@item("rx_mud_daub")
def _():
    a = Art()
    for x in (22, 38, 54, 70):
        stick(a, x, 28, x, 78, 4, 0, 1.5)
    for y in (38, 52, 66):
        a.path(f"M16 {y} C30 {y-4} 44 {y+4} 58 {y} C68 {y-3} 78 {y+3} 86 {y}", 3, 1.4, .8)
    lump(a, 56, 54, 22, 14, 6, 8, 9, .2, 1.8)
    a.path("M42 52 q8 -5 16 0 t14 0 M46 60 q6 -3 12 0", 9, 1.0, .5)
    scatter(a, 40, 46, 72, 62, 6, "md", .8, 9, .55)
    ground(a, 86)
    return a


@item("rx_soaked_wood")
def _():
    a = Art()
    a.path("M12 60 L88 60 L88 78 C88 82 84 84 80 84 L20 84 C16 84 12 82 12 78 Z", 0, 1.8)
    stick(a, 22, 66, 78, 70, 8, 3, 1.6)
    stick(a, 28, 70, 74, 74, 6, 3, 1.4)
    a.path("M16 62 C30 58 40 66 54 61 C66 57 76 64 86 60", 6, 1.3, .7)
    waves(a, 20, 80, 66, 1, 1.4, 9, 6, 1.0, .45)
    for i, (x, y) in enumerate([(30, 44), (46, 36), (62, 46), (74, 38)]):
        droplet(a, x, y, 3 - i * .2, 6, 1.1)
    ground(a, 88)
    return a


@item("rx_embers")
def _():
    a = Art()
    a.path("M14 78 C20 66 32 62 50 62 C68 62 80 66 86 78", 0, 1.8)
    for i, (x, y, s) in enumerate([(30, 70, 3.4), (42, 66, 4), (54, 68, 3.2), (66, 66, 3.8), (76, 72, 2.8), (48, 74, 2.6)]):
        grain(a, x, y, s, 20 + i, 3, 1.3)
    for (x, y) in [(36, 48), (48, 40), (58, 46), (66, 34), (42, 30), (54, 24)]:
        a.dot(x, y, 1.1, 6, .85)
    a.path("M40 60 q-2 -8 2 -14 M52 60 q3 -10 -1 -22 M64 60 q-3 -8 2 -16", 6, 1.1, .5)
    smoke(a, 50, 22, 12, 6, .4, 3)
    ground(a, 86)
    return a


@item("rx_pegged_hide")
def _():
    a = Art()
    pts = [(24, 30), (50, 26), (76, 30), (82, 52), (76, 74), (50, 78), (24, 74), (18, 52)]
    a.path(smooth_d(pts, close=True), 0, 1.7)
    for (x, y) in [(24, 30), (76, 30), (76, 74), (24, 74)]:
        a.path(f"M{x-4} {y+3} L{x} {y-6} L{x+4} {y+3}", 8, 1.6)
        a.line(x, y - 6, x, y - 11, 8, 1.6)
        a.path(f"M{x} {y} L{x+(50-x)*.14} {y+(52-y)*.14}", 3, 1.1, .5)
    a.path("M34 46 q8 -4 16 0 t16 0 M34 58 q8 -4 16 0 t14 0", 3, 1.0, .45)
    ground(a, 88)
    return a


@item("rx_notched_stick")
def _():
    a = Art()
    stick(a, 14, 66, 86, 38, 6.4, 0, 1.8)
    for i in range(6):
        t = (i + .8) / 6.8
        x, y = 14 + 72 * t, 66 - 28 * t
        a.path(f"M{n(x-1.5)} {n(y-5)} L{n(x+1.5)} {n(y)} L{n(x-1.5)} {n(y+5)}", 3, 1.4)
    a.path("M16 70 L84 44", 3, 1.0, .35)
    a.dots([(20, 52), (30, 44), (40, 38)], 1.1, 6)
    ground(a, 86)
    return a


@item("rx_wood_chips")
def _():
    a = Art()
    mound(a, 48, 80, 62, 20, 0, 1.4)
    for i, (x, y, ang) in enumerate([(30, 74, 20), (44, 68, -25), (58, 72, 40), (70, 76, -10), (38, 78, 70), (52, 62, 10)]):
        a.poly([rot((x + dx, y + dy), ang, (x, y)) for dx, dy in [(-6, -2), (5, -3), (7, 2), (-4, 3)]], 3 if i % 2 else 0, 1.4, close=True)
        a.line(x - 3, y, x + 3, y, 6, .9, .5)
    for (x, y, ang) in [(76, 50, 30), (84, 40, -20)]:
        a.poly([rot((x + dx, y + dy), ang, (x, y)) for dx, dy in [(-5, -2), (5, -3), (6, 2), (-3, 3)]], 8, 1.4, close=True)
    a.path("M70 58 L80 54 M76 52 L82 46", 8, 1.0, .45)
    ground(a, 86)
    return a


@item("rx_brush_pile")
def _():
    a = Art()
    rnd = R("brush")
    for i in range(9):
        x1 = 14 + rnd.uniform(0, 20)
        y1 = 78 - rnd.uniform(0, 8)
        x2 = 62 + rnd.uniform(0, 26)
        y2 = 44 + rnd.uniform(0, 28)
        a.path(f"M{n(x1)} {n(y1)} L{n(x2)} {n(y2)}", 0, 1.5)
        if i % 2 == 0:
            xm, ym = (x1 + x2) / 2, (y1 + y2) / 2
            a.path(f"M{n(xm)} {n(ym)} l8 -7 M{n(xm)} {n(ym)} l6 8", 3, 1.0, .5)
    for (x, y) in [(70, 42), (80, 52), (60, 38), (84, 64)]:
        a.path(f"M{x} {y} q4 -6 8 -2 q-2 6 -8 2z", 6, 1.2)
    ground(a, 86)
    return a


@item("rx_marked_stick")
def _():
    a = Art()
    stick(a, 18, 78, 62, 22, 6, 0, 1.8)
    for i, t in enumerate((.25, .42, .59, .76)):
        x, y = 18 + 44 * t, 78 - 56 * t
        a.path(f"M{n(x-4)} {n(y-1)} l8 -3", 3, 1.5)
    a.path("M70 30 l12 0 M76 24 l0 12", 6, 1.8)
    a.circle(76, 30, 9, 6, 1.1, .5)
    a.path("M24 78 L66 24", 3, 1.0, .35)
    ground(a, 86)
    return a


# ----------------------------------------------------------------------------- BONE
@item("rx_bone_splinters")
def _():
    a = Art()
    for (x1, y1, x2, y2) in [(18, 70, 70, 40), (24, 46, 80, 62), (30, 80, 76, 74)]:
        L = math.hypot(x2 - x1, y2 - y1)
        a.poly([(x1, y1), ((x1 + x2) / 2, (y1 + y2) / 2 - 3), (x2, y2), ((x1 + x2) / 2 + 2, (y1 + y2) / 2 + 3)], 0, 1.6, close=True)
        a.line(x1 + 6, y1, x2 - 6, y2, 3, 1.0, .5)
    a.path("M46 36 l-6 -8 M60 30 l4 -8", 6, 1.0, .5)
    a.dots([(34, 62), (56, 58), (66, 70)], 1.1, 3)
    ground(a, 86)
    return a


@item("rx_bone_rattle")
def _():
    a = Art()
    a.path("M14 30 C34 26 66 26 86 30", 0, 1.6)
    for i, x in enumerate((24, 40, 56, 72)):
        a.line(x, 28, x, 38, 0, 1.4)
        bone(a, x, 38, x + (i % 2) * 3, 62 + (i % 3) * 4, 3, 2.6, 3 if i % 2 else 0, 1.5)
    a.path("M20 76 q-6 -4 -10 -10 M80 76 q6 -4 10 -10", 6, 1.2, .55)
    a.path("M30 78 q-2 -5 2 -8", 6, 1.0, .5)
    stick(a, 50, 8, 50, 28, 3, 8, 1.5)
    ground(a, 86)
    return a


@item("rx_bone_meal")
def _():
    a = Art()
    a.path("M20 52 C20 76 34 82 50 82 C66 82 80 76 80 52 Z", 0, 1.8)
    a.ellipse(50, 52, 30, 7, 0, 1.6)
    mound(a, 50, 52, 44, 12, 3, 1.5)
    scatter(a, 34, 44, 66, 52, 10, "bm", .8, 3, .6)
    a.path("M30 62 C34 70 42 74 50 74", 6, 1.0, .4)
    bone(a, 70, 28, 88, 18, 3, 2.4, 8, 1.4)
    stick(a, 56, 20, 70, 38, 5, 8, 1.5)
    ground(a, 88)
    return a


@item("rx_bone_broth")
def _():
    a = Art()
    vessel(a, [(40, 28), (48, 32), (64, 30), (76, 20)], 50, 0, 1.8)
    a.ellipse(50, 41, 24, 5, 3, 1.0, .5)
    bone(a, 40, 40, 62, 34, 3, 2.4, 6, 1.4)
    for x in (40, 52, 62):
        smoke(a, x, 30, 16, 6, .5, 3)
    a.path("M30 52 C40 58 60 58 70 52", 3, 1.0, .4)
    ground(a, 86)
    return a


@item("rx_burnt_bone")
def _():
    a = Art()
    bone(a, 18, 66, 78, 44, 6, 4.4, 0, 1.8)
    a.path("M24 64 L30 60 L28 70 M44 58 L50 54 L48 64 M62 52 L68 48 L66 58", 3, 1.1, .6)
    for (x, y) in [(30, 54), (50, 46), (70, 42)]:
        a.path(f"M{x} {y} L{x+2} {y-3} L{x+4} {y}", 6, 1.0, .5)
    smoke(a, 82, 40, 20, 6, .5, 4)
    flame(a, 34, 82, 7, 6, 1.3)
    flame(a, 60, 82, 8, 6, 1.3)
    ground(a, 86)
    return a


@item("rx_marrow_scrapings")
def _():
    a = Art()
    bone(a, 14, 36, 62, 24, 8, 5, 0, 1.8)
    a.path("M20 36 L56 28", 3, 1.0, .5)
    stick(a, 54, 56, 80, 36, 3, 8, 1.5)
    a.path("M80 36 l4 -6 l3 8 z", 8, 1.4)
    for i, (x, y) in enumerate([(30, 56), (40, 62), (50, 66)]):
        a.path(f"M{x-8} {y} q8 -8 16 0 q-8 4 -16 0", 3, 1.3)
    droplet(a, 70, 62, 3, 6, 1.1)
    a.dots([(24, 52), (36, 70)], 1.1, 3)
    ground(a, 86)
    return a


@item("rx_bone_chips")
def _():
    a = Art()
    bone(a, 14, 46, 52, 34, 6, 4, 0, 1.7)
    for (x, y, ang, s) in [(60, 50, 20, 6), (74, 62, -30, 5), (66, 74, 50, 4)]:
        a.poly([rot((x + dx * s / 5, y + dy * s / 5), ang, (x, y)) for dx, dy in [(-6, -2), (5, -3), (7, 2), (-4, 3)]], 3, 1.5, close=True)
        a.line(x - 2, y, x + 3, y, 6, 1.0, .5)
    a.path("M54 38 L60 44 M52 42 L58 52", 6, 1.0, .5)
    grain(a, 84, 50, 3, 11, 8, 1.4)
    ground(a, 86)
    return a


@item("rx_bone_slivers")
def _():
    a = Art()
    for i, (x, y, L, ang) in enumerate([(22, 40, 44, -10), (24, 54, 52, 4), (30, 68, 40, -4), (40, 78, 36, 8)]):
        p0 = (x, y)
        p1 = rot((x + L, y), ang, p0)
        a.poly([p0, rot((x + L * .5, y - 2.2), ang, p0), p1, rot((x + L * .5, y + 1.8), ang, p0)], 0 if i % 2 == 0 else 3, 1.5, close=True)
    a.path("M70 28 l8 -6 M76 38 l10 -2", 6, 1.0, .45)
    a.dots([(82, 62), (86, 70)], 1.1, 6)
    ground(a, 86)
    return a


@item("rx_midden_heap")
def _():
    a = Art()
    mound(a, 50, 80, 70, 40, 0, 1.8)
    bone(a, 30, 66, 48, 60, 3, 2.6, 3, 1.4)
    a.path("M54 54 C60 50 68 54 66 60 C62 64 56 62 54 54", 3, 1.3)
    a.poly([(40, 74), (46, 70), (52, 74), (46, 78)], 3, 1.3, close=True)
    a.path("M58 70 l10 -4 l2 8 l-10 2z", 3, 1.3)
    scatter(a, 28, 58, 72, 78, 10, "mh", .8, 6, .55)
    a.path("M36 48 C44 36 56 34 62 44", 6, 1.0, .4)
    ground(a, 86)
    return a


@item("rx_notched_bone")
def _():
    a = Art()
    bone(a, 14, 62, 86, 42, 7, 4.4, 0, 1.8)
    for i in range(7):
        t = (i + 1.3) / 8.8
        x, y = 14 + 72 * t, 62 - 20 * t
        a.path(f"M{n(x-1.2)} {n(y-4)} L{n(x+.6)} {n(y)} L{n(x-1.2)} {n(y+4)}", 3, 1.3)
    a.path("M16 66 L84 46", 3, 1.0, .35)
    a.dots([(30, 80), (50, 76), (70, 70)], 1.0, 6, .6)
    ground(a, 86)
    return a
