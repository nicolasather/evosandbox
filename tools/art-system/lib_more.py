"""Các danh từ còn thiếu của lớp anc27/exp26: đồ nhỏ, cơ khí, nhạc cụ, đồ thờ, đồ ăn."""
import math
from dsl import lib, f

@lib('net', 'net mesh', 'cord net mesh', 'fishing net', 'net')
def _(a):
    a.p('M10 14 Q50 26 90 14')
    for i in range(7): a.p(f'M{12+i*12.6:.1f} {15+4*math.sin(i/6*3.14):.1f} Q{20+i*10} 50 {30+i*7} 88', 1, .8).p(f'M{88-i*12.6:.1f} {15+4*math.sin(i/6*3.14):.1f} Q{80-i*10} 50 {70-i*7} 88', 2, .8)
    a.p('M28 88 Q50 96 72 88', 3)
    for i in range(6): a.e(16 + i * 13.6, 14 + 4 * math.sin(i / 5 * 3.14), 3.6, 2.4, 5)

@lib('lash', 'cross lash', 'lash')
def _(a):
    a.p('M14 80 L78 10 L86 17 L22 87 Z', 0).p('M16 14 L88 78 L81 86 L9 22 Z', 3).p('M36 42 L54 60 M40 38 L58 56 M44 34 L62 52 M38 58 L56 40 M42 62 L60 44 M46 66 L64 48', 6).p('M62 52 Q78 50 76 36', 6)

@lib('round_shield', 'shield cover', 'rawhide shield cover', 'shield')
def _(a):
    a.c(50, 50, 40).c(50, 50, 33, 2, .7).c(50, 50, 10, 4).c(50, 50, 4, 5)
    for d in range(0, 360, 30): t = math.radians(d); a.c(50 + 36.5 * math.cos(t), 50 + 36.5 * math.sin(t), 1.4, 3)
    a.p('M50 17 V40 M50 60 V83 M17 50 H40 M60 50 H83', 3, .7)

@lib('dried_fruit', 'dried fruit', 'fruit slice', 'desiccated fruit slice')
def _(a):
    for x, y, r, z in ((32, 40, 20, 0), (66, 50, 22, 3), (38, 74, 16, 5)):
        a.c(x, y, r, z).c(x, y, r * .82, z + 1, .7).c(x, y, r * .14, z + 2)
        for d in range(0, 360, 45): t = math.radians(d + 12); a.ln((x + r * .2 * math.cos(t), y + r * .2 * math.sin(t)), (x + r * .76 * math.cos(t), y + r * .76 * math.sin(t)), z=z + 1, o=.75)

@lib('dried_vegetable', 'dried vegetables', 'vegetable flakes', 'vegetable ferment', 'vegetables')
def _(a):
    a.p('M20 30 Q34 20 42 34 L30 78 Q26 88 22 78 Z', 2).p('M26 26 Q20 12 28 8 M30 24 Q34 10 42 10 M24 27 Q12 20 10 12', 1).p('M22 44 h8 M27 54 h8 M24 64 h6', 3, .7)
    a.p('M62 30 Q84 28 84 50 Q84 66 72 66 V84 H60 V66 Q48 62 48 50 Q48 34 62 30 Z', 0).p('M56 44 Q66 36 76 46 M54 54 Q66 48 80 56 M66 66 V80', 3, .7).ground(90)

@lib('dried_meat', 'dried meat', 'meat', 'jerky')
def _(a):
    a.p('M12 24 L18 18 H82 L88 24 V80 L82 86 H18 L12 80 Z').p('M18 24 H82 V80 H18 Z', 1, .6).p('M28 58 Q24 36 48 34 Q74 34 74 54 Q74 72 52 70 Q34 74 28 58 Z', 4).p('M36 54 Q48 46 64 52 M38 62 Q50 56 66 62', 5, .7).c(62, 44, 3, 5).p('M12 24 l-4 -3 M88 24 l4 -3 M12 80 l-4 3 M88 80 l4 3', 0, .7)

@lib('rig_assembly', 'rigging assembly', 'rod rigging assembly', 'rigging')
def _(a):
    a.p('M20 90 L46 12 M80 90 L54 12 M50 90 V12', 0).c(50, 11, 5, 4).p('M14 90 H86 V96 H14 Z', 2)
    for x, y, r in ((29, 63, 17), (71, 63, -17), (50, 60, 0)): a.p(f'M{x-3} {y-9} h6 v18 h-6 Z', 5)
    a.p('M35 45 H65', 3, .8)

@lib('bead', 'millefiori bead', 'bead', 'glass bead')
def _(a):
    a.c(46, 52, 32).e(52, 26, 11, 4.4, 3)
    for x, y in ((34, 46), (56, 46), (45, 66), (26, 62), (64, 66)):
        a.c(x, y, 6.4, 3).c(x, y, 2.2, 5)
        for d in range(0, 360, 60): t = math.radians(d); a.ln((x + 2.6 * math.cos(t), y + 2.6 * math.sin(t)), (x + 6 * math.cos(t), y + 6 * math.sin(t)), z=4, o=.8)
    a.p('M52 24 Q66 6 90 14', 4, .9)

