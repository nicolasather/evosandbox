"""Danh từ công nghệ tương lai / năng lượng (lô 031-033 và các lô 5398)."""
import math
from dsl import lib, f

def P(cx, cy, rx, ry, d): t = math.radians(d); return cx + rx * math.cos(t), cy + ry * math.sin(t)

@lib('breeding_blanket', 'breeding blanket')
def _(a):  # tấm chăn cong nhiều mô-đun ôm plasma
    a.p('M20 14 Q48 50 20 86 L36 86 Q66 50 36 14 Z').p('M36 14 L48 10 Q80 50 48 90 L36 86', -2)
    for y0, y1 in ((26, 25), (38, 37), (50, 50), (62, 63), (74, 75)): a.ln((20 + 14 * math.sin((y0 - 14) / 72 * 3.14), y0), (36 + 15 * math.sin((y0 - 14) / 72 * 3.14), y1), o=.8)
    for y in (32, 44, 56, 68): a.c(28 + 14 * math.sin((y - 14) / 72 * 3.14), y, 2.4, 4)
    a.p('M8 30 Q20 50 8 70', -4, .7).p('M2 36 Q12 50 2 64', -4, .5).p('M84 26 H94 M84 74 H94', -2).ln((62, 26), (84, 26), z=-2, o=.8).ln((62, 74), (84, 74), z=-2, o=.8)

@lib('energy_capacitor', 'energy capacitor', 'capacitor', 'supercapacitor')
def _(a):
    a.cyl(50, 30, 22, 46, 7).e(50, 30, 15, 4.5, 2, .6).p('M42 29 V10 M58 29 V10', 3).c(42, 9, 2.4, 4).c(58, 9, 2.4, 4)
    a.p('M28 44 A22 7 0 0 0 72 44 M28 66 A22 7 0 0 0 72 66', 3, .8).p('M53 47 L44 60 H51 L47 71 L57 57 H50 Z', 5).ground(90)

@lib('flywheel_vault', 'flywheel vault', 'flywheel')
def _(a):
    a.e(50, 56, 36, 15).p('M14 56 V66 A36 15 0 0 0 86 66 V56').e(50, 56, 24, 9.5, 2, .8).e(50, 56, 6, 2.6, 4)
    for d in (20, 80, 140, 200, 260, 320): x, y = P(50, 56, 24, 9.5, d); u, v = P(50, 56, 6, 2.6, d); a.ln((u, v), (x, y), o=.8)
    a.p('M47 55 V14 H53 V55', 6).p('M36 14 H64 M40 8 H60', 6).p('M22 40 A34 13 0 0 1 60 33 M56 29 L61 33 L56 37', 2, .7).p('M10 80 H90 M20 80 V88 M80 80 V88', -2)

@lib('fusion_core', 'fusion core', 'fusion reactor', 'reactor core', 'reactor')
def _(a):  # tokamak: vòng xuyến + cuộn D
    a.e(50, 52, 40, 20).e(50, 49, 14, 5.5, 2).p('M10 52 V58 A40 20 0 0 0 90 58 V52', -1).e(50, 51, 27, 12.5, 1, .6)
    for d in (15, 55, 90, 125, 165, 215, 270, 325):
        x, y = P(50, 50.5, 27, 12.5, d); a.e(x, y, 3.6 if d % 90 else 2.4, 10, 5 if y > 50 else -3, 1 if y > 50 else .7)
    a.p('M47 46 V16 H53 V46', 3).p('M42 16 H58 V10 H42 Z', 3).p('M24 74 V88 M76 74 V88 M16 88 H84', -2)

@lib('hydrogen_electrolyzer', 'hydrogen electrolyzer', 'electrolyzer')
def _(a):
    a.p('M16 40 H84 V84 H16 Z').ln((16, 52), (84, 52), o=.8).p('M30 24 V74 H38 V24 Z M62 24 V74 H70 V24 Z', 3).p('M34 24 V10 H48 M66 24 V10 H54', 2).p('M46 6 V14 M54 3 V17', 3)
    for x, y in ((25, 60), (27, 68), (42, 58), (44, 66), (24, 76), (43, 76)): a.c(x, y, 1.8, 4)
    for x, y in ((57, 62), (75, 70), (76, 60)): a.c(x, y, 2.8, 4)
    a.p('M50 52 V84', 3, .5).ground(90)

