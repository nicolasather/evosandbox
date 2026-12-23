"""Khám phá, 'lần đầu tiên', toán, thể thao, khái niệm: thay các hình trừu tượng yếu của lớp 3255."""
import math
from dsl import lib, f

@lib('d_penicillin', 'discovery of penicillin')
def _(a):
    a.e(50, 60, 42, 22).p('M8 60 V66 A42 22 0 0 0 92 66 V60', -1).e(50, 59, 36, 18, 1, .6).c(38, 56, 9, 4)
    for d in range(0, 360, 40): t = math.radians(d); a.ln((38 + 5 * math.cos(t), 56 + 4 * math.sin(t)), (38 + 12 * math.cos(t), 56 + 8 * math.sin(t)), z=5, o=.8)
    for x, y in ((66, 50), (74, 58), (70, 68), (60, 71), (80, 64)): a.e(x, y, 2.6, 1.8, 4)
    a.e(38, 56, 17, 12, 3, .5).p('M50 26 L70 6 M46 22 L54 30 M66 4 L74 12', 5, .8)
@lib('d_xray', 'discovery of x-rays')
def _(a):
    a.p('M22 8 H82 V92 H22 Z').p('M42 84 V58 L34 44 M46 84 V56 M50 56 V24 M58 57 V28 M66 60 V36 M42 58 Q54 50 68 60 L64 84', 3).p('M34 44 L30 36 M50 38 h3 M58 42 h3 M66 46 h3 M50 24 L51 16 M58 28 L60 19 M66 36 L69 28', 4)
    a.e(58, 48, 4.6, 2.4, 6).p('M2 30 L16 36 M0 50 H16 M2 70 L16 64', 2, .8)
@lib('d_radioactivity', 'discovery of radioactivity')
def _(a):
    a.c(50, 50, 40).c(50, 50, 7, 5)
    for d in (30, 150, 270): t0, t1 = math.radians(d - 30), math.radians(d + 30); a.p(f'M{f(50+12*math.cos(t0))} {f(50+12*math.sin(t0))} L{f(50+33*math.cos(t0))} {f(50+33*math.sin(t0))} A33 33 0 0 1 {f(50+33*math.cos(t1))} {f(50+33*math.sin(t1))} L{f(50+12*math.cos(t1))} {f(50+12*math.sin(t1))} A12 12 0 0 0 {f(50+12*math.cos(t0))} {f(50+12*math.sin(t0))} Z', 3)
@lib('d_electron', 'discovery of electron')
def _(a):
    a.p('M8 40 H20 V34 H46 Q52 34 56 30 Q80 12 92 30 Q96 50 92 70 Q80 88 56 70 Q52 66 46 66 H20 V60 H8 Z').p('M20 34 V66', 2).p('M28 42 H38 V46 H28 Z M28 54 H38 V58 H28 Z', 3).p('M14 50 H44 Q70 50 90 36', 5).p('M44 50 H92', 3, .4).c(90, 36, 2.6, 6).p('M44 28 V20 H60 M44 72 V80 H60 M58 16 v8 M62 16 v8 M58 80 h6', 1)
@lib('d_nucleus', 'discovery of nucleus', 'rutherford gold foil experiment')
def _(a):
    a.p('M54 8 L62 4 V92 L54 96 Z', 3).box(4, 42, 16, 16, 6, z=2)
    a.p('M26 48 H92 M26 52 H92', 4, .9).p('M26 50 L56 50 L88 22 M56 50 L90 74', 4, .7).p('M56 50 L34 20 M40 21 L33 19 L34 27', 5).p('M78 12 A46 46 0 0 1 78 88', 0)
@lib('d_neutron', 'discovery of neutron')
def _(a):
    q = [(42, 42), (56, 38), (66, 50), (58, 62), (44, 60), (34, 52), (50, 50)]
    for i, (x, y) in enumerate(q): a.c(x, y, 9.6, i)
    a.p('M38 42 h8 M42 38 v8 M54 62 h8 M58 58 v8 M30 52 h8 M34 48 v8', 9).c(88, 18, 8, 3).p('M80 26 L68 38 M4 88 L26 66 M8 70 L22 62', 2, .8)
