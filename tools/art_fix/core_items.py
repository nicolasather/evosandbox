"""Early-material families (origins era): animal parts, material pieces, pigments, caches/containers, process scenes, tool parts, landscapes."""
from __future__ import annotations
import re
from props_core import *  # noqa: F401,F403

ROMAN = {"i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5, "vi": 6, "vii": 7, "viii": 8, "ix": 9, "x": 10}


def split_name(name: str):
    t = name.lower().replace("/", " ").split()
    num = 0
    if t and t[-1] in ROMAN and len(t) > 1:
        num = ROMAN[t[-1]] - 1
        t = t[:-1]
    return t, num


# ---------------------------------------------------------------- generic small icons (local frame)
def i_lump(a, seed=1, **k):
    lump(a, 50, 56, 26, 18, seed, 0, 8, .2, 1.9)
    a.path("M38 50 L46 56 L42 64 M58 46 L56 56 L64 60", 3, 1.1, .55)


def i_crystal(a, seed=1, **k):
    a.poly([(38, 74), (34, 40), (46, 22), (58, 40), (62, 74)], 0, 1.9, close=True)
    a.path("M34 40 L58 40 M46 22 L46 74 M38 74 L62 74", 3, 1.1, .55)
    a.poly([(64, 74), (66, 52), (74, 44), (82, 54), (80, 74)], 0, 1.7, close=True)


def i_sticks(a, seed=1, **k):
    for i, (x1, y1, x2, y2) in enumerate([(22, 70, 74, 40), (28, 52, 80, 68), (30, 78, 82, 58)]):
        a.poly([(x1, y1), ((x1 + x2) / 2, (y1 + y2) / 2 - 3), (x2, y2), ((x1 + x2) / 2, (y1 + y2) / 2 + 4)], 0, 1.8, close=True)
        a.path(f"M{x1+6} {y1} L{x2-6} {y2}", 3, 1.0, .5)


def i_heap(a, seed=1, **k):
    mound(a, 50, 76, 62, 34, 0, 1.9)
    scatter(a, 28, 52, 72, 76, 14, f"hp{seed}", .9, 3, .6)


def i_log(a, seed=1, **k):
    a.path("M20 40 L74 40 C82 40 82 68 74 68 L20 68 C12 68 12 40 20 40 Z", 0, 1.9)
    a.ellipse(76, 54, 6, 14, 0, 1.7)
    a.ellipse(76, 54, 2.4, 6, 3, 1.1, .6)
    a.path("M26 48 L66 48 M24 58 L62 58", 3, 1.0, .5)


def i_bark(a, seed=1, **k):
    a.path("M18 38 C40 30 64 34 84 40 L84 64 C64 58 40 56 18 66 Z", 0, 1.9)
    a.path("M18 38 C10 44 10 60 18 66", 0, 1.7)
    a.path("M30 42 L28 60 M44 40 L44 58 M58 42 L60 60 M72 44 L74 62", 3, 1.1, .6)


def i_drop(a, seed=1, **k):
    a.path("M50 16 C60 34 74 46 74 62 C74 76 62 84 50 84 C38 84 26 76 26 62 C26 46 40 34 50 16 Z", 0, 1.9)
    a.path("M38 62 C38 70 42 74 48 76", 3, 1.3, .7)
    a.path("M46 34 C42 42 38 48 36 54", 3, 1.0, .5)


def i_blob(a, seed=1, **k):
    lump(a, 50, 54, 28, 14, seed, 0, 10, .25, 1.9)
    a.path("M30 66 C30 74 34 80 36 84 M52 68 C52 76 54 80 54 86", 0, 1.8)
    droplet(a, 70, 76, 3, 3, 1.2)


def i_strands(a, seed=1, **k):
    for i, dy in enumerate((-12, -4, 4, 12)):
        a.path(f"M16 {50+dy} C32 {40+dy} 44 {60+dy} 60 {50+dy} C72 {44+dy} 80 {54+dy} 86 {48+dy}", 0, 1.5)
    a.path("M40 30 L40 74 M62 30 L62 74", 3, 1.4, .7)


def i_layers(a, seed=1, **k):
    for i in range(4):
        y = 34 + i * 12
        a.path(f"M16 {y} L{80-i*2} {y-2} L{88-i*2} {y+4} L22 {y+10} Z", 0 if i % 2 == 0 else 3, 1.6)
    a.path("M16 34 L22 44 L22 78 L16 68 Z", 0, 1.4)


def i_shell(a, seed=1, **k):
    a.path("M16 70 C16 40 40 24 50 24 C60 24 84 40 84 70 Z", 0, 1.9)
    for x in (28, 38, 50, 62, 72):
        a.path(f"M50 70 L{x} 34", 3, 1.1, .6)
    a.path("M44 70 L56 70 L56 78 L44 78 Z", 0, 1.6)


def i_pebble(a, seed=1, **k):
    pebbles(a, 50, 58, 28, 14, 7, seed, 0, (5, 8), 1.7)


def i_ore(a, seed=1, **k):
    lump(a, 50, 56, 28, 20, seed, 0, 9, .3, 1.9)
    for (x, y) in [(40, 50), (54, 46), (60, 62), (44, 64)]:
        a.poly([(x - 3, y), (x, y - 3), (x + 3, y), (x, y + 3)], 3, 1.3, close=True)
    a.path("M32 58 L48 54 L68 60", 3, 1.0, .5)


MAT = {  # material -> (icon fn, seed)
    "obsidian": (i_lump, 3), "granite": (i_lump, 7), "slate": (i_layers, 1), "shale": (i_layers, 2), "flint": (i_lump, 11), "stone": (i_lump, 5),
    "quartz": (i_crystal, 1), "silica": (i_crystal, 2), "calcium": (i_lump, 14), "phosphate": (i_lump, 17), "sediment": (i_layers, 3), "sand": (i_heap, 2),
    "charcoal": (i_sticks, 1), "ash": (i_heap, 5), "bark": (i_bark, 1), "wood": (i_log, 1), "tar": (i_blob, 3), "resin": (i_drop, 1), "pebble": (i_pebble, 3),
    "shell": (i_shell, 1), "iron": (i_ore, 3), "ore": (i_ore, 3), "sinew": (i_strands, 1), "fiber": (i_strands, 2), "fibre": (i_strands, 2), "clay": (i_blob, 6),
    "plant": (i_strands, 4), "leaves": (i_strands, 5), "antler": (lambda a, **k: antler(a), 0), "bone": (lambda a, **k: bone_piece(a, "long"), 0),
    "ochre": (i_lump, 21), "chalk": (i_lump, 23), "pigment": (i_heap, 8),
}


# ---------------------------------------------------------------- food icons
def f_berries(a, **k):
    for (x, y) in [(40, 56), (56, 52), (48, 68), (64, 66), (34, 70)]:
        a.circle(x, y, 7, 0, 1.7)
        a.path(f"M{x-3} {y-2} q2 -3 5 -1", 3, 1.0, .6)
    a.path("M48 40 C50 30 58 26 64 28 M52 46 L52 34", 0, 1.5)
    a.path("M60 28 q6 -6 12 0 q-6 6 -12 0", 3, 1.3)


def f_fish(a, **k):
    a.path("M16 54 C30 34 56 34 70 54 C56 74 30 74 16 54 Z", 0, 1.9)
    a.path("M70 54 L88 40 L88 68 Z", 0, 1.8)
    a.circle(28, 50, 2, 3, 1.4)
    a.path("M40 40 C46 54 44 60 40 68 M52 38 C58 52 56 62 52 68", 3, 1.1, .5)
    a.path("M36 34 L44 26 L52 34", 3, 1.4)


def f_nuts(a, **k):
    for (x, y) in [(36, 56), (56, 52), (46, 72), (66, 70)]:
        a.path(f"M{x-8} {y-2} C{x-8} {y-12} {x+8} {y-12} {x+8} {y-2} C{x+8} {y+10} {x} {y+14} {x} {y+14} C{x} {y+14} {x-8} {y+10} {x-8} {y-2} Z", 0, 1.7)
        a.path(f"M{x-8} {y-4} Q{x} {y-10} {x+8} {y-4}", 3, 1.2, .6)
        a.line(x, y - 11, x + 2, y - 15, 3, 1.4)


def f_roots(a, **k):
    for (x, s) in [(32, 1), (50, 1.2), (68, .9)]:
        a.path(f"M{x-5} 24 L{x+5} 24 C{x+8} 50 {x+3} 70 {x} {int(64+22*s)} C{x-3} 70 {x-8} 50 {x-5} 24 Z", 0, 1.7)
        a.path(f"M{x-4} 38 l8 0 M{x-3} 50 l6 0", 3, 1.0, .5)
        a.path(f"M{x} {int(64+22*s)} l-3 6 M{x} {int(64+22*s)} l4 4", 3, 1.0, .5)


def f_mushrooms(a, **k):
    for (x, y, s) in [(34, 62, 1), (58, 56, 1.3), (72, 70, .8)]:
        a.path(f"M{x-14*s} {y} C{x-14*s} {y-22*s} {x+14*s} {y-22*s} {x+14*s} {y} Z", 0, 1.8)
        a.path(f"M{x-5*s} {y} L{x-4*s} {y+18*s} L{x+4*s} {y+18*s} L{x+5*s} {y}", 0, 1.7)
        a.path(f"M{x-6*s} {y-6*s} l2 -3 M{x+4*s} {y-7*s} l3 -2", 3, 1.2)


def f_honey(a, **k):
    for r in range(3):
        for c in range(3):
            x, y = 30 + c * 14 + (r % 2) * 7, 34 + r * 12
            a.poly([(x + 6 * math.cos(math.radians(60 * k + 30)), y + 6 * math.sin(math.radians(60 * k + 30))) for k in range(6)], 0, 1.4, close=True)
    droplet(a, 40, 78, 4, 6, 1.5)
    droplet(a, 62, 72, 3, 6, 1.3)
    a.path("M36 62 C38 70 40 72 40 74", 3, 1.2, .6)


def f_insects(a, **k):
    for (x, y, r) in [(36, 50, 0), (62, 58, 25), (50, 76, -15)]:
        a.ellipse(x, y, 9, 6, 0, 1.7, rot=r)
        a.circle(x - 10 * math.cos(math.radians(r)), y - 10 * math.sin(math.radians(r)), 3, 0, 1.5)
        a.path(f"M{x-4} {y-5} L{x-6} {y-10} M{x+2} {y-6} L{x+3} {y-11} M{x-4} {y+5} L{x-6} {y+10} M{x+2} {y+6} L{x+3} {y+11}", 3, 1.1, .7)


def f_eggs(a, **k):
    for (x, y, r) in [(36, 60, 6), (56, 52, -4), (66, 72, 10), (42, 76, 0)]:
        a.ellipse(x, y, 9, 12, 0, 1.8, rot=r)
        a.path(f"M{x-4} {y-6} q3 -4 7 -2", 3, 1.2, .6)


def f_kidney(a, **k):
    a.path("M30 36 C14 40 12 64 30 70 C44 74 52 62 46 54 C42 48 52 42 58 40 C50 28 40 30 30 36 Z", 0, 1.9)
    a.path("M30 44 C24 50 26 60 34 62", 3, 1.2, .6)
    a.path("M62 60 C54 60 54 76 68 78 C82 78 84 62 72 56 C68 54 64 58 62 60 Z", 0, 1.7)


def f_liver(a, **k):
    a.path("M14 50 C20 30 50 26 80 40 C88 46 84 58 74 62 C60 70 40 76 26 70 C16 66 12 58 14 50 Z", 0, 1.9)
    a.path("M52 32 C50 44 54 54 52 70 M30 46 C36 50 44 52 52 50", 3, 1.2, .6)
    a.path("M70 44 q4 4 2 10", 3, 1.0, .5)


def f_tongue(a, **k):
    a.path("M16 56 C20 40 50 34 84 44 C92 48 90 62 82 64 C60 72 28 74 18 66 C14 64 14 60 16 56 Z", 0, 1.9)
    a.path("M30 54 L72 52 M34 60 L66 58", 3, 1.1, .5)
    a.dots([(44, 46), (54, 44), (62, 46), (70, 48)], 1.2, 6, .7)


def f_marrow(a, **k):
    a.ellipse(50, 56, 26, 18, 0, 1.9)
    a.ellipse(50, 56, 14, 9, 0, 1.6)
    a.ellipse(50, 56, 6, 3.6, 3, 1.2, .6)
    a.path("M30 44 L24 36 M70 44 L78 36 M26 62 L18 68", 3, 1.2, .6)


def f_offal(a, **k):
    a.path("M20 56 C20 30 50 30 50 50 C50 70 24 66 28 54 C32 44 44 48 44 54", 0, 1.9)
    a.path("M56 44 C56 30 80 30 80 48 C80 66 58 68 60 56", 0, 1.9)
    a.path("M26 70 C34 82 66 82 76 68", 0, 1.7)
    a.path("M34 40 C38 34 44 34 46 40", 3, 1.0, .5)


def f_leaves(a, **k):
    for (x, y, r) in [(36, 60, -40), (56, 52, 20), (66, 70, -10), (44, 76, 60)]:
        a.path(f"M{x-14} {y} C{x-8} {y-12} {x+8} {y-12} {x+14} {y} C{x+8} {y+10} {x-8} {y+10} {x-14} {y} Z", 0, 1.6)
        a.path(f"M{x-14} {y} L{x+14} {y}", 3, 1.1, .6)
    a.path("M30 36 q10 -8 20 -2", 6, 1.0, .5)


def f_seeds(a, **k):
    for i, (x, y, r) in enumerate([(30, 50, 20), (44, 44, -30), (58, 50, 10), (70, 58, 50), (36, 64, -10), (52, 66, 30), (64, 76, -40), (42, 80, 0)]):
        a.ellipse(x, y, 5, 3, 0, 1.5, rot=r)
        a.line(x - 2, y, x + 2, y, 3, 1.0, .6)


def f_shellfish(a, **k):
    i_shell(a)
    a.path("M30 78 C40 84 60 84 70 78", 3, 1.1, .5)


def f_tubers(a, **k):
    lump(a, 38, 58, 14, 11, 4, 0, 8, .3, 1.8)
    lump(a, 62, 54, 12, 9, 5, 0, 8, .3, 1.8)
    lump(a, 52, 74, 15, 9, 6, 0, 8, .3, 1.8)
    for (x, y) in [(36, 56), (62, 52), (50, 72)]:
        a.dots([(x - 3, y - 1), (x + 3, y + 2)], 1.1, 3)
    a.path("M30 44 l-6 -8 M64 44 l6 -8 M52 64 l0 -6", 3, 1.2, .6)


def f_brain(a, **k):
    a.path("M20 56 C16 40 34 28 50 32 C66 28 84 40 80 56 C84 68 70 76 56 72 C50 78 38 76 34 70 C22 72 16 64 20 56 Z", 0, 1.9)
    a.path("M50 32 C46 44 54 50 50 62 M30 48 C38 50 40 56 34 62 M70 48 C62 50 60 56 66 62", 3, 1.2, .6)


def f_bark(a, **k):
    i_bark(a)


FOOD = {"berries": f_berries, "fish": f_fish, "nuts": f_nuts, "roots": f_roots, "mushrooms": f_mushrooms, "honey": f_honey, "insects": f_insects, "eggs": f_eggs,
        "kidney": f_kidney, "liver": f_liver, "tongue": f_tongue, "marrow": f_marrow, "offal": f_offal, "leaves": f_leaves, "seeds": f_seeds, "shellfish": f_shellfish,
        "tubers": f_tubers, "brain": f_brain, "bark": f_bark}


# ---------------------------------------------------------------- vessels / settings
def s_container(a, v=0, **k):
    shapes = [[(44, 36), (50, 36), (66, 28), (78, 16)], [(40, 40), (50, 36), (64, 34), (78, 24)], [(46, 30), (56, 34), (66, 24), (78, 12)], [(42, 32), (50, 38), (62, 30), (78, 10)]]
    vessel(a, shapes[v % 4], 50, 0, 1.9)
    a.path("M24 58 q26 12 52 0", 3, 1.0, .45)


def s_cache(a, v=0, **k):
    a.ellipse(50, 66, 32 + (v % 3) * 2, 10, 0, 1.9)
    a.path("M18 66 L18 76 C18 86 82 86 82 76 L82 66", 0, 1.8)
    for (x, y, r) in [(24, 62, 5), (74, 62, 5), (38, 72, 4), (62, 74, 4)]:
        lump(a, x, y, r + 2, r, x, 3, 6, .1, 1.4)
    a.path("M30 62 C36 54 64 54 70 62", 6, 1.2, .55)


def s_storage(a, v=0, **k):
    a.path("M20 14 L80 14", 0, 2.4)
    a.path("M26 14 L26 24 M74 14 L74 24", 0, 1.8)
    a.path("M30 24 C26 44 28 64 40 72 L60 72 C72 64 74 44 70 24 Z", 0, 1.9)
    a.path("M34 34 L66 34", 3, 1.6)
    a.path("M30 24 L70 24", 3, 1.4)
    a.path("M42 50 q8 6 16 0", 3, 1.0, .5)


def s_prep(a, v=0, **k):
    iso_box(a, 14, 66, 62, 8, 12, 0, 1.8)
    stick(a, 66, 36, 74, 62, 5, 8, 1.6)
    a.ellipse(76, 66, 9, 5, 8, 1.6)
    a.path("M22 64 L66 64", 3, 1.0, .4)


def s_slab(a, **k):
    iso_box(a, 14, 66, 62, 8, 12, 0, 1.8)


def apply_icon(c: Comp, fn, x, y, s, **kw):
    c.put(fn, x, y, s, **kw)


def scene(kind: str, content_fn, v: int) -> Comp:
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    if kind == "container":
        c.put(s_container, 50, 56, 1.0, v=v)
        c.put(content_fn, 50, 34 + (v % 3) * 2, .5 + .04 * (v % 3), dz=3)
    elif kind == "cache":
        c.put(s_cache, 50, 58, 1.0, v=v)
        c.put(content_fn, 50 + (v % 2) * 6 - 3, 40, .48, dz=3)
    elif kind == "storage":
        c.put(s_storage, 50, 52, 1.0, v=v)
        c.put(content_fn, 50, 60, .42, dz=3)
    elif kind == "prep":
        c.put(s_prep, 50, 56, 1.0, v=v)
        c.put(content_fn, 38, 48, .5, dz=3)
    return c


# ---------------------------------------------------------------- pigments
def pig_heap(a, v=0, **k):
    mound(a, 50, 70, 52, 26, 0, 1.8)
    scatter(a, 30, 50, 70, 70, 10, f"pg{v}", .9, 3, .6)


def pig_dish(a, v=0, **k):
    vessel(a, [(52, 30), (58, 32), (68, 24), (78, 14)], 50, 0, 1.9)
    a.path("M30 58 q20 10 40 0", 3, 1.0, .5)


def pig_pestle(a, v=0, **k):
    stick(a, 62, 22, 52, 52, 6, 0, 1.8)
    a.ellipse(51, 54, 7, 4, 0, 1.6)


def pig_spatula(a, v=0, **k):
    stick(a, 76, 24, 52, 62, 3, 0, 1.6)
    a.poly([(48, 62), (56, 56), (60, 66), (52, 72)], 0, 1.6, close=True)


def pig_stone(a, v=0, **k):
    iso_box(a, 14, 68, 70, 8, 12, 0, 1.8)
    a.ellipse(50, 66, 22, 6, 3, 1.2, .5)


def pig_nodule(a, v=0, seed=1, **k):
    lump(a, 50, 56, 16, 12, seed, 0, 8, .22, 1.8)
    a.path("M40 52 q8 -5 16 0 M42 60 q8 -4 14 0", 3, 1.0, .5)


def pigment_scene(mat: str, form: str, v: int) -> Comp:
    seed = H(mat, form)
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    flip = bool(v % 2)
    if form == "blend":
        c.put(pig_heap, 32, 62, .66, flip=flip, v=v + 1)
        c.put(pig_heap, 68, 62, .66, flip=not flip, v=v + 2)
        c.put(pig_spatula, 50, 50, .8, flip=flip, dz=6)
        a = Art(); a.path("M40 74 C46 66 54 82 60 74", 3, 1.6); c.art(a)
        for i in range(v % 4):
            c.put(pig_nodule, 24 + i * 18, 80, .36, seed=seed + i)
    elif form == "compound":
        c.put(pig_stone, 50, 76, .9)
        c.put(pig_nodule, 44, 56, 1.0 + .04 * v, seed=seed, dz=3)
        c.put(pig_nodule, 70, 62, .6, seed=seed + 1, dz=6)
        a = Art(); droplet(a, 30, 40, 4, 6, 1.4); droplet(a, 24, 52, 3, 6, 1.2); c.art(a)
        a = Art(); a.path("M34 30 L34 20", 6, 1.2, .5); c.art(a)
    elif form == "mixture":
        c.put(pig_dish, 44, 62, 1.0, v=v)
        c.put(pig_spatula, 66, 40, 1.0, flip=flip, dz=6)
        c.put(pig_heap, 80, 78, .4, v=v)
        for i in range(1 + v % 3):
            a = Art(); a.path(f"M{30+i*8} 40 q-3 -6 0 -12", 3, 1.0, .4); c.art(a)
    else:  # preparation
        c.put(pig_stone, 50, 74, 1.0)
        c.put(pig_heap, 40, 58, .6, v=v)
        c.put(pig_pestle, 62, 50, 1.0, flip=flip, dz=6)
        for i in range(v % 3):
            a = Art(); a.dots([(24 + i * 6, 40 + i * 4)], 1.4, 8); c.art(a)
    # material cue
    a = Art()
    if mat == "ochre":
        a.path("M12 30 L24 30 M12 35 L22 35 M12 40 L26 40", 8, 1.2, .6)
    elif mat == "chalk":
        a.path("M82 22 L90 18 L92 24 L84 28 Z", 8, 1.5)
        a.path("M82 22 L84 28", 8, 1.0, .5)
    else:
        a.path("M84 20 C80 26 82 32 88 34 C92 28 90 22 84 20 Z", 8, 1.4)
        a.path("M84 22 L88 32", 8, 1.0, .5)
    c.art(a)
    return c


# ---------------------------------------------------------------- landscapes
def land_cave(a, **k):
    a.path("M10 84 L10 40 C14 20 40 14 50 14 C60 14 86 20 90 40 L90 84", 0, 1.9)
    a.path("M30 84 C28 60 38 46 50 46 C62 46 72 60 70 84", 0, 1.9)
    a.path("M16 50 L30 56 M84 50 L70 56 M20 34 L34 42 M80 34 L66 42", 3, 1.1, .5)


def land_plain(a, **k):
    a.path("M8 62 C28 58 44 66 60 60 C74 56 84 60 92 58", 0, 1.9)
    for x in (18, 34, 52, 70, 84):
        a.path(f"M{x} 70 l-2 -8 M{x} 70 l0 -10 M{x} 70 l2 -8", 3, 1.2, .7)
    a.path("M12 40 q8 -8 16 0 q8 -8 16 0", 6, 1.2, .5)


def land_river(a, **k):
    a.path("M8 46 C28 38 36 56 54 48 C72 40 78 54 92 46", 0, 1.9)
    a.path("M8 70 C28 62 36 80 54 72 C72 64 78 78 92 70", 0, 1.9)
    a.path("M20 58 q8 -4 16 0 t16 0 t16 0", 3, 1.3, .7)
    a.path("M8 46 L8 70 M92 46 L92 70", 3, 1.0, .4)


def land_valley(a, **k):
    a.path("M6 30 C20 34 34 66 50 72 C66 66 80 34 94 30", 0, 1.9)
    a.path("M16 40 C26 44 38 66 50 70", 3, 1.1, .5)
    a.path("M84 40 C74 44 62 66 50 70", 3, 1.1, .5)
    a.path("M40 80 q10 -4 20 0", 3, 1.2, .6)


def land_beach(a, **k):
    a.path("M8 56 C30 46 54 50 92 40", 0, 1.9)
    waves(a, 10, 90, 66, 3, 2, 12, 0, 1.4, .8, 6)
    a.path("M14 50 l4 -6 M30 50 l4 -6 M72 44 l4 -5", 3, 1.2, .6)


LAND = {"cave": land_cave, "plain": land_plain, "river": land_river, "valley": land_valley, "beach": land_beach}


def ov_area(a, v=0, **k):
    for (x, y) in [(18, 22), (82, 22), (82, 82), (18, 82)]:
        a.path(f"M{x} {y+(5 if y<50 else -5)} L{x} {y} L{x+(5 if x<50 else -5)} {y}", 8, 1.7)
    a.path("M50 14 L50 26 M44 20 L56 20", 8, 1.2, .5)


def ov_layer(a, v=0, **k):
    for i in range(3 + v % 2):
        y = 30 + i * 13
        a.path(f"M60 {y} C68 {y-3} 78 {y+3} 90 {y}", 8, 1.6 if i % 2 == 0 else 1.1, None if i % 2 == 0 else .6)
    a.path("M60 28 L60 74 M90 28 L90 74", 8, 1.0, .5)


def ov_context(a, v=0, **k):
    for i in range(3):
        a.path(f"M{58+i*10} 24 L{58+i*10} 54 M54 {28+i*10} L84 {28+i*10}", 8, 1.0, .5)
    a.path("M70 56 L82 44 L86 48 L74 60 Z", 8, 1.6)


def ov_feature(a, v=0, **k):
    a.ellipse(72, 34, 14, 6, 8, 1.7)
    for i in range(6):
        t = i / 6 * 2 * math.pi
        a.dot(72 + 14 * math.cos(t), 34 + 6 * math.sin(t), 1.5, 8)
    flame(a, 72, 32, 8, 8, 1.3)


OV = {"area": ov_area, "layer": ov_layer, "context": ov_context, "feature": ov_feature}


# ---------------------------------------------------------------- process scenes
def p_pot_fire(a, v=0, **k):
    vessel(a, [(30, 22), (36, 26), (50, 28), (62, 20)], 50, 0, 1.9)
    flame(a, 36, 88, 10, 3, 1.4)
    flame(a, 50, 88, 14, 3, 1.4)
    flame(a, 64, 88, 10, 3, 1.4)
    for x in (40, 52, 62):
        smoke(a, x, 22, 14, 6, .45, 3)


def p_rack(a, v=0, **k):
    a.path("M16 88 L24 34 M84 88 L76 34 M20 50 L80 50 M22 40 L78 40", 0, 1.9)
    a.path("M34 40 L34 64 M50 40 L50 68 M66 40 L66 62", 3, 1.4)
    a.circle(20, 20, 8, 6, 1.6)
    a.path("M20 6 L20 10 M6 20 L10 20 M34 20 L30 20 M10 10 L13 13 M30 10 L27 13", 6, 1.2, .6)


def p_jar_bubbles(a, v=0, **k):
    vessel(a, [(34, 14), (40, 12), (52, 22), (72, 22), (80, 14)], 50, 0, 1.9)
    a.path("M40 28 L60 28", 3, 1.2)
    for (x, y, r) in [(44, 20, 3), (54, 14, 4), (62, 22, 2.4), (48, 8, 2.4)]:
        a.circle(x, y, r, 6, 1.1, .8)


def p_quern(a, v=0, **k):
    a.path("M14 70 C14 62 86 62 86 70 L86 76 C86 84 14 84 14 76 Z", 0, 1.9)
    a.ellipse(50, 66, 34, 6, 3, 1.2, .5)
    lump(a, 54, 56, 14, 8, 2, 8, 7, .1, 1.7)
    a.path("M34 56 q-6 6 -2 12 M70 56 q6 6 2 12", 6, 1.0, .5)


def p_haft(a, v=0, **k):
    stick(a, 14, 80, 78, 36, 6, 0, 1.9)
    a.path("M66 24 L86 40 L76 52 L62 36 Z", 0, 1.8)
    for t in (0, 1, 2, 3):
        a.path(f"M{60+t*3} {44-t*3} l8 6", 3, 1.6)


def p_flame(a, v=0, **k):
    flame(a, 36, 86, 12, 3, 1.4)
    flame(a, 50, 86, 18, 3, 1.4)
    flame(a, 64, 86, 12, 3, 1.4)
    stick(a, 20, 88, 80, 84, 3.6, 0, 1.5)
    heat(a, 36, 36, 14, 6)
    heat(a, 50, 30, 18, 6)
    heat(a, 64, 36, 14, 6)


def p_knap(a, v=0, **k):
    lump(a, 62, 66, 18, 12, 2, 0, 7, .12, 1.8)
    a.path("M20 30 C30 40 42 44 52 54", 0, 3.4)
    a.circle(18, 28, 6, 0, 1.8)
    sparkle(a, 50, 50, 4, 6, .9)
    flake(a, 40, 78, 5, 20, 3, 3, 1.4)
    flake(a, 86, 52, 4, -30, 4, 3, 1.4)


def p_pierce(a, v=0, **k):
    a.poly([(14, 56), (86, 56), (86, 72), (14, 72)], 0, 1.8, close=True)
    a.path("M56 18 L56 56", 0, 2.6)
    a.path("M52 18 L60 18", 0, 2.0)
    a.circle(56, 64, 2.4, 3, 1.5)
    a.path("M50 64 l-8 0 M62 64 l8 0", 6, 1.0, .5)


def p_salt(a, v=0, **k):
    for (x, y) in [(30, 24), (46, 18), (62, 26), (74, 20), (38, 34), (56, 36)]:
        a.poly([(x - 2.4, y), (x, y - 2.4), (x + 2.4, y), (x, y + 2.4)], 6, 1.2, close=True)
    a.path("M26 40 q-4 6 0 10 M80 38 q4 6 0 10", 6, 1.0, .5)


def p_scrape(a, v=0, **k):
    a.poly([(16, 40), (66, 40), (80, 58), (30, 58)], 0, 1.8, close=True)
    a.poly([(58, 24), (72, 24), (72, 46), (58, 46)], 8, 1.7, close=True)
    a.path("M66 24 L66 10", 8, 2)
    a.path("M26 50 L60 50 M30 54 L64 54", 3, 1.0, .5)
    a.path("M54 62 l-8 6 M62 64 l-8 8", 6, 1.0, .5)


def p_smoke(a, v=0, **k):
    a.path("M20 86 L30 40 L70 40 L80 86", 0, 1.9)
    a.path("M30 60 L70 60", 3, 1.4)
    for x in (38, 50, 62):
        a.path(f"M{x} 40 C{x-5} 30 {x+5} 24 {x} 14", 6, 1.2, .6)
    flame(a, 50, 86, 10, 3, 1.3)


def p_weave(a, v=0, **k):
    a.poly([(20, 20), (80, 20), (80, 82), (20, 82)], 0, 1.9, close=True)
    for i in range(5):
        a.line(30 + i * 10, 24, 30 + i * 10, 78, 3, 1.2, .8)
    for j in range(4):
        a.path(f"M22 {34+j*12} q6 -6 12 0 t12 0 t12 0 t10 0", 6, 1.4)


def p_wrap(a, v=0, **k):
    stick(a, 14, 66, 86, 40, 8, 0, 1.9)
    for t in (.3, .4, .5, .6):
        x, y = 14 + 72 * t, 66 - 26 * t
        a.path(f"M{n(x-3)} {n(y+7)} l6 -14", 6, 1.6)
    droplet(a, 62, 74, 3, 6, 1.2)


def p_cut(a, v=0, **k):
    a.path("M14 60 C34 54 54 66 86 60", 0, 2.6)
    a.path("M46 18 L58 18 L56 50 L50 56 Z", 8, 1.7)
    a.path("M52 56 L52 62", 8, 1.2)
    a.path("M30 66 l-4 8 M70 66 l4 8", 3, 1.0, .5)


def p_dig(a, v=0, **k):
    a.path("M12 60 L88 60", 0, 1.8)
    a.path("M20 66 C24 74 36 78 44 70 M60 66 C66 76 78 76 82 68", 0, 1.5)
    stick(a, 54, 14, 46, 56, 5, 8, 1.8)
    mound(a, 76, 60, 26, 14, 3, 1.5)
    scatter(a, 66, 50, 86, 60, 5, "dig", .9, 3, .6)


def p_cool(a, v=0, **k):
    a.path("M16 70 L84 70", 0, 1.8)
    waves(a, 16, 84, 76, 2, 1.8, 10, 0, 1.4, .8, 5)
    for i in range(3):
        a.path(f"M{34+i*16} 40 l4 -6 l-8 0 M{34+i*16} 40 l0 -16", 6, 1.2, .55) if False else a.path(f"M{34+i*16} 46 C{30+i*16} 36 {38+i*16} 30 {34+i*16} 20", 6, 1.1, .5)
    a.path("M20 22 l10 4 M70 20 l10 -4", 6, 1.2, .5)


PROC = {"boiling": p_pot_fire, "cooling": p_cool, "drying": p_rack, "fermenting": p_jar_bubbles, "grinding": p_quern, "hafting": p_haft, "heating": p_flame,
        "knapping": p_knap, "piercing": p_pierce, "roasting": p_flame, "salting": p_salt, "scraping": p_scrape, "smoking": p_smoke, "weaving": p_weave, "wrapping": p_wrap,
        "cutting": p_cut, "digging": p_dig}

ANIMALS = {
    "aurochs": dict(L=64, curve=.9, ridges=4, tooth="molar", cusps=4, horn=(1.0, 7, 0), bone="long"),
    "bear": dict(L=58, curve=.5, ridges=3, tooth="fang", cusps=3, horn=(1, 3, 0), bone="long"),
    "bird": dict(L=34, curve=.8, ridges=2, tooth="incisor", cusps=2, horn=(1, 2, 0), bone="small"),
    "bison": dict(L=56, curve=.6, ridges=3, tooth="molar", cusps=3, horn=(1.0, 4, 0), bone="long"),
    "deer": dict(L=40, curve=.7, ridges=2, tooth="incisor", cusps=3, horn=(1, 0, 3), bone="long"),
    "elk": dict(L=48, curve=.6, ridges=3, tooth="molar", cusps=3, horn=(1, 0, 4), bone="long"),
    "fish": dict(L=30, curve=.4, ridges=2, tooth="fang", cusps=2, horn=(-1, 9, 0), bone="small"),
    "hare": dict(L=30, curve=.5, ridges=1, tooth="incisor", cusps=2, horn=(-1, 2, 0), bone="small"),
    "hedgehog": dict(L=26, curve=.4, ridges=1, tooth="incisor", cusps=2, horn=(1, 1, 0), bone="small"),
    "horse": dict(L=50, curve=.4, ridges=2, tooth="molar", cusps=4, horn=(1, 2, 0), bone="long"),
    "hyena": dict(L=44, curve=.6, ridges=3, tooth="blade", cusps=3, horn=(-1, 3, 0), bone="jaw"),
    "lion": dict(L=62, curve=.7, ridges=4, tooth="fang", cusps=3, horn=(1, 3, 0), bone="long"),
    "mammoth": dict(L=70, curve=.9, ridges=5, tooth="molar", cusps=5, horn=(-1, 8, 0), bone="rib"),
    "rabbit": dict(L=28, curve=.5, ridges=1, tooth="incisor", cusps=2, horn=(-1, 2, 0), bone="small"),
    "reindeer": dict(L=44, curve=.6, ridges=2, tooth="molar", cusps=3, horn=(1, 0, 4), bone="long"),
    "turtle": dict(L=30, curve=.5, ridges=1, tooth="incisor", cusps=2, horn=(1, 2, 0), bone="shell"),
    "whale": dict(L=70, curve=.8, ridges=4, tooth="molar", cusps=2, horn=(-1, 9, 0), bone="rib"),
}
PART_OF = {"claw", "tooth", "horn", "bone"}
FORMS = {"nodule", "piece", "chunk", "fragment", "shard", "point"}


def animal_comp(animal: str, part: str, num: int, name: str) -> Comp:
    P = ANIMALS[animal]
    sd = H(animal)

    def one(a, **k):
        if part == "claw":
            claw(a, L=P["L"], curve=P["curve"], ridges=P["ridges"], thick=8 + sd % 7)
        elif part == "tooth":
            tooth(a, P["tooth"], P["cusps"], 2 + (sd % 2))
        elif part == "horn":
            cv, rg, tn = P["horn"]
            (antler(a, tn) if tn else horn(a, cv, rg))
        else:
            bone_piece(a, P["bone"])
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    lay = num % 6
    if lay == 0:
        c.put(one, 50, 52, 1.0)
    elif lay == 1:
        c.put(one, 36, 56, .8, dz=0); c.put(one, 68, 62, .55, flip=True, dz=3)
    elif lay == 2:
        c.put(one, 28, 58, .56); c.put(one, 50, 54, .62, flip=True, dz=3); c.put(one, 72, 58, .56, dz=6)
    elif lay == 3:
        c.put(one, 50, 50, 1.12, rot_=-12)
        a = Art(); a.path("M40 46 L46 56 L42 64 M56 40 L58 50", 8, 1.2, .6); c.art(a)
    elif lay == 4:
        c.put(one, 40, 50, .9, flip=True, rot_=14); c.put(one, 70, 70, .4, dz=3)
    else:
        c.put(one, 50, 54, .9, rot_=18, flip=True)
        a = Art(); a.dots([(20, 30), (30, 24), (80, 70)], 1.2, 8); c.art(a)
    return c


def piece_comp(mat: str, form: str, num: int) -> Comp:
    fn, sd = MAT.get(mat, (i_lump, H(mat) % 20))
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    s = 1.0
    if form == "nodule":
        c.put(fn, 50, 54, .95, seed=sd, flip=bool(num % 2))
        a = Art(); a.circle(50, 56, 34, 3, 1.0, .35); c.art(a)
    elif form == "piece":
        c.put(fn, 40, 56, .75, seed=sd); c.put(fn, 72, 66, .4, seed=sd + 2, flip=True, dz=3)
    elif form == "chunk":
        c.put(fn, 50, 52, 1.12, seed=sd, rot_=-8 * (1 + num % 2))
        a = Art(); a.path("M30 78 L72 78", 3, 1.0, .4); c.art(a)
    elif form == "fragment":
        for i, (x, y, k) in enumerate([(30, 66, .42), (52, 52, .5), (70, 70, .38), (46, 76, .32)]):
            c.put(fn, x, y, k, seed=sd + i, rot_=i * 25, flip=bool(i % 2), dz=3 * (i % 2))
    elif form == "shard":
        c.put(fn, 40, 56, .62, seed=sd, dz=0)
        a = Art()
        a.poly([(54, 30), (82, 22), (74, 66), (64, 70)], 0, 1.8, close=True)
        a.path("M58 34 L68 62 M64 30 L72 54", 3, 1.0, .5)
        c.art(a)
    else:  # point
        c.put(fn, 36, 62, .6, seed=sd)
        a = Art(); a.path("M52 70 L74 20 L84 66 Z", 0, 1.9); a.path("M74 20 L70 66", 3, 1.0, .5); c.art(a)
    return c


def process_comp(proc: str, mat_tokens: list[str], num: int) -> Comp:
    mat = next((m for m in mat_tokens if m in MAT), None)
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    fn = PROC[proc]
    c.put(fn, 50, 50, 1.0, flip=bool(num % 2))
    if mat:
        ic, sd = MAT[mat]
        placement = {"boiling": (50, 38, .34), "cooling": (50, 48, .38), "drying": (50, 56, .32), "fermenting": (50, 46, .3), "grinding": (50, 50, .36), "hafting": (28, 62, .3),
                     "heating": (50, 58, .4), "knapping": (66, 66, .42), "piercing": (34, 44, .4), "roasting": (50, 62, .38), "salting": (50, 62, .5), "scraping": (44, 50, .36),
                     "smoking": (50, 56, .34), "weaving": (50, 50, .36), "wrapping": (28, 70, .34), "cutting": (30, 46, .38), "digging": (28, 72, .4)}
        x, y, s = placement.get(proc, (50, 56, .4))
        c.put(ic, x, y, s, seed=sd, dz=3)
    return c


TOOLPART = {"adze": head_adze, "arrow": head_arrow, "awl": head_awl, "blade": head_blade, "burin": head_burin, "chisel": head_chisel, "fishhook": head_fishhook, "hammer": head_hammer,
            "hand axe": head_handaxe, "harpoon": head_harpoon, "hoe": head_hoe, "rake": head_rake, "needle": head_needle, "shovel": head_shovel, "spokeshave": head_spokeshave,
            "hook": head_fishhook, "stone": head_handaxe}


def toolpart_comp(tool: str, part: str, num: int) -> Comp:
    fn = TOOLPART[tool]
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    if part == "head":
        c.put(fn, 50, 52, 1.0, flip=bool(num % 2))
        if num >= 2:
            c.put(fn, 76, 70, .4, dz=3, flip=True)
    elif part == "bit":
        c.put(fn, 40, 50, .8, rot_=-10 if num % 2 else 10)
        a = Art(); a.path("M62 66 l22 0 M62 72 l16 0", 3, 1.0, .4); c.art(a)
        c.put(handle, 74, 66, .44, kind="socket", dz=3, rot_=-20)
    else:  # handle
        c.put(handle, 50, 54, 1.0, kind=["plain", "socket", "split", "knob"][(H(tool) + num) % 4], flip=bool(num % 2))
        c.put(fn, 78, 30, .42, dz=3, rot_=20)
    return c


def land_comp(land: str, ov: str, num: int) -> Comp:
    c = Comp()
    g = Art(); g.ground(88); c.art(g)
    c.put(LAND[land], 50, 52, 1.0, flip=bool(num % 2))
    c.put(OV[ov], 50, 50, 1.0, v=num, flip=bool(num % 2))
    return c


VAR = 0


def core_comp(id_: str, name: str):
    t, num = split_name(name)
    num = num + VAR * 7
    if len(t) >= 2 and t[0] in ANIMALS and t[1] in PART_OF:
        return animal_comp(t[0], t[1], num, name)
    if len(t) >= 2 and t[0] in ("ochre", "pigment", "chalk") and t[1] in ("blend", "compound", "mixture", "preparation"):
        return pigment_scene(t[0], t[1], num)
    if len(t) >= 2 and t[0] in FOOD and t[1] in ("container", "cache", "storage", "preparation"):
        kind = {"container": "container", "cache": "cache", "storage": "storage", "preparation": "prep"}[t[1]]
        return scene(kind, FOOD[t[0]], num)
    if len(t) >= 2 and t[0] in LAND and t[1] in OV:
        return land_comp(t[0], t[1], num)
    if len(t) >= 2 and t[0] in PROC_KEYS:
        return process_comp(t[0], t[1:], num)
    if len(t) >= 2 and t[-1] in FORMS and t[0] in MAT:
        return piece_comp(t[0], t[-1], num)
    for k in sorted(TOOLPART, key=lambda s: -len(s)):
        kk = k.split()
        if t[:len(kk)] == kk and len(t) > len(kk) and t[len(kk)] in ("bit", "head", "handle"):
            return toolpart_comp(k, t[len(kk)], num)
    return None


PROC_KEYS = set(PROC)