@lib('glass_sphere', 'glass sphere', 'hollow glass sphere', 'glass float')
def _(a): a.c(50, 48, 36).e(50, 48, 36, 11, 2, .5).p('M26 38 Q30 24 44 18 M24 50 Q24 47 25 44', 4).e(50, 15, 5, 2, 4).p('M24 88 Q50 78 76 88', -2).p('M62 72 Q72 66 76 56', 3, .6)

@lib('diptych', 'wax diptych', 'diptych')
def _(a):
    a.p('M8 24 L46 16 V80 L8 88 Z M54 16 L92 24 V88 L54 80 Z').p('M14 31 L40 25.6 V73.6 L14 79 Z M60 25.6 L86 31 V79 L60 73.6 Z', 2).p('M46 28 H54 V36 H46 Z M46 60 H54 V68 H46 Z', 4).p('M18 42 L36 38 M18 51 L36 47 M18 60 L30 57.4 M64 38 L82 42 M64 47 L78 50.4', 4, .7)

@lib('turbine', 'turbine runner', 'water turbine runner', 'turbine')
def _(a):
    a.e(50, 40, 40, 15).p('M10 40 V56 A40 15 0 0 0 90 56 V40', -1).e(50, 39, 9, 3.6, 4).p('M46 38 V8 H54 V38', 5)
    for d in range(0, 360, 36): t = math.radians(d); x, y = 50 + 38 * math.cos(t), 40 + 14 * math.sin(t); a.p(f'M{f(50+9*math.cos(t+.5))} {f(40+3.6*math.sin(t+.5))} Q{f(50+26*math.cos(t+.5))} {f(40+10*math.sin(t+.5))} {f(x)} {f(y)}', 3)
    a.p('M22 56 L20 66 M40 60 L38 71 M60 60 L62 71 M78 56 L80 66', 1, .8).p('M8 82 Q50 100 92 82 M86 78 L93 81 L89 88', 2, .6)

@lib('steam_engine', 'steam engine', 'rotary steam engine')
def _(a):
    a.wheel(74, 60, 20, 6, 3).hcyl(12, 40, 11, 30, 3.8, z=2).p('M42 38 H58 V42 H42', 4).p('M58 40 L74 48', 6).c(58, 40, 2.6, 7).c(74, 48, 2.6, 7).p('M8 58 H56 V84 H8 Z', 0).p('M4 84 H96 V91 H4 Z', 1).p('M22 29 V12 H30 V29', 1).steam(26, y=9, h=9).p('M16 66 H32 V76 H16 Z M40 66 h8 v10 h-8 Z', 3, .8)

@lib('sand_filter', 'water filter', 'sand water filter', 'slow sand water filter')
def _(a):
    a.cyl(46, 18, 28, 66, 7).p('M18 34 A28 7 0 0 0 74 34 M18 50 A28 7 0 0 0 74 50 M18 66 A28 7 0 0 0 74 66', 3)
    for i in range(12): a.dot(23 + i * 4.2, 45 + (i * 7) % 5, .8, 4)
    for x, y in ((26, 60), (36, 63), (47, 62), (58, 63), (67, 60)): a.c(x, y, 3, 4)
    a.p('M74 78 H88 V88', 3).p('M88 91 q-3 5 0 6 q3 -1 0 -6', 5).p('M46 2 q-4 7 0 9 q4 -2 0 -9', 5)

@lib('thermometer', 'mercury thermometer', 'thermometer')
def _(a):
    a.p('M44 10 Q44 4 50 4 Q56 4 56 10 V64 A13 13 0 1 1 44 64 Z').c(50, 76, 8, 4).p('M48 70 V30 H52 V70', 4)
    for i in range(8): a.ln((56, 16 + i * 6), (66 if i % 2 == 0 else 62, 16 + i * 6), z=2, o=.9)

@lib('micropipette', 'micropipette', 'volume micropipette', 'pipette')
def _(a):
    a.p('M36 14 H60 Q66 30 62 52 L54 60 H46 L36 50 Q32 30 36 14 Z').p('M42 14 V8 H54 V14 M44 8 V3 H52 V8', 2).p('M60 20 L76 24 V34 L62 36', 1).p('M46 60 L48 84 L50 96 L52 84 L54 60', 3).p('M42 26 H54 V36 H42 Z', 4).p('M45 31 h2 M49 31 h2', 5).p('M50 98 q-2 3 0 4', 4).p('M38 44 H60', 3, .6)

@lib('soc', 'on chip package', 'system on chip package', 'system on chip')
def _(a):
    a.p('M20 20 H80 V80 H20 Z').p('M28 28 H48 V46 H28 Z M52 28 H72 V38 H52 Z M52 42 H72 V60 H52 Z M28 50 H48 V72 H28 Z M52 64 H72 V72 H52 Z', 4)
    for i in range(7): k = 25 + i * 8.3; a.p(f'M{f(k)} 20 V10 M{f(k)} 80 V90 M20 {f(k)} H10 M80 {f(k)} H90', -1)
    a.c(24, 24, 1.4, 5)

