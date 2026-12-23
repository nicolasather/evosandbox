"""Đồ dùng, dụng cụ, bình chứa, dệt, kim loại."""
import math
from dsl import lib, f

@lib('jar', 'jar', 'pottery', 'stoneware', 'slipping', 'ware', 'vessel', 'capacity vessel', 'ceramic vessel', 'fermentation vessel', 'faience vessel')
def _(a):
    a.p('M38 18 H62 V26 Q80 36 78 58 Q76 80 60 88 H40 Q24 80 22 58 Q20 36 38 26 Z').e(50, 18, 12, 3.6, 3).p('M24 48 Q50 58 76 48 M23 56 Q50 66 77 56', 3, .7).p('M26 52 l6 5 l6 -3 l6 5 l6 -4 l6 4 l6 -5 l6 3 l6 -5', 4, .8).ground(90)

@lib('amphora', 'amphora', 'amphora stowage')
def _(a):
    a.p('M42 10 H58 L56 26 Q74 32 72 54 Q68 78 50 92 Q32 78 28 54 Q26 32 44 26 Z').e(50, 10, 8.5, 2.6, 3).p('M43 16 Q26 14 29 36 M57 16 Q74 14 71 36', 4).p('M29 46 Q50 54 71 46 M31 60 Q50 68 69 60', 3, .7).p('M20 90 H80', -4, .5)

@lib('ritual_vessel', 'bronze ritual vessel', 'ritual vessel', 'libation vessel')
def _(a):  # đỉnh ba chân
    a.p('M24 34 H76 Q78 62 60 68 H40 Q22 62 24 34 Z').e(50, 34, 26, 6, 2).p('M32 66 L28 90 H34 L40 68 M68 66 L72 90 H66 L60 68 M47 68 V84 H53 V68', 3).p('M26 32 V18 H34 V30 M74 32 V18 H66 V30', 4)
    a.p('M36 46 h8 v8 h-5 v-4 M64 46 h-8 v8 h5 v-4 M50 44 V58', 4, .9).ground(92)

@lib('cupping', 'cupping vessel', 'medical cupping vessel')
def _(a):
    a.p('M8 78 Q50 62 92 78', 0)
    for x, y in ((28, 70), (50, 66), (72, 70)): a.p(f'M{x-9} {y} V{y-14} Q{x-9} {y-26} {x} {y-26} Q{x+9} {y-26} {x+9} {y-14} V{y} Z', 4).e(x, y, 9, 2.6, 5, .8).c(x, y - 29, 2.6, 5)
    a.flame(50, 34, 18)

@lib('irrigation_vessel', 'wound irrigation vessel', 'ewer', 'jug')
def _(a):
    a.p('M34 40 Q22 60 36 80 H64 Q78 60 62 40 L64 26 H36 Z').p('M36 26 L20 16 L18 20 L34 34', 3).p('M64 28 Q86 30 82 54 Q80 68 70 68', 3).p('M18 24 v5 M16 34 v6 M19 45 v5', 4, .8).p('M29 54 Q50 62 71 54', 3, .7).ground(86)

@lib('bowl', 'bowl', 'infusion bowl', 'dish')
def _(a):
    a.p('M14 42 Q18 76 42 80 H58 Q82 76 86 42').e(50, 42, 36, 10, 1).e(50, 43, 29, 7, 2, .55).p('M40 80 L37 88 H63 L60 80', -1).p('M19 56 Q50 72 81 56', 3, .6).ground(90)

@lib('pot', 'pot', 'cooking pot', 'cauldron', 'stew pot', 'milking pot', 'incubation pot')
def _(a):
    a.p('M20 40 Q12 80 40 84 H60 Q88 80 80 40 Z').e(50, 40, 31, 8, 2).p('M20 46 Q8 46 10 56 Q12 62 19 60 M80 46 Q92 46 90 56 Q88 62 81 60', 3).p('M34 84 L30 92 M66 84 L70 92 M50 84 V93', -1).steam(38, 50, 62, y=28, h=16).p('M17 58 Q50 70 83 58', 3, .6)

@lib('vat', 'vat', 'fermenter', 'mash tun', 'tun', 'fermentation vat', 'dye bath', 'bath')
def _(a):
    a.p('M18 34 L24 86 H76 L82 34 Z').e(50, 34, 32, 9, 1).e(50, 36, 26, 6, 2, .6).p('M20 50 Q50 60 80 50 M22 70 Q50 80 78 70', 3, .9).p('M34 42 L37 86 M50 43 V88 M66 42 L63 86', 2, .5)
    for x, y, r in ((40, 35, 2.4), (52, 37, 3), (62, 34, 2), (46, 24, 1.8), (56, 20, 1.4)): a.c(x, y, r, 4)

@lib('barrel', 'barrel', 'keg', 'cask')
def _(a):
    a.p('M28 14 H72 Q84 50 72 88 H28 Q16 50 28 14 Z').e(50, 14, 22, 5, 2).p('M24 26 Q50 34 76 26 M20 42 Q50 51 80 42 M20 60 Q50 69 80 60 M24 76 Q50 84 76 76', 3).p('M40 19 Q34 50 40 90 M60 19 Q66 50 60 90', 2, .5).ground(92)

@lib('basket', 'basket', 'offering basket')
def _(a):
    a.p('M18 42 L28 84 H72 L82 42').e(50, 42, 32, 8, 1).p('M22 38 Q22 8 50 8 Q78 8 78 38', -2)
    for i in range(4): y = 52 + i * 8.5; a.p(f'M{f(20.5+i*2)} {y} ' + 'q4 4 8 0 t8 0 ' * 3 + f'T{f(79.5-i*2)} {y}', 3, .8)
    for i in range(6): x = 26 + i * 9.6; a.ln((x, 48), (34 + i * 6.4, 84), o=.5)

@lib('water_bag', 'water bag', 'skin bag', 'bag', 'sling bag', 'pouch')
def _(a):
    a.p('M42 22 Q34 34 24 50 Q14 76 38 86 H62 Q86 76 76 50 Q66 34 58 22 Z').p('M42 22 Q40 12 46 10 H54 Q60 12 58 22', 1).p('M40 24 H60 M40 28 H60', 4).p('M40 26 Q14 20 12 48 M60 26 Q86 20 88 48', -3, .8).p('M50 34 V80', 3, .7).p('M47 40 h6 M47 48 h6 M47 56 h6 M47 64 h6 M47 72 h6', 4, .8)

@lib('bucket', 'bucket', 'water bucket')
def _(a):
    a.p('M22 36 L30 88 H70 L78 36').e(50, 36, 28, 8, 1).e(50, 40, 25, 6, 2, .5).p('M22 34 Q24 6 50 6 Q76 6 78 34', -2).c(22, 38, 2.2, 4).c(78, 38, 2.2, 4).p('M25 54 Q50 64 75 54 M28 74 Q50 84 72 74', 3, .8)

@lib('grain_measure', 'grain measure', 'measure', 'measuring bin')
def _(a):
    a.cyl(50, 38, 28, 42, 8).p('M23 38 Q36 20 50 18 Q64 20 77 38', 2, .9).p('M14 32 L84 26 L85 30 L15 36 Z', 5)
    for x, y in ((40, 28), (50, 23), (58, 28), (47, 31)): a.e(x, y, 2.4, 1.3, 3, .8, -25)
    a.p('M22 52 H30 M22 62 H28 M22 72 H30', 3, .8).ground(90)

