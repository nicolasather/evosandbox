"""Công trình, đường, nước, tàu thuyền, ruộng, chợ, chữ viết, y học, nhạc, thiên văn."""
import math
from dsl import lib, f

@lib('tablet', 'tablet', 'slip', 'obligation', 'cuneiform tablet', 'exercise tablet')
def _(a):
    a.p('M26 12 Q24 8 30 8 H68 Q74 8 74 14 L76 82 Q76 88 70 88 H32 Q26 88 26 82 Z').p('M74 14 L82 18 L84 80 Q84 86 76 86', -2)
    for j in range(6):
        y = 20 + j * 11
        for i in range(5 - (j % 3 == 2)): x = 33 + i * 8; a.p(f'M{x} {y} l5 1.6 l-5 1.8 Z', 4) if (i + j) % 3 else a.p(f'M{x} {y-2} l3.4 0 l-1.7 6 Z', 4)
        a.ln((30, y + 6), (71, y + 6), z=2, o=.5)

@lib('ledger', 'ledger', 'register', 'registry', 'roster', 'record', 'catalogue', 'archive', 'allocation', 'recipe', 'numerals', 'receipt')
def _(a):  # sổ mở
    a.p('M50 24 Q34 14 8 20 V80 Q34 74 50 84 Q66 74 92 80 V20 Q66 14 50 24 Z').p('M50 24 V84', 3).p('M8 80 V86 Q34 80 50 90 Q66 80 92 86 V80', -2)
    for y in range(30, 74, 8): a.p(f'M15 {y-2} Q30 {y-5} 43 {y+1}', 3, .7).p(f'M57 {y+1} Q70 {y-5} 74 {y-3}', 3, .7).p(f'M79 {y-3} L86 {y-2}', 3, .8)

@lib('table', 'position table', 'table', 'fraction table', 'multiplication table', 'sine table', 'almanac', 'planetary almanac')
def _(a):
    a.p('M14 10 H86 V90 H14 Z').p('M14 24 H86', 3)
    for i in range(1, 4): a.ln((14 + i * 18, 24), (14 + i * 18, 90), z=2, o=.7)
    for j in range(5): a.ln((14, 37 + j * 13.2), (86, 37 + j * 13.2), z=2, o=.7)
    for j in range(5):
        for i in range(4): x, y = 23 + i * 18, 31 + j * 13.2; k = (i * 3 + j) % 4; a.p({0: f'M{x} {f(y-3)} v6', 1: f'M{x-2} {f(y-3)} v6 M{x+2} {f(y-3)} v6', 2: f'M{x-3} {f(y-2)} h6 M{x-3} {f(y+2)} h6', 3: f'M{x-3} {f(y+2)} l3 -5 l3 5 Z'}[k], 4)
    a.p('M34 17 H66', 4)

@lib('inscription', 'inscription', 'rock inscription', 'alphabet inscription', 'law inscription', 'notice', 'stele', 'stela', 'inscribed monument', 'basalt monument')
def _(a):
    a.p('M22 90 V30 Q22 8 48 8 Q74 8 74 30 V90 Z').p('M74 30 L82 34 V90 H74', -2).p('M14 90 H90 V96 H14 Z', 2).c(48, 24, 7, 3).p('M48 17 V31 M41 24 H55', 3, .6)
    for j, y in enumerate((40, 50, 60, 70, 80)): a.p(f'M30 {y} h4 M37 {y-3} v6 M41 {y} l4 -3 v6 Z M49 {y-3} h5 M51.5 {y-3} v6 M58 {y} a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0' if j % 2 else f'M30 {y-3} v6 h4 M38 {y+3} l3 -6 l3 6 M49 {y} h5 M58 {y-3} l5 6 M63 {y-3} l-5 6', 4, .9)

@lib('scroll', 'scroll', 'decree', 'papyrus', 'papyrus scroll case')
def _(a):
    a.p('M22 20 H78 V80 H22 Z').p('M16 14 H84 Q90 14 90 20 Q90 26 84 26 H16 Q10 26 10 20 Q10 14 16 14 Z', 4).p('M16 76 H84 Q90 76 90 82 Q90 88 84 88 H16 Q10 88 10 82 Q10 76 16 76 Z', 4)
    for y in range(34, 72, 8): a.ln((30, y), (70 - (y % 3) * 5, y), z=2, o=.7)
    a.c(66, 66, 5, 5)

@lib('contract', 'contract', 'merchant partnership contract', 'land lease contract')
def _(a):
    a.p('M20 8 H68 L80 20 V92 H20 Z M68 8 V20 H80')
    for y in (26, 34, 42, 50): a.ln((30, y), (70, y), z=2, o=.65)
    a.p('M28 74 q4 -10 8 0 q3 6 7 -4 q3 4 9 0', 4).c(66, 72, 8, 5).p('M61 79 L58 92 L66 86 L73 92 L71 79', 4).p('M62 72 l3 3 l5 -6', 6)

@lib('codex', 'manuscript volume', 'codex book', 'book', 'volume', 'bound codex book')
def _(a):
    a.p('M20 16 L66 8 L82 16 V84 L36 94 L20 84 Z').p('M20 16 L36 24 V94 M36 24 L82 16', 2).p('M24 80 V22 M28 82 V25 M32 88 V26', 1, .6).p('M44 32 L74 26 V76 L44 82 Z', 4, .8).p('M59 40 L66 52 L59 66 L52 54 Z', 5).p('M82 30 H88 V38 H82 M82 64 H88 V72 H82', 3)

@lib('page', 'manuscript page', 'vellum manuscript page', 'letter', 'credit letter', 'chapters diagram')
def _(a):
    a.p('M20 10 Q50 6 80 12 Q76 50 82 88 Q50 94 18 88 Q24 50 20 10 Z').r(28, 18, 16, 18, 4).p('M31 34 L36 21 L41 34 M33 29.5 H39', 5)
    for y in (22, 29): a.ln((48, y), (72, y), z=2, o=.7)
    for y in range(44, 82, 7): a.ln((28, y), (73, y), z=2, o=.7)
    a.p('M24 14 q-3 20 0 36 t-1 34', 3, .6)

@lib('quipu', 'quipu knot record', 'quipu', 'surveying rope', 'distance log')
def _(a):
    a.p('M6 20 Q50 8 94 20')
    for i in range(8):
        x = 14 + i * 10.4; L = 50 + (i * 37 % 26); y0 = 16.5 + abs(3.5 - i) * .7; a.p(f'M{f(x)} {f(y0)} q2 {L/3:.0f} 0 {L*.66:.0f} t0 {L/3:.0f}', 2)
        for k in range(2 + i % 3): a.c(x + (k % 2), y0 + 14 + k * 11 + i % 2 * 4, 2.2, 4)

@lib('proof', 'geometry diagram', 'lever proof', 'root algorithm', 'nine chapters diagram', 'astronomical trigonometry', 'algorithm', 'trigonometry', 'proof')
def _(a):
    a.p('M20 74 H80 L20 22 Z').r(20, 66, 8, 8, 3).c(41, 53, 0.1, 3).p('M66 74 A14 14 0 0 1 69 64', 4).p('M20 22 L46 74 M20 74 L48 46', 2, .7).p('M10 22 V74 M7 22 H13 M7 74 H13 M20 84 H80 M20 81 V87 M80 81 V87', 1, .7).c(20, 22, 2, 5).c(80, 74, 2, 5).c(48, 46, 2, 5)

@lib('abacus', 'abacus', 'abacus board', 'counting board', 'account abacus')
def _(a):
    a.p('M8 16 H92 V84 H8 Z M14 22 H86 V78 H14 Z').p('M14 40 H86', 3)
    for i in range(6):
        x = 21 + i * 11.6; a.ln((x, 22), (x, 78), z=1, o=.7).e(x, 28 + (i % 2) * 7, 4.4, 2.8, 5)
        for k in range(4): a.e(x, 73 - k * 5.8 - (6 if k >= (i * 2) % 5 else 0), 4.4, 2.6, 5)

@lib('course_board', 'plotting board', 'course plotting board', 'star chart', 'shadow chart', 'map', 'chart', 'currents chart')
def _(a):
    a.p('M8 22 L36 12 L64 22 L92 12 V78 L64 88 L36 78 L8 88 Z').p('M36 12 V78 M64 22 V88', 2, .8).p('M14 40 Q22 30 30 38 Q34 50 24 54 Q14 52 14 40 Z M72 54 Q82 46 88 54 Q86 66 76 68 Z', 3, .8).p('M28 62 L40 48 M44 44 L54 40 M58 40 L70 34', 4).p('M68 28 L74 34 M74 28 L68 34', 5).c(26, 65, 2.6, 5)

@lib('stick_chart', 'wave chart', 'stick wave chart', 'swell reading', 'ocean swell reading')
def _(a):
    a.p('M12 20 L88 20 M12 80 L88 80 M18 12 L18 88 M82 12 L82 88 M18 20 L82 80 M82 20 L18 80').p('M18 50 Q50 24 82 50 M18 50 Q50 76 82 50 M36 14 Q50 50 36 86 M64 14 Q50 50 64 86', 2, .8)
    for x, y in ((50, 50), (34, 38), (66, 62), (30, 66), (68, 34)): a.p(f'M{x-3} {y} q3 -5 6 0 q-3 4 -6 0 Z', 5)

@lib('calendar_circle', 'calendar', 'wind calendar', 'ritual calendar', 'intercalation table', 'calendar tablet')
def _(a):
    a.c(50, 50, 40).c(50, 50, 28, 2).c(50, 50, 13, 3)
    for d in range(0, 360, 30): t = math.radians(d); a.ln((50 + 28 * math.cos(t), 50 + 28 * math.sin(t)), (50 + 40 * math.cos(t), 50 + 40 * math.sin(t)), z=2, o=.8)
    for i, d in enumerate(range(15, 375, 30)): t = math.radians(d); x, y = 50 + 34 * math.cos(t), 50 + 34 * math.sin(t); a.c(x, y, 2.4, 4) if i % 2 else a.p(f'M{f(x)} {f(y-3)} a3 3 0 1 0 0.1 6 a4 4 0 0 1 0 -6', 4)
    for d in range(0, 360, 45): t = math.radians(d); a.ln((50 + 16 * math.cos(t), 50 + 16 * math.sin(t)), (50 + 24 * math.cos(t), 50 + 24 * math.sin(t)), z=3, o=.8)

@lib('stone_circle', 'calendar circle', 'solar calendar circle', 'stone circle')
def _(a):
    for d in (200, 230, 260, 290, 320, 340): t = math.radians(d); x, y = 50 + 36 * math.cos(t), 56 + 14 * math.sin(t); a.p(f'M{f(x-3.5)} {f(y)} V{f(y-17)} L{f(x)} {f(y-19)} L{f(x+3.5)} {f(y-17)} V{f(y)} Z', 0)
    for d in (170, 135, 100, 62, 30, 5): t = math.radians(d); x, y = 50 + 36 * math.cos(t), 56 + 14 * math.sin(t); a.p(f'M{f(x-5)} {f(y+10)} V{f(y-15)} L{f(x-1)} {f(y-19)} L{f(x+5)} {f(y-16)} V{f(y+10)} Z', 5)
    a.c(50, 20, 6, -3, .8).p('M50 10 V6 M40 20 H36 M60 20 H64 M43 13 L40 10 M57 13 L60 10', -3, .7).p('M6 84 Q50 92 94 84', -4, .5)