@lib('roller', 'tillage roller', 'roller')
def _(a):
    a.hcyl(24, 60, 22, 50, 7).p('M34 38.2 V82 M46 38 V82 M58 38 V82 M70 38 V82', 3, .7).c(24, 60, 3, 5).p('M24 60 L8 34 L60 18 L82 60', 5).p('M34 26 L30 6', 5).p('M4 86 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0', -2, .7)

@lib('carry_sling', 'carrying sling', 'storage cradle', 'harvest carrying sling')
def _(a):
    a.person(58, 90, 66, 0).p('M40 48 Q18 46 16 66 Q18 84 38 82 Q48 78 46 60 Z', 5).p('M42 50 Q52 34 60 32 M44 74 L66 52', 6)
    for x in (22, 28, 34): a.p(f'M{x} 48 Q{x-3} 36 {x-6} 30 M{x-4} 38 l-4 -1 M{x-5} 34 l3 -4', 4)

@lib('sled', 'transport sled', 'sled', 'sledge')
def _(a):
    a.p('M6 76 Q2 60 14 58 M6 76 H84 M12 82 Q8 66 22 62', 2).p('M16 58 H86 V64 H16 Z', 3).p('M26 64 V76 M52 64 V76 M76 64 V76', 1).p('M24 58 V38 H48 V58 M50 58 V30 H76 V58 M24 46 H48 M50 40 H76 M62 30 V58', 4).p('M4 88 q5 -3 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0', -2, .6)

@lib('rat_guard', 'rodent barrier', 'grain rodent barrier')
def _(a):
    a.p('M44 92 V56 H56 V92').e(50, 54, 34, 11, 4).p('M16 54 Q50 40 84 54', 3).p('M44 44 V14 H56 V44', 1).p('M10 14 H90 V22 H10 Z', 5).p('M66 90 Q66 80 76 80 Q86 80 88 88 L92 90 H66 M66 90 Q56 92 58 84', 6).dot(86, 86, 1, 7).c(77, 79, 2, 6)

@lib('funnel', 'water funnel', 'funnel')
def _(a):
    a.p('M12 24 L44 62 V92 L56 86 V62 L88 24').e(50, 24, 38, 11, 2).e(50, 25, 30, 7.6, 3, .6).p('M20 34 Q50 46 80 34 M30 46 Q50 54 70 46', 3, .7)

@lib('lid', 'cistern lid', 'lid', 'culvert slab', 'stone culvert slab')
def _(a):
    a.e(50, 52, 42, 17, 2).p('M8 52 V62 A42 17 0 0 0 92 62 V52').e(50, 50, 30, 11, 3, .6).p('M38 48 Q38 34 50 34 Q62 34 62 48', 5).e(38, 49, 3, 1.4, 5).e(62, 49, 3, 1.4, 5).ln((24, 60), (34, 62), z=3, o=.6)

@lib('trilithon', 'triliton', 'megalithic triliton', 'trilithon', 'dolmen')
def _(a):
    a.p('M18 90 L21 34 L38 32 L41 90 Z M59 90 L62 32 L79 34 L82 90 Z').p('M8 34 L12 16 L88 12 L93 32 Z', 4).p('M41 90 L47 86 V40 M82 90 L88 86 L85 40', -2).p('M26 50 l5 3 M68 60 l6 -2 M28 72 l4 3 M30 22 l9 1 M64 20 l8 2', 3, .6).ground(92, 4, 96)

@lib('pylon', 'pylon gateway', 'temple pylon gateway', 'pylon')
def _(a):
    a.p('M6 88 L12 22 H40 L42 88 Z M58 88 L60 22 H88 L94 88 Z').p('M42 88 V48 H58 V88', -1).p('M40 42 H60 V49 H40 Z', 4).p('M10 22 H42 V16 H10 Z M58 22 H90 V16 H58 Z', 4).p('M20 88 V40 M80 88 V40 M20 10 V22 M80 10 V22 M20 10 L30 13 L20 16 M80 10 L90 13 L80 16', 3).c(50, 45.6, 2.2, 5).p('M27 36 h8 M26 46 h9 v8 h-9 Z M66 36 h8 M66 46 h9 v8 h-9 Z', 4, .7).ground(90, 2, 98)

@lib('curb', 'street curb', 'stone street curb', 'curb')
def _(a):
    a.p('M4 40 L54 16 L96 30 L48 56 Z', 0).p('M4 40 V52 L48 70 V56 M48 70 L96 43 V30', 2).p('M20 32 L64 49 M37 24 L80 39', 3).p('M18 46 V58 M33 51 V64', 4).p('M4 62 L48 82 L96 54', -2, .7).p('M52 78 V88 M60 74 V84 M68 69 V79', 3, .8)