@lib('d_positron', 'discovery of positron', 'discovery of cosmic rays')
def _(a):
    a.c(50, 50, 42).p('M12 50 H88', 2).p('M40 92 Q28 62 44 50 Q58 38 50 10', 4)
    for x, y in ((34, 74), (33, 66), (36, 58), (52, 38), (55, 28), (53, 18)): a.dot(x + 4, y, 1, 5)
    a.p('M66 66 h14 M73 59 v14', 5).p('M66 28 l6 4 M24 30 l4 5 M22 72 l5 -3 M76 40 l4 2', 2, .6)
@lib('d_pluto', 'discovery of pluto')
def _(a):
    a.p('M6 14 H46 V74 H6 Z M54 14 H94 V74 H54 Z')
    for x, y in ((14, 26), (32, 22), (22, 44), (38, 56), (14, 64), (28, 34)): a.dot(x, y, 1.1, 3).dot(x + 48, y, 1.1, 3)
    a.c(30, 58, 2, 4).c(80, 46, 2, 4).c(30, 58, 6, 5, .8).c(80, 46, 6, 5, .8).p('M20 84 H80 M74 80 L80 84 L74 88', 4)
@lib('d_pulsar', 'discovery of pulsars')
def _(a):
    a.c(50, 38, 11, 4).p('M42 30 L14 2 L26 0 L48 27 M58 46 L86 74 L74 78 L52 49', 2).e(50, 38, 24, 8, 3, .7, -45).e(50, 38, 34, 12, 1, .5, -45).p('M4 90 H20 L23 78 L26 96 L29 90 H46 L49 78 L52 96 L55 90 H72 L75 78 L78 96 L81 90 H96', 5)
@lib('d_quasar', 'discovery of quasars')
def _(a):
    a.e(50, 52, 42, 12, 2, 1, -12).e(50, 52, 28, 7, 3, .7, -12).c(50, 52, 7, 5).p('M46 44 L38 2 M54 43 L52 2 M46 61 L48 98 M54 60 L62 98', 1).p('M42 8 q4 3 8 0 M41 18 q5 3 10 0 M50 82 q5 3 9 0 M50 92 q6 3 11 0', 2, .7).stars((12, 16), (86, 20), (16, 84), (88, 86))
@lib('d_cmb', 'discovery of cosmic microwave background')
def _(a):
    a.e(50, 50, 45, 26)
    for x, y, r in ((24, 46, 6), (38, 60, 5), (44, 38, 7), (58, 54, 6), (70, 42, 6), (78, 58, 4), (60, 34, 3), (28, 60, 3), (52, 66, 4), (84, 48, 3), (14, 52, 3)): a.p(f'M{x-r} {y} Q{x-r} {y-r*.8:.1f} {x} {y-r*.7:.1f} T{x+r} {y} T{x} {y+r*.7:.1f} T{x-r} {y} Z', 3, .8)
    a.p('M20 88 q5 -6 10 0 t10 0 t10 0 t10 0 t10 0 t10 0', 2, .7)
@lib('d_exoplanet', 'discovery of exoplanets', 'first image of an exoplanet')
def _(a):
    a.c(46, 40, 26).c(64, 46, 6, 5).p('M20 40 A28 9 0 0 0 74 46', 3, .7).p('M72 44 A28 9 0 0 0 60 34', -3, .5).p('M6 82 H30 Q36 82 38 88 H56 Q58 82 64 82 H94', 5).p('M6 74 V96 H94', 3).p('M46 6 V2 M20 16 L16 12 M72 16 L76 12', 1, .7)
@lib('d_fire', 'discovery of fire', 'control of fire')
def _(a): a.flame(50, 74, 60, 4).p('M14 78 L78 90 L80 84 L16 72 Z M86 78 L22 90 L20 84 L84 72 Z', 3).p('M10 92 q6 -8 12 0 M78 92 q6 -8 12 0', 5).p('M22 30 l3 4 M78 26 l-3 4 M26 14 l2 3 M74 12 l-2 3', 2, .7)
@lib('d_migration', 'out-of-africa migration', 'peopling of the americas', 'settlement of australia')
def _(a):
    a.person(26, 62, 44, 4, arm=(38, 40)).p('M38 26 V64', 5).person(48, 58, 34, 1).person(64, 56, 26, -2).p('M4 84 Q30 60 58 76 T98 58', 0).p('M8 94 q4 -6 8 -6 M24 88 q4 -5 8 -5 M42 90 q4 -5 8 -4 M60 88 q4 -6 8 -6 M76 78 q3 -5 7 -6', 3, .9).c(84, 18, 8, -4)