@lib('trough', 'trough', 'washing trough', 'storage bin', 'bin')
def _(a):
    a.pg((10, 46), (24, 34), (90, 34), (76, 46), z=1).p('M10 46 L16 76 H70 L76 46 M70 76 L84 62 L90 34').p('M18 44 L27 37 H82 L73 44 Z', 2, .6).p('M20 76 V86 H28 V76 M58 76 V86 H66 V76', -2).p('M30 40 q4 -3 8 0 t8 0 t8 0 t8 0', 4, .7).ground(88)

@lib('salt_lick', 'salt lick block', 'salt lick', 'salt')
def _(a):
    a.p('M24 82 L28 40 L40 30 H64 L74 42 L78 82 Z').p('M28 40 L42 46 L66 44 L74 42 M42 46 L40 82', 2, .8).p('M60 58 Q52 52 48 60 Q52 68 60 64', 3, .7)
    for x, y in ((52, 72), (62, 74), (34, 66), (56, 38), (68, 62)): a.p(f'M{x-2} {y} l2 -2.6 l2 2.6 l-2 2.6 Z', 4)
    a.ground(86).p('M14 86 l3 -4 l3 4 Z M84 86 l3 -3 l3 3 Z', 2)

@lib('loom', 'jacquard loom', 'loom', 'horizontal loom', 'warp weighted loom', 'two beam loom', 'belt loom', 'backstrap loom', 'weaving')
def _(a):
    a.p('M16 92 L22 8 H28 L24 92 Z M84 92 L78 8 H72 L76 92 Z').p('M12 14 H88 V21 H12 Z', 4)
    for i in range(10): x = 30 + i * 4.4; a.ln((x, 21), (x, 76), z=1, o=.6)
    for y in (26, 30, 34, 38, 42): a.p(f'M29 {y} ' + 'q2.2 -2 4.4 0 t4.4 0 ' * 4 + 't4.4 0', 3, .8)
    a.p('M20 54 H80', 5)
    for i in range(5): x = 32 + i * 9; a.p(f'M{x-3} 76 H{x+3} L{x+2} 84 H{x-2} Z', 4)

@lib('spindle', 'spindle', 'drop spindle')
def _(a):
    a.p('M48.8 6 V94 M51.2 6 V94').e(50, 70, 17, 5, 4).p('M33 70 V74 A17 5 0 0 0 67 74 V70', 3).p('M49 28 Q36 44 44 64 H56 Q64 44 51 28 Z', 2)
    for y in (36, 41, 46, 51, 56, 61): a.p(f'M{f(50-(y-24)*.26)} {y} L{f(50+(y-24)*.26)} {y-4}', 4, .7)
    a.p('M50 8 Q70 6 78 20 T94 30', 1, .8)

@lib('whorl', 'whorl', 'spindle whorl')
def _(a):
    a.e(50, 50, 32, 16).p('M18 50 V60 A32 16 0 0 0 82 60 V50', -1).e(50, 48, 8, 3.8, 3).p('M50 34 V41 M50 57 V66 M20 50 H34 M66 50 H80 M30 39 L40 44 M70 39 L60 44 M30 61 L40 55 M70 61 L60 55', 3, .8)

@lib('yarn', 'yarn', 'thread', 'twill yarn', 'wool yarn')
def _(a):
    a.c(46, 50, 30).p('M20 36 Q46 30 70 34 M17 46 Q46 40 75 44 M18 58 Q46 52 75 56 M24 70 Q46 64 68 68', 3, .8).p('M34 23 Q28 50 38 79 M48 20 Q42 50 52 80 M60 24 Q56 50 64 74', 2, .6).p('M66 74 Q84 88 92 76 Q96 66 86 66', 4)

@lib('raw_wool', 'wool', 'carded wool', 'fleece')
def _(a):
    a.p('M22 64 Q10 54 20 44 Q18 30 34 30 Q42 18 54 26 Q70 20 74 34 Q90 38 82 52 Q88 66 72 68 Q62 80 48 72 Q30 80 22 64 Z').p('M34 44 q6 -8 11 0 q-3 7 -9 3 M54 40 q8 -6 11 2 q-4 6 -9 2 M44 60 q7 -7 12 0 q-4 6 -9 2 M30 56 q4 -4 7 0', 3, .8).p('M14 86 H86 V80 H14 Z', 4)
    for i in range(12): a.ln((18 + i * 5.8, 80), (18 + i * 5.8, 74), z=4, o=.9)

@lib('cloth', 'cloth', 'linen', 'fabric', 'sheet', 'tapestry', 'textile', 'weave', 'padding', 'twill', 'foil')
def _(a):  # vải gấp có cuộn
    a.p('M14 30 Q30 22 46 30 T78 28 L86 74 Q70 82 54 74 T22 78 Z').p('M78 28 Q88 24 90 32 Q90 40 80 40', 2)
    for t in (.2, .4, .6, .8): a.p(f'M{f(14+8*t)} {f(30+48*t)} Q{f(30+8*t)} {f(22+48*t)} {f(46+8*t)} {f(30+46*t)} T{f(78+8*t)} {f(28+46*t)}', 3, .55)
    a.p('M30 27 L38 78 M46 30 L54 74 M62 31 L70 77', 3, .5).p('M23 78 l1 6 M32 75 l1 6 M42 73 l1 6 M54 74 l1 6 M66 78 l1 6 M78 77 l1 6', 1, .8)

@lib('blanket', 'blanket')
def _(a):
    a.p('M12 40 H70 V74 H12 Z M12 40 L26 26 H84 L70 40 M84 26 V60 L70 74').p('M12 48.5 H70 L84 34.5 M12 57 H70 L84 43 M12 65.5 H70 L84 51.5', 2).p('M20 40 L34 26 M60 40 L74 26', 3, .8)
    for i in range(10): a.ln((14 + i * 6, 74), (14 + i * 6, 80), z=3, o=.8)

@lib('knit_tube', 'wool tube', 'knit', 'rib knit', 'sock')
def _(a):
    a.p('M34 10 H66 V54 Q66 60 72 66 L82 76 Q86 86 74 88 H56 Q46 88 40 78 L34 64 Z').p('M34 20 H66', 3)
    for y in range(28, 60, 7): a.p(f'M37 {y} ' + 'l3.6 4 l3.6 -4 ' * 4, 3, .7)
    a.p('M44 68 l4 4 l4 -4 l4 4 l4 -4 M50 78 l4 4 l4 -4 l4 4 l4 -4 l4 4', 3, .7)

@lib('rope', 'cord', 'rope', 'braid', 'lashing', 'cordage')
def _(a):
    a.p('M50 24 A28 14 0 1 0 50.1 24 Z M50 32 A18 7.5 0 1 0 50.1 32 Z').p('M22 40 V52 A28 14 0 0 0 78 52 V40', -1).p('M22 46 V60 A28 14 0 0 0 66 71 L90 82', -2)
    for d in range(0, 360, 20): t = math.radians(d); a.ln((50 + 19 * math.cos(t), 39 + 8.4 * math.sin(t)), (50 + 27 * math.cos(t + .16), 39 + 13 * math.sin(t + .16)), o=.75)
    for i in range(9): t = math.radians(20 + i * 17); x, y = 50 + 28 * math.cos(t), 45 + 14 * math.sin(t); a.ln((x, y), (x - 2, y + 7), o=.6)