@lib('marker_stone', 'marker', 'milestone', 'boundary marker', 'route marker', 'oath stone', 'furrow marker', 'stone boundary', 'dispute record')
def _(a):
    a.p('M32 84 V34 Q32 16 50 16 Q68 16 68 34 V84 Z').p('M68 34 L76 38 V80 L68 84', -2).p('M40 34 H60 M42 42 H58', 3, .8).p('M50 52 V70 M44 64 L50 71 L56 64', 4).p('M8 84 Q20 78 32 84 M68 84 Q82 76 94 84', 1).p('M22 84 l-3 -7 M25 84 l1 -8 M78 82 l-2 -8 M82 81 l3 -7', 3, .7)

@lib('anchor_stone', 'anchor stone', 'seagoing anchor stone')
def _(a):
    a.p('M32 40 Q50 26 68 40 L80 80 Q50 94 20 80 Z').c(50, 44, 5.6, 4).c(32, 74, 4, 4).c(68, 74, 4, 4).p('M50 42 Q44 22 56 14 T50 2', 5).p('M50 48 q3 5 -1 8', 5).waves(12, 6, 40, 1).waves(18, 62, 94, 1)

@lib('gnomon', 'shadow marker', 'solar marker', 'sundial', 'calibrated sundial', 'observation pillar', 'gnomon')
def _(a):
    a.e(50, 68, 40, 16).p('M10 68 V74 A40 16 0 0 0 90 74 V68', -1).p('M48 68 L54 22 L70 68 Z', 5).p('M50 68 L22 60', 4)
    for d in range(0, 190, 22): t = math.radians(d); a.ln((50 + 30 * math.cos(t), 68 + 12 * math.sin(t)), (50 + 37 * math.cos(t), 68 + 14.6 * math.sin(t)), z=3, o=.9)
    a.c(84, 16, 7, -3).p('M84 4 V0 M72 16 H68 M76 8 L73 5 M92 24 L95 27 M76 24 L73 27', -3, .7)

@lib('obelisk', 'obelisk', 'monumental obelisk')
def _(a):
    a.p('M40 84 L44 18 L50 6 L56 18 L60 84 Z').p('M56 18 L60 20 L66 82 L60 84 M50 6 L60 20', -1).p('M30 84 H72 V92 H30 Z', 2).p('M44 18 H56', 3).p('M47 28 h6 M50 34 v6 M47 46 h6 v5 h-6 Z M47 58 l3 6 l3 -6 M46 72 h8', 4, .8)

@lib('house', 'house', 'residence', 'office', 'bureau', 'governor office')
def _(a):
    a.p('M14 46 V86 H60 V46 L37 24 Z').p('M37 24 L70 16 L92 38 L60 46 M92 38 V76 L60 86', -2).p('M30 86 V62 H44 V86', 3).p('M70 56 L82 53 V65 L70 68 Z', 2).c(37, 44, 4, 3).p('M47 30 L78 21.6 M54 37 L85 29', -1, .5).ground(88)

@lib('stilt_house', 'stilt house', 'lake dwelling', 'crannog')
def _(a):
    a.p('M22 34 L50 10 L78 34 Z').p('M28 34 V60 H72 V34', 1).p('M16 60 H84 V65 H16 Z', 3).p('M22 65 V92 M38 65 V94 M62 65 V94 M78 65 V92', 2).p('M44 60 V42 H56 V60', 4).p('M84 62 L96 92 M80 66 L92 94 M86 70 H92 M89 79 H95', 4, .8).waves(84, 6, 90, 2)

@lib('pit_house', 'pit house', 'underground pit house', 'cliff shelter house', 'rock chamber', 'cave shelter')
def _(a):
    a.p('M4 52 H26 V82 H74 V52 H96').p('M20 52 Q50 14 80 52 Z', 2).p('M50 32 V82 M34 44 V82 M66 44 V82', 1, .6).p('M58 82 L70 52 M63 82 L75 52 M60.6 76 H65.4 M63 70 H67.8 M65.4 64 H70.2', 4).flame(40, 82, 16).p('M46 30 q-4 -6 1 -11', 3, .6)

@lib('courtyard', 'courtyard', 'courtyard house', 'meeting courtyard', 'fountain courtyard', 'caravanserai')
def _(a):
    a.p('M50 14 L92 38 L50 64 L8 38 Z M50 28 L72 40 L50 52 L28 40 Z').p('M8 38 V58 L50 86 L92 58 V38 M50 64 V86', 1).p('M24 60 V50 Q28 45 32 55 V65', 4).p('M66 74 V62 L74 57 V69', 4).e(50, 40, 5, 2.6, 3)

@lib('longhouse', 'longhouse')
def _(a):
    a.p('M8 50 Q10 22 22 18 H78 Q92 26 92 50 Z').p('M12 50 V80 H88 V50', 1).p('M22 18 Q34 30 34 50 M50 18 V50 M78 18 Q66 30 66 50', 2, .5).p('M18 80 V58 H30 V80', 4)
    for x in (38, 48, 58, 68, 78): a.ln((x, 50), (x, 80), z=3, o=.8)
    a.p('M56 18 q-4 -6 1 -12', 3, .6).ground(82)

@lib('hut', 'hut', 'roundhouse', 'daub hut', 'meat hut')
def _(a):
    a.p('M10 50 Q30 26 48 8 H52 Q70 26 90 50 Q50 62 10 50 Z').p('M20 53 V80 Q50 92 80 80 V53', -1).p('M42 86 V64 Q50 54 58 64 V86', 4).p('M50 10 V56 M34 24 Q26 40 22 52 M66 24 Q74 40 78 52', 2, .5).p('M22 64 h14 M24 72 h12 M64 64 h14 M64 72 h12', 2, .6)

@lib('chamber', 'chamber', 'smoke curing chamber', 'spring capture chamber', 'stone chamber', 'hearth alcove', 'water ram chamber', 'passage tomb', 'tomb')
def _(a):
    a.p('M6 86 Q8 26 50 20 Q92 26 94 86 Z').p('M34 86 V54 H66 V86', 4).p('M28 54 H72 V46 H28 Z', 5).p('M40 86 V60 H60 V86', 2, .6).p('M14 66 h12 M12 76 h14 M22 54 l6 -8 M74 66 h12 M74 76 h14 M72 44 l8 6 M40 34 h20 M50 26 v8', 2, .7).p('M8 86 q-3 -7 -5 -3 M92 86 q4 -7 6 -3', 2, .6)

@lib('sarcophagus', 'sarcophagus', 'burial sarcophagus')
def _(a):
    a.p('M8 54 H70 V82 H8 Z M70 54 L92 38 V66 L70 82').p('M4 54 L28 34 H96 L74 54 Z', 3).p('M20 50 L36 38 H82 L70 50 Z', 4, .6).p('M16 62 h8 v12 h-8 Z M30 62 h8 v12 h-8 Z M44 62 h8 v12 h-8 Z M58 62 h8 v12 h-8 Z', 4, .8).ground(86)

@lib('temple', 'temple', 'greek temple', 'lintel temple', 'sanctuary', 'magistrate court', 'court', 'hypostyle hall')
def _(a):
    a.p('M10 34 L50 10 L90 34 Z').p('M12 34 H88 V40 H12 Z', 1).p('M8 82 H92 V88 H8 Z M14 76 H86 V82 H14 Z', 2)
    for x in (18, 34, 58, 74): a.p(f'M{x} 40 V76 H{x+8} V40', 4).ln((x + 4, 42), (x + 4, 76), z=5, o=.6)
    a.p('M44 76 V52 H56 V76', -3, .9).c(50, 26, 4, 3)

@lib('cliff_temple', 'cliff temple', 'rock cut cliff temple')
def _(a):
    a.p('M4 92 L10 24 L30 8 L70 12 L90 6 L96 92 Z').p('M24 84 V34 H76 V84 Z', 3).p('M24 34 L50 20 L76 34', 4)
    for x in (30, 42, 54, 66): a.p(f'M{x-2} 40 V78 H{x+4} V40 Z', 5)
    a.p('M14 40 l4 8 M12 60 l5 6 M84 30 l5 9 M86 56 l-5 8 M20 16 l8 6', 2, .7).p('M18 84 H82 V92', 4)

@lib('pyramid', 'pyramid', 'egyptian pyramid', 'step pyramid', 'stone pyramid')
def _(a):
    a.p('M50 10 L8 82 L58 92 Z').p('M50 10 L94 72 L58 92', -2)
    for t in (.3, .5, .7, .86): a.ln((50 - 42 * t, 10 + 72 * t), (50 + 8 * t, 10 + 82 * t), z=2, o=.7).ln((50 + 8 * t, 10 + 82 * t), (50 + 44 * t, 10 + 62 * t), z=-1, o=.6)
    a.c(84, 18, 6, -4, .7)

@lib('tower', 'tower', 'watchtower', 'defensive tower', 'guard tower')
def _(a):
    a.p('M30 88 L34 34 H62 L66 88 Z').p('M28 34 V18 H36 V24 H44 V18 H52 V24 H60 V18 H68 V34 Z', 3).p('M62 34 L72 30 L78 84 L66 88 M68 18 L76 15 V30 L68 34', -2).p('M44 88 V72 Q48 66 52 72 V88', 4).p('M46 44 h4 v9 h-4 Z', 4).p('M34 62 h8 M56 60 h7 M36 52 h6 M54 78 h8', 3, .6).ground(90)

@lib('lighthouse', 'lighthouse', 'lighthouse tower', 'beacon', 'signal beacon', 'approach beacon', 'lighthouse beacon')
def _(a):
    a.p('M36 86 L42 36 H58 L64 86 Z').p('M38 36 H62 V32 H38 Z', 3).p('M43 32 V18 H57 V32 M41 18 L50 8 L59 18 Z', 2).p('M40.4 50 L60 54 M38.6 66 L62 70', 3).c(50, 25, 3, 5).p('M60 22 L92 12 M60 26 L94 28 M40 22 L8 12 M40 26 L6 28', 1, .7).p('M20 88 Q34 80 50 86 T82 86', 4).waves(92, 6, 94, 1)

@lib('wall', 'wall', 'boundary wall', 'mud wall', 'plaster wall', 'orthostatic wall', 'wall plaster', 'plaster finish', 'wall insulation')
def _(a):
    a.p('M6 38 H74 V82 H6 Z').p('M6 38 L22 26 H90 L74 38 M90 26 V70 L74 82', -2)
    for j in range(3): a.ln((6, 49 + j * 11), (74, 49 + j * 11), z=2, o=.85)
    for j in range(4):
        for i in range(4): x = 6 + 17 * (i + (.5 if j % 2 else 1)); a.ln((x, 38 + j * 11), (x, 49 + j * 11), z=2, o=.85) if x < 74 else None
    a.ln((82, 32), (82, 76), z=-1, o=.6).ground(84)

@lib('stone_masonry', 'stone masonry', 'cyclopean stone masonry', 'masonry')
def _(a):
    a.p('M8 84 V22 H92 V84 Z').p('M8 48 L26 44 L40 50 L64 42 L92 48 M26 44 L30 22 M64 42 L60 22 M40 50 L36 70 L14 66 L8 68 M36 70 L44 84 M36 70 L62 66 L70 44 M62 66 L68 84 M62 66 L92 70', 3)
    a.p('M14 30 l6 -3 M44 32 l7 2 M74 30 l8 -2 M50 58 l5 -3 M78 58 l6 1 M20 76 l5 2', 4, .6).ground(86)

@lib('city_wall', 'city wall', 'fortification', 'wall battlement', 'city perimeter', 'rampart fort', 'fort', 'citadel', 'hilltop citadel', 'bastion', 'settlement gate', 'city gate', 'gatehouse', 'gatehouse passage', 'gate complex')
def _(a):
    for x in (6, 72): a.p(f'M{x} 86 V26 H{x+4} V32 H{x+9} V26 H{x+13} V32 H{x+18} V26 H{x+22} V86 Z', 4).p(f'M{x+9} 46 h4 v8 h-4 Z', 5)
    a.p('M28 86 V44 H33 V50 H40 V44 H46 V50 H54 V44 H60 V50 H67 V44 H72 V86').p('M38 86 V68 Q50 54 62 68 V86', 3).p('M44 86 V64 M50 86 V61 M56 86 V64 M39 72 H61 M38 79 H62', 2, .7).ground(88)