@lib('d_voyage', "magellan-elcano circumnavigation", 'circumnavigation of earth', "cook's pacific voyages", 'polynesian navigation')
def _(a):
    a.c(50, 54, 38).e(50, 54, 14, 38, 1, .6).e(50, 54, 38, 12, 1, .6).p('M14 62 Q34 80 60 72 T86 44', 5).p('M80 44 L87 42 L88 50', 5).p('M34 34 H66 L60 44 H40 Z', 6).p('M48 34 V12 Q62 18 60 31 H48', 6).p('M46 34 V16 Q36 22 37 31 H46', 6)
@lib('d_antarctica', 'discovery of antarctica')
def _(a):
    a.p('M4 70 L18 48 L28 56 L42 28 L56 50 L66 40 L84 62 L96 70 Z').p('M42 28 L38 50 L46 58 M66 40 L64 54 M18 48 L20 62', 2, .7).p('M70 40 V12 L86 18 L70 24', 5).p('M4 70 L14 92 H86 L96 70', -2, .7).waves(74, 2, 98, 2).p('M24 66 q0 -10 5 -10 q5 0 5 10 Z M27 60 h4', 5)
@lib('d_seafloor', 'mapping of the ocean floor')
def _(a):
    a.p('M36 14 H70 L62 26 H42 Z M50 14 V6 H60 V14', 4).waves(24, 2, 98, 1).p('M52 28 L30 66 M52 28 L52 58 M52 28 L74 68', 2, .6).p('M42 42 Q52 46 62 42 M36 54 Q52 60 68 54', 3, .7).p('M2 74 L20 68 L30 78 L44 58 L52 62 L60 54 L72 76 L84 66 L98 78 V94 H2 Z', 1).p('M2 84 L24 80 L44 70 L60 66 L78 82 L98 86', 2, .6)
@lib('f_flight', 'first powered flight')
def _(a):
    a.p('M8 28 L84 20 L92 26 L16 34 Z M8 52 L84 44 L92 50 L16 58 Z', 3)
    for x in (18, 34, 50, 66, 82): y = 33.6 - (x - 16) * .105; a.p(f'M{x} {f(y)} V{f(y+24)}', 4)
    a.p('M18 34 L34 56 M34 32 L18 57 M66 28.6 L82 50.4 M82 27 L66 52', 2, .6).p('M50 44 L44 72 M58 43 L56 72 M40 74 H72 M44 68 L94 60 M94 54 V66', 1).e(50, 42, 4, 3, 5).p('M26 38 V50 M22 44 h8', 5, .8).p('M4 88 Q50 82 96 88', -3, .6)
@lib('f_human_space', 'first human in space', 'first spacewalk')
def _(a):
    a.c(42, 26, 15, 4).p('M32 24 Q42 14 52 24 Q54 34 42 36 Q30 34 32 24 Z', 5).p('M28 42 H56 L60 66 H24 Z', 3).p('M28 44 L12 56 L16 64 L26 58 M56 44 L74 36 L70 28 L54 38', 2).p('M26 66 L22 88 H34 L40 70 L48 88 H60 L58 66', 2).p('M34 48 h14 v9 h-14 Z', 5).p('M62 60 Q84 66 80 82 T98 92', 1).stars((84, 12), (10, 20), (90, 54), (6, 84))
@lib('f_moon', 'first moon landing')
def _(a):
    a.p('M32 26 H60 L68 38 L60 50 H32 L24 38 Z', 4).p('M26 52 H66 V64 H26 Z', 4).p('M28 64 L10 84 M64 64 L82 84 M36 64 L30 84 M56 64 L62 84 M4 84 H16 M76 84 H88', 3).p('M40 64 L36 72 H56 L52 64', 2).p('M38 34 l6 4 l-6 4 Z M50 32 h6 v6 h-6 Z', 5).p('M88 84 V46 H98 V54 H88', 5).p('M2 88 Q30 84 98 88', 0).e(26, 93, 6, 1.6, 1, .7).e(66, 94, 8, 2, 1, .7).c(84, 14, 9, -4).p('M46 26 V16 M40 14 Q46 20 52 14', 3)