@lib('wire_coil', 'wire coil', 'coil winding', 'copper winding', 'winding', 'inductor')
def _(a):  # cuộn dây trên ống
    a.e(24, 50, 7, 26, 5).p('M24 24 H76 M24 76 H76', 0).p('M76 24 A7 26 0 0 1 76 76', 0).e(24, 50, 3, 10, 6)
    for i in range(12): x = 31 + i * 3.7; a.p(f'M{f(x)} 30 A5 20 0 0 1 {f(x)} 70', 3, .85)
    a.p('M30 31 H74 M30 69 H74', 2).p('M72 32 Q84 20 94 24', 4)

@lib('stator', 'motor stator', 'stator', 'generator rotor blank', 'rotor', 'alternator')
def _(a):
    a.c(50, 50, 38).c(50, 50, 32, 1, .6).c(50, 50, 12, 4).c(50, 50, 4, 5)
    for d in range(0, 360, 45):
        t = math.radians(d); c, s = math.cos(t), math.sin(t)
        a.pg(*[(50 + r * c - k * s, 50 + r * s + k * c) for r, k in ((16, -4), (31, -4.5), (31, 4.5), (16, 4))], z=3)
        for r in (20, 24, 28): a.ln((50 + r * c + 4.3 * s, 50 + r * s - 4.3 * c), (50 + r * c - 4.3 * s, 50 + r * s + 4.3 * c), z=4, o=.8)

@lib('cable', 'cable', 'data cable', 'submarine cable', 'wire pair')
def _(a):
    a.p('M8 62 Q30 40 54 50 L62 34 Q34 20 4 44 Z').e(58, 42, 5, 9, 3, 1, 26)
    for y0, y1 in ((38, 24), (41, 36), (44, 50), (47, 64)): a.p(f'M59 {y0} C70 {y0-2} 74 {y1+2} 92 {y1}', 2)
    a.p('M88 21 L95 27 M88 33 L95 39 M88 47 L95 53 M88 61 L95 67', 4).p('M14 57 L10 41 M26 48 L22 34 M38 46 L38 31', 3, .7)

@lib('wire', 'wire', 'signal wire', 'wire drawing')
def _(a):
    a.r(40, 26, 14, 48, 3).p('M40 26 L48 20 H62 L54 26 M62 20 V68 L54 74', 1).c(47, 50, 3, 5).p('M6 45 L40 47 M6 55 L40 53', 0).p('M6 45 V55', 0).p('M54 50 H74 Q92 50 90 64 Q88 78 76 74 Q66 68 76 62 Q86 58 94 70', 4)

@lib('chain', 'chain', 'chain barrier', 'pot chain')
def _(a):
    for i, (x, y) in enumerate(((20, 22), (35, 36), (50, 50), (65, 64), (80, 78))): a.e(x, y, 13, 7.5 if i % 2 == 0 else 3.4, 4 if i % 2 else 0, 1, 43).e(x, y, 8.5, 3.6 if i % 2 == 0 else .8, 4 if i % 2 else 0, .8, 43)

@lib('rod', 'rod', 'iron rod', 'cleaning rod', 'measuring rod', 'wooden rod')
def _(a):
    a.p('M14 80 L78 16 L84 22 L20 86 Z').e(17, 83, 2.6, 4.4, 3, 1, 45)
    for i in range(9): t = .1 + i * .1; x, y = 14 + 64 * t, 80 - 64 * t; k = 6 if i % 4 == 0 else 3.4; a.ln((x, y), (x + k, y + k), o=.9)

@lib('counting_rods', 'counting rods')
def _(a):
    a.p('M10 16 H90 V84 H10 Z', -3, .7).p('M36 16 V84 M64 16 V84', -3, .5)
    for x in (16, 21, 26): a.p(f'M{x} 28 h2.4 V68 h-2.4 Z', 2)
    a.p('M42 36 h18 v2.6 h-18 Z M42 46 h18 v2.6 h-18 Z', 2).p('M50 54 h2.4 V72 h-2.4 Z', 3).p('M70 30 h14 v2.6 h-14 Z M72 40 h2.4 V68 h-2.4 Z M80 40 h2.4 V68 h-2.4 Z', 2)

@lib('wheel', 'wheel', 'chariot wheel', 'wheel rim', 'wheel spoke', 'guide wheel')
def _(a):
    a.wheel(46, 50, 38, 10).p('M46 12 Q60 12 60 13 A38 38 0 0 1 60 87 Q56 88 46 88', -3).c(46, 50, 11, 4)

@lib('disk_wheel', 'disk wooden wheel', 'solid disk wooden wheel')
def _(a):
    a.c(46, 50, 36).p('M46 14 H56 A36 36 0 0 1 56 86 H46', -3).c(46, 50, 7, 4).c(46, 50, 3, 5).p('M33 17 V83 M59 17 V83', 2, .8).p('M28 34 H64 V40 H28 Z M28 60 H64 V66 H28 Z', 4)

@lib('hub', 'wheel hub cap', 'hub bearing', 'pivot bearing', 'shaft bearing', 'axle housing', 'wheel hub')
def _(a):
    a.hcyl(30, 50, 26, 34, 10).e(30, 50, 6, 15, 4).e(30, 50, 3, 7, 5).p('M44 24.5 A9 26 0 0 1 44 75.5 M56 24.5 A9 26 0 0 1 56 75.5', 3, .8)
    a.p('M6 46 H28 M6 54 H28 M6 46 V54', 6)
    for d in (45, 135, 225, 315): t = math.radians(d); a.c(30 + 7.6 * math.cos(t), 50 + 20 * math.sin(t), 1.6, 5)

@lib('gear', 'gear', 'gear drive', 'worm gear drive', 'millstone gear', 'gear pair')
def _(a):
    def g(x, y, R, n, z):
        q = []
        for i in range(n):
            t = 2 * math.pi * i / n
            for k, r in ((-.32, R * .82), (-.18, R), (.18, R), (.32, R * .82)): u = t + k * 2 * math.pi / n; q.append((x + r * math.cos(u), y + r * math.sin(u)))
        a.pg(*q, z=z).c(x, y, R * .55, z + 1, .7).c(x, y, R * .2, z + 2)
    g(38, 58, 30, 14, 2); g(74, 28, 19, 9, 0)

@lib('water_drive', 'water drive', 'waterwheel drive', 'waterwheel', 'grain mill', 'waterwheel mill', 'saqiya', 'noria')
def _(a):
    a.wheel(44, 50, 34, 8)
    for d in range(0, 360, 30): t = math.radians(d); c, s = math.cos(t), math.sin(t); a.pg(*[(44 + r * c - k * s, 50 + r * s + k * c) for r, k in ((30, -1), (40, -1), (40, 4), (30, 4))], z=4)
    a.p('M44 47 H84 V53 H44', 5).p('M78 22 H96 V88 H78 Z', -2).waves(86, 4, 74)

@lib('hammer_drive', 'trip hammer water drive', 'ore crusher', 'ore crushing hammer', 'textile fulling', 'pounding trough', 'trip hammer')
def _(a):
    a.p('M8 40 L74 26 L76 32 L10 46 Z', 3).p('M66 14 H84 V46 H66 Z', 4).p('M36 88 L42 36 L48 88', 1).c(42, 38, 3, 5).p('M60 78 H92 V90 H60 Z', 0).p('M66 78 q6 -8 12 -2 q6 -3 8 2', 3, .8).c(14, 62, 11, 2).p('M14 51 L18 44 M25 62 L32 60 M14 73 L10 80 M3 62 H-1', 3).p('M58 58 l-6 -4 M94 58 l5 -4', 4, .7)