@lib('terrace_wall', 'terrace agriculture', 'terrace retaining wall', 'roof terrace', 'highland terrace', 'terrace', 'hillside field', 'terraced hillside field')
def _(a):
    for i, (y, x0, x1) in enumerate(((78, 4, 96), (62, 12, 96), (46, 22, 96), (30, 34, 94))): a.p(f'M{x0} {y+12} Q{(x0+x1)//2} {y+4} {x1} {y+10} V{y-2} Q{(x0+x1)//2} {y-6} {x0} {y} Z', 6 - i * 3)
    for y, x0 in ((72, 14), (56, 24), (40, 36), (25, 46)):
        for i in range(5): x = x0 + i * 12; a.p(f'M{x} {y} q-3 -4 -1 -7 M{x} {y} q3 -4 1 -7', 7, .8) if x < 92 else None
    a.p('M58 22 L74 6 L92 20', -6, .7)

@lib('palisade', 'palisade', 'palisade wall', 'shield wall', 'mantlet', 'field palisade')
def _(a):
    for i in range(8): x = 8 + i * 10.6; a.p(f'M{f(x)} 86 V26 L{f(x+4.6)} 14 L{f(x+9.2)} 26 V86 Z', 2 if i % 2 else 0)
    a.p('M4 38 H96 V44 H4 Z M4 66 H96 V72 H4 Z', 5).ground(88)

@lib('gate', 'gate', 'water gate', 'field gate', 'irrigation headgate', 'headgate', 'intake weir', 'spillway', 'weir')
def _(a):
    a.p('M10 88 V14 H22 V88 M78 88 V14 H90 V88').p('M6 14 H94 V22 H6 Z', 3).p('M26 46 H74 V68 H26 Z', 4).p('M36 46 V68 M50 46 V68 M64 46 V68', 5, .7).p('M46 46 V6 H54 V46', 3).p('M40 6 H60', 4).p('M28 68 q4 10 -2 20 M42 68 q3 10 0 20 M58 68 q-3 10 0 20 M72 68 q-4 10 2 20', 2, .7).waves(76, 24, 78, 3)

@lib('livestock_gate', 'sheepfold gate', 'livestock pen', 'feeding pen', 'fence', 'woven livestock pen')
def _(a):
    for x in (8, 32, 62, 86): a.p(f'M{x} 86 V26 L{x+3} 22 L{x+6} 26 V86 Z', 3)
    for y in (36, 52, 68): a.p(f'M4 {y} H96 V{y+5} H4 Z', 1)
    a.p('M35 70 L62 38 M36 74 L64 42', 4).p('M42 30 Q40 18 50 18 Q62 16 64 28', -3, .8).c(46, 24, 1, -2)

@lib('mechanism_door', 'door mechanism', 'door', 'counterweight door mechanism')
def _(a):
    a.p('M22 90 V18 H70 V90 Z').p('M28 90 V26 H64 V90', 2).p('M46 26 V90', 3).c(42, 58, 2, 4).c(50, 58, 2, 4).p('M46 26 V8 H86 V40', 4).c(46, 8, 4, 5).c(86, 8, 4, 5).p('M78 40 H94 V60 H78 Z', 5).ground(92)

@lib('logic_gate', 'silicon logic gate')
def _(a):
    a.p('M26 24 H48 Q78 24 78 50 Q78 76 48 76 H26 Z').p('M6 36 H26 M6 64 H26 M84 50 H98', 2).c(81, 50, 3.4, 3).c(6, 36, 2, 4).c(6, 64, 2, 4)

@lib('casting_gate', 'casting gate', 'casting vent', 'bronze mould', 'casting mould', 'copper mould', 'bronze casting', 'bell casting', 'casting investment', 'mould', 'piece mould')
def _(a):  # khuôn hai mảnh, rót kim loại
    a.p('M14 48 H48 V88 H14 Z M52 48 H86 V88 H52 Z').p('M14 48 L22 40 H56 L48 48 M52 48 L60 40 H94 L86 48 M94 40 V80 L86 88', -2).p('M44 48 V60 Q30 62 30 76 H48 M56 48 V60 Q70 62 70 76 H52', 4).p('M34 8 H64 L58 26 H42 Z', 5).p('M58 24 Q52 30 50 46', 6).p('M64 12 L88 4 M64 17 L90 9', 4).p('M20 56 h4 M20 80 h4 M76 56 h4 M76 80 h4', 4, .7)

@lib('brick_mould', 'mudbrick mould', 'brick mould', 'baking mould')
def _(a):
    a.pg((8, 56), (36, 34), (94, 34), (66, 56), z=2).pg((20, 53), (38, 39), (80, 39), (62, 53), z=3).p('M8 56 V76 H66 V56 M66 76 L94 54 V34').p('M41 53 L59 39', 4).p('M20 20 L46 10 L58 16 L32 27 Z', 5).p('M20 20 V27 L32 34 V27 M58 16 V23 L32 34', 5, .9)

@lib('brick', 'brick', 'building brick', 'adobe', 'drying yard', 'brick gauge')
def _(a):
    def b(x, y, z): a.p(f'M{x} {y} L{x+10} {y-7} H{x+40} L{x+30} {y} Z M{x} {y} V{y+14} H{x+30} V{y} M{x+30} {y+14} L{x+40} {y+7} V{y-7}', z).ln((x + 6, y + 6), (x + 14, y + 6), z=z + 1, o=.5)
    b(8, 70, 2); b(48, 70, 2); b(28, 49, 5); b(18, 28, 7) if False else None; a.ground(88)

@lib('tile', 'tile', 'paver', 'mosaic tile', 'floor', 'floor paver', 'patterned paver')
def _(a):
    a.pg((50, 14), (94, 42), (50, 70), (6, 42), z=2).p('M6 42 V52 L50 80 L94 52 V42 M50 70 V80').p('M28 28 L72 56 M72 28 L28 56', 3).pg((50, 32), (66, 42), (50, 52), (34, 42), z=5).p('M50 14 L50 32 M50 52 V70 M6 42 H34 M66 42 H94', 4, .5)

@lib('threshing_floor', 'threshing floor', 'winnowing yard', 'stone threshing floor', 'threshing board', 'threshing sledge')
def _(a):
    a.e(50, 66, 44, 20).e(50, 65, 34, 14, 1, .5).p('M30 62 L58 52 L70 60 L42 71 Z', 5).p('M58 52 Q66 46 70 48 M42 71 V75 L70 64 V60', 5)
    for x, y in ((18, 62), (26, 74), (44, 80), (62, 78), (78, 68), (80, 58), (34, 54)): a.p(f'M{x} {y} l5 -3 M{x+1} {y+2} l5 1', 3, .7)
    a.p('M76 52 V18 M70 26 Q76 14 82 26 M72 34 L76 28 L80 34 M72 42 L76 36 L80 42', 3)

@lib('road', 'road', 'road surface', 'track', 'route', 'trackway', 'road segment', 'road foundation', 'road shoulder', 'cart track', 'street', 'avenue', 'bazaar street', 'urban street', 'royal road', 'caravan track')
def _(a):
    a.p('M42 18 L6 88 H94 L58 18 Z').p('M34 34 H66 M25 51 H75 M14 72 H86', 2, .8)
    for y0, y1, n in ((18, 34, 3), (34, 51, 4), (51, 72, 4), (72, 88, 5)):
        for i in range(1, n):
            w0, w1 = 8 + (y0 - 18) * .514, 8 + (y1 - 18) * .514; t = i / n + (.08 if n % 2 else -.05); a.ln((50 - w0 + 2 * w0 * t, y0), (50 - w1 + 2 * w1 * t, y1), z=2, o=.7)
    a.p('M4 30 Q20 18 36 26 Q50 8 66 24 Q82 14 96 30', -5, .6).p('M10 60 l-3 -8 M13 60 l1 -8 M86 58 l-1 -8 M89 58 l4 -7', 4, .7)

@lib('log_road', 'plank road', 'corduroy road', 'swamp road', 'log corduroy road')
def _(a):
    for i in range(7): y = 24 + i * 10.4; w = 14 + i * 5; a.p(f'M{f(50-w)} {f(y)} H{f(50+w)} V{f(y+5+i*.5)} H{f(50-w)} Z', i).e(50 - w, y + 2.7 + i * .25, 1.6, 2.6 + i * .25, i + 1)
    a.p('M40 18 L14 92 M60 18 L86 92', -2, .7).p('M10 40 v-14 M14 42 v-10 M88 44 v-15 M92 46 v-9', 3, .8).waves(92, 2, 20, 1)

@lib('mountain_road', 'mountain road', 'mountain pass switchback', 'switchback', 'step mountain road')
def _(a):
    a.p('M4 90 L36 18 L50 40 L66 10 L96 90 Z').p('M30 90 Q70 84 66 74 Q58 66 36 68 Q26 62 40 56 Q58 54 56 46 Q52 40 58 34 Q66 30 64 22', 4).p('M38 90 Q78 86 74 74 Q66 62 42 63 M44 59 Q66 56 62 45', 4, .8).p('M36 18 L30 34 L36 30 L42 34', 2, .7)

@lib('causeway', 'aqueduct bridge', 'causeway', 'public causeway', 'marsh causeway', 'aqueduct arch', 'aqueduct')
def _(a):
    a.p('M4 34 H96 V44 H4 Z').p('M4 34 L10 28 H100', -2, .7)
    for x in (8, 30, 52, 74): a.p(f'M{x} 80 V62 Q{x+9} 46 {x+18} 62 V80', 3)
    a.p('M4 44 V80 M96 44 V80', 0).waves(84, 2, 96, 2)

@lib('wooden_bridge', 'footbridge', 'bridge', 'pile bridge', 'footpath bridge', 'log bridge', 'trestle crossing', 'ravine timber span', 'bridge brace', 'diagonal brace', 'water crossing')
def _(a):
    a.p('M4 46 H96 V53 H4 Z', 2).p('M4 30 H96', 4)
    for x in (10, 30, 50, 70, 90): a.p(f'M{x} 46 V26', 4)
    for x in (26, 74): a.p(f'M{x-6} 88 L{x-3} 53 M{x+6} 88 L{x+3} 53 M{x-5} 76 L{x+3.6} 62 M{x+5} 76 L{x-3.6} 62', 1)
    for i in range(15): a.ln((8 + i * 6, 46), (8 + i * 6, 53), z=3, o=.5)
    a.waves(86, 4, 94, 2).p('M0 60 Q8 64 8 90 M100 60 Q92 64 92 90', -3, .7)

@lib('rope_bridge', 'suspension bridge', 'rope suspension bridge', 'rope crossing', 'gorge footbridge', 'cable traverse', 'grass suspension bridge')
def _(a):
    a.p('M2 40 L16 38 L20 92 H2 Z M98 40 L84 38 L80 92 H98 Z').p('M14 20 V40 M86 20 V40', 3).p('M14 22 Q50 56 86 22', 4).p('M16 38 Q50 72 84 38 M16 42 Q50 77 84 42', 2)
    for i in range(1, 10): t = i / 10; x = 15 + 70 * t; k = 4 * t * (1 - t); a.ln((x, 22 + 17 * k), (x, 38 + 17 * k), z=3, o=.7)
    a.waves(90, 22, 80, 1)