@lib('anchor', 'stock anchor', 'wooden stock anchor', 'anchor')
def _(a):
    a.p('M47 20 H53 V84 H47 Z').c(50, 13, 6, 3).p('M26 28 H74 V34 H26 Z', 4).p('M50 90 Q20 88 12 60 L20 66 M50 90 Q80 88 88 60 L80 66 M50 82 Q28 80 22 66 M50 82 Q72 80 78 66', 1).p('M50 8 Q60 -2 76 6 T98 8', 4)

@lib('oar', 'steering paddle', 'bow steering paddle', 'paddle', 'oar')
def _(a):
    a.p('M20 10 L24 7 L66 62 L61 66 Z', 2).p('M61 66 L66 62 Q84 72 86 92 Q66 92 61 66 Z', 4).p('M64 65 L82 88', 5, .6).p('M14 8 L26 2', 4).p('M4 40 Q20 50 40 48 Q34 62 10 60', -3, .8).waves(80, 4, 56, 2)

@lib('sideboard', 'wagon sideboard', 'sideboard')
def _(a):
    a.p('M6 26 H94 V68 H6 Z').p('M6 36.5 H94 M6 47 H94 M6 57.5 H94', 2).p('M16 20 H23 V84 H16 Z M46 20 H53 V84 H46 Z M77 20 H84 V84 H77 Z', 5)
    for x in (19.5, 49.5, 80.5):
        for y in (31, 42, 52, 63): a.dot(x, y, 1, 6)

@lib('chariot', 'drawn chariot', 'horse drawn chariot', 'chariot')
def _(a):
    a.p('M24 58 V34 Q34 22 48 32 L54 58 Z', 3).p('M28 38 Q36 28 46 36 M39 27 V58', 4, .7).wheel(38, 68, 19, 6, 5).p('M52 56 L76 48', 4).p('M66 50 Q70 40 80 40 L86 28 L94 32 L98 40 L92 43 L88 54 V62 H74 Q66 60 66 50 Z', 2).p('M72 62 L68 84 M78 62 L80 84 M88 60 L94 74 L90 84 M66 50 Q60 58 62 66 M86 28 L88 22', 2).p('M48 34 Q70 30 90 38', 6, .8).ground(88)

@lib('ore_crushing', 'ore crushing', 'malachite ore crushing')
def _(a):
    a.p('M10 78 Q20 58 40 62 Q60 56 78 64 Q92 70 90 82 Q50 94 10 78 Z', 0).p('M34 62 L42 50 L54 52 L58 62 L46 68 Z', 4).p('M42 50 L46 60 L54 52', 5, .7).p('M52 14 Q66 8 72 20 L62 46 Q52 50 48 40 Z', 6).p('M56 20 L52 40', 7, .6).p('M66 58 l6 -3 M30 58 l-7 -4 M62 50 l5 -6', 5, .8).p('M20 74 l5 -3 l4 4 Z M68 74 l5 -4 l4 4 Z M78 70 l4 -2 l2 4 Z', 5)

@lib('sheet_raising', 'sheet raising', 'copper sheet raising', 'bowl blank', 'copper bowl blank')
def _(a):
    a.p('M14 54 Q18 78 44 80 Q70 78 76 54').e(45, 54, 31, 9, 1).p('M58 40 L88 8 L93 12 L63 45', 5).p('M50 32 L70 50 L62 58 L42 40 Z', 6)
    for x, y in ((26, 66), (36, 71), (47, 72), (58, 69), (31, 60), (66, 62)): a.c(x, y, 2.4, 4, .8)
    a.p('M30 84 Q45 78 60 84 L64 94 H26 Z', -2)

@lib('rivet_plate', 'rivet fastening', 'copper rivet fastening', 'rivet')
def _(a):
    a.p('M6 44 L22 34 H72 L56 44 Z M6 44 V54 H56 V44 M56 54 L72 44 V34', 2).p('M36 60 L52 50 M44 60 H86 V70 H36 V60 M86 60 L96 50 V60 L86 70 M72 50 H96', 0)
    for x in (30, 44, 58): a.p(f'M{x-6} 38 Q{x-6} 30 {x} 30 Q{x+6} 30 {x+6} 38 Z', 6)
    a.p('M46 70 Q46 76 51 76 Q56 76 56 70 M60 70 Q60 76 65 76 Q70 76 70 70', 1)

@lib('fish_hook', 'fish hook', 'copper fish hook', 'fishhook')
def _(a):
    a.p('M58 14 V60 Q58 86 38 86 Q18 84 20 60 L30 70 L24 68 Q26 78 38 78 Q50 78 50 60 V14 Z').c(54, 9, 5, 3).p('M54 4 Q60 -4 76 4 Q92 12 86 26', 4).p('M70 66 Q82 54 96 66 Q82 78 70 66 Z M70 66 L62 60 V73 Z', -2).dot(89, 64, 1.1, 0)