@lib('lift', 'water lift', 'water hoist', 'well lift', 'hoist', 'windlass', 'pots lift', 'bucket chain lift')
def _(a):
    a.p('M20 86 L30 20 H36 L28 86 M80 86 L70 20 H64 L72 86').hcyl(30, 26, 7, 40, 2.4, z=3).p('M30 26 H16 V38 H8', 5)
    for x in (42, 47, 52, 57): a.p(f'M{x} 19.4 q3 6.6 0 13.2', 5, .8)
    a.p('M50 33 V56', 4).p('M42 58 L45 74 H57 L60 58 Z', 5).e(51, 58, 9, 2.4, 6).p('M45 58 Q51 48 57 58', 5, .8).e(50, 86, 34, 6, 0)

@lib('capstan', 'hauling device', 'capstan')
def _(a):
    a.p('M38 28 Q44 50 36 76 H64 Q56 50 62 28 Z').e(50, 28, 13, 4, 3).p('M6 34 L38 40 M94 34 L62 40 M12 52 L38 46 M88 52 L62 46', 2).p('M38 56 Q50 62 61 56 M38 61 Q50 67 62 61 M38 66 Q50 72 63 66', 4).p('M63 66 L96 72', 4).e(50, 78, 26, 7, -1).ground(90)

@lib('pulley', 'pulley block', 'pulley')
def _(a):
    a.p('M34 26 H66 L70 60 Q50 74 30 60 Z').c(50, 46, 13, 4).c(50, 46, 9.6, 5, .6).c(50, 46, 2.6, 6).p('M50 26 V16 Q50 6 58 8 Q64 12 58 18', 3).p('M37 46 V94 M63 46 V80', 5).p('M56 80 H70 V92 H56 Z', 5)

@lib('column_drum', 'column drum')
def _(a):
    a.cyl(50, 32, 30, 40, 10)
    for d in range(15, 180, 22): t = math.radians(d); x = 50 + 30 * math.cos(t); y = 10 * math.sin(t); a.ln((x, 32 + y), (x, 72 + y), o=.7)
    a.p('M46 28 H54 V34 H46 Z', 4).ground(90)

@lib('column_capital', 'column capital block', 'column capital', 'column order', 'capital')
def _(a):
    a.p('M12 14 H88 V22 H12 Z', 3).p('M20 22 Q10 24 12 34 Q18 42 26 36 Q28 28 20 30 M80 22 Q90 24 88 34 Q82 42 74 36 Q72 28 80 30', 4).p('M26 34 Q50 42 74 34', 3).p('M32 40 V92 M68 40 V92')
    for x in (39, 46, 54, 61): a.ln((x, 42), (x, 92), o=.7)
    a.p('M32 46 H68', 3, .8)

@lib('needle', 'needle', 'sewing needle', 'wound needle')
def _(a):
    a.p('M12 88 L74 18 Q80 12 84 16 Q88 20 82 26 Z').e(79.5, 20, 1.6, 4.4, 3, 1, 42).p('M80 20 Q96 20 90 36 Q80 50 92 62 Q98 74 84 78 T60 84', 4, .9)

@lib('awl', 'awl')
def _(a):
    a.p('M42 8 Q30 26 40 48 H60 Q70 26 58 8 Q50 4 42 8 Z').p('M40 48 H60 V55 H40 Z', 3).p('M46 55 L50 94 L54 55', 1).p('M44 16 Q40 28 45 40', 3, .6)

@lib('stitch', 'stitch', 'seam', 'leather seam', 'linen seam')
def _(a):
    a.p('M8 26 Q28 20 48 28 V84 Q28 76 8 82 Z').p('M52 28 Q72 20 92 26 V82 Q72 76 52 84 Z')
    for y in range(34, 82, 9): a.p(f'M42 {y} L58 {y+4}', 5).dot(41, y, 1.2, 5).dot(59, y + 4, 1.2, 5)
    a.p('M58 79 Q66 92 80 90', 5)

@lib('knife', 'knife', 'blade', 'harvest blade', 'scutching blade', 'shearing blade', 'scraper')
def _(a):
    a.p('M34 60 Q60 30 92 12 Q88 44 46 72 Z').p('M34 60 L46 72 L18 94 Q6 94 8 84 Z', 2).p('M44 63 Q68 42 86 22', 3, .6).c(17, 84, 2, 4).c(28, 74, 2, 4).p('M31 57 L49 75', 4)

@lib('sickle', 'sickle', 'sickle blade', 'harvesting hook knife', 'harvesting hook')
def _(a):
    a.p('M34 66 Q16 24 54 10 Q86 6 92 40 Q78 18 56 22 Q36 28 44 60 Z').p('M34 66 L44 60 L52 86 Q50 94 42 92 Z', 3).p('M37 72 L48 68 M40 80 L51 76', 4, .8).p('M46 54 l4 -2 M44 44 l5 -1 M46 34 l5 2 M54 26 l3 4 M64 22 l2 4 M76 24 l0 4', 3, .8)

@lib('hoe_blade', 'hoe blade', 'plough coulter blade', 'coulter', 'field scraper', 'ploughshare')
def _(a):
    a.p('M22 20 H64 Q72 46 60 74 L43 92 L26 74 Q14 46 22 20 Z').p('M34 20 V36 H52 V20', 3).e(43, 20, 9, 3, 4).p('M24 62 Q43 74 62 62', 3, .7).p('M43 40 V84', 3, .5).p('M72 88 q6 -6 12 0 q4 -4 8 0', -2, .7)

@lib('axe', 'axe', 'axe head')
def _(a):
    a.p('M44 20 L50 94 L57 94 L52 20 Z').p('M38 18 H60 V38 H56 Q74 44 80 58 Q90 36 82 8 Q72 16 60 18', 3).p('M80 14 Q84 34 77 50', 4, .7).p('M40 24 H54 M40 32 H54', 4, .8)

@lib('adze', 'adze', 'adze head', 'wedge splitter')
def _(a):
    a.p('M30 30 L62 94 L69 91 L38 26 Z').p('M16 34 Q28 18 50 16 L54 24 Q38 28 30 46 L10 56 Q8 46 16 34 Z', 3).p('M12 51 L28 43', 4, .8).p('M34 22 L42 34 M40 20 L46 31', 5)

@lib('hammering', 'hammering', 'copper hammering', 'consolidation hammering')
def _(a):
    a.p('M20 62 H76 L90 56 V64 L70 74 V82 H78 V90 H28 V82 H36 V74 Q22 72 20 62 Z').p('M36 62 L40 54 H62 L66 62', 3).p('M54 30 L88 12 L91 18 L58 36', 5).p('M44 22 L56 44 L46 50 L34 28 Z', 6).p('M34 48 l-7 -3 M36 42 l-5 -6 M64 48 l7 -3', 4, .8)