@lib('stone_bridge', 'stone bridge', 'arch bridge', 'multiarch viaduct', 'viaduct', 'bridge pier', 'bridge abutment', 'archway', 'keystone arch', 'arch')
def _(a):
    a.p('M4 44 Q50 16 96 44 V84 H82 V74 Q82 54 66 54 Q52 54 52 74 V84 H48 V74 Q48 54 34 54 Q18 54 18 74 V84 H4 Z').p('M4 36 Q50 8 96 36 V44', 2).p('M34 54 V44 M27 56 L23 47 M41 56 L44 45 M66 54 V44 M59 56 L56 45 M73 56 L77 47 M19 66 L10 63 M81 66 L90 63', 3, .7).waves(88, 2, 96, 2)

@lib('pontoon', 'pontoon bridge', 'floating bridge', 'pontoon crossing', 'barge bridge', 'raft floating bridge', 'log bundle floating bridge')
def _(a):
    a.p('M2 44 H98 V52 H2 Z', 3)
    for i in range(14): a.ln((8 + i * 6.6, 44), (8 + i * 6.6, 52), z=4, o=.6)
    for x in (10, 38, 66): a.p(f'M{x} 58 H{x+24} L{x+19} 74 H{x+5} Z M{x+3} 58 V52 M{x+21} 58 V52', 1)
    a.waves(74, 2, 98, 3).p('M22 74 V94 M50 74 V94 M78 74 V94', -3, .5)

@lib('tunnel', 'tunnel', 'gallery', 'mine gallery', 'puquio', 'falaj channel', 'copper mine', 'mine', 'pigment mine', 'pit prop', 'mine pit prop')
def _(a):
    a.p('M4 92 L10 40 Q30 10 54 12 Q84 14 92 44 L96 92 Z').p('M26 92 V46 H74 V92', 3).p('M20 40 H80 V47 H20 Z', 5).p('M36 92 V56 H64 V92 M42 92 V63 H58 V92', 0, .7).p('M44 92 L48 66 M56 92 L52 66 M40 86 H60 M43 77 H57', 2, .8).p('M16 54 l5 4 M80 60 l6 -4 M44 22 l6 5 M66 26 l7 2 M14 74 l6 2 M82 78 l6 3', 2, .7)

@lib('mine_shaft', 'shaft', 'vertical shaft', 'ventilation shaft', 'inspection shaft', 'quarry shaft', 'mine ventilation shaft')
def _(a):
    a.p('M4 34 H34 V92 M96 34 H66 V92').p('M38 34 V92 M44 34 V92', 4)
    for y in range(40, 92, 8): a.ln((38, y), (44, y), z=4, o=.9)
    a.p('M28 34 L36 10 M72 34 L64 10 M32 14 H68', 2).c(50, 14, 4, 4).p('M54 14 V58', 4).p('M48 58 H60 L58 70 H50 Z', 5).p('M10 48 h8 M18 62 h9 M8 76 h10 M76 46 h9 M72 60 h8 M80 74 h10', 1, .6)

@lib('quarry', 'quarry', 'stone quarry', 'building quarry', 'monolith quarry', 'surface quarry')
def _(a):
    a.p('M4 88 V22 H34 V44 H58 V64 H96 V88 Z').p('M4 22 L12 14 H42 L34 22 M42 14 V36 L34 44 M58 44 L66 36 H42 M66 36 V56 L58 64 M66 56 H98', -2).p('M4 44 H34 M20 22 V44 M4 64 H58 M34 44 V64 M46 64 V88 M70 64 V88', 2, .7).p('M68 60 L82 26 M70 32 Q82 18 94 36', 5).p('M72 76 L82 72 L90 78 L86 86 H74 Z', 5)

@lib('well', 'well', 'shaft well', 'village well', 'viewing well', 'well curb', 'watering hole', 'spring house')
def _(a):
    a.cyl(50, 60, 28, 26, 8).p('M23 72 Q50 82 77 72 M34 67 V76 M50 69 V80 M66 67 V76 M28 77 V86 M42 79 V93 M58 79 V93 M72 77 V86', 3, .7).p('M26 58 V22 M74 58 V22', 4).p('M18 24 L50 6 L82 24 Z', 5).p('M26 32 H74', 4).c(50, 32, 3, 5).p('M50 35 V48 M45 48 H55 L53 57 H47 Z', 5)

@lib('cistern', 'cistern', 'reservoir', 'water tank', 'settling tank', 'water point', 'seep collector', 'storage cistern', 'wash basin', 'stone water basin', 'catch basin')
def _(a):
    a.pg((6, 40), (34, 22), (94, 22), (66, 40), z=1).p('M6 40 V76 H66 V40 M66 76 L94 58 V22').pg((14, 38), (36, 25.5), (84, 25.5), (62, 38), z=2, o=.7).p('M24 34 q4 -2.5 8 0 t8 0 t8 0 t8 0 M36 29 q4 -2.5 8 0 t8 0 t8 0 t8 0', 4, .8).p('M6 52 H66 M6 64 H66 M26 40 V52 M46 40 V52 M16 52 V64 M36 52 V64 M56 52 V64 M26 64 V76 M46 64 V76', 3, .6).p('M66 60 L74 55 V64', 3)

@lib('canal', 'canal', 'irrigation canal', 'diversion canal', 'distribution canal', 'field canal', 'canal lining', 'canal embankment', 'channel', 'gutter channel', 'drain channel', 'outfall channel', 'rainwater channel', 'irrigation ditch', 'ditch', 'drainage ditch', 'field ditch', 'defensive ditch', 'chinampa canal', 'embankment retainer', 'canal lock')
def _(a):
    a.p('M44 14 L20 88 H80 L56 14').p('M44 14 L32 14 L2 88 H20 M56 14 L68 14 L98 88 H80', 2)
    for y, w in ((30, 5), (44, 9), (60, 14), (76, 20)): a.p(f'M{50-w} {y} q{w/2:.1f} -4 {w} 0 t{w} 0', 4, .8)
    for x, y in ((22, 34), (16, 50), (8, 68), (77, 34), (84, 50), (91, 68)): a.p(f'M{x} {y} q-4 -5 -1 -9 M{x} {y} q3 -5 2 -9', 5, .8)

@lib('drain', 'drain', 'street drain', 'flush drain', 'floor drain', 'wastewater drain', 'culvert', 'box culvert', 'sewer culvert', 'drainage trunk', 'soak pit', 'bilge drainage', 'filtration pit')
def _(a):
    a.p('M4 30 H96').p('M4 38 H96 V88 H4 Z', -4, .5).p('M14 44 H62 V80 H14 Z', 3).p('M14 44 L30 34 H78 L62 44 M78 34 V70 L62 80', 1).p('M22 80 V56 Q38 44 54 56 V80', 5).p('M24 72 q4 -3 7 0 t7 0 t7 0 t7 0', 6, .8).p('M36 30 V34 M44 30 V34 M52 30 V34 M60 30 V34', 4)

@lib('irrigated_field', 'field', 'plot', 'field agriculture', 'agricultural field', 'field regime', 'ploughing system', 'basin field', 'basin irrigation', 'irrigation basin', 'garden bed', 'crop bed', 'seed bed', 'waru field', 'char field', 'garden plot', 'recession field')
def _(a):
    a.p('M4 88 L26 34 H74 L96 88 Z').p('M18 88 L34 34 M34 88 L42 34 M50 88 V34 M66 88 L58 34 M82 88 L66 34', 1, .7)
    for y, k in ((42, .55), (54, .75), (68, 1), (84, 1.25)):
        for i in range(5): x = 50 + (i - 2) * 15 * k * (1 + .1 * k); a.p(f'M{f(x)} {y} V{f(y-9*k)} M{f(x)} {f(y-3*k)} q{f(-5*k)} {f(-1*k)} {f(-5*k)} {f(-6*k)} M{f(x)} {f(y-4*k)} q{f(5*k)} {f(-1*k)} {f(5*k)} {f(-6*k)}', int(k * 5))
    a.c(78, 16, 7, -5, .8).p('M4 34 Q20 22 40 30 T96 30', -5, .5)

@lib('orchard', 'orchard irrigation basin', 'orchard', 'forest garden plot', 'herb garden')
def _(a):
    a.tree(26, 72, 46, 0).tree(72, 68, 42, -3).tree(50, 88, 50, 4)
    for x, y in ((45, 56), (55, 62), (52, 48), (22, 44), (31, 50), (70, 42)): a.c(x, y, 2, 7)
    a.ground(90, 6, 94)

@lib('river_ford', 'ford stone bed', 'river ford stone bed', 'ford', 'retaining apron', 'protection apron')
def _(a):
    a.p('M4 26 Q30 34 46 24 T96 28 M4 82 Q30 90 54 80 T96 84')
    for x, y, r in ((16, 42, 8), (34, 52, 9), (54, 48, 8), (72, 60, 10), (88, 50, 6)): a.e(x, y, r, r * .5, 4).p(f'M{x-r} {y} q{r} {r*1.1:.1f} {2*r} 0', 3)
    a.waves(66, 6, 56, 2).waves(38, 58, 96, 1)

@lib('platform', 'platform', 'ashlar platform', 'monumental platform', 'bathing platform', 'monument platform')
def _(a):
    for i, (y, w) in enumerate(((66, 44), (50, 34), (34, 24))): a.p(f'M{50-w} {y} H{50+w-10} V{y+16} H{50-w} Z M{50-w} {y} L{50-w+10} {y-7} H{50+w} L{50+w-10} {y} M{50+w} {y-7} V{y+9} L{50+w-10} {y+16}', i * 3)
    a.p('M38 82 V34 M52 82 V34', 8, .9)
    for y in range(38, 82, 6): a.ln((38, y), (52, y), z=8, o=.8)

@lib('bath', 'bath complex', 'public bath', 'bath')
def _(a):
    a.pg((6, 56), (30, 38), (94, 38), (70, 56), z=1).p('M6 56 V80 H70 V56 M70 80 L94 62 V38').p('M20 51 q5 -3 10 0 t10 0 t10 0 t10 0 M36 44 q5 -3 10 0 t10 0 t10 0', 3, .8).p('M70 62 H78 V68 H86', 4).steam(34, 50, 66, y=32, h=20).p('M12 80 V88 M64 80 V88', -1).p('M18 62 H58 V74 H18 Z', 3, .6)

@lib('latrine', 'latrine', 'bathing room')
def _(a):
    a.pg((6, 50), (24, 36), (94, 36), (76, 50), z=2).p('M6 50 V80 H76 V50 M76 80 L94 66 V36')
    for x in (26, 46, 66): a.e(x + 4, 43, 7, 3.2, 4).p(f'M{x} 50 V60 Q{x+3} 64 {x+6} 60 V50', 4)
    a.p('M6 86 H90 M10 90 q4 -3 8 0 t8 0 t8 0 t8 0 t8 0 t8 0', 3, .7)

@lib('smoke_vent', 'smoke vent', 'vent', 'catchment roof', 'roof', 'tempered roof', 'granary roof', 'rainwater catchment roof')
def _(a):
    a.p('M4 70 L50 26 L96 70 L90 76 L50 38 L10 76 Z', 3).p('M18 70 V92 M82 70 V92').p('M42 36 V18 H58 V36', 2).p('M38 18 H62', 4).p('M50 14 q-5 -5 0 -9 M56 12 q-4 -4 1 -8', 2, .6).p('M24 60 L30 66 M34 50 L40 56 M66 50 L60 56 M76 60 L70 66', 4, .7).p('M34 92 V68 H66 V92', 0, .7)

@lib('granary', 'granary', 'grain store', 'storehouse', 'warehouse', 'timber granary', 'store', 'grain loft', 'granary administration', 'granary district', 'grain warehouse', 'dockyard warehouse')
def _(a):
    a.p('M14 34 L46 12 L78 34 Z').p('M46 12 L70 8 L96 28 L78 34', -2).p('M20 34 V68 H72 V34', 1).p('M72 68 L90 60 V30', -2).p('M14 68 H78 V73 H14 Z', 3).p('M22 73 V90 M16 80 H28 M70 73 V90 M64 80 H76 M46 73 V90 M40 80 H52', 2).p('M38 68 V46 H54 V68 M38 57 H54', 4).p('M54 70 L64 92 M58 68 L68 90', 5, .8)