@lib('laser_pellet', 'laser pellet', 'fuel pellet')
def _(a):
    a.c(50, 50, 12, 4).c(50, 50, 6.5, 5, .7).dot(50, 50, 1.6, 6)
    for d in range(0, 360, 60):
        x, y = P(50, 50, 16, 16, d + 30); u, v = P(50, 50, 32, 32, d + 30); a.ln((x, y), (u, v), z=2, o=.9)
        t = math.radians(d + 30); c, s = math.cos(t), math.sin(t); q = [(32, -5), (46, -7), (46, 7), (32, 5)]
        a.pg(*[(50 + r * c - k * s, 50 + r * s + k * c) for r, k in q], z=0)

@lib('magnet_coil', 'magnet coil', 'electromagnet', 'solenoid', 'superconducting coil')
def _(a):
    a.hcyl(16, 50, 9, 68, 3.2, z=0).coil(28, 72, 50, 19, 9, z=4).p('M25 34 V22 H10 M75 66 V80 H92', 2)
    for r in (10, 20): a.p(f'M12 {38-r/2} C24 {22-r} 76 {22-r} 88 {38-r/2}', -4, .55)
    a.p('M12 62 C24 84 76 84 88 62', -4, .45)

@lib('power_beamer', 'power beamer', 'beam emitter', 'laser emitter')
def _(a):
    a.p('M30 58 L60 30 L74 44 L44 72 Z').e(67, 37, 4, 10, 3, 1, -45).e(67, 37, 2, 5, 4, .7, -45).p('M37 65 L34 86 M37 65 L46 86 M28 86 H54', -1)
    a.ln((72, 32), (90, 14), z=2, o=1).ln((66, 26), (80, 8), z=2, o=.6).ln((78, 38), (95, 22), z=2, o=.6).p('M36 52 L30 46 L22 54 L28 60 M50 40 L58 48', 2, .8).c(37, 65, 3, 4)

@lib('rectenna_farm', 'rectenna farm', 'antenna farm')
def _(a):
    for i, (y, k) in enumerate(((44, .6), (60, .8), (80, 1.05))):
        for j in range(4):
            x = 50 + (j - 1.5) * 24 * k; w = 9 * k
            a.pg((x - w, y), (x + w * .6, y - 8 * k), (x + w, y - 3 * k), (x - w * .6, y + 5 * k), z=i * 4).ln((x, y), (x, y + 9 * k), z=i * 4 - 1, o=.9)
    for x in (30, 50, 70): a.p(f'M{x} 6 V22 M{x-3} 18 L{x} 23 L{x+3} 18', -4, .6)

@lib('room_temp_superconductor', 'room-temp superconductor', 'room temp superconductor', 'superconductor')
def _(a):  # nam châm lơ lửng trên đĩa
    a.cyl(50, 66, 34, 10, 10).box(40, 32, 20, 9, 8, z=6)
    for k in (0, 9, 18): a.p(f'M{34-k} {42-k*.2:.1f} C{30-k} 54 {38-k*.6:.1f} 60 {24-k*.8:.1f} 62 M{70+k} {40-k*.2:.1f} C{74+k} 54 {64+k*.6:.1f} 60 {78+k*.8:.1f} 62', 2, .6)
    a.p('M50 46 V54 M46 50 L50 46 L54 50', 4, .8).p('M46 26 V16 M58 24 V14', 2, .5)

