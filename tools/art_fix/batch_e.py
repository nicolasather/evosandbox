"""Batch E — worked states from data/processing.json that had no drawing (8)."""
from __future__ import annotations
from lib import *  # noqa: F401,F403


@item("wet_clay")
def _():
    a = Art()
    lump(a, 50, 62, 32, 16, 5, 0, 9, .18, 1.9)
    a.path("M28 60 C36 54 44 66 52 60 C60 54 68 64 74 58", 3, 1.5)
    a.path("M34 68 C42 64 52 72 62 66", 3, 1.0, .5)
    for (x, y, s) in [(30, 36, 3.4), (50, 28, 4), (70, 36, 3.2)]:
        droplet(a, x, y, s, 6, 1.2)
    a.path("M20 70 q10 -3 20 0 t20 0 t20 0", 3, 1.0, .4)
    ground(a, 88)
    return a


@item("shaped_clay")
def _():
    a = Art()
    vessel(a, [(30, 14), (36, 20), (52, 26), (72, 18)], 50, 0, 1.9)
    a.path("M30 52 C38 58 62 58 70 52", 3, 1.2, .6)
    a.path("M26 46 C28 40 34 38 38 40", 3, 1.2, .5)
    a.path("M76 40 C86 40 88 58 78 60", 0, 1.7)
    for (x, y) in [(40, 44), (58, 40), (50, 62)]:
        a.dot(x, y, 1.2, 6, .6)
    a.path("M70 16 l12 -8 l4 6 l-12 8 z", 8, 1.5)
    ground(a, 88)
    return a


@item("dried_clay")
def _():
    a = Art()
    a.path("M14 58 C14 40 30 34 50 34 C70 34 86 40 86 58 C86 70 70 76 50 76 C30 76 14 70 14 58 Z", 0, 1.9)
    a.path("M30 40 L36 52 L30 62 M52 34 L50 48 L60 56 L56 76 M70 40 L66 52 L78 62", 3, 1.4)
    a.path("M36 52 L50 48 M60 56 L76 52", 3, 1.0, .5)
    for x in (34, 52, 70):
        a.path(f"M{x} 22 l0 -6 M{x-3} 19 l6 0", 6, 1.0, .5)
    a.path("M22 66 q10 4 22 2", 6, 1.0, .4)
    ground(a, 88)
    return a


@item("shavings")
def _():
    a = Art()
    for (cx, cy, r0, tn, sd, st) in [(30, 60, 4.6, 1.6, 5, .6), (60, 64, 4, 1.4, 6, 1.8), (48, 38, 3.4, 1.2, 7, 2.6)]:
        curl(a, cx, cy, r0, tn, sd, 0, 1.5, None, .7, st)
        curl(a, cx, cy, r0 + 1.6, tn, sd, 3, 1.0, .6, .7, st)
    a.path("M70 40 C76 30 86 32 84 42 C82 50 72 48 76 42", 6, 1.5)
    a.poly([(14, 76), (36, 70), (40, 76), (18, 82)], 0, 1.6, close=True)
    a.path("M40 74 L52 72", 3, 1.0, .5)
    ground(a, 90)
    return a


@item("flour")
def _():
    a = Art()
    a.path("M22 50 C22 80 78 80 78 50 Z", 0, 1.9)
    a.ellipse(50, 50, 28, 7, 0, 1.6)
    mound(a, 50, 50, 44, 16, 3, 1.5)
    scatter(a, 34, 40, 66, 50, 12, "fl", .8, 6, .6)
    a.path("M34 66 C44 72 56 72 66 66", 3, 1.0, .5)
    puff(a, 78, 34, 3, 6, .5)
    puff(a, 22, 30, 2.4, 6, .45)
    a.path("M46 26 q-2 -8 4 -10 q6 2 4 10", 8, 1.3)
    a.path("M50 16 l0 -6 M46 20 l-4 -4 M54 20 l4 -4", 8, 1.0, .6)
    ground(a, 90)
    return a


@item("polished_stone")
def _():
    a = Art()
    lump(a, 50, 58, 28, 20, 4, 0, 9, .06, 1.9)
    a.path("M30 52 C34 44 46 40 56 42", 3, 1.6, .7)
    a.path("M34 60 C44 66 60 66 70 58", 3, 1.0, .5)
    sparkle(a, 36, 38, 4, 8, .9)
    sparkle(a, 70, 42, 3, 8, .8)
    sparkle(a, 58, 30, 2.4, 8, .7)
    a.path("M20 76 q10 4 24 4", 3, 1.0, .35)
    ground(a, 90)
    return a


@item("molten_copper")
def _():
    a = Art()
    a.path("M20 46 L80 46 L72 78 L28 78 Z", 0, 1.9)
    a.ellipse(50, 46, 30, 6, 0, 1.7)
    a.path("M24 48 C34 54 44 50 52 54 C60 50 68 54 76 48", 3, 1.5)
    for (x, y) in [(36, 44), (52, 42), (64, 45)]:
        a.circle(x, y, 2.4, 6, 1.2)
    flame(a, 38, 90, 10, 6, 1.3)
    flame(a, 62, 90, 10, 6, 1.3)
    heat(a, 42, 34, 16, 8)
    heat(a, 58, 32, 20, 8)
    a.path("M80 52 L90 52", 0, 1.8)
    ground(a, 92)
    return a


@item("poured_copper")
def _():
    a = Art()
    a.path("M16 28 L48 28 L44 44 L22 44 Z", 0, 1.8)
    a.path("M44 34 L58 30", 0, 1.8)
    a.path("M56 34 C60 44 58 52 54 60", 3, 2.6)
    a.path("M56 34 C60 44 58 52 54 60", 6, 1.0, .5)
    iso_box(a, 30, 62, 40, 14, 10, 0, 1.8)
    a.poly([(36, 66), (60, 66), (60, 72), (36, 72)], 3, 1.5, close=True)
    droplet(a, 54, 56, 3.2, 8, 1.4)
    sparkle(a, 78, 54, 3.2, 8, .8)
    sparkle(a, 20, 58, 2.6, 8, .7)
    ground(a, 90)
    return a
