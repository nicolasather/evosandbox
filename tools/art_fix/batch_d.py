"""Batch D — versatile by-products, part 2 (hunt/farm/build/craft/trade/science/machine/signal): 50 items."""
from __future__ import annotations
from lib import *  # noqa: F401,F403
from art.core import gear_d  # noqa: F401


@item("rx_trail")
def _():
    a = Art()
    a.path("M12 84 C24 70 40 74 48 60 C56 46 44 38 56 26 C62 20 74 20 88 14", 0, 1.8)
    a.path("M22 86 C34 74 48 80 58 66 C68 52 56 44 66 34 C72 28 82 28 90 24", 0, 1.8)
    for (x, y) in [(30, 76), (46, 66), (52, 50), (62, 38), (76, 26)]:
        a.line(x - 3, y - 3, x + 3, y + 3, 3, 1.4)
        a.line(x - 3, y + 3, x + 3, y - 3, 3, 1.4)
    a.path("M70 60 l0 -22 l12 5 l-12 5", 8, 1.5)
    ground(a, 90)
    return a


@item("rx_shelter_part")
def _():
    a = Art()
    a.poly([(24, 24), (76, 20), (80, 76), (20, 80)], 0, 1.9, close=True)
    for i in range(5):
        a.path(f"M{24+i*10} {23-i*.4} L{22+i*10} {79}", 3, 1.2, .6)
    a.path("M22 44 L78 40 M21 62 L79 58", 3, 1.6)
    a.circle(34, 52, 1.6, 6, 1.2)
    a.path("M66 12 l8 -6 l8 6", 8, 1.5)
    ground(a, 90)
    return a


@item("rx_bait")
def _():
    a = Art()
    a.path("M30 20 C30 40 46 40 46 56 C46 66 36 66 36 56", 0, 1.8)
    a.path("M36 56 L32 62 M30 20 L26 24", 0, 1.8)
    a.ellipse(62, 66, 14, 8, 3, 1.7, rot=-15)
    a.path("M50 66 l-6 -4 l0 8 z", 3, 1.5)
    a.circle(70, 64, 1.5, 6, 1.1)
    a.path("M54 62 q8 -4 16 -2 M56 70 q8 4 14 0", 6, 1.0, .5)
    waves(a, 14, 86, 80, 2, 1.8, 10, 3, 1.0, .5, 5)
    ground(a, 90)
    return a


@item("rx_template")
def _():
    a = Art()
    a.poly([(14, 22), (86, 22), (86, 78), (14, 78)], 0, 1.8, close=True)
    a.path("M30 40 C30 30 50 28 54 38 C58 48 68 46 70 56 C72 66 54 70 44 68 C30 64 34 52 30 40 Z", 3, 1.8)
    a.path("M20 30 l8 0 M72 70 l8 0", 6, 1.0, .5)
    a.dots([(30, 40), (54, 38), (70, 56), (44, 68)], 1.8, 6)
    a.path("M30 40 L54 38 L70 56 L44 68 Z", 6, 1.0, .4)
    ground(a, 90)
    return a