@lib('f_reusable', 'first reusable spacecraft')
def _(a):
    a.p('M44 10 Q50 0 56 10 L60 30 L62 72 H38 L40 30 Z', 4).p('M40 40 L14 74 V80 L38 76 M60 40 L86 74 V80 L62 76', 2).p('M42 72 V84 L38 90 H46 L50 84 L54 90 H62 L58 84 V72', 3).p('M46 16 H54 V20 H46 Z M44 34 V64 M56 34 V64', 5, .8).p('M44 94 v5 M50 92 v8 M56 94 v5', 2, .7)
@lib('f_black_hole', 'first image of a black hole')
def _(a):
    a.c(50, 48, 14, 3).c(50, 48, 27, 2).p('M24 54 A27 27 0 0 0 76 54 L70 53 A20 20 0 0 1 30 53 Z', 5)
    for r, o in ((31, .6), (35, .4)): a.c(50, 48, r, 0, o)
    a.p('M8 8 H92 V88 H8 Z', -4, .7).p('M34 60 q8 8 16 7 t16 -7', 6, .7)
@lib('f_gravwave', 'first detection of gravitational waves')
def _(a):
    a.c(40, 34, 6, 5).c(58, 34, 6, 5).p('M34 44 Q30 60 12 58 M64 24 Q72 10 88 14 M28 34 A22 14 0 0 1 60 20 M70 34 A22 14 0 0 1 38 48', 3, .8).p('M4 82 q3 -4 6 0 t6 0 t6 0 q3 -8 6 0 t6 0 q3 -12 5 0 t5 0 q2 -20 4 0 t4 0 q2 -24 3.4 0 t3 0 q2 -6 4 0 t4 0 H96', 5)
@lib('f_genome', 'first complete human genome', 'first synthetic bacterial cell')
def _(a):
    a.p('M20 6 C60 22 60 38 40 50 S20 78 60 94 M60 6 C20 22 20 38 40 50 S60 78 20 94', 3).p('M28 11 H52 M30 26 H51 M33 38 H47 M33 62 H48 M29 74 H51 M28 88 H53', 1, .8)
    for i in range(6): y = 14 + i * 13; a.p(f'M70 {y} h{10+(i*7)%16} M70 {y+5} h{16-(i*5)%10}', 4, .8)
@lib('f_crispr_crop', 'first crispr-edited crop')
def _(a):
    a.p('M36 94 V30 M36 74 Q14 72 12 52 Q32 54 36 74 M36 60 Q56 58 60 38 Q40 40 36 60 M36 30 q-9 -6 -4 -18 q9 6 4 18 M36 36 q-10 -1 -10 -11 M36 36 q10 -1 10 -11', 2).p('M66 90 L88 50 M90 88 L70 50', 5).c(64, 93, 5, 5).c(92, 91, 5, 5).p('M74 40 q8 -4 6 -12 t6 -12 M86 44 q-8 -6 -4 -13 t-4 -14 M76 36 h8 M78 26 h7 M78 18 h8', 4, .8)
@lib('f_clone', 'first cloned mammal')
def _(a):
    def sh(x, y, z): a.p(f'M{x} {y+16} q-7 -4 -3 -11 q-1 -9 9 -8 q5 -7 12 -2 q9 -3 11 5 q8 4 3 12 q-2 7 -11 6 q-7 5 -12 0 q-7 3 -9 -2 Z', z).p(f'M{x+28} {y+4} q10 -4 13 4 q0 7 -8 8 q-7 -1 -7 -8 M{x+30} {y+3} l-3 -5 M{x+6} {y+18} v10 M{x+12} {y+19} v10 M{x+21} {y+19} v10 M{x+27} {y+17} v10', z).dot(x + 36, y + 7, 1, z + 1)
    sh(8, 12, 0); sh(44, 54, 4); a.p('M18 52 Q18 72 34 74 M29 69 L35 74 L30 79', 5)
