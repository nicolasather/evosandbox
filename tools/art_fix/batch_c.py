"""Batch C — versatile by-products, part 1 (materials, parts, tools): 46 items."""
from __future__ import annotations
from lib import *  # noqa: F401,F403


@item("rx_binder")
def _():
    a = Art()
    a.path("M20 52 C20 76 34 82 50 82 C66 82 80 76 80 52 Z", 0, 1.8)
    a.ellipse(50, 52, 30, 7, 0, 1.6)
    lump(a, 50, 50, 24, 5, 3, 3, 9, .2, 1.4)
    a.path("M30 50 q6 -3 12 0 t12 0 t12 0", 6, 1.0, .5)
    stick(a, 62, 14, 52, 46, 3.6, 8, 1.6)
    a.path("M58 28 q4 4 0 8 M54 40 q4 3 2 6", 8, 1.0, .5)
    droplet(a, 76, 36, 3, 6, 1.1)
    for x in (30, 40):
        a.path(f"M{x} 14 l0 10 M{x-3} 18 l6 0", 3, 1.2, .5)
    ground(a, 88)
    return a


@item("rx_handle")
def _():
    a = Art()
    a.path("M14 60 C26 50 40 56 52 54 C66 52 80 44 88 46 C90 52 88 58 82 60 C70 64 56 66 44 68 C32 70 22 68 14 60 Z", 0, 1.8)
    a.path("M20 62 C30 58 44 60 56 58 C68 56 78 52 84 52", 3, 1.0, .5)
    a.circle(86, 52, 3, 3, 1.3)
    for x in (30, 42, 54):
        a.path(f"M{x} 54 l-2 10", 3, 1.0, .5)
    a.path("M14 60 C10 54 14 48 20 50", 0, 1.6)
    a.path("M30 80 L70 80", 3, 1.0, .35)
    ground(a, 88)
    return a