@lib('pit_store', 'grain pit', 'storage pit', 'baking pit', 'storage room', 'root cellar', 'cellar', 'pit granary', 'floor room', 'pit')
def _(a):
    a.p('M4 30 H36 V36 Q16 44 18 66 Q20 88 50 88 Q80 88 82 66 Q84 44 64 36 V30 H96').p('M30 24 H70 V31 H30 Z', 4).p('M44 24 V18 H56 V24', 3)
    for x, y in ((34, 70), (44, 66), (54, 68), (64, 72), (40, 78), (50, 76), (60, 80), (28, 64), (72, 64)): a.e(x, y, 3.4, 2, 4, .9, -25)
    a.p('M20 60 Q50 52 80 60', 3, .7).p('M8 44 l5 3 M10 62 l4 2 M88 46 l-4 3 M90 66 l-4 2', 1, .6)

@lib('silo', 'silo', 'grain silo', 'domed granary roof', 'earthen granary', 'baking dome', 'adobe ceiling')
def _(a):
    a.p('M22 88 V46 Q22 14 50 10 Q78 14 78 46 V88 Z').e(50, 88, 28, 5, 1, .6).p('M22 46 Q50 56 78 46', 3, .7).p('M42 88 V70 Q50 62 58 70 V88', 4).r(45, 30, 10, 9, 4).p('M62 84 L70 46 M67 86 L75 48 M63.5 77 H69 M65 69 H70.6 M66.6 61 H72', 5, .8).ground(92)

@lib('kiln', 'kiln', 'pottery kiln', 'clamp kiln', 'kiln construction', 'charcoal kiln', 'lime kiln', 'cone precursor')
def _(a):
    a.p('M16 88 Q18 34 40 24 V14 H60 V24 Q82 34 84 88 Z').p('M36 88 V66 Q50 52 64 66 V88', 4).flame(50, 87, 20, 5).p('M22 56 Q50 46 78 56 M18 74 H34 M66 74 H82', 2, .7).p('M30 62 h7 M62 62 h8 M40 36 h8 M54 40 h8', 2, .6).p('M46 10 q-4 -4 0 -8 M54 9 q4 -4 0 -8', 2, .6).ground(90)

@lib('furnace', 'furnace', 'reduction furnace', 'bloomery furnace', 'tapping furnace', 'smelting furnace', 'blast furnace')
def _(a):
    a.p('M26 86 L36 22 H60 L70 86 Z').e(48, 22, 12, 3.4, 2).p('M38 86 V70 Q48 60 58 70 V86', 4).p('M48 18 Q38 10 46 4 Q48 10 54 2 Q58 10 50 18 Z', 3).p('M70 74 L84 68 V82 L70 78', 3).p('M84 66 Q96 60 98 66 V84 Q96 90 84 84 Z', 5).p('M88 66 V84 M93 64 V86', 6, .7).p('M58 84 Q66 92 78 91', 5).p('M32 50 H64 M29 66 H36 M60 66 H67', 2, .7).ground(93)

@lib('oven', 'oven', 'earth oven', 'clay oven', 'tandoor', 'village oven')
def _(a):
    a.p('M10 84 Q10 32 50 30 Q90 32 90 84 Z').p('M34 84 V68 Q34 54 50 54 Q66 54 66 68 V84', 4).p('M38 84 V70 Q38 58 50 58 Q62 58 62 70 V84', 2, .6).flame(50, 83, 16, 5).p('M58 32 V18 H70 V37', -1).p('M64 14 q-4 -5 0 -10', 2, .6).p('M16 62 h10 M22 48 h9 M70 48 h9 M74 64 h11', 2, .6).p('M4 84 H96 V91 H4 Z', 3)

@lib('hearth', 'blacksmith forge', 'hearth', 'cooking hearth', 'annealing hearth', 'reheating hearth', 'ore roasting', 'fire grate', 'wind screen', 'rock fracture', 'forge', 'smithing forge')
def _(a):
    a.p('M12 60 H88 V84 H12 Z').p('M12 60 L22 50 H98 L88 60 M98 50 V74 L88 84', -2).flame(50, 58, 38, 4).flame(32, 58, 22, 3).flame(66, 58, 24, 3).p('M12 72 H88 M30 60 V72 M54 60 V72 M74 60 V72 M20 72 V84 M42 72 V84 M64 72 V84', 3, .7)

@lib('quench', 'steel quench', 'quench')
def _(a):
    a.p('M18 50 L24 88 H76 L82 50 Z').e(50, 50, 32, 9, 1).p('M46 54 L58 10 L64 12 L54 56', 5).p('M56 18 L68 22 M58 10 L72 2', 6).waves(52, 28, 76, 1).steam(26, 38, 74, 84, y=40, h=26).p('M21 64 Q50 74 79 64', 3, .8)

@lib('crucible', 'crucible', 'smelting crucible', 'casting crucible')
def _(a):
    a.p('M28 34 L36 82 Q50 90 64 82 L72 34 Z').e(50, 34, 22, 6.4, 2).e(50, 35, 16, 4, 3, .8).p('M70 32 L80 28 L72 40', 3).p('M20 46 L34 52 M80 46 L66 52 M20 46 L2 34 M20 46 L4 54', 5).p('M50 26 q-4 -7 1 -12 M40 26 q-3 -5 0 -9 M60 26 q3 -5 0 -9', 3, .7).p('M20 94 q6 -10 12 -2 q8 -8 14 0 q8 -8 14 0 q8 -8 16 2', -1)

@lib('sailboat', 'boat', 'sailboat', 'cargo ship', 'riverboat', 'cargo boat', 'plank boat', 'reed boat', 'dhow', 'transport boat', 'seagoing sailboat', 'stitched boat', 'ship', 'ocean ship', 'wooden boat', 'skin boat', 'ship freeboard')
def _(a):
    a.p('M6 60 Q12 82 34 84 H66 Q88 82 96 54 L84 62 H18 Z').p('M50 62 V8', 1).p('M53 10 Q86 26 82 54 H53 Z', 4).p('M47 16 Q26 30 22 54 H47 Z', 3).p('M12 70 H90 M20 78 H82', 3, .7).p('M62 18 Q74 34 72 54 M36 28 L34 54', 5, .5).waves(88, 2, 98, 2)

@lib('hull', 'hull', 'built hull', 'boat hull', 'ship hull', 'dhow hull', 'bundle hull', 'reed bundle hull')
def _(a):
    a.p('M6 26 Q14 76 46 86 Q84 78 96 22 Q72 40 50 40 Q26 40 6 26 Z').p('M6 26 Q30 16 50 16 Q74 16 96 22', -2)
    for t in (.25, .5, .75): a.p(f'M{f(6+6*t+5*t)} {f(26+40*t)} Q{f(46)} {f(40+46*t)} {f(96-10*t)} {f(22+42*t)}', 3, .8)
    for x in (22, 36, 50, 64, 78): a.p(f'M{x} {38 if 30<x<70 else 34} Q{(x+48)//2} 66 48 86', 2, .5)
    a.p('M20 86 L46 86 L78 86 M30 86 L24 95 M66 86 L72 95', -1)

@lib('outrigger', 'outrigger vessel', 'double canoe', 'voyaging canoe', 'twin hull river raft', 'outrigger')
def _(a):
    a.p('M4 56 Q18 68 50 68 Q82 68 96 52 Q88 76 50 78 Q14 76 4 56 Z', 3).p('M20 46 Q36 52 56 52 Q76 52 88 44 Q80 58 56 60 Q32 58 20 46 Z', -2).p('M34 68 L42 52 M66 67 L70 52', 1).p('M48 66 L52 10', 2).p('M52 10 Q84 24 80 46 L50 50 Z', 4).p('M56 20 Q72 30 70 46', 5, .5).waves(84, 4, 96, 2)

@lib('canoe', 'canoe', 'bundle canoe', 'canoe blank', 'coracle', 'market canoe')
def _(a):
    a.p('M4 46 Q20 58 50 58 Q80 58 96 46 Q90 80 50 82 Q10 80 4 46 Z').e(50, 52, 40, 7, -1, .8).p('M34 50 L34 58 M66 50 V58', 2).p('M22 18 L70 78 M66 74 Q76 78 80 90 Q68 88 64 80', 6).p('M12 66 Q50 76 88 66', 3, .6).waves(88, 4, 96, 1)

@lib('raft', 'raft', 'reed raft', 'papyrus reed raft')
def _(a):
    for i in range(6): a.p(f'M{4+i*3} {60+i*4.4:.1f} L{70+i*3} {44+i*4.4:.1f} Q{76+i*3} {44+i*4.4:.1f} {74+i*3} {48+i*4.4:.1f} L{8+i*3} {64.4+i*4.4:.1f} Z', i)
    a.p('M26 54 L42 80 M52 48 L68 74', 8).p('M46 60 V10', 7).p('M48 12 L82 20 L78 48 L48 44 Z', 8).waves(90, 4, 96, 1)

@lib('barge', 'barge', 'cargo barge', 'towboat', 'flatboat', 'trading scow', 'freight barge', 'ferry', 'ferry platform', 'crossing ferry', 'river trade wharf')
def _(a):
    a.p('M4 52 L14 76 H86 L96 52 Z').p('M4 52 L14 44 H98 L96 52', -2).p('M16 50 V30 H34 V50 M34 30 L40 26 V46 M16 30 L22 26 H40', 3).p('M42 50 V36 H60 V50 M46 36 V28 H56 V36 M64 50 V40 H78 V50', 3).p('M42 43 H60 M64 45 H78', 4, .7).p('M88 50 L96 10', 5).waves(82, 2, 98, 2).p('M10 62 H90', 3, .6)

@lib('galley', 'galley', 'merchant galley')
def _(a):
    a.p('M4 58 Q14 52 22 60 H82 Q92 54 94 36 Q100 50 92 70 Q88 78 76 78 H24 Q8 76 4 58 Z').p('M48 60 V10 M26 18 H70', 1).p('M28 20 Q26 34 30 46 H66 Q70 34 68 20 Z', 4)
    for i in range(7): x = 26 + i * 8; a.p(f'M{x} 68 L{x-8} 92', 5)
    a.p('M20 66 H88', 3, .7).waves(88, 2, 98, 1)

@lib('fleet', 'convoy', 'maritime convoy', 'supply fleet', 'fleet', 'monsoon cargo')
def _(a):
    for x, y, k, z in ((20, 40, .5, -4), (74, 44, .55, -2), (46, 76, 1, 4)): a.p(f'M{f(x-26*k)} {y} Q{f(x-18*k)} {f(y+16*k)} {x} {f(y+16*k)} Q{f(x+22*k)} {f(y+16*k)} {f(x+30*k)} {f(y-3*k)} Z M{x} {y} V{f(y-44*k)}', z).p(f'M{f(x+2*k)} {f(y-42*k)} Q{f(x+26*k)} {f(y-28*k)} {f(x+22*k)} {f(y-5*k)} H{f(x+2*k)} Z', z + 1)
    a.waves(56, 2, 98, 1).waves(94, 6, 96, 1)

@lib('sail', 'sail', 'sailcloth', 'square rig sail', 'square sail', 'sail weaving')
def _(a):
    a.p('M50 4 V94').p('M10 14 H90 V19 H10 Z', 4).p('M14 19 Q26 46 16 76 Q50 86 84 76 Q74 46 86 19 Z', 2).p('M32 19 Q38 48 33 80 M68 19 Q62 48 67 80 M20 48 Q50 56 80 48', 3, .6).p('M16 76 L8 92 M84 76 L92 92', 3).p('M24 34 v6 M42 36 v6 M58 36 v6 M76 34 v6', 4, .8)