@item("rx_battery_cell")
def _():
    a = Art()
    a.rect(28, 34, 44, 44, 0, 1.9, rx=4)
    a.rect(44, 26, 12, 8, 0, 1.7)
    a.path("M28 48 L72 48", 3, 1.2, .6)
    a.path("M40 58 l0 12 M34 64 l12 0", 6, 1.6)
    a.path("M56 64 l12 0", 6, 1.6)
    a.path("M34 40 l0 4 M42 40 l0 4", 3, 1.0, .5)
    a.path("M14 56 q6 -6 10 0 M76 56 q6 -6 10 0", 6, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_lens_mount")
def _():
    a = Art()
    a.circle(50, 44, 22, 0, 1.9)
    a.circle(50, 44, 15, 3, 1.5)
    a.path("M40 38 C38 44 38 48 42 54", 6, 1.2, .7)
    a.path("M36 66 L30 84 M64 66 L70 84 M30 84 L70 84", 0, 1.8)
    a.rect(44, 18, 12, 6, 3, 1.5)
    a.path("M28 44 l-8 0 M72 44 l8 0", 3, 1.6)
    ground(a, 90)
    return a


@item("rx_compound")
def _():
    a = Art()
    a.path("M40 16 L40 36 L22 70 C20 76 24 82 30 82 L56 82 C62 82 66 76 64 70 L46 36 L46 16", 0, 1.8)
    a.path("M36 16 L50 16", 0, 2.4)
    a.path("M28 68 C36 62 48 72 58 66", 3, 1.4)
    a.path("M74 82 L74 56 L66 56 L66 82", 0, 1.6)
    a.path("M70 82 L70 62", 3, 1.2, .5)
    a.circle(78, 36, 8, 8, 1.6)
    a.path("M72 36 l12 0", 8, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_scraper_blank")
def _():
    a = Art()
    a.path("M16 62 C16 40 36 28 56 30 C76 32 86 46 82 62 C74 70 40 76 16 62 Z", 0, 1.9)
    a.path("M20 60 C34 70 66 70 80 60", 3, 1.6)
    a.path("M30 48 C38 40 52 38 62 42", 3, 1.0, .5)
    a.path("M40 54 l6 -6 M52 54 l6 -6", 6, 1.0, .5)
    flake(a, 76, 80, 4, 20, 3, 6, 1.4)
    ground(a, 90)
    return a


@item("rx_hide_strip")
def _():
    a = Art()
    a.path("M12 36 C30 30 46 42 62 36 C74 32 82 36 90 34 L90 44 C82 46 74 42 62 48 C46 54 30 42 12 48 Z", 0, 1.8)
    a.path("M12 60 C30 54 46 66 62 60 C74 56 82 60 90 58 L90 68 C82 70 74 66 62 72 C46 78 30 66 12 72 Z", 0, 1.8)
    a.path("M20 42 l8 0 M44 46 l8 -2 M70 40 l8 0", 3, 1.0, .5)
    a.path("M22 66 l8 0 M48 70 l8 -2", 3, 1.0, .5)
    a.dots([(86, 40), (86, 64)], 1.2, 6)
    ground(a, 90)
    return a


@item("rx_pitch")
def _():
    a = Art()
    a.ellipse(50, 62, 30, 11, 0, 1.9)
    a.path("M20 62 L20 70 C20 80 80 80 80 70 L80 62", 0, 1.7)
    a.path("M30 62 C34 58 40 64 46 60 C54 56 62 64 70 60", 3, 1.6)
    a.path("M66 40 C70 46 66 52 62 56 C66 48 60 44 66 40", 6, 1.5)
    a.path("M36 40 C42 46 36 50 34 56", 6, 1.3, .6)
    flame(a, 50, 40, 12, 8, 1.4)
    droplet(a, 80, 78, 3, 3, 1.2)
    ground(a, 90)
    return a


@item("rx_ember_pack")
def _():
    a = Art()
    a.ellipse(50, 58, 24, 18, 0, 1.9)
    a.path("M30 50 C42 56 58 56 70 50 M28 62 C42 70 58 70 72 62", 3, 1.4, .8)
    a.path("M26 54 l-8 -4 M74 54 l8 -4 M50 40 l0 -10", 0, 1.6)
    for (x, y) in [(40, 52), (54, 58), (62, 50)]:
        a.dot(x, y, 1.6, 6, .9)
    flame(a, 50, 28, 9, 8, 1.3)
    smoke(a, 62, 24, 16, 6, .4, 3)
    ground(a, 90)
    return a


@item("rx_pole")
def _():
    a = Art()
    stick(a, 40, 86, 52, 10, 8, 0, 1.9)
    a.path("M44 80 L50 20", 3, 1.0, .5)
    for y in (66, 46, 28):
        a.path(f"M{44+(86-y)*.0} {y} l6 -3", 3, 1.3)
    a.path("M52 22 l12 -8 M52 36 l10 -6", 0, 1.8)
    a.path("M40 84 l12 0", 3, 1.0, .4)
    a.dots([(34, 50), (60, 62)], 1.1, 6)
    ground(a, 90)
    return a


@item("rx_net_mesh")
def _():
    a = Art()
    for i in range(6):
        a.path(f"M{14+i*14} 24 C{12+i*14} 44 {18+i*14} 64 {14+i*14} 80", 0, 1.3)
    for j in range(5):
        a.path(f"M12 {26+j*13} C34 {30+j*13} 60 {22+j*13} 88 {26+j*13}", 3, 1.3)
    for i in range(6):
        for j in range(5):
            a.dot(14 + i * 14 + (j % 2) * 0, 26 + j * 13, 1.5, 6)
    a.path("M12 20 L88 20", 0, 2.4)
    ground(a, 90)
    return a


@item("rx_clay_slab")
def _():
    a = Art()
    a.poly([(14, 56), (56, 36), (88, 52), (46, 74)], 0, 1.9, close=True)
    a.path("M14 56 L14 64 L46 82 L88 60 L88 52", 0, 1.7)
    a.path("M46 74 L46 82", 0, 1.5)
    a.path("M26 56 q14 -6 28 -2 M40 64 q14 -8 30 -6", 3, 1.0, .5)
    a.path("M24 34 L62 34", 8, 3)
    a.path("M20 30 L20 38 M66 30 L66 38", 8, 1.7)
    a.path("M30 54 l10 -4", 6, 1.2, .55)
    ground(a, 90)
    return a


@item("rx_fired_shard")
def _():
    a = Art()
    a.path("M16 54 L36 32 L62 38 L80 30 L84 58 L62 78 L30 72 Z", 0, 1.9)
    a.path("M36 32 L40 56 L30 72 M62 38 L58 60 L62 78 M40 56 L58 60", 3, 1.1, .6)
    a.path("M24 50 C34 52 44 48 50 52 M60 70 C68 66 74 66 80 62", 3, 1.3, .7)
    flame(a, 28, 86, 8, 6, 1.2)
    flame(a, 72, 86, 8, 6, 1.2)
    ground(a, 90)
    return a


@item("rx_charcoal_bed")
def _():
    a = Art()
    for i, (x, y, a_) in enumerate([(24, 74, 10), (40, 70, -14), (56, 74, 20), (72, 70, -6), (32, 62, 24), (48, 60, -20), (64, 62, 8)]):
        a.poly([rot((x + dx, y + dy), a_, (x, y)) for dx, dy in [(-9, -3), (8, -4), (10, 3), (-7, 5)]], 0 if y > 64 else 3, 1.6, close=True)
        a.line(x - 4, y, x + 4, y + 1, 6, 1.0, .5)
    for (x, y) in [(34, 54), (52, 50), (68, 54)]:
        a.dot(x, y, 1.4, 8, .9)
    heat(a, 40, 46, 14, 6)
    heat(a, 58, 44, 18, 6)
    ground(a, 90)
    return a


@item("rx_seed_stock")
def _():
    a = Art()
    a.path("M26 50 C26 80 74 80 74 50 Z", 0, 1.9)
    a.ellipse(50, 50, 24, 6, 0, 1.6)
    for i, (x, y) in enumerate([(40, 48), (50, 46), (60, 48), (46, 52), (56, 52)]):
        a.ellipse(x, y, 3.4, 2, 3, 1.3, rot=(i * 35) % 90)
    a.path("M50 44 C50 34 44 28 38 26 C40 32 44 38 50 44 Z", 6, 1.5)
    a.path("M50 44 C50 32 58 26 66 24 C62 32 58 40 50 44 Z", 6, 1.5)
    a.path("M36 66 C44 72 56 72 64 66", 3, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_furrow_line")
def _():
    a = Art()
    a.path("M12 78 L88 52", 0, 2.2)
    a.path("M12 66 L88 40", 0, 2.2)
    a.path("M12 54 L88 28", 0, 2.2)
    a.path("M12 82 L88 56 M12 70 L88 44 M12 58 L88 32", 3, 1.0, .5)
    for i, (x, y) in enumerate([(26, 70), (44, 64), (62, 58), (78, 52)]):
        a.path(f"M{x} {y} l0 -6 M{x-2} {y-4} l2 -2 l2 2", 6, 1.3, .8)
    a.path("M14 40 L40 30", 8, 1.5)
    ground(a, 90)
    return a


@item("rx_woven_mat")
def _():
    a = Art()
    a.poly([(16, 40), (62, 28), (86, 50), (40, 64)], 0, 1.9, close=True)
    for i in range(1, 6):
        t = i / 6
        a.line(16 + 46 * t, 40 - 12 * t, 40 + 46 * t, 64 - 14 * t, 3, 1.3, .7)
        a.line(16 + 24 * t, 40 + 24 * t, 62 + 24 * t, 28 + 22 * t, 3, 1.3, .7)
    a.path("M16 40 L16 46 L40 70 L86 56 L86 50", 0, 1.5)
    a.path("M90 24 C84 30 88 40 94 40", 8, 1.5)
    ground(a, 90)
    return a


@item("rx_plank")
def _():
    a = Art()
    iso_box(a, 14, 52, 64, 12, 12, 0, 1.8)
    a.path("M20 58 L70 58", 3, 1.0, .5)
    a.path("M28 55 c6 -2 10 2 16 0 M52 62 c6 -2 10 2 14 0", 3, 1.0, .55)
    a.circle(34, 58, 2, 6, 1.1)
    a.path("M70 30 L84 20", 8, 2.4)
    a.path("M58 38 l12 -8", 8, 1.4)
    a.dots([(22, 74), (50, 76)], 1.0, 3)
    ground(a, 90)
    return a


@item("rx_brick_batch")
def _():
    a = Art()
    for r, y in enumerate((70, 56, 42)):
        cnt = 3 - r // 2 + (1 if r == 0 else 0)
        for c in range(3):
            x = 18 + c * 22 + (r % 2) * 11
            if x + 20 > 90:
                continue
            iso_box(a, x, y, 20, 12, 7, 0 if r != 1 else 3, 1.6)
    a.path("M24 76 l10 0 M46 62 l10 0", 6, 1.0, .5)
    droplet(a, 80, 34, 3, 8, 1.2)
    ground(a, 90)
    return a


@item("rx_rope_coil")
def _():
    a = Art()
    for i, (rx, ry) in enumerate([(30, 12), (22, 9), (14, 6)]):
        a.ellipse(50, 60 - i * 3, rx, ry, 0, 2.6 - i * .3)
        a.ellipse(50, 60 - i * 3, rx - 3, ry - 1.5, 3, 1.0, .5)
    a.path("M20 60 L20 66 M80 60 L80 66", 0, 1.6)
    a.path("M78 66 C84 70 88 80 80 84", 0, 2.4)
    a.path("M50 54 l-4 -8 l8 0", 6, 1.2, .6)
    ground(a, 90)
    return a


@item("rx_tally")
def _():
    a = Art()
    for g in range(2):
        x0 = 22 + g * 34
        for i in range(4):
            a.line(x0 + i * 6, 34, x0 + i * 6, 58, 0, 2.4)
        a.line(x0 - 4, 56, x0 + 22, 36, 0, 2.4)
    for i in range(3):
        a.line(20 + i * 6, 70, 20 + i * 6, 82, 0, 2.4)
    a.path("M14 28 L86 28 L86 88 L14 88 Z", 3, 1.0, .4)
    a.dots([(76, 70), (82, 76)], 1.3, 6)
    ground(a, 92)
    return a


@item("rx_smelt_charge")
def _():
    a = Art()
    a.path("M30 20 L70 20 L78 80 L22 80 Z", 0, 1.9)
    a.path("M30 20 C40 26 60 26 70 20", 3, 1.2, .6)
    for (x, y, s) in [(36, 58, 4), (48, 52, 5), (60, 58, 4), (42, 68, 3.4), (56, 68, 3.6)]:
        grain(a, x, y, s, int(x * y), 3, 1.4)
    a.path("M26 38 L74 38", 6, 1.0, .5)
    flame(a, 50, 18, 9, 8, 1.4)
    ground(a, 90)
    return a


@item("rx_ingot")
def _():
    a = Art()
    a.poly([(22, 44), (70, 44), (82, 62), (14, 62)], 0, 1.9, close=True)
    a.poly([(14, 62), (82, 62), (82, 72), (14, 72)], 0, 1.8, close=True)
    a.path("M30 50 L62 50 M26 56 L66 56", 3, 1.0, .5)
    a.poly([(30, 30), (58, 30), (64, 44), (24, 44)], 8, 1.6, close=True)
    sparkle(a, 80, 38, 3.4, 8, .9)
    sparkle(a, 16, 38, 2.6, 8, .7)
    ground(a, 90)
    return a


@item("rx_cast_mould")
def _():
    a = Art()
    iso_box(a, 14, 44, 36, 30, 10, 0, 1.8)
    iso_box(a, 54, 44, 32, 30, 10, 0, 1.8)
    a.path("M26 50 C26 44 38 44 38 50 L38 60 C38 66 26 66 26 60 Z", 3, 1.5)
    a.path("M62 52 L76 52 L76 64 L62 64 Z", 3, 1.5)
    a.path("M50 56 L54 56", 3, 1.4)
    droplet(a, 32, 28, 4, 8, 1.4)
    a.path("M32 34 L32 44", 8, 1.2, .6)
    ground(a, 90)
    return a


@item("rx_wheel_blank")
def _():
    a = Art()
    a.circle(50, 52, 30, 0, 1.9)
    a.circle(50, 52, 24, 3, 1.1, .5)
    a.circle(50, 52, 5, 3, 1.5)
    for k in range(3):
        t = k * math.pi / 3 + .3
        a.line(50 + 30 * math.cos(t), 52 + 30 * math.sin(t), 50 - 30 * math.cos(t), 52 - 30 * math.sin(t), 6, 1.0, .5)
    a.path("M26 28 C34 22 42 20 50 20", 6, 1.2, .5)
    ground(a, 90)
    return a


@item("rx_axle_pair")
def _():
    a = Art()
    a.line(26, 52, 74, 52, 0, 5)
    a.circle(22, 52, 14, 0, 1.8)
    a.circle(22, 52, 4, 3, 1.4)
    a.circle(78, 52, 14, 8, 1.8)
    a.circle(78, 52, 4, 8, 1.4)
    for k in range(4):
        t = k * math.pi / 2 + .4
        a.line(22 + 5 * math.cos(t), 52 + 5 * math.sin(t), 22 + 13 * math.cos(t), 52 + 13 * math.sin(t), 3, 1.0, .5)
        a.line(78 + 5 * math.cos(t), 52 + 5 * math.sin(t), 78 + 13 * math.cos(t), 52 + 13 * math.sin(t), 8, 1.0, .5)
    a.path("M40 46 L40 58 M60 46 L60 58", 3, 1.4)
    ground(a, 90)
    return a


@item("rx_dye_bath")
def _():
    a = Art()
    a.path("M14 44 L14 74 C14 82 86 82 86 74 L86 44", 0, 1.9)
    a.ellipse(50, 44, 36, 8, 0, 1.8)
    a.path("M22 46 C34 52 66 52 78 46", 3, 1.4, .8)
    a.path("M34 56 C46 60 58 58 66 56", 3, 1.0, .5)
    a.path("M30 20 C36 28 30 36 40 44 M54 18 C60 28 56 38 62 46", 6, 2.4)
    a.path("M30 20 C36 28 30 36 40 44", 8, 1.0, .5)
    droplet(a, 74, 30, 3.4, 8, 1.3)
    ground(a, 90)
    return a


@item("rx_ink")
def _():
    a = Art()
    vessel(a, [(48, 12), (54, 14), (64, 24), (80, 24)], 40, 0, 1.9)
    a.rect(34, 40, 12, 8, 3, 1.5)
    a.path("M70 20 C70 40 66 56 60 70", 0, 1.8)
    a.path("M60 70 l-4 10 l10 -4 z", 8, 1.6)
    a.path("M70 20 L74 12", 0, 2.6)
    droplet(a, 56, 84, 3.4, 8, 1.4)
    a.path("M52 88 q8 -3 16 0", 8, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_writing_sheet")
def _():
    a = Art()
    a.poly([(18, 30), (70, 24), (82, 74), (30, 80)], 0, 1.9, close=True)
    for i in range(4):
        a.path(f"M{28+i*2} {42+i*9} L{66+i*2} {38+i*9}", 3, 1.2, .8)
    a.path("M26 36 L40 34", 3, 2.2)
    a.path("M62 22 L88 8 L90 12 L66 30 Z", 8, 1.6)
    a.path("M62 22 l-2 6 l6 -2", 8, 1.2)
    ground(a, 90)
    return a


@item("rx_ledger")
def _():
    a = Art()
    a.poly([(14, 28), (50, 34), (86, 28), (86, 74), (50, 80), (14, 74)], 0, 1.9, close=True)
    a.path("M50 34 L50 80", 0, 1.6)
    for i in range(4):
        a.path(f"M20 {42+i*8} L44 {46+i*8} M56 {46+i*8} L80 {42+i*8}", 3, 1.1, .7)
    a.path("M24 40 l10 2 M62 44 l10 -2", 3, 2.0)
    a.dots([(76, 70), (70, 72)], 1.2, 6)
    ground(a, 90)
    return a


@item("rx_coin_blank")
def _():
    a = Art()
    a.ellipse(50, 52, 26, 24, 0, 1.9)
    a.ellipse(50, 52, 20, 18, 3, 1.1, .5)
    a.path("M26 56 C26 66 38 76 50 76 C62 76 74 66 74 56", 0, 1.4)
    a.path("M38 44 C42 38 54 38 58 42", 3, 1.2, .6)
    a.path("M76 28 L88 20 L90 26 L80 34 Z", 8, 1.5)
    a.path("M82 22 l-4 -6 l10 0", 8, 1.2)
    ground(a, 90)
    return a


@item("rx_balance")
def _():
    a = Art()
    a.line(50, 30, 50, 80, 0, 2.2)
    a.path("M36 80 L64 80", 0, 2.4)
    a.path("M18 38 L82 38", 0, 2.4)
    a.path("M18 38 L10 58 L26 58 Z", 3, 1.6)
    a.path("M82 38 L74 58 L90 58 Z", 3, 1.6)
    a.path("M8 58 L28 58 M72 58 L92 58", 3, 1.4)
    a.circle(50, 30, 4, 6, 1.5)
    a.path("M50 26 L50 20", 6, 1.4)
    ground(a, 90)
    return a


@item("rx_chart")
def _():
    a = Art()
    a.poly([(14, 24), (50, 30), (86, 24), (86, 76), (50, 82), (14, 76)], 0, 1.9, close=True)
    a.path("M50 30 L50 82", 3, 1.0, .5)
    a.path("M22 64 C30 50 36 56 42 40", 3, 1.8)
    a.path("M58 66 C66 56 74 60 80 44", 3, 1.8)
    a.dots([(22, 64), (42, 40), (58, 66), (80, 44)], 1.8, 6)
    a.circle(66, 34, 4, 6, 1.2)
    a.path("M66 28 l0 12 M60 34 l12 0", 6, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_ground_lens")
def _():
    a = Art()
    a.circle(40, 46, 24, 0, 1.9)
    a.circle(40, 46, 18, 3, 1.1, .5)
    a.path("M26 38 C28 32 34 28 40 28", 6, 1.2, .7)
    a.path("M58 64 L82 86", 0, 4)
    a.path("M58 64 L82 86", 3, 1.0, .5)
    slab(a, 56, 20, 30, 6, 8, 8, 1.4)
    a.path("M62 22 l16 -2", 8, 1.0, .5)
    ground(a, 92)
    return a


@item("rx_distillate")
def _():
    a = Art()
    a.path("M28 44 C16 44 14 74 28 74 C42 74 40 44 28 44 Z", 0, 1.9)
    a.path("M26 44 L26 34 L32 34 L32 44", 0, 1.7)
    a.path("M32 34 C48 20 60 22 70 30 L70 56", 0, 1.7)
    a.path("M62 56 L78 56 L76 78 L64 78 Z", 0, 1.7)
    droplet(a, 70, 64, 3, 6, 1.2)
    flame(a, 28, 86, 8, 6, 1.2)
    a.path("M20 60 C26 56 32 62 36 58", 3, 1.2, .6)
    ground(a, 90)
    return a


@item("rx_reading")
def _():
    a = Art()
    a.circle(50, 50, 28, 0, 1.9)
    a.circle(50, 50, 22, 3, 1.0, .5)
    for k in range(11):
        t = math.radians(-210 + k * 24)
        a.line(50 + 20 * math.cos(t), 50 + 20 * math.sin(t), 50 + 25 * math.cos(t), 50 + 25 * math.sin(t), 3, 1.2 if k % 5 == 0 else 1.0, None if k % 5 == 0 else .55)
    a.path("M50 50 L66 34", 6, 2.0)
    a.circle(50, 50, 3, 6, 1.5)
    a.path("M40 66 l20 0", 3, 1.0, .5)
    ground(a, 92)
    return a


@item("rx_piston_part")
def _():
    a = Art()
    a.rect(16, 44, 46, 24, 0, 1.9)
    a.path("M16 50 L62 50 M16 62 L62 62", 3, 1.0, .5)
    a.rect(30, 46, 10, 20, 3, 1.7)
    a.path("M62 56 L86 56", 0, 4)
    a.circle(86, 56, 4, 6, 1.5)
    a.path("M40 56 L30 56", 3, 1.4)
    a.path("M26 34 l8 -8 M44 34 l8 -8", 6, 1.0, .45)
    ground(a, 90)
    return a


@item("rx_boiler_charge")
def _():
    a = Art()
    a.ellipse(46, 52, 28, 22, 0, 1.9)
    a.path("M22 44 L70 44 M20 52 L72 52 M22 60 L70 60", 3, 1.0, .5)
    a.path("M46 30 L46 18 L56 18", 0, 1.8)
    for i, (x, y, r) in enumerate([(62, 14, 4), (70, 8, 5)]):
        a.circle(x, y, r, 6, 1.3, .8)
    flame(a, 34, 86, 10, 6, 1.3)
    flame(a, 56, 86, 10, 6, 1.3)
    a.path("M74 52 L88 52 L88 64", 0, 1.6)
    ground(a, 90)
    return a


@item("rx_belt_drive")
def _():
    a = Art()
    a.circle(28, 50, 16, 0, 1.9)
    a.circle(28, 50, 4, 3, 1.4)
    a.circle(74, 50, 10, 0, 1.9)
    a.circle(74, 50, 3, 3, 1.4)
    a.path("M28 34 L74 40 M28 66 L74 60", 0, 1.7)
    a.path("M28 36 L74 42 M28 64 L74 58", 3, 1.0, .5)
    a.path("M50 36 l6 4 M50 64 l6 -4", 6, 1.2, .6)
    for k in range(6):
        t = k / 6 * 2 * math.pi
        a.line(28 + 5 * math.cos(t), 50 + 5 * math.sin(t), 28 + 15 * math.cos(t), 50 + 15 * math.sin(t), 3, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_coil")
def _():
    a = Art()
    for i in range(6):
        x = 24 + i * 9
        a.path(f"M{x} 40 C{x-6} 40 {x-6} 68 {x} 68 C{x+4} 68 {x+4} 40 {x} 40", 0, 1.6 if i % 2 == 0 else 1.2)
    a.path("M14 54 L24 54 M72 54 L88 54", 0, 1.8)
    a.circle(12, 54, 2.4, 3, 1.4)
    a.circle(90, 54, 2.4, 3, 1.4)
    a.path("M30 30 q20 -10 40 0", 6, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_current")
def _():
    a = Art()
    a.path("M12 60 L30 60 L30 40 L56 40 L56 60 L70 60 L70 80 L88 80", 0, 2.2)
    for (x, y, dx, dy) in [(20, 60, 1, 0), (43, 40, 1, 0), (63, 60, 1, 0), (79, 80, 1, 0)]:
        a.path(f"M{x-3} {y-3} l6 3 l-6 3", 6, 1.4)
    a.circle(30, 60, 2.4, 3, 1.4)
    a.circle(56, 60, 2.4, 3, 1.4)
    a.path("M36 28 l8 -8 l-3 8 l8 0 l-8 10", 8, 1.2, .6)
    ground(a, 92)
    return a


@item("rx_switch_part")
def _():
    a = Art()
    a.circle(24, 62, 5, 0, 1.8)
    a.circle(76, 62, 5, 0, 1.8)
    a.path("M28 60 L66 36", 0, 3)
    a.circle(24, 62, 1.8, 3, 1.2)
    a.path("M10 62 L19 62 M81 62 L90 62", 0, 2)
    a.path("M40 74 l20 0", 3, 1.0, .4)
    a.path("M68 34 l8 -6 M70 40 l10 -2", 6, 1.2, .5)
    a.rect(14, 74, 72, 8, 3, 1.5)
    ground(a, 92)
    return a


@item("rx_chip_wafer")
def _():
    a = Art()
    a.circle(50, 52, 32, 0, 1.9)
    a.path("M40 82 L60 82", 0, 1.6)
    for i in range(4):
        for j in range(4):
            x, y = 30 + i * 11, 36 + j * 9
            if (x - 50) ** 2 + (y - 52) ** 2 < 26 ** 2:
                a.rect(x, y, 9, 7, 3, 1.0, .6)
    a.path("M32 34 C40 26 52 24 62 28", 6, 1.2, .6)
    ground(a, 92)
    return a


@item("rx_code_snippet")
def _():
    a = Art()
    a.poly([(14, 24), (86, 24), (86, 76), (14, 76)], 0, 1.9, close=True)
    a.path("M14 34 L86 34", 3, 1.2, .6)
    a.dots([(20, 29), (26, 29), (32, 29)], 1.3, 6)
    a.path("M24 46 l-6 6 l6 6 M76 46 l6 6 l-6 6", 3, 1.9)
    a.path("M54 42 L46 64", 3, 1.9)
    a.path("M30 68 l14 0 M54 68 l10 0", 6, 1.0, .5)
    ground(a, 90)
    return a


@item("rx_packet")
def _():
    a = Art()
    iso_box(a, 26, 38, 40, 28, 12, 0, 1.9)
    a.path("M26 48 L66 48", 3, 1.0, .5)
    a.path("M34 54 l16 0 M34 60 l10 0", 3, 1.2, .7)
    a.path("M70 56 L90 56 M84 50 l6 6 l-6 6", 6, 1.8)
    a.path("M8 56 L22 56", 6, 1.4, .5)
    a.dots([(74, 32), (82, 30)], 1.2, 8)
    ground(a, 90)
    return a


@item("rx_link")
def _():
    a = Art()
    for (x, y) in [(20, 66), (50, 30), (80, 66)]:
        a.circle(x, y, 8, 0, 1.9)
        a.circle(x, y, 2.4, 3, 1.4)
    a.path("M27 62 L43 36 M58 36 L74 62 M28 68 L72 68", 3, 1.7)
    a.path("M36 48 q-4 6 -2 10 M64 50 q4 6 2 10", 6, 1.0, .5)
    a.dots([(50, 78), (40, 80), (60, 80)], 1.2, 6)
    ground(a, 92)
    return a


@item("rx_model")
def _():
    a = Art()
    iso_box(a, 24, 50, 36, 26, 14, 0, 1.9)
    iso_box(a, 36, 30, 20, 20, 10, 3, 1.5)
    a.path("M24 63 L60 63", 3, 1.0, .5)
    a.circle(46, 60, 4, 6, 1.2)
    a.path("M80 30 l8 -6 M82 40 l10 0", 6, 1.2, .5)
    a.path("M70 40 L84 30", 8, 1.4)
    ground(a, 90)
    return a


@item("rx_render")
def _():
    a = Art()
    a.poly([(14, 26), (86, 26), (86, 72), (14, 72)], 0, 1.9, close=True)
    a.path("M50 72 L50 82 M34 82 L66 82", 0, 1.8)
    a.path("M24 62 L38 40 L50 54 L62 36 L76 62 Z", 3, 1.6)
    a.circle(72, 38, 5, 3, 1.4)
    a.path("M20 32 L80 32", 6, 1.0, .4)
    for i in range(5):
        a.line(24 + i * 12, 66, 28 + i * 12, 68, 6, 1.0, .45)
    ground(a, 92)
    return a