@lib('f_vaccine', 'first mrna vaccine')
def _(a): a.p('M10 90 L26 74 M22 62 L38 78 L74 42 L58 26 Z M66 18 L82 34 M74 26 L90 10 M84 4 L96 16', 3).p('M36 56 l5 5 M44 48 l5 5 M52 40 l5 5', 5).p('M6 24 q5 -8 10 0 t10 0 t10 0 M9 20 v8 M16 24 v6 M22 20 v7 M29 24 v6', 5).p('M66 66 H88 V90 H66 Z M69 60 H85 V66 M66 76 H88', 2)
@lib('f_chain_reaction', 'first controlled nuclear chain reaction')
def _(a):
    a.c(10, 50, 4, 4).p('M14 50 H24', 3)
    for x, y, r in ((32, 50, 8), (58, 26, 7), (58, 74, 7), (86, 12, 5.4), (86, 38, 5.4), (86, 62, 5.4), (86, 88, 5.4)): a.c(x, y, r, 3).p(f'M{x} {y-r} V{y+r}', 4, .6)
    a.p('M39 45 L52 31 M39 55 L52 69 M64 22 L81 14 M64 30 L81 36 M64 70 L81 64 M64 78 L81 86', 2)
@lib('f_satellite', 'first artificial satellite')
def _(a): a.c(38, 40, 20).p('M22 30 Q40 38 57 34', 3, .8).p('M52 54 L92 84 M50 57 L78 96 M56 48 L98 66 M54 52 L98 76', 2).p('M8 18 q6 -8 14 -8 M2 14 q8 -12 20 -12', 3, .7).c(38, 40, 3, 4)
@lib('f_probe', 'first interplanetary probe', 'first landing on venus')
def _(a): a.c(50, 40, 15, 3).e(50, 16, 24, 8, 4).p('M50 24 V30 M50 16 V8', 5).p('M35 42 H6 V54 H35 M65 42 H94 V54 H65 M16 42 V54 M26 42 V54 M74 42 V54 M84 42 V54', 1).p('M44 54 L38 70 H62 L56 54', 2).p('M42 40 h16 M50 32 v16', 4, .7).p('M16 96 A40 26 0 0 1 84 96', -3)
@lib('f_mars_landing', 'first mars landing', 'first landing on titan')
def _(a): a.p('M14 26 Q50 -8 86 26 Z', 3).p('M14 26 L42 58 M38 26 L47 58 M62 26 L53 58 M86 26 L58 58', 1).p('M38 58 H62 L68 72 H32 Z', 5).p('M36 72 L28 86 M64 72 L72 86 M22 86 H34 M66 86 H78', 4).p('M2 92 Q30 86 60 92 T98 90', 0).p('M34 12 V26 M50 8 V26 M66 12 V26', 4, .6)
@lib('f_comet_landing', 'first comet landing', 'first landing on a comet')
def _(a): a.p('M4 78 Q10 56 34 58 Q44 48 60 56 Q86 54 94 74 Q92 94 60 94 Q18 98 4 78 Z').e(26, 78, 7, 4, 3, .7).e(70, 78, 9, 5, 3, .7).box(40, 28, 20, 16, 8, z=5).p('M42 44 L32 56 M58 44 L66 56 M50 44 V54', 4).p('M14 14 L30 30 M28 8 L42 24 M4 28 L20 42', 1, .6)
@lib('f_sample_return', 'first asteroid sample return')
def _(a): a.p('M6 84 L14 62 L36 56 L58 64 L64 82 L46 94 H18 Z').c(26, 74, 4, 3, .7).c(44, 80, 5, 3, .7).box(54, 14, 18, 16, 8, z=5).p('M54 22 H32 V32 H54 M80 18 H98 V28 H80', 4).p('M60 30 L48 54 M44 54 H52 V60 H44 Z', 6).p('M66 36 Q90 50 80 76 M74 70 L79 78 L87 72', 3, .8)
@lib('f_neutrino_osc', 'first detection of neutrino oscillation')
def _(a): a.p('M4 50 q12 -40 24 0 t24 0 t24 0 t20 -8', 4).p('M4 50 q12 40 24 0 t24 0 t24 0 t20 8', 2, .7).c(16, 24, 7, 5).c(40, 78, 7, 5).c(64, 24, 7, 5).p('M13 21 L16 28 L19 21 M37 75 L40 82 L43 75 M61 21 L64 28 L67 21', 6).p('M4 50 H96', 0, .5)
@lib('f_higgs', 'first observation of higgs boson')
def _(a):
    a.c(50, 50, 42).c(50, 50, 28, 1, .7).c(50, 50, 14, 2, .7).c(50, 50, 4, 6)
    for d, r in ((20, 42), (75, 34), (130, 42), (170, 26), (215, 42), (250, 30), (300, 42), (340, 24)): t = math.radians(d); a.p(f'M50 50 Q{f(50+r*.5*math.cos(t+.4))} {f(50+r*.5*math.sin(t+.4))} {f(50+r*math.cos(t))} {f(50+r*math.sin(t))}', 5)
    a.p('M50 50 L96 14 M50 50 L6 90', 4, .8)