@lib('ingot', 'ingot', 'trade ingot', 'iron bar', 'iron core', 'iron bloom', 'bar', 'ingots')
def _(a):
    def g(x, y, z): a.p(f'M{x} {y+16} L{x+6} {y} H{x+30} L{x+36} {y+16} Z', z).p(f'M{x+6} {y} L{x+14} {y-6} H{x+36} L{x+30} {y} M{x+36} {y-6} L{x+43} {y+8} L{x+36} {y+16}', z - 1)
    g(8, 66, 2); g(48, 66, 2); g(28, 42, 5); a.p('M36 48 H54 M16 73 H34 M56 73 H74', 6, .5).ground(86)

@lib('fastener', 'retaining pin', 'fastener', 'clench nail', 'nail', 'rivet', 'garment fastener')
def _(a):
    a.p('M26 14 H50 L46 22 H42 L40 82 L38 90 L36 82 L34 22 H30 Z').p('M62 30 H82 L78 37 H75 L73 86 L72 92 L71 86 L69 37 H66 Z', -3).p('M34 34 H42 M34 42 H42', 3, .7).p('M10 60 H30 V70 H10 Z', -4, .6)

@lib('stirrup', 'stirrup pair', 'stirrup')
def _(a):
    for x, z in ((32, 3), (70, 0)): a.p(f'M{x-3} 6 V24 H{x+3} V6', z).p(f'M{x} 26 Q{x-20} 40 {x-18} 74 H{x+18} Q{x+20} 40 {x} 26 Z M{x} 36 Q{x-12} 46 {x-11} 66 H{x+11} Q{x+12} 46 {x} 36 Z', z).p(f'M{x-18} 74 L{x-20} 82 H{x+20} L{x+18} 74', z)

@lib('strap', 'carry strap', 'girth strap', 'strap', 'noseband', 'halter', 'reins', 'bridle')
def _(a):  # đầu ngựa đeo dây
    a.p('M62 10 L70 2 L72 16 Q84 32 86 60 L88 92 H52 L54 66 Q44 74 30 78 Q18 80 14 70 Q14 62 24 56 Q42 42 48 26 Q52 14 62 10 Z').c(56, 32, 2.2, 5)
    a.p('M34 50 L44 72 M30 53 L40 75', 4).p('M37 58 L70 14 M41 66 L84 40', 4).c(38, 61, 3, 5).p('M40 64 Q60 84 90 76', 6)

@lib('harness', 'harness', 'pack harness', 'horse collar', 'plough collar', 'collar', 'breastband', 'harness trace')
def _(a):
    a.p('M50 6 Q22 20 24 58 Q28 90 50 92 Q72 90 76 58 Q78 20 50 6 Z M50 20 Q36 30 37 58 Q40 78 50 80 Q60 78 63 58 Q64 30 50 20 Z').p('M34 18 Q28 50 38 86 M66 18 Q72 50 62 86', 3, .7).p('M24 54 H8 M76 54 H92', 3).c(24, 54, 3, 5).c(76, 54, 3, 5).p('M44 10 H56 M44 90 H56', 4)

@lib('yoke', 'yoke', 'cattle yoke', 'oxen yoke', 'carrying yoke')
def _(a):
    a.p('M6 34 Q16 22 28 30 Q40 40 50 30 Q60 40 72 30 Q84 22 94 34 L92 42 Q84 34 74 40 Q60 50 50 42 Q40 50 26 40 Q16 34 8 42 Z').p('M16 38 V66 Q24 80 32 66 V40 M68 40 V66 Q76 80 84 66 V38', 3).p('M46 42 V56 H54 V42', 4).c(50, 62, 5.5, 5).p('M50 68 V92', -1)

@lib('ox_team', 'plough team', 'draft team hitch', 'team hitch', 'chariot hitch', 'hitch')
def _(a):
    for dx, dy, z in ((14, -10, -3), (0, 0, 3)):
        a.p(f'M{16+dx} {50+dy} Q{20+dx} {42+dy} {34+dx} {44+dy} H{60+dx} Q{68+dx} {34+dy} {78+dx} {40+dy} L{84+dx} {52+dy} L{76+dx} {58+dy} L{68+dx} {56+dy} Q{66+dx} {66+dy} {60+dx} {66+dy} H{26+dx} Q{14+dx} {66+dy} {16+dx} {50+dy} Z', z)
        a.p(f'M{24+dx} {66+dy} V{86+dy} H{29+dx} V{66+dy} M{56+dx} {66+dy} V{86+dy} H{61+dx} V{64+dy} M{76+dx} {39+dy} Q{72+dx} {30+dy} {78+dx} {27+dy} M{16+dx} {52+dy} Q{10+dx} {60+dy} {12+dx} {70+dy}', z)
    a.p('M66 34 L84 24 L87 28 L69 39 Z', 6).p('M66 44 L4 58', 6).ground(90)

@lib('plough', 'plough', 'ard plough', 'plough beam', 'drawn ard', 'mouldboard plough', 'ard')
def _(a):
    a.p('M6 34 L66 58 L64 64 L4 40 Z', 2).p('M58 60 Q74 40 90 14 L95 17 Q82 44 70 64', 1).p('M44 84 L76 60 L84 68 Q72 82 44 84 Z', 4).p('M76 60 Q88 62 92 78 Q80 82 72 76', 3).p('M52 80 L74 66', 5, .6).p('M4 88 q6 -5 12 0 t12 0 t12 0 M70 88 q5 -6 10 0 t10 0', -2, .7)

@lib('cart', 'cart', 'cart axle', 'wheel cart', 'handbarrow', 'messenger cart', 'cart brake shoe', 'cart bed')
def _(a):
    a.pg((14, 36), (26, 26), (76, 26), (64, 36), z=0).p('M14 36 V56 H64 V36 M64 56 L76 46 V26', 1).ln((14, 46), (64, 46), z=2, o=.8).p('M64 48 L96 58 M64 52 L95 62', 2).wheel(40, 66, 20, 8, 5).ground(88)

@lib('wagon', 'wagon', 'farm wagon', 'merchant wagon')
def _(a):
    a.p('M14 44 H72 V62 H14 Z M72 44 L84 36 V54 L72 62').p('M14 44 Q14 12 26 12 H84 Q74 14 72 44 M84 12 Q86 20 84 36', 1).p('M28 44 Q28 14 40 12 M43 44 Q43 14 55 12 M58 44 Q58 14 70 12', 3, .7).wheel(28, 72, 14, 8, 5).wheel(62, 72, 14, 8, 5).p('M72 58 L96 66', 2).ground(88)

@lib('saddle', 'saddle', 'pack saddle', 'saddle pad', 'riding saddle', 'camel saddle')
def _(a):
    a.p('M18 34 Q22 22 30 24 Q40 40 56 38 Q72 36 80 18 Q90 16 86 32 Q82 48 74 52 L72 76 Q56 86 44 76 L38 52 Q24 48 18 34 Z').p('M30 24 Q38 46 58 46 Q74 44 80 18', 3, .8).p('M56 78 V88 M50 88 H62 L60 96 H52 Z', 4).p('M42 58 Q56 66 72 58', 3, .6).c(34, 40, 1.8, 5).c(76, 40, 1.8, 5)

@lib('drum', 'drum', 'hand drum', 'talking drum', 'bronze drum')
def _(a):
    a.p('M22 30 Q26 54 22 78 M78 30 Q74 54 78 78').e(50, 30, 28, 9, 2).p('M22 78 A28 9 0 0 0 78 78', 1).p('M22 34 L30 84 L38 38 L46 87 L54 39 L62 86 L70 36 L77 80', 3, .8).p('M60 26 L88 6 M66 30 L94 16', 6).c(59, 27, 2.6, 7).c(65, 31, 2.6, 7)