@lib('solar_sail', 'solar sail foil', 'solar sail', 'sail foil')
def _(a):
    a.pg((50, 6), (92, 48), (50, 90), (8, 48)).ln((8, 48), (92, 48), o=.9).ln((50, 6), (50, 90), o=.9)
    a.p('M50 20 Q40 36 22 48 Q40 58 50 76 M50 20 Q60 36 78 48 Q60 58 50 76', 2, .55).box(46, 45, 8, 7, 4, z=7).stars((14, 16), (86, 18), (90, 84), (12, 82))

@lib('thermal_battery', 'thermal battery', 'heat battery')
def _(a):
    a.cyl(50, 24, 24, 56, 7.5).p('M44 17 V11 H56 V17', 3).p('M32 72 V40 Q32 36 36 36 T40 40 V68 Q40 72 44 72 T48 68 V40 Q48 36 52 36 T56 40 V68 Q56 72 60 72 T64 68 V40', 4).ground(92)
    a.steam(16, 84, y=66, h=20)

@lib('divertor_plate', 'divertor plate', 'armor plate', 'heat shield tile')
def _(a):
    a.pg((10, 66), (34, 44), (92, 44), (68, 66)).p('M10 66 V76 H68 V66 M68 76 L92 54 V44', -1)
    for i in range(1, 4): a.ln((10 + 14.5 * i, 66), (34 + 14.5 * i, 44), o=.8)
    a.ln((22, 55), (80, 55), o=.8).p('M20 10 Q30 30 48 40 M36 6 Q42 26 54 40 M54 6 Q54 24 60 40', 4, .8).p('M48 40 l-6 -1 M48 40 l-2 -6 M60 40 l-5 -3 M60 40 l2 -6', 4)
    for x in (22, 36, 50): a.c(x, 71, 2, 3)

@lib('aerogel_shield', 'aerogel shield', 'thermal shield')
def _(a):
    a.pg((26, 26), (60, 14), (78, 24), (44, 36), z=2).p('M26 26 V66 L44 78 V36 M44 78 L78 64 V24', 1)
    for x, y, r in ((50, 48, 3), (60, 40, 2.4), (68, 52, 3), (56, 62, 2.2), (70, 36, 1.8), (33, 44, 2), (37, 58, 2.6), (64, 62, 1.6)): a.c(x, y, r, 4, .8)
    a.flame(18, 92, 22).p('M80 74 l6 4 M84 64 h8 M82 84 l4 6', -3, .5)

@lib('fuel_cell', 'ammonia fuel cell', 'fuel cell')
def _(a):
    for i in range(6): a.pg((22 + i * 9, 34), (34 + i * 9, 24), (34 + i * 9, 70), (22 + i * 9, 80), z=10 - i * 3)
    a.p('M6 46 H22 M6 66 H22 M79 40 H94 M79 60 H94', 3).c(8, 20, 4, 4).c(17, 14, 2.4, 4).c(3, 13, 2.4, 4).c(9, 29, 2.4, 4).p('M40 24 V12 H64 V24 M50 8 L46 14 H52 L48 20', 2, .9)

@lib('carbon_capture', 'atmospheric carbon capture', 'carbon capture', 'direct air capture')
def _(a):
    a.box(14, 26, 56, 52, 14)
    for x, y in ((28, 40), (56, 40), (28, 64), (56, 64)):
        a.c(x, y, 10, 3).c(x, y, 2, 5)
        for d in (30, 150, 270): u, v = P(x, y, 9, 9, d); a.p(f'M{x} {y} Q{f(x+(v-y)*.6)} {f(y-(u-x)*.6)} {f(u)} {f(v)}', 4, .8)
    a.p('M84 60 H94 V86', -2).p('M2 38 H10 M0 50 H10 M2 62 H10', 2, .6).ground(88)

@lib('ion_trap', 'bose-einstein trap', 'bose einstein trap', 'atom trap', 'ion trap', 'magnetic trap')
def _(a):
    a.e(50, 24, 28, 9, 3).e(50, 24, 20, 6, 3, .6).e(50, 78, 28, 9, 3).e(50, 78, 20, 6, 3, .6)
    for x, y, r in ((50, 50, 3), (45, 47, 2), (55, 48, 2), (47, 54, 2), (54, 54, 2.2), (50, 44, 1.6), (50, 57, 1.5)): a.c(x, y, r, 5)
    a.e(50, 51, 13, 10, 4, .5)
    for q in (((6, 51), (34, 51)), ((94, 51), (66, 51)), ((22, 86), (40, 61)), ((78, 14), (60, 41))): a.ln(*q, z=1, o=.9)
    a.p('M29 48 L34 51 L29 54 M71 48 L66 51 L71 54', 2)