@lib('f_bec', 'first observation of bose-einstein condensate')
def _(a): a.pg((4, 70), (34, 52), (96, 60), (66, 82), z=0).p('M4 70 L34 52 M20 61 L82 71 M35 76 L66 56', 1, .5).p('M30 68 Q44 66 47 14 Q50 4 53 14 Q56 66 72 68 Q50 76 30 68 Z', 4).p('M38 62 Q50 68 63 62 M43 48 Q50 53 57 48 M46 30 Q50 33 54 30', 5, .7)
@lib('f_laser', 'first laser', 'laser', 'maser')
def _(a): a.hcyl(14, 40, 14, 46, 5).p('M22 52 q3 -26 6 -24 t6 24 t6 -24 t6 24 t6 -24', 4, .9).p('M64 40 H98', 6).p('M88 30 L98 40 L88 50 M94 26 l4 -5 M94 54 l4 5', 3, .7).p('M20 54 V72 H54 V54 M10 72 H64 V80 H10 Z', 1)
@lib('f_transistor', 'first transistor')
def _(a): a.p('M20 70 H80 V80 H20 Z', 0).p('M36 70 L42 60 H58 L64 70', 2).p('M40 24 H60 L50 58 Z', 4).p('M50 24 V10 M44 10 q3 -4 6 0 t6 0 M40 24 L18 16 V6 M60 24 L82 16 V6 M50 80 V94', 3).p('M30 80 V90 H70 V80', -2, .7)
@lib('f_microprocessor', 'first microprocessor', 'first integrated circuit')
def _(a):
    a.p('M8 44 L22 34 H94 L80 44 Z', 3).p('M8 44 V54 H80 V44 M80 54 L94 44 V34', 1)
    for i in range(7): x = 14 + i * 10; a.p(f'M{x} 54 V66 L{x-2} 74 M{x+4} 54 V66 L{x+2} 74', 4)
    a.p('M36 36.6 H64 L58 41 H30 Z', 5).c(18, 41, 1.6, 5)
@lib('f_browser', 'first web browser', 'first website')
def _(a): a.p('M6 12 H94 V84 H6 Z M6 26 H94').c(13, 19, 2, 3).c(20, 19, 2, 3).p('M28 15 H86 V23 H28 Z', 3).c(32, 54, 17, 4).e(32, 54, 7, 17, 5, .8).p('M15 54 H49 M18 45 H46 M18 63 H46', 5, .7).p('M58 38 H84 M58 46 H80 M58 62 H84 M58 70 H74', 3, .8).p('M58 54 H76', 4).p('M74 56 L84 78 L78 77 L74 84 Z', 7)
@lib('f_email', 'first email')
def _(a): a.p('M6 24 H94 V80 H6 Z').p('M6 24 L50 56 L94 24 M6 80 L38 47 M94 80 L62 47', 3).c(50, 40, 6, 6).p('M56 34 V42 Q56 47 61 46 Q66 44 65 38 Q62 26 50 26 Q37 28 37 40 Q38 53 52 53', 6)
@lib('f_cellcall', 'first mobile phone call')
def _(a):
    a.p('M34 30 H62 V94 H34 Z').p('M54 30 V6 H59 V30', 2).p('M39 36 H57 V44 H39 Z', 4)
    for j in range(4):
        for i in range(3): a.r(40 + i * 6, 52 + j * 8, 4, 4.6, 4)
    a.p('M66 12 Q74 20 66 30 M74 6 Q88 20 74 38 M82 0 Q100 20 82 46', 1, .7)