@lib('mast_rig', 'yard rig', 'lateen rig', 'stayed mast', 'spreader mast', 'lateen yard rig')
def _(a):
    a.p('M48 90 L50 6 L52 90').p('M14 80 L84 10 L86 13 L17 83 Z', 4).p('M17 82 Q58 86 90 58 L85 13', 2).p('M30 70 Q58 72 88 38 M50 6 L12 90 M50 6 L90 90', 1, .6).p('M6 90 H94 L88 97 H12 Z', 3)

@lib('ship_hold', 'cargo hold', 'goods inventory', 'sealed cargo hold')
def _(a):
    a.p('M4 26 Q10 78 50 90 Q90 78 96 26').p('M10 34 H90', 2).box(28, 50, 22, 20, 8, z=4).box(56, 54, 18, 16, 7, z=3).p('M34 50 V70 M28 60 H50', 5, .7).p('M36 44 V40 M18 34 Q20 56 26 66 M82 34 Q80 56 74 66', 2, .6).cyl(62, 40, 7, 8, 2, z=5).p('M26 72 Q50 78 76 70', 3, .8)

@lib('trade_goods', 'trade', 'exchange', 'trade exchange', 'gold trade exchange', 'amber exchange', 'shell exchange', 'pottery exchange', 'timber trade', 'ingots for trade', 'trade passage')
def _(a):  # hai người trao đổi hàng
    a.person(20, 86, 62, 2).person(80, 86, 62, 2).p('M30 46 L44 52 M70 46 L56 52', 5).p('M40 54 H60 V68 H40 Z M40 54 L45 49 H65 L60 54 M65 49 V63 L60 68', 5).p('M36 26 Q50 14 64 26 M60 20 L65 27 L57 28 M64 34 Q50 44 36 34 M40 40 L35 33 L43 32', 3, .8).ground(88)

@lib('market', 'market', 'market square', 'stall arcade', 'port market', 'market inspector', 'assembly plaza', 'plaza', 'salt trade camp')
def _(a):
    a.p('M8 26 L16 12 H84 L92 26 Z').p('M8 26 Q15 36 22 26 Q29 36 36 26 Q43 36 50 26 Q57 36 64 26 Q71 36 78 26 Q85 36 92 26', 4).p('M22 26 L27 12 M36 26 L39 12 M50 26 V12 M64 26 L61 12 M78 26 L73 12', 2, .7).p('M12 32 V88 M88 32 V88', 1).p('M10 58 H90 V64 H10 Z', 5).p('M16 64 V88 H84 V64', 3)
    for x, y in ((24, 54), (31, 54), (27.5, 49)): a.c(x, y, 3.6, 6)
    a.p('M46 58 V48 Q46 42 52 42 Q58 42 58 48 V58 M66 58 L69 48 H80 L83 58', 6)

@lib('caravan', 'caravan', 'pack string', 'incense caravan', 'silk exchange caravan', 'llama caravan', 'mule pack string', 'camel')
def _(a):
    for x, y, k, z in ((26, 58, .62, -3), (60, 78, .95, 4)):
        q = lambda s: ' '.join(s)
        def P(u, v): return f'{f(x+u*k)} {f(y+v*k)}'
        a.p(f'M{P(-24,-8)} Q{P(-22,-22)} {P(-10,-22)} Q{P(-4,-38)} {P(4,-24)} Q{P(12,-22)} {P(16,-12)} Q{P(22,-10)} {P(24,-26)} Q{P(24,-36)} {P(32,-36)} L{P(38,-31)} L{P(32,-28)} Q{P(32,-6)} {P(18,0)} H{f(x-18*k)} Q{P(-24,0)} {P(-24,-8)} Z', z)
        a.p(f'M{P(-18,0)} V{f(y+14*k)} M{P(-13,0)} V{f(y+14*k)} M{P(10,0)} V{f(y+14*k)} M{P(15,-1)} V{f(y+14*k)}', z).p(f'M{P(-10,-20)} L{P(-12,-6)} H{f(x+6*k)} L{P(6,-22)}', z + 2)
    a.p('M4 88 Q30 78 52 92 M64 34 Q80 26 98 36', -5, .5).c(84, 16, 6, -5, .7)

@lib('council', 'council', 'village council assembly', 'committee', 'arbitration council', 'community feast', 'state council')
def _(a):
    for x, y, h, z in ((50, 50, 40, -3), (28, 56, 42, 0), (72, 56, 42, 0)): a.person(x, y, h, z)
    a.e(50, 66, 30, 9, 3).p('M20 66 V72 A30 9 0 0 0 80 72 V66', 2)
    for x, y, h in ((18, 94, 46), (82, 94, 46)): a.person(x, y, h, 6)
    a.p('M42 64 h12 v5 h-12 Z', 5)

@lib('messenger', 'messenger service', 'courier relay', 'witness', 'contract witness', 'relay station', 'courier')
def _(a):
    a.c(56, 14, 6, 4).p('M52 22 L42 46 L58 54 L52 74 M42 46 L30 62 L16 60 M52 22 L66 34 L78 28 M50 26 L36 34 L28 26', 4).p('M54 21 Q62 24 60 34 L52 50', 4).p('M78 20 H94 V32 H78 Z M78 20 L86 27 L94 20', 6).p('M4 40 H20 M2 50 H16 M8 72 H22', 1, .6).p('M52 74 L60 82', 4).ground(86)

@lib('road_station', 'road station', 'waystation', 'shelter station', 'caravan waystation', 'station', 'signal post')
def _(a):
    a.p('M12 46 L38 26 L64 46 V84 H12 Z').p('M38 26 L58 20 L84 40 L64 46 M84 40 V78 L64 84', -2).p('M30 84 V62 Q38 54 46 62 V84', 4).p('M88 88 V30 M80 32 H98 L94 38 L98 44 H80 Z', 5).p('M4 88 Q50 94 96 88', -3, .6).p('M72 54 l6 -2 v8 l-6 2 Z', 2)

@lib('village', 'village', 'settlement', 'street block', 'residential street block', 'city district')
def _(a):
    def h(x, y, w, z): a.p(f'M{x} {y} V{y+w*.7:.1f} H{x+w} V{y} L{x+w/2} {y-w*.55:.1f} Z', z).p(f'M{x+w*.38:.1f} {y+w*.7:.1f} V{y+w*.3:.1f} H{x+w*.62:.1f} V{y+w*.7:.1f}', z + 1)
    h(8, 44, 22, -3); h(38, 36, 24, -4); h(70, 46, 22, -3); h(18, 70, 28, 3); h(54, 72, 30, 4); a.ground(94, 4, 96)

@lib('street_grid', 'grid survey', 'street grid survey', 'field boundary', 'land parcel')
def _(a):
    a.pg((24, 24), (92, 24), (76, 78), (8, 78))
    for t in (.33, .66): a.ln((24 + 68 * t, 24), (8 + 68 * t, 78), z=2, o=1).ln((24 - 16 * t, 24 + 54 * t), (92 - 16 * t, 24 + 54 * t), z=2, o=1)
    for i in range(3):
        for j in range(3):
            x = 24 + 68 * (i + .5) / 3 - 16 * (j + .5) / 3; y = 24 + 54 * (j + .5) / 3
            if (i * 2 + j) % 4 != 1: a.p(f'M{f(x-7)} {f(y+4)} l2.4 -8 h12 l-2.4 8 Z', 4)
    a.p('M58 42 V6 L70 10 L58 15', 6)

@lib('plaza_square', 'measuring square', 'mason measuring square')
def _(a):
    a.p('M16 8 H30 V74 H92 V88 H16 Z')
    for i in range(8): a.ln((16, 16 + i * 8), (22 if i % 2 else 25, 16 + i * 8), z=3, o=.9)
    for i in range(7): a.ln((38 + i * 7.6, 88), (38 + i * 7.6, 82 if i % 2 else 79), z=3, o=.9)
    a.p('M54 22 H86 V56 H54 Z', -2, .8).p('M54 22 L60 16 H92 L86 22 M92 16 V50 L86 56', -3, .7)

@lib('tent', 'tent', 'nomad tent', 'marching camp', 'yurt')
def _(a):
    a.p('M8 84 L44 16 L62 84 Z').p('M44 16 L92 74 L62 84', -2).p('M26 84 L42 40 L48 84', 4).p('M42 40 L30 84', 4, .6).p('M44 16 L46 8 M44 16 L40 9', 3).p('M8 84 L2 90 M92 74 L98 80', 2).ground(90)

@lib('compass_star', 'star compass', 'compass', 'star rising navigation', 'horizon sight', 'gyrocompass')
def _(a):
    a.c(50, 50, 40).c(50, 50, 34, 1, .6).p('M50 18 L56 44 L82 50 L56 56 L50 82 L44 56 L18 50 L44 44 Z', 4).p('M50 18 V50 L56 44 M82 50 H50 L56 56 M50 82 V50 L44 56 M18 50 H50 L44 44', 5, .7)
    for d in range(0, 360, 15): t = math.radians(d); a.ln((50 + 34 * math.cos(t), 50 + 34 * math.sin(t)), (50 + 38 * math.cos(t), 50 + 38 * math.sin(t)), z=2, o=.8)

@lib('dividers', 'compass drafting tool', 'compass and straightedge', 'euclidean compass', 'dividers')
def _(a):
    a.p('M50 14 L28 82 L31 84 L54 22 M50 14 L74 80 L71 83 L47 22').c(50, 12, 5, 4).p('M50 7 V1', 3).p('M37 60 Q50 66 64 58', 4).p('M28 82 Q52 96 76 82', 1, .6).p('M4 92 H96 V98 H4 Z', 3)

@lib('groma', 'groma device', 'surveying groma device', 'groma')
def _(a):
    a.p('M48 94 V36 L58 22').p('M58 22 L26 12 M58 22 L92 30 M58 22 L78 8 M58 22 L36 36', 4)
    for x, y in ((26, 12), (92, 30), (78, 8), (36, 36)): a.ln((x, y), (x, y + 40), z=3, o=.7).p(f'M{x-2.6} {y+40} H{x+2.6} L{x} {y+48} Z', 5)
    a.p('M38 94 H58', 2)

@lib('torsion_balance', 'torsion measuring device', 'measuring device')
def _(a):
    a.p('M30 10 H70 M50 10 V40', 2).p('M20 44 L80 36 L80.6 40 L20.6 48 Z', 4).c(18, 47, 6, 5).c(83, 37, 6, 5).e(50, 72, 34, 11).p('M16 72 V78 A34 11 0 0 0 84 78 V72', -1).p('M50 42 V64', 3)
    for d in range(200, 345, 18): t = math.radians(d); a.ln((50 + 28 * math.cos(t), 72 + 9 * math.sin(t)), (50 + 33 * math.cos(t), 72 + 10.6 * math.sin(t)), z=2, o=.8)

@lib('armillary', 'ring sphere', 'armillary ring sphere', 'celestial sphere', 'celestial globe', 'armillary sphere')
def _(a):
    a.c(50, 44, 34).e(50, 44, 34, 11, 3).e(50, 44, 12, 34, 2).e(50, 44, 34, 9, 4, .8, -32).c(50, 44, 6, 5).p('M26 12 L74 76', 3, .7).p('M46 78 V88 M54 78 V88 M32 94 Q50 82 68 94 Z', -1)