@lib('balance', 'balance scale', 'trading balance', 'balance beam', 'scale')
def _(a):
    a.p('M48 16 V84 M52 16 V84 M32 90 H68 L64 84 H36 Z').c(50, 13, 3.4, 4).p('M14 26 L86 18 L86.4 21 L14.4 29 Z', 3).p('M15 28 L4 60 M15 28 L28 60 M86 20 L74 50 M86 20 L98 50', 2, .8).p('M2 60 Q16 72 30 60 Z M72 50 Q86 62 100 50 Z', 4).p('M10 60 V54 H20 V60', 5).c(82, 46, 3, 5).c(89, 47, 2.6, 5)

@lib('weight', 'balance weight', 'standard weight', 'weight', 'cubical weight', 'stone weight', 'mina weight', 'deben weight')
def _(a):
    a.p('M22 86 L30 46 Q50 34 70 46 L78 86 Z').c(50, 28, 10, 1).c(50, 28, 5.6, 2, .8).p('M42 38 H58', 3).p('M40 60 H60 M44 68 H56 M50 52 V76', 4, .8).p('M84 86 V72 H96 V86 Z M4 86 V76 H14 V86 Z', -2).ground(90)

@lib('sounding_lead', 'sounding lead weight', 'tallow sampler', 'type sounding', 'plumb bob')
def _(a):
    a.p('M42 46 H58 L64 80 Q50 90 36 80 Z').p('M46 46 V38 H54 V46', 2).p('M50 38 V6 M50 10 q10 4 0 8 q-10 4 0 8 q8 4 0 8', 3).e(50, 82, 8, 2.4, 4).waves(20, 8, 40, 1).waves(20, 60, 94, 1).p('M8 94 q10 -4 20 0 t20 0 t20 0 t24 0', -2)

@lib('microphone', 'carbon microphone capsule', 'microphone')
def _(a):
    a.p('M34 16 Q34 6 50 6 Q66 6 66 16 V44 Q66 56 50 56 Q34 56 34 44 Z')
    for y in (18, 26, 34, 42): a.ln((36, y), (64, y), o=.8)
    a.p('M42 8 V54 M50 6 V56 M58 8 V54', 3, .5).p('M26 38 V44 Q26 66 50 66 Q74 66 74 44 V38', 2).p('M50 66 V84 M32 90 Q50 80 68 90 Z', 1)

@lib('telephone', 'telephone exchange', 'telephone dial', 'desk telephone')
def _(a):
    a.p('M14 26 Q14 12 34 14 H66 Q86 12 86 26 V34 H70 V28 Q50 24 30 28 V34 H14 Z', 5).p('M30 34 Q28 52 14 84 H86 Q72 52 70 34').c(50, 60, 16, 4).c(50, 60, 6, 5)
    for d in range(0, 300, 36): t = math.radians(d + 120); a.c(50 + 11 * math.cos(t), 60 + 11 * math.sin(t), 1.9, 5)
    a.p('M14 84 V90 H86 V84', -1)

@lib('relay', 'switching relay', 'relay')
def _(a):
    a.box(12, 70, 66, 14, 10, z=0).hcyl(26, 50, 10, 24, 3.4, z=3)
    for i in range(6): a.p(f'M{29+i*4} 40.4 q3.4 9.6 0 19.2', 5, .8)
    a.p('M64 70 V22 H70 V70 M70 28 H40 L36 32', 4).p('M34 70 V60 M46 70 V60', 1).p('M66 18 V8 M80 63 V44 H72', 2).c(39, 33, 2, 6)

@lib('toggle_switch', 'action switch', 'toggle switch')
def _(a):
    a.box(18, 48, 52, 28, 14).c(44, 48, 9, 3).p('M40 46 L56 14 Q60 8 65 11 Q69 15 65 20 L48 50', 5).p('M28 76 V90 H34 V76 M54 76 V90 H60 V76', 1).p('M76 22 Q88 32 86 46 M82 42 L86 48 L91 43', 2, .7)

@lib('network_switch', 'network switch', 'ethernet switch', 'router')
def _(a):
    a.box(6, 40, 76, 28, 12)
    for i in range(6): x = 12 + i * 11; a.p(f'M{x} 60 V49 H{x+2.4} V46 H{x+6} V49 H{x+8.4} V60 Z', 3)
    for i in range(6): a.dot(16 + i * 11, 64, 1, 4)
    a.p('M16 60 V78 Q16 88 28 88 H60 M38 60 V74 Q38 82 48 82 H70', 5, .9)

@lib('disk_drive', 'storage platter', 'magnetic storage platter', 'hard disk')
def _(a):
    a.p('M20 8 H80 V92 H20 Z').c(48, 40, 25, 2).c(48, 40, 17, 3, .5).c(48, 40, 6, 4).p('M72 82 L48 52 L52 49 L78 76 Z', 6).c(74, 78, 6, 5)
    for x, y in ((25, 13), (75, 13), (25, 87)): a.c(x, y, 1.8, 3)
    a.p('M28 76 H50 V86 H28 Z', 2, .8)

@lib('server_rack', 'attached storage array', 'storage array', 'server', 'memory array')
def _(a):
    a.box(22, 18, 46, 72, 14)
    for i in range(5): y = 24 + i * 13; a.r(27, y, 36, 9, 3).c(32, y + 4.5, 1.6, 4).ln((40, y + 3), (58, y + 3), z=4, o=.8).ln((40, y + 6), (54, y + 6), z=4, o=.6)
    a.ground(92)

@lib('memory_module', 'memory module', 'memory cell', 'computer memory cell', 'ram')
def _(a):
    a.p('M6 34 H94 V66 H54 V62 H50 V66 H6 Z')
    for i in range(5): a.r(11 + i * 16.6, 40, 12, 15, 4)
    for i in range(20): a.ln((10 + i * 4.2, 66), (10 + i * 4.2, 60), z=2, o=.8) if i not in (9, 10) else None
    a.c(6, 50, 2.4, 3).c(94, 50, 2.4, 3)

@lib('terminal', 'command line shell', 'terminal', 'display routine', 'command interpreter')
def _(a):
    a.p('M8 14 H92 V72 H8 Z M8 24 H92').p('M40 72 L36 86 H64 L60 72 M28 88 H72', -2).c(14, 19, 1.6, 3).c(20, 19, 1.6, 3).c(26, 19, 1.6, 3).p('M18 34 L26 40 L18 46 M30 47 H40', 5).p('M18 56 H60 M18 63 H46', 3, .7).p('M66 53 H72 V60 H66 Z', 4)

@lib('image_editor', 'image editor', 'graphics editor', 'drawing routine')
def _(a):
    a.p('M8 12 H92 V84 H8 Z M8 22 H92 M22 22 V84').p('M28 28 H84 V78 H28 Z', 2).p('M28 70 L44 50 L56 64 L66 54 L84 72', 3).c(70, 38, 5, 3).p('M12 28 h6 v6 h-6 Z M12 40 l6 6 M12 58 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0', 4, .9).p('M52 90 L84 48 L91 53 L60 94 L50 97 Z', 7)