@lib('f_smartphone', 'first commercial smartphone')
def _(a):
    a.p('M28 8 Q28 4 32 4 H68 Q72 4 72 8 V92 Q72 96 68 96 H32 Q28 96 28 92 Z').p('M33 14 H67 V82 H33 Z', 2).c(50, 89, 3, 3).p('M45 9 H55', 3)
    for j in range(4):
        for i in range(3): a.p(f'M{37+i*10} {20+j*13} h7 v8 h-7 Z', 4)
    a.p('M76 60 Q70 54 66 62 L78 90 M80 58 Q86 60 86 70', 6)
@lib('f_quantum', 'first quantum supremacy claim')
def _(a):
    for y, w in ((12, 30), (30, 24), (48, 18), (64, 13)): a.e(50, y, w, w * .24, 3).p(f'M{50-w} {y} V{y+4} A{w} {f(w*.24)} 0 0 0 {50+w} {y+4} V{y}', 2)
    a.p('M28 18 V29 M40 20 V32 M60 20 V32 M72 18 V29 M34 36 V47 M50 38 V52 M66 36 V47 M40 53 V63 M60 53 V63', 1).p('M42 76 H58 V90 H42 Z M46 68 V76 M54 68 V76', 5).p('M46 80 h8 v6 h-8 Z', 6)
@lib('f_chatbot', 'first ai chatbot')
def _(a): a.p('M8 12 H66 V48 H34 L22 60 V48 H8 Z', 2).p('M40 58 H92 V84 H84 V96 L72 84 H40 Z', 4).c(26, 30, 3, 3).c(37, 30, 3, 3).c(48, 30, 3, 3).p('M50 66 L56 71 L50 76 M60 77 H74', 6)
@lib('f_perceptron', 'first neural network perceptron')
def _(a):
    for y in (16, 38, 62, 84): a.c(14, y, 6, 3).p(f'M20 {y} L48 50', 2)
    a.c(58, 50, 12, 4).p('M53 45 H62 L56 50 L62 55 H53', 5).p('M70 50 H78', 3).p('M78 38 H94 V62 H78 Z M80 58 H86 V43 H92', 5)
@lib('d_double_slit', 'double-slit experiment')
def _(a):
    a.c(10, 50, 4, 3).p('M34 8 L40 5 V34 L34 37 Z M34 43 L40 40 V54 L34 57 Z M34 63 L40 60 V92 L34 95 Z', 3)
    for r in (10, 18, 26): a.p(f'M{10+r*.7:.1f} {50-r*.7:.1f} A{r} {r} 0 0 1 {10+r*.7:.1f} {50+r*.7:.1f}', 1, .6)
    for r in (14, 26, 38): a.p(f'M40 {38-r} A{r} {r} 0 0 1 40 {38+r} M40 {60-r} A{r} {r} 0 0 1 40 {60+r}', 1, .5)
    a.p('M84 8 L94 4 V92 L84 96 Z', 2)
    for y, h in ((20, 3), (34, 5), (50, 8), (66, 5), (80, 3)): a.p(f'M85 {y} L93 {y-3} V{y-3+h} L85 {y+h} Z', 4)
@lib('d_p_np', 'p vs np')
def _(a): a.e(50, 50, 44, 34).e(36, 54, 20, 18, 3).p('M30 64 V44 H38 Q44 46 38 54 H30', 5).p('M62 38 V22 L72 38 V22 M78 38 V22 H84 Q90 24 84 31 H78', 4).p('M66 56 q0 -8 7 -8 q8 1 6 8 q-1 4 -6 6 v5 M73 72 v1', 5)
@lib('d_tsp', 'traveling salesman problem', 'hamiltonian path')
def _(a):
    q = [(14, 30), (34, 12), (60, 22), (88, 16), (80, 44), (90, 74), (62, 88), (44, 66), (20, 84), (28, 54)]; a.pg(*q, z=2)
    for i, (x, y) in enumerate(q): a.c(x, y, 4.6 if i else 7, 4)
    a.p('M34 12 L28 54 L62 88 M60 22 L44 66 L80 44', 0, .4)