@lib('dioptra', 'dioptra', 'astronomical dioptra', 'astronomical sight')
def _(a):
    a.p('M14 32 L82 18 L84 27 L16 41 Z', 5).e(15, 36.5, 2.4, 4.8, 6, 1, -12).e(50, 46, 24, 7, 2).p('M26 46 V50 A24 7 0 0 0 74 50 V46', 1).p('M46 40 V28 H54 V40', 3).p('M46 56 L44 72 M54 56 L56 72 M44 72 L22 94 M56 72 L78 94 M50 72 V94').p('M84 22 L98 19', 3, .7)

@lib('moon_eclipse', 'omen observation record', 'eclipse omen observation record', 'sidereal observation register', 'star catalogue')
def _(a):
    a.c(40, 34, 22).p('M50 14 A22 22 0 0 1 50 54 A26 26 0 0 0 50 14 Z', 4).p('M16 66 H84 V92 H16 Z', 2).p('M24 74 H60 M24 82 H70', 3, .7).c(74, 80, 4, 4)
    for x, y in ((76, 16), (86, 34), (72, 46), (10, 12), (12, 52)): a.p(f'M{x} {y-5} L{x+1.4} {y-1.4} L{x+5} {y} L{x+1.4} {y+1.4} L{x} {y+5} L{x-1.4} {y+1.4} L{x-5} {y} L{x-1.4} {y-1.4} Z', 1)
    a.p('M76 16 L86 34 L72 46', 0, .5)

@lib('bird_nav', 'bird navigation', 'island bird navigation', 'landmark sailing guide', 'coastal pilotage route', 'distance reckoning', 'pilotage')
def _(a):
    a.p('M52 60 Q62 42 74 40 Q88 42 96 60 Z').p('M74 40 V26 M74 26 Q64 22 60 28 M74 26 Q84 20 90 27 M74 26 Q72 18 66 16', 2).p('M6 34 Q18 20 28 32 Q38 18 50 28 Q38 28 30 40 Q20 30 6 34 Z', 5).p('M30 12 Q36 6 40 11 Q46 5 52 10', 3, .8).p('M10 66 Q14 78 26 78 H40 Q48 76 50 66 Z M30 66 V46 L44 62 Z', 4).waves(84, 2, 98, 2)

@lib('flute', 'flute', 'end blown flute', 'aulos', 'fingerholes')
def _(a):
    a.p('M8 70 L82 20 L88 28 L14 79 Z').e(85, 24, 2.6, 5.2, 4, 1, -34).e(11, 74.5, 2.6, 5, 3, 1, -34)
    for i in range(6): a.e(26 + i * 9, 62.4 - i * 6.2, 2.6, 1.8, 5, 1, -34)
    a.p('M20 62 L26 71 M74 26 L80 34', 4).c(66, 72, 4, 3).p('M70 72 V54 L82 50 V66', 3).c(78, 66, 4, 3)

@lib('panpipes', 'panpipes', 'reed panpipes')
def _(a):
    for i in range(8): x = 12 + i * 9.6; a.p(f'M{f(x)} 18 V{f(88-i*6.6)} Q{f(x+4)} {f(92-i*6.6)} {f(x+8)} {f(88-i*6.6)} V18', i % 2).e(x + 4, 18, 4, 1.8, 3)
    a.p('M8 32 H92 V38 H8 Z', 5).p('M8 40 H92 V44 H8 Z', 5, .8)

@lib('lyre', 'lyre', 'lyre sound box', 'kithara', 'kithara instrument')
def _(a):
    a.p('M30 62 Q26 90 50 92 Q74 90 70 62 Q50 54 30 62 Z').p('M32 64 Q10 40 22 10 L30 12 Q22 38 40 60 M68 64 Q90 40 78 10 L70 12 Q78 38 60 60', 1).p('M18 18 H82 V24 H18 Z', 4)
    for x in (38, 44, 50, 56, 62): a.ln((x, 24), (x + (50 - x) * .2, 80), z=3, o=.9)
    a.p('M40 78 H60 V82 H40 Z', 5)

@lib('trumpet', 'trumpet', 'conch trumpet', 'signal trumpet', 'shofar')
def _(a):
    a.p('M6 46 L62 40 Q80 36 92 18 V82 Q80 62 62 58 L6 52 Z').e(92, 50, 5, 32, 3).e(92, 50, 2.6, 20, 4, .7).p('M4 42 V56 M22 44 V51 M42 42 V55', 4).p('M2 44 h5 v10 h-5 Z', 4)

@lib('conch', 'conch', 'musical conch trumpet')
def _(a):
    a.p('M10 58 Q18 30 46 24 Q84 18 90 48 Q90 78 56 82 Q40 82 32 72 Q24 66 10 58 Z').p('M90 48 Q84 62 62 60 Q44 56 34 72', 4).p('M20 50 Q30 46 32 62 M32 36 Q46 40 44 58 M48 25 Q62 34 58 56 M68 24 Q78 36 72 58', 3, .7).p('M4 54 L12 58 L8 64 Z', 5)

@lib('cave_figure', 'votive figurine', 'figurine', 'temple votive figurine')
def _(a):
    a.c(50, 20, 10, 2).p('M38 34 H62 L66 60 Q70 80 72 88 H28 Q30 80 34 60 Z').p('M38 36 L42 52 H58 L62 36', 4).p('M44 50 h12 v6 h-12 Z', 5).c(46, 19, 1.8, 4).c(54, 19, 1.8, 4).p('M47 25 H53 M40 12 Q50 6 60 12', 4, .8).p('M32 70 H68 M30 78 H70', 3, .6).p('M24 88 H76 V94 H24 Z', 1)

@lib('forceps', 'forceps', 'medical forceps', 'extraction forceps', 'tongs', 'smithing tongs')
def _(a):
    a.p('M42 6 Q36 24 48 44 L62 84 Q66 94 72 90 Q74 84 68 74 L54 42 Q48 26 48 8 Z', 2).p('M58 6 Q64 24 52 44 L38 84 Q34 94 28 90 Q26 84 32 74 L46 42 Q52 26 52 8 Z', 0).c(50, 43, 3.4, 5).p('M43 12 h4 M53 12 h4 M42.6 17 h4 M53 17 h4', 4, .7)

@lib('probe', 'probe', 'surgical probe', 'surgical spatula', 'examination probe', 'scalpel', 'surgical scalpel')
def _(a):
    a.p('M14 86 L62 34 L66 38 L18 90 Z').p('M62 34 Q70 14 86 10 Q86 28 66 38 Z', 3).p('M44 90 L82 58 M82 58 q8 -8 10 -2 q-1 7 -10 2', 1).p('M24 76 L28 80 M30 69 L34 73 M36 62 L40 66', 4, .8).p('M8 54 L46 14 L50 17 L12 57 Z', -2).c(49, 14, 3, -1)

@lib('splint', 'splint', 'bone splint', 'setting splint', 'traction bone splint')
def _(a):
    a.p('M34 6 H42 V94 H34 Z M58 6 H66 V94 H58 Z', 2).p('M46 14 Q42 8 48 8 Q52 10 54 8 Q58 10 54 16 V46 L50 50 L55 54 V84 Q58 92 53 92 Q50 90 48 92 Q42 92 46 84 V54 L51 50 L46 46 Z', 0)
    for y in (22, 38, 60, 78): a.p(f'M30 {y} L70 {y-4} V{y+2} L30 {y+6} Z', 5)

@lib('ancient_drill', 'drill', 'dental drill', 'trepanation drill', 'bow drill')
def _(a):
    a.p('M47 14 H53 V80 L50 92 L47 80 Z', 2).p('M40 8 Q50 2 60 8 L56 16 H44 Z', 4).p('M12 46 Q50 28 90 46', 0).p('M12 46 L46 44 M54 44 L90 46', 3).p('M46 40 H54 M46 44 H54 M46 48 H54', 5).p('M34 94 Q50 86 66 94', 1).p('M40 90 l-5 -4 M60 90 l5 -4', 3, .6)

@lib('medicine', 'oil infusion', 'herbal formulation', 'materia medica', 'medicinal oil infusion', 'remedy', 'grinding mortar', 'mortar', 'mortar set', 'husk mortar', 'poultice cloth', 'poultice')
def _(a):
    a.p('M16 46 Q20 78 38 82 H62 Q80 78 84 46').e(50, 46, 34, 9, 1).p('M36 82 L32 91 H68 L64 82', -1).p('M56 48 L80 8 Q84 4 88 8 Q90 12 86 15 L66 50', 5).p('M22 40 Q10 30 14 14 Q28 18 30 40 M16 18 L28 38', 4).p('M36 40 Q32 26 42 18 Q50 28 44 40 M41 22 V38', 3).p('M20 58 Q50 68 80 58', 3, .6)

@lib('quern', 'quern', 'hand quern', 'rotary hand quern', 'milling hopper', 'rotary mill', 'crank quern')
def _(a):
    a.e(50, 44, 32, 12, 3).p('M18 44 V56 A32 12 0 0 0 82 56 V44', 2).p('M12 60 V74 A38 14 0 0 0 88 74 V60 A38 14 0 0 1 82 66', 0).e(50, 43, 7, 2.6, 5).p('M70 40 V14 M66 12 H74 V20 H66 Z', 6).p('M36 38 L44 42 M58 47 L68 50 M34 50 L44 46', 4, .6)
    for x, y in ((8, 82), (16, 88), (86, 88), (94, 82), (26, 92)): a.dot(x, y, 1.1, 5)

@lib('metate', 'metate', 'grinding slab', 'cacao grinding metate', 'baking stone', 'flatbread baking stone', 'push pull quern')
def _(a):
    a.p('M8 50 Q48 62 90 34 L94 44 Q54 74 12 62 Z').p('M8 50 Q26 34 58 28 Q80 26 90 34', 1).p('M20 64 L18 86 H26 L30 68 M66 62 L68 84 H76 L74 56 M46 68 V88 H52 V68', -1).p('M34 40 Q44 28 62 30 Q70 36 58 42 Q42 48 34 40 Z', 5)
    for x, y in ((28, 46), (34, 50), (44, 51), (68, 38), (74, 36)): a.dot(x, y, 1, 4)

@lib('bread', 'bread', 'grain bread', 'bread pan', 'bread culture', 'sourdough')
def _(a):
    a.p('M8 58 Q8 30 50 28 Q92 30 92 58 Q92 76 50 76 Q8 76 8 58 Z').p('M26 38 Q34 46 30 58 M44 34 Q52 44 48 58 M62 34 Q70 44 66 58', 4).p('M12 64 Q50 74 88 64', 3, .6).steam(34, 50, 66, y=22, h=14).p('M4 82 H96 V88 H4 Z', -1)

@lib('sheaf', 'sheaf', 'sheaf binding', 'grain bundler', 'reed bundle', 'straw bundle', 'reed panel', 'thatched straw bundle', 'plant binding strip')
def _(a):
    for i in range(9): u = (i - 4) * 9; a.p(f'M{f(50+u*.8)} 92 Q{f(50+u*.2)} 62 {f(50+u*.16)} 58 Q{f(50+u*.5)} 34 {f(50+u*1.05)} {f(14+abs(u)*.28)}', 2 - abs(i - 4))
    for i in range(9):
        u = (i - 4) * 9; x, y = 50 + u * 1.05, 14 + abs(u) * .28; a.p(f'M{f(x)} {f(y)} q-4 -3 -2 -8 q5 2 2 8 M{f(x-u*.05)} {f(y+7)} q-5 -1 -5 -6 M{f(x-u*.05)} {f(y+7)} q5 -1 5 -6', 3, .8)
    a.p('M36 56 Q50 62 64 56 V63 Q50 69 36 63 Z', 6)