@lib('nanotube_cable', 'carbon nanotube cable', 'nanotube cable', 'nanotube')
def _(a):
    a.p('M20 78 L74 24 M34 92 L88 38').e(27, 85, 5.5, 10, 4, 1, -45).e(81, 31, 5.5, 10, -2, .8, -45)
    s = 7.4
    for i in range(6):
        for j in (0, 1):
            t = i * 1.9 + (j * .95) + .8; x = 27 + t * 4.7 + j * 5.2 - 1; y = 85 - t * 4.7 + j * 5.2 - 4
            a.p('M' + ' L'.join(f'{f(x + 3.4*math.cos(math.radians(k*60+15)))} {f(y + 3.4*math.sin(math.radians(k*60+15)))}' for k in range(6)) + ' Z', 3, .8)
    a.stars((14, 20), (86, 80))

@lib('casimir_cavity', 'casimir cavity')
def _(a):
    a.pg((24, 26), (38, 16), (38, 74), (24, 84), z=4).pg((62, 26), (76, 16), (76, 74), (62, 84), z=0)
    for y in (34, 48, 62): a.p(f'M41 {y} q3 -5 6 0 t6 0 t6 0', 2, .8)
    for y in (30, 50, 70): a.p(f'M6 {y} H20 M16 {y-3} L20 {y} L16 {y+3} M94 {y} H80 M84 {y-3} L80 {y} L84 {y+3}', 2, .7)

@lib('containment_ring', 'containment ring', 'containment field')
def _(a):
    a.e(50, 54, 40, 18).e(50, 54, 30, 12.5, 1).p('M10 54 V62 A40 18 0 0 0 90 62 V54', -1).c(50, 40, 11, 5).c(50, 40, 5, 6, .6)
    for d in (20, 65, 115, 160, 205, 250, 290, 335): x, y = P(50, 54, 35, 15.2, d); a.r(x - 2.6, y - 3.6, 5.2, 7, 6 if d < 180 else 0)
    a.p('M22 44 Q32 34 38 38 M78 44 Q68 34 62 38 M34 63 Q42 58 45 51 M66 63 Q58 58 55 51', 3, .6)

@lib('dark_shield', 'dark matter shield', 'energy shield', 'force shield')
def _(a):
    a.p('M50 8 L84 20 V48 Q84 76 50 92 Q16 76 16 48 V20 Z').p('M50 18 L75 27 V48 Q75 69 50 81 Q25 69 25 48 V27 Z', 2, .7).c(50, 46, 12, 4).e(50, 46, 20, 6, 5, .8, -20)
    for x, y in ((40, 66), (60, 66), (50, 72), (36, 32), (64, 32)): a.dot(x, y, 1.1, 4, .8)
    a.p('M2 30 H10 M0 46 H10 M4 62 H12', 2, .6)

@lib('air_sorbent', 'direct air sorbent', 'sorbent')
def _(a):
    a.p('M20 30 H72 V76 H20 Z M20 30 L32 20 H84 L72 30 M84 20 V66 L72 76')
    for j in range(4):
        for i in range(5): x = 28 + i * 9.6 + (j % 2) * 3; y = 38 + j * 10; a.c(x if x < 69 else 67, y, 3.6, 3)
    a.p('M2 40 H14 M2 52 H16 M2 64 H14', 2, .7).c(92, 40, 2, 2, .7).p('M88 52 H98 M88 62 H96', 2, .6).ground(86)