@lib('d_konigsberg', 'seven bridges of königsberg', 'seven bridges of konigsberg')
def _(a):
    a.p('M2 28 Q30 22 50 34 T98 24 M2 78 Q30 84 52 72 T98 80').e(40, 53, 17, 9, 2).p('M66 52 Q76 42 98 46 V60 Q76 64 66 52 Z', 2)
    for x, y, h in ((30, 28, 17), (46, 32, 14), (28, 60, 20), (44, 61, 15), (80, 27, 18), (80, 60, 17)): a.p(f'M{x} {y} v{h} M{x+6} {y} v{h}', 5)
    a.p('M56 50 H67 M56 56 H67', 5)
@lib('d_babel', 'tower of babel')
def _(a):
    for i, (y, w) in enumerate(((78, 42), (62, 34), (46, 26), (31, 18))): a.p(f'M{50-w} {y+14} L{50-w+4} {y} H{50+w-4} L{50+w} {y+14} Z', i * 2).p(' '.join(f'M{f(50-w+8+k*(2*w-16)/5)} {y+14} v-6 q2 -4 4 0 v6' for k in range(6)), i * 2 + 1, .8)
    a.p('M36 31 L40 20 L48 24 L52 14 L62 31', 8).p('M4 20 q6 -8 14 -4 q8 -6 14 2 M70 10 q6 -7 13 -3 q8 -4 13 3', -3, .6)
@lib('d_tea', 'tea bag')
def _(a): a.p('M30 40 L38 30 H62 L70 40 V88 H30 Z').p('M38 30 V40 H62 V30', 2, .7).p('M50 30 Q42 14 60 8', 3).p('M58 2 H78 V16 H58 Z', 4)
@lib('d_shopping_cart', 'shopping cart')
def _(a): a.p('M4 12 H16 L32 66 H84 L94 26 H20', 2).p('M24 40 H90 M28 53 H87 M38 26 L44 66 M54 26 L56 66 M70 26 L68 66 M84 26 L78 66', 1, .8).c(40, 84, 7, 4).c(76, 84, 7, 4).p('M32 66 L30 76 H84', 3)
@lib('d_seedship', 'seed ship', 'embryo space colony', 'world ship', 'generation ark')
def _(a):
    a.hcyl(16, 50, 20, 56, 7).p('M78 32 Q94 38 96 50 Q94 62 78 68', 1).p('M30 31 V69 M46 30 V70 M62 30 V70', 3, .7).p('M38 60 V46 M38 52 q-7 -1 -6 -8 q7 1 6 8 M38 48 q7 -1 6 -8 q-7 1 -6 8 M54 60 V46 M54 52 q-7 -1 -6 -8 q7 1 6 8 M54 48 q7 -1 6 -8 q-7 1 -6 8', 5).p('M12 40 L2 36 M12 50 H0 M12 60 L2 64', 2).stars((20, 12), (70, 10), (90, 18), (40, 90), (80, 86))
@lib('d_station_ring', 'rotating space station', 'artificial-gravity habitat')
def _(a): a.e(50, 50, 44, 18, 2, 1, -16).e(50, 50, 36, 12.5, 3, 1, -16).c(50, 50, 7, 5).p('M44 46 L18 38 M56 54 L84 62 M48 44 L42 34 M52 56 L60 65', 4).p('M50 43 V18 M50 57 V84 M44 18 H56 M42 84 H58', 1).stars((12, 14), (88, 16), (14, 86), (90, 88))
@lib('d_trade_fleet', 'spice trade', 'columbus exchange', 'silk road opening', 'silk road spice routes')
def _(a): a.p('M10 44 L16 86 H42 L48 44 Q29 36 10 44 Z', 3).p('M10 44 Q29 24 48 44', 4).p('M54 60 L58 90 H80 L86 60 Q70 54 54 60 Z', 5).p('M54 60 Q70 42 86 60', 6).p('M14 58 Q29 64 45 58 M57 72 Q70 77 83 72', 5, .7).p('M62 34 a7 7 0 1 0 0.1 0 M62 37 v8 M58.5 41 h7 M80 20 q-8 4 -2 14 q8 -4 2 -14 M80 22 v14', 1)