@lib('chisel', 'chisel', 'chisel head', 'carpenter chisel')
def _(a):
    a.p('M44 6 H58 Q62 24 58 40 H44 Q40 24 44 6 Z').p('M44 40 H58 V46 H44 Z', 3).p('M46 46 L42 86 H60 L56 46 Z', 1).p('M42 86 L46 94 H56 L60 86', 3).p('M47 10 V36 M55 10 V36', 3, .6).p('M14 92 q8 -10 16 -2 q-2 8 -10 4 M70 90 q8 -8 14 0', -2, .8)

@lib('anvil', 'forging anvil', 'anvil')
def _(a):
    a.p('M6 34 Q14 28 26 28 H88 V42 H72 Q62 48 62 60 L72 72 V80 H28 V72 L40 60 Q40 48 26 46 Q12 44 6 34 Z').p('M26 28 L34 20 H94 L88 28 M94 20 V34 L88 42', -2).p('M76 34 h5 v4 h-5 Z', 4).p('M30 84 H72 L76 96 H26 Z', -1)

@lib('carbon_iron', 'enriched iron', 'carbon enriched iron', 'cautery iron')
def _(a):
    a.p('M10 58 L62 26 L70 38 L18 70 Z', 3).p('M62 26 L72 24 L80 36 L70 38', 1).p('M30 46 L38 58 M42 38 L50 50', 4, .8).flame(30, 96, 22, 0).flame(54, 94, 26, 2).p('M76 58 a3 3 0 1 0 0.1 0 M88 50 a3 3 0 1 0 0.1 0 M84 66 a3 3 0 1 0 0.1 0 M78 60 L85 54 M79 62 L82 66', 4)

@lib('hoe', 'agricultural hoe', 'iron hoe', 'hoe')
def _(a):
    a.p('M18 94 L70 18 L75 21 L24 97 Z').p('M64 14 L78 8 L84 18 L78 26 L68 26 Z', 3).p('M78 8 Q94 20 92 46 L80 48 Q80 30 72 24', 4).p('M80 48 L92 46', 5).p('M4 92 q5 -4 10 0 M40 90 q5 -4 10 0 t10 0 t10 0 t10 0', -2, .6)

@lib('hinge', 'gate hinge', 'iron gate hinge', 'hinge')
def _(a):
    a.p('M44 26 H8 V72 H44 M56 26 H92 V72 H56', 0)
    for i, y in enumerate((16, 29, 42, 55, 68)): a.p(f'M43 {y} H57 V{y+12} H43 Z', 4)
    a.c(50, 12, 4, 5)
    for x, y in ((18, 36), (32, 49), (18, 62), (82, 36), (68, 49), (82, 62)): a.c(x, y, 3, 3)

@lib('lock', 'door lock', 'iron door lock', 'lock', 'padlock')
def _(a):
    a.p('M20 44 H72 V88 H20 Z').p('M72 44 L80 38 V82 L72 88 M20 44 L28 38 H80', -2).p('M28 42 V28 Q28 8 46 8 Q64 8 64 28 V42 M35 42 V28 Q35 16 46 16 Q57 16 57 28 V42', 1).c(46, 62, 5, 4).p('M44 66 L42 78 H50 L48 66', 4)

@lib('pick', 'mining pick', 'pick', 'pickaxe')
def _(a):
    a.p('M46 22 L50 96 H57 L55 22 Z').p('M4 42 Q22 12 50 12 Q80 12 97 40 Q76 24 57 25 H44 Q24 26 4 42 Z', 3).p('M43 10 H59 V28 H43 Z', 5).p('M12 34 Q28 18 44 17', 4, .6)

@lib('heddle', 'warp setup', 'linen warp setup', 'loom heddle', 'linen loom heddle', 'heddle')
def _(a):
    a.p('M8 14 H92 V20 H8 Z M8 80 H92 V86 H8 Z', 3)
    for i in range(13): x = 14 + i * 6; a.ln((x, 20), (x, 80), z=1, o=.85).c(x, 50 if i % 2 else 45, 1.7, 4)
    a.p('M6 58 H94', 5).p('M4 66 L16 62 H84 L96 66 L84 70 H16 Z', 6)

@lib('tunic', 'tunic', 'linen tunic')
def _(a):
    a.p('M34 14 L8 32 L18 48 L28 42 V90 H72 V42 L82 48 L92 32 L66 14 Q50 26 34 14 Z').p('M50 21 V36', 4).p('M28 60 H72 M28 65 H72', 4).p('M36 66 V90 M50 66 V90 M64 66 V90', 2, .5).p('M12 35 L22 46 M88 35 L78 46 M28 84 H72', 3, .8)

@lib('cloak', 'wool cloak', 'draped wool cloak', 'cloak')
def _(a):
    a.p('M36 16 Q50 4 64 16 Q80 40 90 90 Q50 100 10 90 Q20 40 36 16 Z').p('M36 16 Q50 30 64 16', 3).c(50, 25, 4, 5).p('M50 29 Q48 60 44 95 M50 29 Q54 60 58 95', 3).p('M34 26 Q28 60 24 92 M66 26 Q72 60 76 92', 2, .6)