@item("rx_keen_edge")
def _():
    a = Art()
    a.path("M14 70 C30 36 60 20 88 16 C70 30 44 56 26 74 Z", 0, 1.8)
    a.path("M14 70 L88 16", 3, 1.0, .55)
    a.path("M28 66 C42 48 58 36 74 26", 3, 1.0, .4)
    for (x, y) in [(60, 22), (74, 12), (84, 28)]:
        sparkle(a, x, y, 3.4, 8, .9)
    a.path("M22 76 l8 -2 M30 80 l8 -4", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_hard_point")
def _():
    a = Art()
    a.path("M16 74 L60 30", 0, 4)
    a.path("M60 30 L82 14 L74 40 Z", 0, 1.9)
    a.path("M60 30 L74 40", 3, 1.0, .5)
    a.path("M26 66 l6 6 M36 56 l6 6 M46 46 l6 6", 3, 1.3, .65)
    a.path("M70 52 l12 4 M62 62 l12 6", 6, 1.0, .45)
    ground(a, 88)
    return a


@item("rx_fuel")
def _():
    a = Art()
    for i, (x, y) in enumerate([(24, 74), (44, 72), (64, 74), (34, 58), (54, 56)]):
        stick(a, x - 12, y, x + 12, y - (i % 2) * 4, 7, 0 if i < 3 else 3, 1.6)
        a.circle(x + 12, y - (i % 2) * 4, 3.4, 3 if i < 3 else 6, 1.0, .6)
    a.path("M30 42 l14 0 M52 40 l14 0", 6, 1.0, .5)
    flame(a, 50, 36, 14, 8, 1.4)
    ground(a, 88)
    return a


@item("rx_frame")
def _():
    a = Art()
    a.poly([(18, 26), (82, 26), (82, 78), (18, 78)], 0, 2.2, close=True)
    a.poly([(28, 36), (72, 36), (72, 68), (28, 68)], 3, 1.4, close=True)
    a.path("M18 26 L28 36 M82 26 L72 36 M82 78 L72 68 M18 78 L28 68", 3, 1.2, .6)
    a.path("M18 52 L28 52 M72 52 L82 52", 6, 1.2, .5)
    for (x, y) in [(23, 31), (77, 31), (77, 73), (23, 73)]:
        a.dot(x, y, 1.3, 6)
    ground(a, 88)
    return a


@item("rx_flat_sheet")
def _():
    a = Art()
    a.poly([(14, 62), (60, 36), (88, 48), (42, 74)], 0, 1.8, close=True)
    a.path("M14 62 L14 66 L42 78 L88 52 L88 48", 0, 1.5)
    a.path("M42 74 L42 78", 0, 1.4)
    a.path("M26 62 L56 46 M34 66 L68 48", 3, 1.0, .45)
    a.path("M62 30 q6 -8 14 -4", 6, 1.2, .5)
    a.dots([(24, 58), (78, 52)], 1.1, 6)
    ground(a, 88)
    return a


@item("rx_fine_powder")
def _():
    a = Art()
    mound(a, 40, 78, 56, 22, 0, 1.6)
    scatter(a, 22, 62, 60, 78, 16, "fp", .75, 3, .6)
    for i in range(3):
        a.path(f"M{36+i*8} 56 q-3 -6 0 -12 q3 -6 0 -12", 3, 1.0, .35)
    a.path("M66 30 L80 22 L86 30 L72 40 Z", 8, 1.6)
    a.path("M72 40 q4 10 -2 18", 8, 1.2, .5)
    scatter(a, 64, 44, 76, 70, 8, "fp2", .8, 6, .6)
    ground(a, 88)
    return a


@item("rx_drawn_wire")
def _():
    a = Art()
    a.poly([(10, 36), (30, 30), (30, 52), (10, 58)], 0, 1.7, close=True)
    a.ellipse(32, 42, 4, 11, 0, 1.6)
    a.path("M36 42 L66 42", 0, 3.2)
    a.path("M66 42 C74 42 74 58 66 58 C58 58 58 66 68 68 C80 70 84 78 70 82", 0, 1.6)
    a.circle(36, 42, 1.8, 3, 1.2)
    a.path("M40 38 l-0 -6 M44 38 l0 -6", 6, 1.0, .45)
    a.path("M40 46 l24 0", 3, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_clear_lens")
def _():
    a = Art()
    a.path("M50 14 C70 28 70 72 50 86 C30 72 30 28 50 14 Z", 0, 1.9)
    a.path("M50 22 C62 34 62 66 50 78", 3, 1.0, .5)
    a.path("M40 34 C36 44 36 54 40 64", 3, 1.2, .7)
    for (x, y) in [(22, 30), (80, 66)]:
        sparkle(a, x, y, 3.6, 6, .8)
    a.path("M14 50 L28 50 M72 50 L86 50", 6, 1.0, .4)
    ground(a, 90)
    return a


@item("rx_fastener")
def _():
    a = Art()
    a.path("M30 20 L30 66 L26 76 L34 76 L30 66", 0, 1.8)
    a.path("M24 20 L36 20", 0, 2.4)
    a.path("M50 36 C50 28 62 28 62 36 L62 72 C62 80 50 80 50 72 L50 40 C50 34 56 34 56 40 L56 64", 0, 1.8)
    for y in (30, 40, 50, 60, 70):
        a.path(f"M70 {y} l14 {-3+ (y%20)/5}", 3, 1.0, .6)
    a.path("M70 22 L84 22 L84 78 L70 78 Z", 3, 1.4)
    a.path("M77 34 l0 40", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_gear_part")
def _():
    from art.core import gear_d  # noqa
    a = Art()
    a.path(gear_d(46, 54, 26, 20, 10), 0, 1.8)
    a.circle(46, 54, 8, 3, 1.5)
    a.circle(46, 54, 2.6, 3, 1.2)
    for k in range(6):
        t = k / 6 * 2 * math.pi
        a.line(46 + 9 * math.cos(t), 54 + 9 * math.sin(t), 46 + 18 * math.cos(t), 54 + 18 * math.sin(t), 3, 1.0, .5)
    a.path(gear_d(78, 32, 12, 9, 7, .2), 8, 1.6)
    a.circle(78, 32, 3, 8, 1.2)
    ground(a, 90)
    return a


@item("rx_pulse")
def _():
    a = Art()
    a.path("M10 58 L28 58 L34 40 L42 76 L50 30 L58 66 L64 58 L90 58", 0, 2.2)
    a.path("M10 66 L90 66", 3, 1.0, .4)
    a.circle(50, 30, 3, 6, 1.4)
    for r in (8, 14):
        a.path(f"M50 30 m-{r} 0 a{r} {r} 0 0 1 {2*r} 0", 6, 1.0, .5 - r / 60)
    a.path("M10 44 L10 72 M90 44 L90 72", 3, 1.0, .4)
    ground(a, 88)
    return a


@item("rx_charge")
def _():
    a = Art()
    a.rect(30, 38, 40, 36, 0, 1.9, rx=3)
    a.rect(44, 30, 12, 8, 0, 1.7)
    a.path("M52 44 L42 58 L50 58 L46 68 L58 52 L50 52 Z", 3, 1.5)
    a.path("M34 44 l0 26", 6, 1.0, .5)
    for (x, y) in [(18, 46), (82, 44), (20, 70), (80, 72)]:
        sparkle(a, x, y, 3, 8, .8)
    ground(a, 88)
    return a


@item("rx_marking")
def _():
    a = Art()
    a.poly([(16, 34), (72, 28), (86, 70), (30, 78)], 0, 1.8, close=True)
    a.path("M30 46 L50 44 M34 56 L60 52", 3, 1.4)
    a.circle(66, 48, 6, 3, 1.5)
    a.path("M62 48 l8 0 M66 44 l0 8", 6, 1.2, .6)
    a.path("M24 66 L46 62", 3, 1.0, .5)
    stick(a, 80, 20, 60, 52, 2.6, 8, 1.5)
    ground(a, 88)
    return a


@item("rx_cover")
def _():
    a = Art()
    a.path("M12 64 C12 40 36 28 50 28 C64 28 88 40 88 64 C70 70 30 70 12 64 Z", 0, 1.8)
    a.path("M20 62 C26 44 40 36 50 36 C60 36 74 44 80 62", 3, 1.0, .5)
    a.path("M30 66 L28 74 M44 68 L43 78 M58 68 L58 78 M72 66 L74 74", 3, 1.3, .7)
    a.path("M50 28 L50 20 M44 22 L56 22", 6, 1.4)
    ground(a, 88)
    return a


@item("rx_small_vessel")
def _():
    a = Art()
    vessel(a, [(40, 14), (46, 16), (58, 20), (72, 16)], 50, 0, 1.9)
    a.path("M36 48 q14 6 28 0", 3, 1.0, .5)
    a.path("M36 40 q14 5 28 0", 6, 1.0, .5)
    droplet(a, 50, 24, 3.4, 6, 1.1)
    ground(a, 88)
    return a


@item("rx_spring_piece")
def _():
    a = Art()
    pts = []
    for i in range(0, 61):
        t = i / 60
        pts.append((26 + 48 * t, 56 + 5 * math.sin(t * 2 * math.pi * 4)))
    a.path(smooth_d(pts), 0, 1.7)
    a.path("M14 56 L26 56 M74 56 L86 56", 0, 1.7)
    a.circle(12, 56, 3, 0, 1.5)
    a.circle(88, 56, 3, 0, 1.5)
    a.path("M30 66 L70 66", 3, 1.0, .4)
    a.path("M40 36 l0 14 M50 34 l0 14 M60 36 l0 14", 6, 1.0, .4)
    a.path("M36 30 l28 0 l-4 -4 M64 30 l-4 4", 6, 1.2, .5)
    ground(a, 88)
    return a


@item("rx_weight")
def _():
    a = Art()
    a.path("M30 78 C22 78 20 66 26 56 C32 46 38 44 38 40 C38 32 62 32 62 40 C62 44 68 46 74 56 C80 66 78 78 70 78 Z", 0, 1.9)
    a.path("M44 34 C44 24 56 24 56 34", 0, 1.7)
    a.path("M34 66 C42 70 58 70 66 66", 3, 1.0, .5)
    a.path("M40 56 l20 0", 3, 1.2, .55)
    a.path("M50 52 l0 8", 6, 1.2, .6)
    ground(a, 88)
    return a


@item("rx_abrasive")
def _():
    a = Art()
    a.poly([(14, 60), (62, 36), (88, 48), (40, 72)], 0, 1.8, close=True)
    a.path("M14 60 L14 66 L40 78 L88 54 L88 48", 0, 1.5)
    for i, (x, y) in enumerate([(30, 62), (44, 58), (58, 54), (70, 52), (40, 68), (54, 64), (66, 60), (36, 56), (50, 50)]):
        grain(a, x, y, 1.9, 80 + i, 3, 1.0)
    a.path("M24 34 L40 26 M32 28 L52 20", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_sealant")
def _():
    a = Art()
    a.path("M20 40 L56 40 L56 78 L20 78 Z", 0, 1.8)
    a.path("M20 40 L28 32 L64 32 L56 40", 0, 1.6)
    a.path("M56 40 L64 32 L64 70 L56 78", 0, 1.6)
    a.path("M30 56 C40 52 46 60 50 56", 3, 1.3)
    a.path("M70 48 C76 44 82 50 80 56 C78 62 70 62 70 70", 8, 2.2)
    a.path("M70 48 C76 44 82 50 80 56 C78 62 70 62 70 70", 9, 1.0, .5)
    droplet(a, 70, 78, 3, 8, 1.3)
    ground(a, 88)
    return a


@item("rx_mould")
def _():
    a = Art()
    a.poly([(14, 52), (58, 40), (86, 54), (42, 68)], 0, 1.8, close=True)
    a.path("M14 52 L14 62 L42 78 L86 64 L86 54", 0, 1.6)
    a.poly([(30, 54), (50, 48), (62, 54), (42, 61)], 3, 1.6, close=True)
    a.path("M34 56 L50 52 M42 58 L56 55", 6, 1.0, .5)
    lump(a, 72, 30, 9, 6, 4, 8, 7, .15, 1.6)
    a.path("M64 36 L52 46", 8, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_lever_bar")
def _():
    a = Art()
    stick(a, 12, 66, 84, 40, 5, 0, 1.8)
    a.path("M52 80 L44 66 L62 66 Z", 3, 1.7)
    a.line(53, 54, 53, 66, 3, 1.3, .6)
    lump(a, 84, 70, 6, 4, 2, 0, 7, .1, 1.5)
    a.path("M20 38 l8 6 l-6 3 M20 38 l-2 8", 6, 1.2, .55)
    a.path("M70 28 l0 -10 l-5 5 M70 18 l5 5", 6, 1.2, .5)
    ground(a, 88)
    return a


@item("rx_insulator")
def _():
    a = Art()
    a.path("M30 24 L70 24", 0, 2.2)
    a.path("M40 24 C34 30 34 40 40 46 C32 48 32 60 40 62 C34 66 34 76 42 78 L58 78 C66 76 66 66 60 62 C68 60 68 48 60 46 C66 40 66 30 60 24", 0, 1.8)
    a.path("M50 14 L50 24", 0, 2.2)
    a.path("M50 78 L50 86", 0, 2.2)
    a.path("M40 36 C46 38 54 38 60 36 M38 54 C46 56 54 56 62 54", 3, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_kindle_bundle")
def _():
    a = Art()
    for i, (y, x2) in enumerate([(40, 80), (46, 84), (52, 78), (58, 82)]):
        stick(a, 14, y + 12, x2, y - 8, 2.6, 0, 1.5)
    a.path("M38 62 l0 -26 M62 56 l0 -30", 3, 1.6)
    a.path("M30 54 l2 -6 M50 46 l2 -6 M70 40 l2 -6", 3, 1.0, .5)
    flame(a, 84, 34, 10, 6, 1.4)
    ground(a, 88)
    return a


@item("rx_cord")
def _():
    a = Art()
    twist(a, 14, 70, 70, 28, 5, 0, 1.7)
    a.path("M70 28 C80 22 88 30 82 38 C76 46 64 40 70 34", 0, 3)
    a.path("M70 28 C80 22 88 30 82 38 C76 46 64 40 70 34", 3, 1.0, .45)
    a.path("M14 70 L8 78 M14 70 L10 82", 3, 1.3, .6)
    ground(a, 88)
    return a


@item("rx_paste")
def _():
    a = Art()
    a.path("M16 60 C16 80 34 84 50 84 C66 84 84 80 84 60 Z", 0, 1.8)
    a.ellipse(50, 60, 34, 8, 0, 1.7)
    a.path("M26 60 C34 54 42 66 50 60 C58 54 66 66 74 60", 3, 1.6)
    a.path("M30 66 C38 62 46 70 54 66", 3, 1.0, .45)
    a.path("M70 22 L56 52", 8, 2.2)
    a.path("M70 22 L76 16", 8, 1.7)
    a.path("M54 52 q4 -4 8 -2", 8, 1.4)
    droplet(a, 40, 40, 3, 6, 1.2)
    ground(a, 90)
    return a


@item("rx_chip")
def _():
    a = Art()
    a.poly([(20, 52), (30, 32), (52, 24), (70, 38), (64, 60), (40, 66)], 0, 1.9, close=True)
    a.path("M30 32 L40 66 M52 24 L40 48 L64 60", 3, 1.1, .5)
    a.poly([(76, 62), (88, 56), (86, 70)], 6, 1.6, close=True)
    a.poly([(60, 74), (70, 72), (66, 80)], 6, 1.5, close=True)
    a.dots([(18, 74), (30, 78)], 1.1, 3)
    ground(a, 88)
    return a


@item("rx_shaft")
def _():
    a = Art()
    stick(a, 14, 72, 86, 28, 5, 0, 1.9)
    a.path("M18 74 L84 34", 3, 1.0, .5)
    for t in (.3, .55, .8):
        x, y = 14 + 72 * t, 72 - 44 * t
        a.path(f"M{n(x-1)} {n(y+4)} l2 -8", 3, 1.0, .5)
    a.path("M14 72 l-6 8 M86 28 l6 -8", 6, 1.3, .6)
    a.path("M20 52 l8 -6 M30 44 l8 -6", 6, 1.0, .35)
    ground(a, 88)
    return a


@item("rx_bowl")
def _():
    a = Art()
    vessel(a, [(48, 34), (52, 36), (62, 28), (72, 14)], 50, 0, 1.9)
    a.path("M26 58 q24 10 48 0", 3, 1.0, .5)
    a.path("M30 52 L34 52 M46 50 L54 50 M66 52 L70 52", 6, 1.0, .5)
    a.path("M36 76 L64 76", 3, 1.0, .35)
    ground(a, 86)
    return a


@item("rx_alloy_bit")
def _():
    a = Art()
    a.poly([(18, 60), (34, 40), (52, 46), (56, 68), (36, 74)], 0, 1.9, close=True)
    a.path("M34 40 L36 74 M18 60 L52 46", 3, 1.0, .55)
    a.poly([(60, 52), (72, 42), (84, 54), (76, 66), (62, 66)], 0, 1.8, close=True)
    a.path("M72 42 L72 66", 3, 1.0, .5)
    sparkle(a, 30, 30, 3.4, 8, .8)
    sparkle(a, 80, 34, 2.8, 8, .7)
    a.dots([(46, 82), (68, 80)], 1.1, 3)
    ground(a, 88)
    return a


@item("rx_steam_jet")
def _():
    a = Art()
    a.path("M12 60 L36 60 C42 60 46 56 52 56 L58 56 L58 66 L52 66 C46 66 42 70 36 70 L12 70", 0, 1.9)
    for i, (x, y, r) in enumerate([(66, 56, 4), (74, 52, 5.6), (84, 46, 7), (82, 30, 6), (68, 28, 5)]):
        a.circle(x, y, r, 3 + (i % 2) * 3, 1.3, .85)
    a.path("M58 61 L66 61", 6, 1.6)
    a.path("M20 64 l12 0", 3, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_circuit_bit")
def _():
    a = Art()
    a.poly([(18, 30), (82, 30), (82, 72), (18, 72)], 0, 1.9, close=True)
    a.path("M26 42 L44 42 L52 52 L74 52 M26 62 L40 62 L48 54", 3, 1.4)
    for (x, y) in [(26, 42), (74, 52), (26, 62)]:
        a.circle(x, y, 2.6, 3, 1.4)
    a.rect(54, 56, 14, 10, 3, 1.5)
    a.path("M56 56 l0 -3 M60 56 l0 -3 M64 56 l0 -3 M56 66 l0 3 M60 66 l0 3 M64 66 l0 3", 6, 1.0, .6)
    ground(a, 88)
    return a


@item("rx_lab_sample")
def _():
    a = Art()
    a.path("M40 18 L40 56 L26 78 C24 82 28 86 32 86 L68 86 C72 86 76 82 74 78 L60 56 L60 18", 0, 1.9)
    a.path("M36 18 L64 18", 0, 2.4)
    a.path("M30 74 C42 68 58 78 70 72", 3, 1.4)
    a.path("M32 74 L68 74 L72 80 L28 80 Z", 3, 1.0, .5)
    a.circle(48, 46, 2.2, 6, 1.1)
    a.circle(54, 36, 1.6, 6, 1.0, .7)
    a.rect(78, 52, 10, 26, 8, 1.4, rx=2)
    a.path("M78 60 L88 60 M78 68 L88 68", 8, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_diagram")
def _():
    a = Art()
    a.poly([(14, 24), (86, 24), (86, 76), (14, 76)], 0, 1.8, close=True)
    a.circle(34, 46, 10, 3, 1.5)
    a.poly([(54, 36), (74, 36), (74, 56), (54, 56)], 3, 1.5, close=True)
    a.path("M44 46 L54 46 M64 56 L64 66 L34 66 L34 56", 3, 1.4)
    a.path("M60 42 l8 0 M60 50 l8 0", 6, 1.0, .5)
    a.path("M22 32 l8 0", 6, 1.0, .5)
    ground(a, 88)
    return a


@item("rx_note")
def _():
    a = Art()
    a.path("M26 16 L62 16 L74 28 L74 82 L26 82 Z", 0, 1.9)
    a.path("M62 16 L62 28 L74 28", 0, 1.6)
    for y in (40, 50, 60, 70):
        a.path(f"M34 {y} L{66 if y!=70 else 52} {y}", 3, 1.2, .7)
    a.path("M36 34 L50 34", 3, 1.9)
    a.path("M70 56 L84 34 L88 38 L74 60 Z", 8, 1.5)
    a.path("M70 56 l-1 5 l5 -1", 8, 1.2)
    ground(a, 90)
    return a


@item("rx_prototype")
def _():
    a = Art()
    a.poly([(20, 44), (60, 44), (60, 74), (20, 74)], 0, 1.8, close=True)
    a.circle(34, 60, 8, 3, 1.6)
    a.circle(34, 60, 2.6, 3, 1.2)
    a.path("M44 52 L56 52 M44 60 L56 60 M44 68 L56 68", 3, 1.2, .6)
    a.path("M60 52 L82 40 L82 70 L60 66", 0, 1.7)
    a.path("M70 46 l0 20", 3, 1.0, .5)
    a.path("M20 44 L28 32 L68 32 L60 44", 0, 1.5)
    ground(a, 90)
    return a


@item("rx_data_blob")
def _():
    a = Art()
    for i, (x, y, w, h) in enumerate([(18, 56, 26, 18), (34, 40, 30, 20), (56, 52, 28, 20)]):
        a.rect(x, y, w, h, 0 if i != 1 else 3, 1.7, rx=3)
        a.path(f"M{x+4} {y+6} L{x+w-4} {y+6} M{x+4} {y+11} L{x+w-10} {y+11}", 6, 1.0, .55)
    a.path("M20 78 C30 84 70 84 80 78", 0, 1.5)
    a.path("M14 52 C14 40 28 32 40 36 M86 48 C86 34 70 26 58 34", 3, 1.0, .5)
    a.dots([(46, 24), (54, 20), (62, 26)], 1.3, 6)
    ground(a, 90)
    return a


@item("rx_coating")
def _():
    a = Art()
    a.poly([(14, 58), (56, 36), (88, 50), (46, 72)], 0, 1.8, close=True)
    a.path("M14 58 L14 64 L46 78 L88 56 L88 50", 0, 1.5)
    a.poly([(26, 56), (54, 42), (74, 50), (46, 64)], 3, 1.5, close=True)
    a.path("M30 56 L52 46 M38 60 L62 50", 6, 1.0, .5)
    stick(a, 86, 18, 62, 46, 3, 8, 1.6)
    a.path("M62 46 l-6 4 l-2 -6 z", 8, 1.5)
    droplet(a, 40, 24, 2.8, 8, 1.1)
    ground(a, 90)
    return a


@item("rx_filter")
def _():
    a = Art()
    a.path("M20 26 L80 26 L58 54 L58 66 L42 66 L42 54 Z", 0, 1.9)
    a.ellipse(50, 26, 30, 5, 0, 1.6)
    a.path("M30 36 L70 36 M36 44 L64 44", 3, 1.0, .5)
    a.path("M26 30 l4 4 M38 30 l4 4 M50 30 l4 4 M62 30 l4 4", 3, 1.0, .45)
    for (x, y) in [(46, 72), (50, 80), (54, 74)]:
        droplet(a, x, y, 2.6, 6, 1.1)
    a.dots([(34, 18), (50, 14), (66, 18)], 1.2, 8)
    ground(a, 90)
    return a


@item("rx_catalyst")
def _():
    a = Art()
    a.path("M44 16 L44 40 L28 70 C26 76 30 82 36 82 L64 82 C70 82 74 76 72 70 L56 40 L56 16", 0, 1.9)
    a.path("M40 16 L60 16", 0, 2.4)
    a.path("M32 68 C42 62 58 72 68 66", 3, 1.4)
    for (x, y) in [(70, 36), (78, 46), (24, 36), (18, 48)]:
        sparkle(a, x, y, 3.2, 6, .8)
    droplet(a, 50, 26, 3, 6, 1.2)
    a.path("M20 80 L10 84 M80 80 L90 84", 3, 1.0, .4)
    ground(a, 90)
    return a