@lib('dyson_collector', 'dyson collector', 'dyson swarm', 'dyson sphere')
def _(a):
    a.c(50, 50, 12, 2).c(50, 50, 36, -3, .7)
    for d in range(0, 360, 45):
        x, y = P(50, 50, 36, 36, d); t = math.radians(d + 90); c, s = math.cos(t), math.sin(t)
        a.pg(*[(x + u * c - v * s, y + u * s + v * c) for u, v in ((-8, -3), (8, -3), (8, 3), (-8, 3))], z=4)
    for d in range(0, 360, 30): x, y = P(50, 50, 15, 15, d); u, v = P(50, 50, 20, 20, d); a.ln((x, y), (u, v), z=2, o=.7)

@lib('dyson_mirror', 'dyson mirror', 'orbital mirror')
def _(a):
    a.p('M66 10 Q92 50 66 90 Q76 50 66 10 Z').p('M71 26 L78 26 M75 42 L83 42 M75 58 L83 58 M71 74 L78 74', 3, .7).c(18, 50, 9, 2)
    a.ln((27, 46), (71, 30), (44, 47), z=3, o=.8).ln((27, 54), (71, 70), (44, 53), z=3, o=.8).ln((28, 50), (75, 50), z=1, o=.5).c(43, 50, 3.5, 5).ln((82, 50), (94, 50), z=-2, o=.9).r(92, 45, 5, 10, -2).stars((38, 12), (12, 20), (36, 88))

@lib('heat_exchanger', 'heat exchanger', 'intercooler')
def _(a):
    a.hcyl(20, 50, 20, 58, 7)
    for y in (39, 46, 53, 60): a.p(f'M30 {y} H74', 4, .8)
    a.p('M34 30 V14 H46 V30 M58 70 V86 H70 V70', 3).p('M31 14 H49 M55 86 H73', 3).p('M40 4 V10 M64 90 V98', 2, .6).p('M4 44 H13 M4 56 H13 M4 40 V60', 1)

@lib('maglev_track', 'maglev track', 'maglev')
def _(a):
    a.p('M8 74 H92 L84 84 H16 Z').p('M22 74 V66 H78 V74', 1).p('M24 60 V34 Q24 18 50 18 Q76 18 76 34 V60 H66 V54 H34 V60 Z', 4).p('M32 40 V32 Q32 25 50 25 Q68 25 68 32 V40 Z', 6, .9).p('M36 48 H42 M58 48 H64', 6)
    a.p('M28 63 V60 M36 63 V58 M64 63 V58 M72 63 V60', 2, .7).p('M30 84 V94 M70 84 V94', -2)

@lib('neutrino_detector', 'neutrino detector', 'neutrino observatory')
def _(a):
    a.cyl(50, 20, 34, 62, 10)
    for j in range(4):
        for d in (25, 55, 90, 125, 155): x, y = P(50, 32 + j * 14, 32, 9, d); a.c(x, y, 2.3, 4)
    a.ln((96, 4), (56, 46), z=6, o=1).e(48, 58, 13, 5, 5, .9, -30).p('M56 46 L40 50 M56 46 L58 62', 5, .6)

@lib('penrose_harvester', 'penrose harvester', 'penrose process power station', 'black hole harvester')
def _(a):
    a.c(50, 50, 13, 4).e(50, 50, 38, 12, 2, 1, -14).e(50, 50, 28, 8, 2, .6, -14).p('M37 44 A15 15 0 0 1 64 44', 5, .8)
    a.p('M12 18 Q40 26 60 34 Q74 42 66 50', 6, .8).p('M66 50 Q80 40 92 14 M86 17 L92 13 L94 20', 6).box(6, 12, 9, 7, 4, z=5).stars((24, 84), (82, 86), (48, 8), (94, 60))