@lib('token', 'accounting token', 'clay accounting token', 'token')
def _(a):
    a.c(26, 36, 14, 2).p('M12 36 H40 M26 22 V50', 3, .8).p('M56 20 L74 50 H38 Z', 4).p('M56 34 v8', 5).e(78, 34, 12, 8, 0).p('M20 66 H46 V84 H20 Z', 3).p('M20 75 H46', 4, .8).p('M58 84 Q56 62 72 62 Q88 62 86 84 Z', 5).p('M64 72 h16', 6, .8)

@lib('token_envelope', 'token envelope', 'hollow token envelope')
def _(a):
    a.c(46, 50, 34).p('M64 22 L58 34 L68 42 L60 54 L76 66', 4).p('M64 22 Q86 40 76 66 L60 54 L68 42 L58 34 Z', 3).c(28, 40, 4, 4).p('M34 58 l6 9 h-12 Z M24 54 h5', 4).c(44, 34, 3.6, 4).c(88, 82, 6, 5).p('M70 88 l5 -9 l5 9 Z', 5)

@lib('seal_stamp', 'trade seal', 'seal impression', 'stamped trade seal', 'witness seal impression', 'seal')
def _(a):
    a.p('M40 6 Q50 0 60 6 L58 28 H42 Z').p('M26 28 H74 V46 H26 Z', 3).p('M26 46 L30 50 H70 L74 46', 2).p('M8 66 Q50 56 92 66 V90 Q50 98 8 90 Z', 0).c(50, 78, 13, 4).p('M50 68 V88 M41 74 L59 82 M41 82 L59 74', 5)

@lib('coin_die', 'striking die', 'coin striking die')
def _(a):
    a.p('M38 6 H62 V36 L58 44 H42 L38 36 Z', 3).e(50, 6, 12, 3, 4).e(50, 54, 16, 5, 5).p('M34 54 V58 A16 5 0 0 0 66 58 V54', 4).p('M26 68 H74 L80 92 H20 Z', 0).e(50, 68, 24, 5, 2).p('M22 48 l-8 -4 M78 48 l8 -4 M20 58 H10 M80 58 H90', 4, .8)

@lib('ostracon', 'alphabet ostracon', 'greek alphabet ostracon', 'ostracon', 'shard letter')
def _(a):
    a.p('M20 22 L46 10 L76 18 L90 44 L78 76 L48 90 L18 74 L10 46 Z').p('M26 38 l5 -11 l5 11 M28 34 h6 M44 27 v11 h4 q4 -3 0 -6 q3 -3 -1 -5 Z M58 27 v11 M58 27 h7 M24 58 l5 -10 l5 10 Z M42 48 h8 M42 53 h7 M42 58 h8 M58 48 l8 10 M66 48 l-8 10 M34 68 v10 M34 73 h7 M41 68 v10 M52 73 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M52 73 h8', 4)

@lib('archive_room', 'archive room', 'temple archive room', 'library')
def _(a):
    a.p('M8 10 H92 V90 H8 Z').p('M8 30 H92 M8 50 H92 M8 70 H92 M36 10 V90 M64 10 V90', 2)
    for i in range(3):
        for j in range(4):
            for k in range(3): a.c(15 + i * 28 + k * 7, 25 + j * 20, 3.4, 4) if (i + j) % 2 else a.p(f'M{13+i*28+k*7} {29+j*20} v-13 h5 v13', 4)

@lib('bastion', 'bastion precursor', 'stone bastion precursor')
def _(a):
    a.p('M4 86 V46 H28 L34 34 H66 L72 46 H96 V86 Z').p('M34 34 V86 M66 34 V86', 2).p('M34 34 V26 H40 V31 H47 V26 H53 V31 H60 V26 H66 V34 M4 46 V40 H10 V44 H16 V40 H22 V46 M78 46 V40 H84 V44 H90 V40 H96 V46', 4).p('M46 48 h8 v10 h-8 Z', 4).p('M8 58 h10 M14 70 h9 M78 58 h11 M80 72 h9 M40 70 h9 M52 78 h9', 3, .6).ground(88, 2, 98)

@lib('infirmary', 'infirmary room', 'ancient infirmary room', 'hospital ward')
def _(a):
    a.p('M8 84 V44 H14 V60 H84 V84 H78 V74 H14 V84 Z').p('M14 60 Q14 50 26 50 H84 V60', 2).e(24, 51, 8, 4.6, 4).p('M34 50 Q56 40 84 52', 4).p('M44 10 H56 V18 H64 V28 H56 V36 H44 V28 H36 V18 H44 Z', 3).p('M88 84 V56 H98 V84 M92 56 V48 H96 V56', 1).ground(86, 2, 98)