@lib('bale', 'bale', 'straw bale')
def _(a):
    a.box(10, 40, 58, 40, 20).p('M26 40 L46 26 M50 40 L70 26 M26 40 V80 M50 40 V80', 4)
    for x, y in ((14, 48), (32, 52), (56, 46), (18, 62), (36, 68), (54, 60), (16, 74), (40, 76), (58, 74)): a.p(f'M{x} {y} l6 -2 M{x+1} {y+3} l5 0', 3, .6)
    a.p('M8 84 l6 -3 M70 84 l7 2 M30 86 l6 -1', 2, .6)

@lib('sieve', 'sieve', 'sifting sieve', 'flour sieve', 'winnowing tray', 'catching tray')
def _(a):
    a.e(46, 34, 36, 13, 3).p('M10 34 V44 A36 13 0 0 0 82 44 V34', 1)
    for i in range(1, 9): x = 10 + i * 8; h = 13 * math.sqrt(max(0, 1 - ((x - 46) / 36) ** 2)); a.ln((x, 34 - h), (x, 34 + h), z=2, o=.7)
    for y in (26, 30, 34, 38, 42): w = 36 * math.sqrt(max(0, 1 - ((y - 34) / 13) ** 2)); a.ln((46 - w, y), (46 + w, y), z=2, o=.7)
    a.p('M82 38 L97 32 M82 43 L98 37', 4).p('M22 90 Q46 66 70 90 Z', 0)
    for i, x in enumerate((30, 38, 46, 54, 62, 42, 50)): a.dot(x, 62 + (i * 5) % 14, 1, 4)

@lib('shovel', 'shovel', 'winnowing shovel', 'clearing shovel', 'cultivation tool', 'socketed tool', 'spade')
def _(a):
    a.p('M47 14 H53 V54 H47 Z').p('M40 6 H60 V14 H40 Z M45 8.6 H55 V11.6 H45 Z', 3).p('M32 54 H68 V74 Q68 90 50 96 Q32 90 32 74 Z', 4).p('M50 56 V84 M38 58 V72 M62 58 V72', 5, .5)

@lib('digging_stick', 'dibble stick', 'digging stick', 'herding staff', 'staff', 'plough handle', 'tether stake', 'alignment stake', 'retting tool', 'breaking tool', 'weft tool', 'cart pole', 'chariot pole')
def _(a):
    a.p('M34 8 Q30 4 36 3 Q42 4 41 10 L56 74 L55 88 L49 76 Z').p('M42 40 L58 34 M43 46 L59 40', 4).p('M22 86 Q38 78 48 84 Q56 94 72 84 Q80 80 88 86', 2).p('M38 14 Q44 40 50 66', 3, .5).c(70, 78, 3, 4).c(30, 78, 2.4, 4)

@lib('winnowing_fork', 'winnowing fork', 'fork', 'rake', 'threshing flail', 'flexible joint')
def _(a):
    a.p('M22 94 L58 42 L62 45 L27 97 Z').p('M54 46 Q62 34 58 12 M58 44 Q70 32 74 8 M62 46 Q76 38 88 14', 4).p('M52 40 L68 50', 5).p('M10 20 l5 -3 M20 34 l6 1 M30 14 l3 5 M8 46 l5 -4', 2, .6)

@lib('harrow', 'harrow', 'field harrow', 'drag harrow', 'spike harrow')
def _(a):
    a.pg((8, 56), (32, 34), (92, 34), (68, 56), z=2).p('M16 49 H76 M24 41 H84 M28 56 L52 34 M48 56 L72 34', 3)
    for x, y in ((10, 56), (24, 56), (38, 56), (52, 56), (66, 56), (76, 49), (84, 42), (91, 35)): a.p(f'M{x-1.8} {y} L{x} {y+15} L{x+1.8} {y}', 0)
    a.p('M50 34 L56 12 M72 34 L56 12', 1).c(56, 10, 3, 4).p('M4 82 q5 -5 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0', -2, .7)

@lib('comb', 'comb', 'sorting comb', 'heckling comb')
def _(a):
    a.p('M8 22 Q50 8 92 22 V42 H8 Z').p('M14 36 H86', 3, .6).c(50, 26, 4, 4).c(28, 28, 2, 4).c(72, 28, 2, 4)
    for i in range(12): x = 10 + i * 6.9; a.p(f'M{f(x)} 42 L{f(x+.8)} {88 if i not in (0,11) else 84} L{f(x+4)} 42', 1)

@lib('crane', 'crane', 'lever crane', 'treadwheel crane', 'counterweight crane', 'lifting shears', 'shaduf')
def _(a):
    a.p('M40 92 L48 40 L56 92 M43 74 H53').p('M8 62 L90 12 L92 16 L10 66 Z', 4).c(48, 39, 3.4, 5).p('M4 58 H20 V76 H4 Z', 5).p('M88 14 V52', 3).p('M80 52 H96 L93 66 H83 Z', 5).p('M80 52 Q88 42 96 52', 4, .8).ground(94)

@lib('ramp', 'plane ramp', 'inclined plane ramp', 'ramp')
def _(a):
    a.p('M4 86 H76 V38 Z').p('M76 86 L92 76 V28 L76 38 M4 86 L20 76 L92 28', -2).p('M34 50 L52 38 L62 52 L44 64 Z', 5).p('M34 50 L42 42 L60 30 L52 38 M60 30 L70 44 L62 52', 4).p('M20 60 L30 52 M24 66 L34 60', 3, .8).ground(88)

@lib('pump', 'pump', 'piston pump', 'screw pump', 'archimedes screw', 'check valve', 'valve')
def _(a):
    a.p('M12 74 L72 14 L86 28 L26 88 Z').e(79, 21, 5, 10, 4, 1, 45)
    for i in range(6): x, y = 18 + i * 10, 80 - i * 10; a.p(f'M{x-3} {y-9} Q{x+9} {y-6} {x+8} {y+2}', 4)
    a.p('M84 14 L94 4 M88 2 L98 10', 5).p('M88 28 q6 10 2 22', 3, .8).waves(90, 2, 40, 2)

@lib('screen_building', 'horn', 'ram horn')
def _(a):
    a.p('M8 40 Q30 8 64 14 Q96 24 90 58 Q84 84 58 86 L54 74 Q74 72 76 54 Q78 34 58 28 Q36 24 22 48 Z').e(15, 44, 4, 8.4, 4, 1, 58).p('M34 24 L42 34 M50 16 L52 28 M68 17 L64 30 M84 30 L72 38 M91 48 L77 50 M86 68 L74 62 M72 82 L66 70', 3, .8)

@lib('fish_spear', 'fish spear point', 'spear point', 'fish spear', 'spear')
def _(a):
    a.p('M8 92 L56 40 L60 44 L12 96 Z').p('M54 42 L60 28 L68 34 L58 46 Z', 3).p('M60 28 L92 6 L68 34 M66 24 L74 30 M74 18 L81 24', 4).p('M46 46 L54 54 M42 50 L50 58', 5).waves(80, 40, 96, 2)

@lib('plank_joint', 'butt joint', 'joined beam', 'scarf joined beam', 'riveted joint', 'pegged butt joint')
def _(a):
    a.p('M4 40 H52 L38 62 H4 Z M4 40 L14 30 H62 L52 40', 2).p('M56 40 H86 V62 H42 Z M86 40 L96 30 V52 L86 62 M56 40 L66 30 H96', 0)
    for x, y in ((40, 48), (50, 56), (58, 48)): a.c(x, y, 2.6, 5)
    a.p('M8 46 H34 M10 54 H30 M66 46 H82 M62 55 H80', 3, .5).p('M46 26 V12 M42 12 H50 M45 26 h2', 4)

@lib('stand', 'pot stand', 'pot trivet', 'court witness stand', 'milking stool', 'birthing stool', 'stool')
def _(a):
    a.e(50, 32, 30, 10, 3).p('M20 32 V38 A30 10 0 0 0 80 38 V32', 2).p('M28 44 L20 90 H27 L35 47 M72 44 L80 90 H73 L65 47 M47 48 V94 H53 V48').p('M25 70 L48 76 L76 70', 1).p('M34 30 Q50 36 66 30', 4, .6)

@lib('window', 'window', 'came window', 'glazed window', 'lead came window')
def _(a):
    a.p('M18 90 V34 Q18 8 50 8 Q82 8 82 34 V90 Z').p('M24 84 V36 Q24 14 50 14 Q76 14 76 36 V84 Z', 2).p('M50 14 V84 M24 40 H76 M24 62 H76 M24 40 L50 62 L76 40 M24 62 L50 84 L76 62 M37 18 L50 40 L63 18', 3).c(50, 40, 6, 5)

@lib('lens_item', 'glass reticle blank', 'optical reticle', 'polished optical glass', 'lens')
def _(a):
    a.p('M36 10 Q66 50 36 90 Q6 50 36 10 Z').e(74, 50, 14, 32, 2).p('M74 18 V82 M60 50 H88', 4).e(74, 50, 6, 14, 4, .8).p('M22 38 Q24 28 30 22', 4, .7).p('M2 40 L30 40 L60 48 M2 60 L30 60 L60 52', -2, .6)

@lib('panel_painting', 'tempera panel', 'panel', 'gilded tempera panel')
def _(a):
    a.p('M16 92 V32 Q16 8 50 6 Q84 8 84 32 V92 Z').p('M22 86 V34 Q22 14 50 12 Q78 14 78 34 V86 Z', 2).c(50, 40, 16, 3, .8).c(50, 42, 9, 5).p('M30 86 Q30 60 44 56 L50 64 L56 56 Q70 60 70 86', 5).p('M46 41 h2 M52 41 h2 M48 47 h4', 6, .8)

@lib('writing_desk', 'writing desk', 'desk', 'copyist writing desk')
def _(a):
    a.p('M10 50 L26 34 H92 L78 50 Z', 2).p('M10 50 V56 H78 V50 M78 56 L92 40 V34').p('M16 56 V92 M72 56 V92 M88 44 V80 M30 56 V80').p('M34 45 L42 37 H62 L56 45 Z', 4).p('M66 42 L84 14 Q80 28 70 42', 5).p('M24 44 q3 -6 7 0 v2 h-7 Z', 5)

@lib('reed_pen', 'reed pen', 'reed stylus', 'stylus', 'inked reed pen', 'pen')
def _(a):
    a.p('M10 90 L20 70 L82 8 Q90 6 90 14 L30 80 Z').p('M20 70 L30 80 M10 90 L22 78', 4).p('M36 54 L46 64 M60 30 L70 40', 3, .8).p('M52 92 q6 -6 12 0 t12 0 t12 0', 3).p('M66 66 H88 L84 82 H70 Z', 1).e(77, 66, 11, 3, 2)

@lib('rock_art', 'oracle bone script', 'bone script', 'chinese oracle bone script')
def _(a):
    a.p('M30 6 H60 Q66 14 60 24 Q74 50 84 78 Q72 96 44 92 Q20 90 18 74 Q32 48 34 24 Q26 14 30 6 Z').p('M40 40 V52 M35 45 H45 M52 38 L58 50 M58 38 L52 50 M38 62 h8 v8 h-8 Z M54 60 V74 M50 64 H60 M50 70 H60 M32 78 l5 6 l5 -6 M56 82 h9', 4).p('M46 30 L48 88', 2, .5).p('M46 56 L36 60 M48 76 L60 80', 3, .6)

@lib('mapped_water', 'tide observation', 'nilometer field gate', 'measuring trough', 'water share marker', 'distribution share marker', 'nilometer')
def _(a):
    a.p('M44 8 H56 V92 H44 Z', 3)
    for i in range(9): a.ln((44, 14 + i * 9), (52 if i % 2 else 56, 14 + i * 9), z=4, o=1)
    a.p('M4 40 H22 V54 H32 V68 H40 M96 40 H78 V54 H68 V68 H60', 0).waves(60, 22, 80, 1).waves(72, 34, 70, 2)