@lib('chip', 'chip', 'processor', 'logic cell', 'transistor die', 'processor package', 'synthesizer module', 'circuit chip', 'logic gate', 'power mosfet module')
def _(a):
    a.pg((50, 20), (86, 42), (50, 64), (14, 42), z=3).p('M14 42 V52 L50 74 L86 52 V42 M50 64 V74', 1).pg((50, 32), (67, 42), (50, 52), (33, 42), z=5)
    for i in range(5):
        x, y = 19 + i * 6.6, 55.5 + i * 4; a.p(f'M{f(x)} {f(y)} l-4 3 v7', 0)
        x = 81 - i * 6.6; a.p(f'M{f(x)} {f(y)} l4 3 v7', 0)
    a.p('M50 32 V24 M33 42 L24 42 M67 42 H76 M50 52 V60', 4, .7)

@lib('circuit_board', 'circuit board', 'telegraph circuit', 'circuit')
def _(a):
    a.pg((22, 20), (94, 20), (78, 76), (6, 76), z=0).p('M6 76 V82 H78 L94 26 V20 M78 76 V82', -2).pg((44, 36), (62, 36), (57, 54), (39, 54), z=5)
    a.p('M62 40 H76 L80 30 M58 50 H72 L68 64 M39 50 H26 L22 62 M44 38 H34 L36 28 M48 54 L45 68 M54 54 L51 68', 3, .9)
    for x, y in ((80, 29), (68, 65), (22, 63), (36, 27), (45, 69), (51, 69)): a.c(x, y, 2, 4)

@lib('printing_plate', 'printing plate', 'letterpress form', 'halftone printing plate')
def _(a):
    a.pg((22, 26), (92, 26), (78, 78), (8, 78), z=0).p('M8 78 V84 H78 L92 32 V26 M78 78 V84', -2)
    for i in range(4):
        for j in range(5): x = 24 + j * 12.4 - i * 2.8; y = 32 + i * 11.4; a.pg((x, y), (x + 9, y), (x + 7, y + 8), (x - 2, y + 8), z=3)
    a.p('M28 34 l3 4 M41 38 h4 M54 34 v4 M64 36 q4 -3 4 2', 5, .9)

@lib('photo_plate', 'glass plate', 'gelatin plate', 'plate negative', 'film negative', 'photo print')
def _(a):
    a.p('M22 10 H82 V74 H22 Z').p('M22 10 L14 18 V82 H74 L82 74 M14 82 L22 74', -3, .8).p('M28 16 H76 V68 H28 Z', 2).p('M28 60 L42 42 L52 54 L62 40 L76 58', 3).c(64, 28, 5, 4).p('M30 22 L38 16 M30 30 L46 16', 4, .5)

@lib('film_spool', 'film spool')
def _(a):
    a.c(38, 42, 30, 3).c(38, 42, 7, 5)
    for d in (0, 72, 144, 216, 288): t = math.radians(d - 90); a.c(38 + 18 * math.cos(t), 42 + 18 * math.sin(t), 6, 4)
    a.p('M40 72 Q60 76 66 88 H96 M34 72 Q34 92 60 97 H96', 1)
    for i in range(4): a.r(68 + i * 7, 90.6, 4, 4, 2, .8)

@lib('watch', 'watch', 'mainspring', 'spring driven watch', 'balance wheel watch', 'watch dial')
def _(a):
    a.c(50, 56, 32).c(50, 56, 26, 2, .7).p('M45 24 V16 H55 V24', 3).c(50, 10, 5, 2).p('M50 56 V38 M50 56 L62 62', 6).c(50, 56, 2, 7)
    for d in range(0, 360, 30): t = math.radians(d); a.ln((50 + 22 * math.cos(t), 56 + 22 * math.sin(t)), (50 + 25 * math.cos(t), 56 + 25 * math.sin(t)), z=4, o=.9)

@lib('clock_face', 'clock face', 'clock dial', 'clock dial blank')
def _(a):
    a.c(50, 50, 40).c(50, 50, 34, 2, .7).p('M50 50 V24 M50 50 L68 60', 6).c(50, 50, 2.6, 7).ln((50, 50), (34, 70), z=5, o=.8)
    for d in range(0, 360, 30): t = math.radians(d); k = 28 if d % 90 else 25; a.ln((50 + k * math.cos(t), 50 + k * math.sin(t)), (50 + 32 * math.cos(t), 50 + 32 * math.sin(t)), z=4, o=1)

@lib('water_clock', 'water clock escapement', 'water clock')
def _(a):
    a.p('M20 10 L26 40 H54 L60 10 Z').e(40, 10, 20, 5, 2).p('M24 24 H56', 3, .7).p('M40 40 V47 M40 51 v3 M40 58 v3', 5).cyl(40, 64, 20, 24, 5).p('M22 76 q5 -3 10 0 t10 0 t10 0', 4, .7).p('M66 88 V30 H72 V88 M64 40 H74 M64 50 H74 M64 60 H74 M64 70 H74', 2).p('M40 72 H66', 3).ground(94)

@lib('mirror', 'mirror', 'mirror disc', 'concave mirror')
def _(a):
    a.e(50, 36, 28, 30).e(50, 36, 23, 25, 2, .7).p('M46 66 L44 92 Q50 96 56 92 L54 66', 1).p('M34 34 L46 18 M38 44 L56 20', 4, .7).p('M45 74 H55 M44.6 82 H55.4', 3, .8)

@lib('glass_flask', 'flask', 'reaction flask', 'glass bottle', 'flask blank', 'bottle blank')
def _(a):
    a.p('M42 8 V38 A28 28 0 1 0 58 38 V8 Z').e(50, 8, 10, 2.8, 3).p('M24 58 Q50 66 76 58', 4, .8).c(42, 72, 3, 5).c(56, 76, 2, 5).c(50, 66, 1.8, 5).p('M30 54 Q30 46 38 42', 4, .6)

@lib('test_tube', 'test tube', 'glass tube', 'reaction tube', 'tube blank')
def _(a):
    for x, y in ((28, .5), (50, .35), (72, .6)):
        t = 14 + y * 60; a.p(f'M{x-7} 10 V76 Q{x-7} 86 {x} 86 Q{x+7} 86 {x+7} 76 V10', 4).e(x, 10, 9, 2.4, 5).ln((x - 7, t), (x + 7, t), z=5, o=.9)
    a.p('M10 42 H90 V50 H10 Z M10 72 H90 V78 H10 Z', 0).p('M14 50 V92 M86 50 V92 M8 92 H92', -1).c(28, 62, 1.6, 6).c(72, 66, 1.6, 6)

@lib('metal_tube', 'copper tube', 'catheter tube', 'sight tube', 'pipe', 'water pipe', 'wastewater pipe')
def _(a):
    a.p('M20 84 L74 22 L88 34 L34 96 Z', 0).e(27, 90, 4.6, 9.4, 4, 1, 49).e(27, 90, 2.6, 6, 5, .8, 49).p('M66 31 L80 43 M62 36 L76 48', 3).e(81, 28, 4.6, 9.4, -2, .8, 49)

@lib('vacuum_tube', 'triode audion tube', 'vacuum tube', 'grid tetrode', 'tetrode')
def _(a):
    a.p('M34 66 V34 Q34 8 50 8 Q66 8 66 34 V66 Z').p('M30 66 H70 V80 H30 Z', 2).p('M36 80 V94 M45 80 V94 M55 80 V94 M64 80 V94', 0).p('M42 30 H58 V54 H42 Z', 3).p('M46 26 V58 M50 24 V60 M54 26 V58', 4, .8).p('M50 8 V3', 3)