@lib('birth_kit', 'delivery kit', 'midwife delivery kit')
def _(a):
    a.p('M10 38 H78 V82 H10 Z M10 38 L20 28 H88 L78 38 M88 28 V72 L78 82').p('M30 28 Q30 14 48 14 Q66 14 66 28', -1).p('M40 50 Q44 44 50 50 Q56 44 60 50 Q60 60 50 68 Q40 60 40 50 Z', 5).p('M10 48 H36 M64 48 H78', 3, .7)

@lib('star_clock', 'star clock', 'egyptian decanal star clock', 'decanal star clock')
def _(a):
    a.p('M8 20 L70 8 L92 16 V80 L30 94 L8 84 Z').p('M8 20 L30 28 L92 16 M30 28 V94', 2)
    for i in range(4):
        for j in range(4): x, y = 38 + i * 13, 35 + j * 14 - i * 2.6; a.p(f'M{f(x)} {f(y-4)} l1.2 2.8 l3 .2 l-2.3 2 l.8 3 l-2.7 -1.6 l-2.7 1.6 l.8 -3 l-2.3 -2 l3 -.2 Z', 4) if (i + j) % 3 else a.p(f'M{f(x-3)} {f(y-2)} h6 M{f(x-3)} {f(y+2)} h6', 4, .8)

@lib('ratchet', 'lift mechanism', 'ratchet lift mechanism', 'ratchet')
def _(a):
    q = []
    for i in range(14): t = 2 * math.pi * i / 14; q += [(42 + 31 * math.cos(t), 54 + 31 * math.sin(t)), (42 + 24 * math.cos(t), 54 + 24 * math.sin(t))]
    a.pg(*q).c(42, 54, 15, 2).c(42, 54, 4, 5).p('M66 10 L74 6 L78 12 L68 36 L62 34 Z', 5).c(73, 11, 2.6, 6).p('M27 54 V94', 4).p('M21 86 H33 V97 H21 Z', 5)

@lib('camshaft', 'camshaft', 'automaton camshaft')
def _(a):
    a.p('M4 58 H96 V64 H4 Z', 1)
    for i, x in enumerate((22, 48, 74)): s = -1 if i % 2 else 1; a.p(f'M{x-7} 61 A8 8 0 0 {0 if s>0 else 1} {x+7} 61 Q{x+6} {61-24*s} {x} {61-26*s} Q{x-6} {61-24*s} {x-7} 61 Z', 4).c(x, 61, 3, 6)
    a.p('M20 34 V14 H24 V34 M46 50 V22 H50 V50 M72 34 V14 H76 V34', 3).p('M12 14 H32 M38 22 H58 M64 14 H84', 5)

@lib('altar', 'shrine altar', 'stone shrine altar', 'altar')
def _(a):
    a.p('M10 48 H78 V58 H10 Z M10 48 L22 38 H92 L78 48 M92 38 V48 L78 58', 3).p('M18 58 V86 H70 V58 M70 86 L84 74 V54').p('M32 66 H56 V80 H32 Z', 4, .8).flame(48, 42, 26, 5).e(48, 42, 13, 3.4, 4).p('M10 92 H84', 1)

@lib('urn', 'burial urn', 'ceramic burial urn', 'urn')
def _(a):
    a.p('M36 26 Q16 38 22 62 Q28 80 42 86 H58 Q72 80 78 62 Q84 38 64 26 Z').p('M30 26 H70 L64 18 H36 Z', 3).p('M46 18 Q46 10 50 10 Q54 10 54 18', 4).p('M40 86 H60 V92 H40 Z', 2).p('M20 48 Q50 58 80 48 M23 64 Q50 74 77 64', 3).p('M30 56 l5 6 l5 -5 l5 6 l5 -5 l5 6 l5 -5 l5 5 l4 -5', 4, .9)

@lib('mask', 'procession mask', 'public ritual procession mask', 'mask')
def _(a):
    a.p('M50 6 Q86 10 82 46 Q78 82 50 94 Q22 82 18 46 Q14 10 50 6 Z').p('M28 40 Q36 32 45 40 Q36 48 28 40 Z M55 40 Q64 32 72 40 Q64 48 55 40 Z', 4).p('M50 40 L44 60 H56 Z', 4).p('M34 70 Q50 82 66 70 Q50 66 34 70 Z', 4).p('M26 30 Q36 22 46 30 M54 30 Q64 22 74 30 M50 10 V26 M26 58 l8 4 M26 64 l8 3 M74 58 l-8 4 M74 64 l-8 3', 3, .8)

@lib('incense', 'incense burner', 'shrine incense burner', 'censer')
def _(a):
    a.p('M22 54 Q24 78 42 80 H58 Q76 78 78 54 Z').e(50, 54, 28, 7, 2).p('M36 78 L30 92 M64 78 L70 92 M50 80 V93').p('M44 52 L42 22 M50 52 V18 M56 52 L58 24', 4).p('M42 20 q-8 -6 -2 -12 t-2 -8 M50 16 q6 -5 0 -10 t2 -6 M58 22 q8 -6 4 -12', 3, .6).p('M22 62 H12 V54 H20 M78 62 H88 V54 H80', 3)