@lib('phase_wall', 'phase-change wall', 'phase change wall', 'thermal wall')
def _(a):
    a.p('M22 20 L36 12 V80 L22 88 Z M36 12 H84 V80 H36')
    for y in (24, 36, 48, 60, 70):
        for x in (44, 54, 64, 74): a.c(x, y, 3.2, 3) if (y > 40) else a.p(f'M{x-3} {y} L{x} {y-3.4} L{x+3} {y} L{x} {y+3.4} Z', 3)
    a.p('M36 42 Q48 38 60 42 T84 42', 4, .8).p('M4 34 q4 -4 8 0 t8 0 M4 56 q4 -4 8 0 t8 0', 2, .6)

@lib('piezo_road', 'piezoelectric road', 'smart road')
def _(a):
    a.pg((36, 14), (64, 14), (94, 80), (6, 80)).p('M6 80 V88 H94 V80', -1).p('M50 18 V26 M50 34 V44 M50 54 V68', 3)
    for y, w in ((30, 11), (46, 18), (64, 27)): a.ln((50 - w - 5, y), (50 - 6, y), o=.8).ln((56, y), (50 + w + 5, y), o=.8)
    a.p('M76 40 L68 54 H76 L70 66 L84 50 H76 L82 40 Z', 6)

@lib('plasma_cell', 'quark-gluon plasma cell', 'plasma cell', 'plasma')
def _(a):
    a.c(50, 48, 30).c(50, 48, 24, 1, .5)
    for x, y in ((42, 40), (58, 42), (48, 58)): a.c(x, y, 5, 4)
    a.p('M46 43 q2 3 4 0 t4 0 M57 47 q-4 1 -2 4 t-3 4 M44 45 q-3 3 1 4 t0 4', 4, .9)
    for x, y in ((34, 52), (62, 60), (52, 30), (66, 50), (38, 62)): a.dot(x, y, 1.2, 4)
    a.p('M30 74 L22 90 H78 L70 74', -1).p('M36 90 V84 H64 V90', 2, .8)

@lib('space_tether', 'space elevator tether', 'elevator tether', 'space elevator')
def _(a):
    a.p('M8 88 Q50 64 92 88').p('M20 82 q8 -6 14 -2 q4 4 12 1', 2, .6).p('M48.5 72 V14 M51.5 72 V14', 3).r(42, 40, 16, 13, 6).p('M42 46 H58 M46 40 V36 H54 V40', 6, .8)
    a.p('M36 14 L42 8 H58 L64 14 L58 19 H42 Z', 4).p('M36 14 H22 M64 14 H78 M22 10 V18 M78 10 V18', 3).stars((14, 30), (84, 34), (24, 52), (78, 58))

@lib('photobioreactor', 'algae photobioreactor', 'photobioreactor', 'bioreactor')
def _(a):
    for i, x in enumerate((22, 41, 60, 79)):
        a.p(f'M{x-6} 22 Q{x-6} 14 {x} 14 Q{x+6} 14 {x+6} 22 V74 Q{x+6} 80 {x} 80 Q{x-6} 80 {x-6} 74 Z', 2).p(f'M{x-6} {28+i%2*4} q3 -2.5 6 0 t6 0', 4, .8)
        for k, y in enumerate((40, 52, 64)): a.c(x + (-2 if k % 2 else 2), y + i % 2 * 4, 1.6, 4)
    a.p('M14 90 H88 M22 80 V90 M41 80 V90 M60 80 V90 M79 80 V90 M22 14 V6 H79 V14', 0)

@lib('asteroid_tether', 'asteroid tether')
def _(a):
    a.p('M10 60 L18 46 L34 42 L46 52 L44 70 L30 80 L14 74 Z').c(24, 58, 4, 3, .7).c(35, 66, 3, 3, .7).ln((44, 52), (80, 22), z=3, o=1).box(76, 12, 12, 10, 6, z=5).p('M70 10 V26 M66 10 H74 M66 26 H74', 4).stars((12, 16), (60, 84), (90, 60))

# ---- bảy thân hình đã duyệt trong bản đề xuất 23/12/2026
import json as _j, os as _o
for _k, _v in _j.load(open(_o.path.join(_o.path.dirname(__file__), 'approved_samples.json'), encoding='utf-8')).items():
    from dsl import REG as _R
    _R[_k] = _v