@lib('loudspeaker', 'loudspeaker', 'monitor speaker', 'speaker')
def _(a):
    a.box(20, 14, 48, 76, 14).c(44, 62, 18, 3).c(44, 62, 12, 4, .7).c(44, 62, 4.6, 5).c(44, 28, 8, 3).c(44, 28, 3, 5).p('M88 40 Q94 52 88 64 M93 34 Q102 52 93 70', 2, .6)

@lib('wafer', 'silicon wafer', 'wafer')
def _(a):
    a.p('M50 10 A40 40 0 1 1 49 10 Z')
    for i in range(1, 6):
        x = 10 + i * 13.3; h = math.sqrt(max(0, 1600 - (x - 50) ** 2)); a.ln((x, 50 - h), (x, 50 + h), o=.7).ln((50 - h, x), (50 + h, x), o=.7)
    a.p('M44 90 H56', 4).r(36.6, 36.6, 13.3, 13.3, 5)

@lib('antenna', 'rod antenna', 'antenna')
def _(a):
    a.p('M10 58 L82 30 L85 38 L13 66 Z')
    for i in range(11): x = 34 + i * 3; a.p(f'M{x} {f(49-i*1.17)} l3 8.4', 5)
    a.p('M34 58 Q34 80 48 84 M67 46 Q70 72 58 84', 3).p('M44 84 H62 V92 H44 Z', 2).p('M88 20 Q96 28 94 38 M92 12 Q104 26 100 42', 2, .6)

@lib('drying_rack', 'drying rack', 'drying frame', 'rack', 'shelf', 'kiln shelf')
def _(a):
    a.p('M12 92 V16 H18 V92 M82 92 V16 H88 V92').p('M8 22 H92 V28 H8 Z', 3).p('M12 58 H88 V63 H12 Z', 3)
    for x in (28, 44, 60, 74): a.p(f'M{x} 28 V33 M{x-4} 33 Q{x-7} 46 {x} 54 Q{x+7} 46 {x+4} 33 Z', 5)
    for x in (30, 50, 70): a.p(f'M{x-6} 63 Q{x-8} 80 {x-4} 86 H{x+4} Q{x+8} 80 {x+6} 63', 1, .8)
    a.p('M8 88 H92', -1)

@lib('frame', 'frame', 'covered frame', 'yurt frame', 'embroidery frame', 'print frame', 'carrying frame')
def _(a):
    a.p('M14 12 H86 V88 H14 Z M24 22 H76 V78 H24 Z').p('M14 12 L24 22 M86 12 L76 22 M14 88 L24 78 M86 88 L76 78', 2, .8)
    for i in range(6): t = 27 + i * 9.2; a.ln((t, 22), (t - (t - 50) * .2, 32), o=.8).ln((t, 78), (t - (t - 50) * .2, 68), o=.8)
    a.p('M32 32 Q50 28 68 32 Q72 50 68 68 Q50 72 32 68 Q28 50 32 32 Z', 3)

@lib('chest', 'chest', 'goods chest', 'case')
def _(a):
    a.p('M12 48 H70 V84 H12 Z M70 48 L86 38 V72 L70 84').p('M12 48 Q12 26 26 24 H72 Q86 24 86 38 M70 48 Q70 28 84 26', 1).p('M36 44 H48 V58 H36 Z', 5).c(42, 51, 2, 6).p('M20 48 V84 M62 48 V84', 3, .8).ground(88)

@lib('sandal', 'sandal', 'sandal sole', 'leather sole')
def _(a):
    a.p('M26 88 Q12 70 24 48 Q34 30 30 16 Q34 4 48 8 Q60 16 54 38 Q50 58 52 74 Q50 94 36 94 Q30 94 26 88 Z').p('M24 50 Q40 34 54 36 M40 22 Q36 34 26 44 M40 22 Q48 30 54 40', 5).p('M24 72 Q38 64 52 70', 5).p('M31 16 Q36 26 28 50 Q20 70 32 86', 3, .5).p('M62 86 Q58 66 68 52 Q76 36 74 22 Q80 14 88 22 Q94 36 86 56 Q88 80 78 88 Q68 92 62 86 Z', -4)

@lib('bandage', 'dressing', 'medical bandage', 'gauze dressing', 'wound dressing', 'bandage')
def _(a):
    a.e(34, 46, 24, 28, 2).e(34, 46, 15, 18, 3, .7).e(34, 46, 6, 7, 4).p('M34 74 H88 V56 H56', 0).p('M34 18 Q54 18 58 46 Q58 54 56 58', 1)
    a.p('M62 60 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 M62 68 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4', 3, .6).p('M74 20 H82 V28 H90 V36 H82 V44 H74 V36 H66 V28 H74 Z', 5)

@lib('horseshoe', 'horseshoe')
def _(a):
    a.p('M22 88 Q2 40 26 18 Q50 0 74 18 Q98 40 78 88 L64 84 Q80 44 64 30 Q50 20 36 30 Q20 44 36 84 Z').p('M20 80 L36 78 M80 80 L64 78', 3, .7)
    for x, y in ((19, 60), (20, 44), (28, 29), (80, 60), (80, 44), (72, 29)): a.r(x - 1.6, y - 1.6, 3.4, 3.4, 4)

@lib('coin', 'coin', 'bronze cash coin', 'money')
def _(a):
    a.c(40, 46, 30, 3).c(40, 46, 25, 4, .6).r(33, 39, 14, 14, 5).p('M40 26 V34 M37 29 H43 M40 58 V66 M37 63 H43 M20 46 H28 M52 46 H60', 5, .9).p('M66 32 A30 30 0 0 1 46 90 Q62 98 80 84 Q100 60 80 38 Q74 32 66 32', -2)

@lib('knife_money', 'knife money', 'spade money')
def _(a):
    a.p('M14 8 Q36 20 38 54 L42 62 L34 66 L30 58 Q14 40 14 8 Z', 2).p('M34 66 L42 62 L48 76 L40 80 Z', 2).c(48, 86, 8, 2).c(48, 86, 3.6, 3).p('M64 14 V26 H56 V66 L64 58 Q72 54 80 58 L88 66 V26 H80 V14 Z').p('M72 26 V52 M64 34 V48 M80 34 V48', 3, .8)

@lib('hide', 'hide', 'softened hide', 'oiled hide', 'pelt')
def _(a):
    a.p('M42 10 Q50 4 58 10 L62 22 L84 16 L88 26 L74 38 Q72 52 76 64 L90 78 L82 86 L64 76 Q56 84 53 96 H47 Q44 84 36 76 L18 86 L10 78 L24 64 Q28 52 26 38 L12 26 L16 16 L38 22 Z').p('M50 14 V90', 3, .5).p('M36 40 Q50 48 64 40 M34 60 Q50 68 66 60', 3, .5)

@lib('leather_roll', 'fruit leather', 'fish pack', 'pack burden')
def _(a):
    a.p('M16 36 Q50 26 84 36 V74 Q50 84 16 74 Z').p('M34 31 V79 M66 31 V79 M16 54 Q50 64 84 54', 4).c(34, 58, 3, 5).c(66, 58, 3, 5).p('M34 55 l-6 -8 M34 55 l6 -8 M66 55 l-6 -8 M66 55 l6 -8', 5, .8).ground(86)