@lib('banner', 'cloth banner', 'ceremonial cloth banner', 'banner')
def _(a):
    a.p('M18 6 H24 V94 H18 Z', 2).c(21, 5, 4, 3).p('M24 14 H86 V20 H24', 3).p('M28 20 H84 V70 L70 60 L56 74 L42 60 L28 70 Z').p('M56 28 L62 40 L56 52 L50 40 Z', 4).p('M34 26 V56 M78 26 V56', 3, .7)

@lib('lute', 'lute body', 'wooden lute body', 'lute')
def _(a):
    a.p('M52 38 Q72 50 60 74 Q46 94 24 84 Q8 70 18 50 Q34 34 52 38 Z').c(38, 62, 8, 3).p('M48 42 L82 6 L88 12 L56 47 Z', 3).p('M78 2 L94 16 M83 0 L88 5 M93 8 L98 13', 4).p('M26 78 L84 10 M29 81 L87 13', 5, .7).p('M18 72 L32 86', 5)

@lib('bell', 'ritual bell', 'bronze ritual bell', 'bell')
def _(a):
    a.p('M32 24 Q50 14 68 24 Q74 58 86 76 H14 Q26 58 32 24 Z').p('M42 20 V8 Q50 2 58 8 V20', 2).p('M14 76 Q50 86 86 76 V82 Q50 92 14 82 Z', 2).c(50, 91, 5, 0).p('M29 42 Q50 50 71 42 M24 60 Q50 68 76 60', 3, .8).p('M50 28 V40', 3, .6)

@lib('chimes', 'chime set', 'bronze chime set', 'chimes')
def _(a):
    a.p('M6 14 H94 V21 H6 Z M12 21 V94 M88 21 V94', 2)
    for i in range(5): x, h = 22 + i * 14, 48 - i * 6; a.p(f'M{x} 21 V28', 1).p(f'M{x-4} 28 H{x+4} L{x+6} {28+h} H{x-6} Z', 4).ln((x - 3, 28 + h * .5), (x + 3, 28 + h * .5), z=5, o=.8)
    a.p('M34 92 L64 82 M64 78 L72 80 L70 88 L63 86 Z', 5)

@lib('harp', 'arched harp', 'egyptian arched harp', 'harp')
def _(a):
    a.p('M20 88 Q10 78 20 66 Q36 58 46 68 Q56 82 44 92 Q30 96 20 88 Z').p('M40 66 Q76 52 78 8 L86 8 Q88 62 48 74', 2)
    for i in range(7): t = i / 6; a.ln((24 + 16 * t, 68 + 14 * t), (80 - 3 * t - 8 * t * t, 14 + 34 * t), z=3, o=.9)
    a.p('M76 14 L90 12 M75 22 L89 21', 4)

@lib('zither', 'qin zither', 'chinese qin zither', 'zither')
def _(a):
    a.p('M4 64 Q10 54 24 52 L80 24 Q94 20 96 30 Q94 38 84 40 L34 68 Q14 78 4 64 Z').p('M10 63 L86 27 M12 66 L88 29.4 M14 69 L89 32 M16 72 L90 35', 4, .8).p('M26 51 L36 67', 5).p('M4 64 V72 Q16 86 36 76 L84 48 Q96 44 96 30', -1)
    for i in range(6): a.dot(44 + i * 7.6, 55 - i * 4, 1.1, 5)

@lib('tyre', 'pneumatic tyre', 'tyre', 'tire')
def _(a):
    a.c(46, 50, 40).c(46, 50, 30, 2).c(46, 50, 24, 3, .7).c(46, 50, 7, 4)
    for d in range(0, 360, 18): t = math.radians(d); a.ln((46 + 32 * math.cos(t), 50 + 32 * math.sin(t)), (46 + 38.4 * math.cos(t + .1), 50 + 38.4 * math.sin(t + .1)), z=3, o=.9)
    a.p('M46 10 H56 A40 40 0 0 1 56 90 H46', -2)
    for d in range(0, 360, 60): t = math.radians(d); a.ln((46 + 7 * math.cos(t), 50 + 7 * math.sin(t)), (46 + 24 * math.cos(t), 50 + 24 * math.sin(t)), z=3, o=.8)

@lib('cheese', 'cheese wheel', 'cured cheese wheel', 'cheese')
def _(a):
    a.p('M8 44 A42 15 0 0 1 92 44 V66 A42 15 0 0 1 8 66 Z').p('M8 44 A42 15 0 0 0 40 58.6 L52 44 L70 57 A42 15 0 0 0 92 44', 3).p('M40 58.6 V80 M70 57 V78.6 M52 44 V60 L41 78 M52 60 L70 76', 3)
    for x, y, r in ((22, 62, 3), (32, 68, 2), (80, 62, 2.6), (47, 58, 2), (60, 58, 2.4)): a.c(x, y, r, 4)
