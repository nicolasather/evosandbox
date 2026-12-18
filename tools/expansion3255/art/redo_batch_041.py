"""Batch 41 (items 2000-2049). Television, streaming, internet culture, cinema technology, VFX and display hardware.
Layered line glyphs in the 100x100 stroke-only standard."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]
GROUND = (4, [P('M14 86 L86 86', 0.4, 1)])
DOT = (6, [C(76, 24, 2, 0.6, 1)])

def tail(*extra):
    return [GROUND, DOT, *extra]

def tv(x=20, y=24, w=60, h=44):
    return [R(x, y, w, h, 3, None, 1.2), R(x + 6, y + 6, w - 12, h - 12, 1, 0.4, 1), P(f'M{x+20} {y+h+6} L{x+w/2} {y+h} L{x+w-20} {y+h+6}', 0.4, 1)]

def phone(x=36, y=18, w=28, h=64):
    return [R(x, y, w, h, 4, None, 1.2), P(f'M{x+10} {y+6} L{x+w-10} {y+6} M{x+w/2-4} {y+h-8} L{x+w/2+4} {y+h-8}', 0.4, 1)]

def camera(x=20, y=36):
    return [R(x, y, 40, 28, 3, None, 1.2), P(f'M{x+40} {y+10} L{x+54} {y+4} L{x+54} {y+24} L{x+40} {y+18}', None, 1.1), C(x+20, y+14, 7, 0.5, 1)]

D = {}
D['star_trek'] = [(0, [P('M50 16 L58 40 L84 40 L63 55 L70 80 L50 66 L30 80 L37 55 L16 40 L42 40 Z', None, 1.2), C(50, 50, 5, 0.5, 1)]), *tail()]
D['the_twilight_zone'] = [(0, tv(22, 28, 56, 40) + [P('M34 48 L46 48 M54 48 L66 48', 0.4, 1), C(50, 60, 2, 0.6, 1)]), *tail()]
D['sesame_street'] = [(0, [R(20, 30, 26, 46, 2, None, 1.2), R(54, 40, 26, 36, 2, None, 1.2), C(33, 40, 4, None, 1.1), C(67, 50, 4, None, 1.1), P('M20 80 L80 80', 0.3, 1)]), *tail()]
D['planet_earth_documentary'] = [(0, [C(50, 50, 26, None, 1.3), P('M26 40 C40 34 50 46 60 40 C70 36 74 50 72 62 C60 66 50 58 40 66 C32 60 26 54 26 40 Z', 0.5, 1), P('M30 80 L70 80', 0.3, 1), C(78, 22, 2, 0.6, 1)]), *tail()]
D['blue_planet_documentary'] = [(0, [C(50, 50, 26, None, 1.3), P('M30 46 C40 40 46 52 56 46 C64 42 70 50 68 58', 0.5, 1), P('M34 62 C44 58 52 66 64 60', 0.4, 1), C(78, 22, 2, 0.6, 1)]), *tail()]
D['the_beatles_on_television'] = [(0, tv(20, 26, 60, 40) + [P('M34 40 L36 44 M46 36 L46 44 M56 40 L58 44 M66 36 L66 44', 0.4, 1), P('M30 74 L70 74', 0.3, 1)]), *tail()]
D['mtv'] = [(0, tv(20, 28, 60, 40) + [P('M34 48 L44 40 L54 54 L64 42', None, 1.1), P('M26 76 L74 76', 0.4, 1)]), *tail()]
D['music_video'] = [(0, [R(20, 30, 60, 40, 2, None, 1.2), P('M28 60 L40 44 L50 56 L62 40 L72 60', None, 1.1), C(50, 36, 4, 0.5, 1), P('M16 80 L84 80', 0.3, 1)]), *tail()]
D['sitcom'] = [(0, [R(16, 24, 68, 50, 2, None, 1.2), P('M28 36 L72 36', 0.4, 1), C(40, 52, 6, None, 1.1), C(60, 52, 6, None, 1.1), P('M34 66 L66 66', 0.4, 1)]), *tail()]
D['soap_opera'] = [(0, [R(18, 26, 64, 46, 3, None, 1.2), C(36, 46, 6, None, 1.1), P('M28 40 C30 30 42 30 44 40', 0.4, 1), P('M56 40 L70 40 M54 56 L70 56', 0.4, 1), P('M18 80 L82 80', 0.3, 1)]), *tail()]
D['reality_television'] = [(0, tv(18, 26, 64, 42) + [C(50, 46, 8, None, 1.1), P('M40 40 L40 52 M60 40 L60 52', 0.4, 1), P('M30 78 L70 78', 0.3, 1)]), *tail()]
D['news_broadcast'] = [(0, tv(20, 24, 60, 40) + [R(24, 56, 52, 10, 0, 0.5, 1), P('M30 61 L70 61', 0.4, 1)]), *tail()]
D['teletext'] = [(0, tv(20, 24, 60, 42) + [P('M28 34 L72 34 M28 42 L56 42 M28 50 L64 50', 0.4, 1)]), *tail()]
D['streaming_service'] = [(0, [C(50, 46, 22, None, 1.2), P('M44 36 L44 56 L60 46 Z', None, 1.1), P('M28 76 C36 70 64 70 72 76', 0.4, 1), C(76, 24, 2, 0.6, 1)]), *tail()]
D['video_on_demand'] = [(0, tv(20, 24, 60, 42) + [P('M44 40 L58 46 L44 54 Z', None, 1.1), P('M30 80 L70 80', 0.3, 1)]), *tail()]
D['podcast'] = [(0, [R(42, 22, 16, 36, 8, None, 1.2), P('M30 46 C30 66 70 66 70 46 M50 66 L50 80 M40 80 L60 80', None, 1.2), C(50, 34, 2, 0.6, 1)]), *tail()]
D['web_series'] = [(0, [R(18, 30, 64, 40, 2, None, 1.2), R(28, 36, 16, 10, 0, 0.5, 1), R(50, 36, 22, 10, 0, 0.5, 1), P('M28 56 L72 56 M28 62 L60 62', 0.4, 1)]), *tail()]
D['youtube_culture'] = [(0, [R(18, 28, 64, 44, 10, None, 1.2), P('M44 38 L62 50 L44 62 Z', None, 1.2), P('M22 80 L78 80', 0.3, 1)]), *tail()]
D['livestream'] = [(0, tv(20, 26, 60, 40) + [C(74, 26, 3, None, 1.1), P('M70 26 C74 22 74 30 70 26', 0.4, 1), P('M30 78 L70 78', 0.3, 1)]), *tail()]
D['internet_meme'] = [(0, [R(20, 20, 60, 60, 2, None, 1.2), C(40, 42, 4, None, 1.1), C(60, 42, 4, None, 1.1), P('M34 62 C44 74 56 74 66 62', None, 1.1), P('M20 50 L80 50', 0.3, 1)]), *tail()]
D['viral_challenge'] = [(0, [C(50, 40, 14, None, 1.2), P('M30 40 L26 26 M70 40 L74 26', 0.4, 1), P('M40 58 L36 80 M60 58 L64 80', None, 1.1), P('M18 30 L24 22 M82 30 L76 22', 0.4, 1)]), *tail()]
D['fan_fiction'] = [(0, [P('M22 24 L22 76 C34 70 46 80 50 76 C54 80 66 70 78 76 L78 24 C66 30 54 20 50 24 C46 20 34 30 22 24 Z', None, 1.2), P('M50 24 L50 76', 0.4, 1), P('M30 40 L42 40 M30 50 L42 50 M58 40 L70 40', 0.3, 1)]), *tail()]
D['cosplay'] = [(0, [C(50, 28, 8, None, 1.2), P('M40 38 L60 38 L70 62 L30 62 Z', None, 1.2), P('M36 62 L34 84 M64 62 L66 84', None, 1.1), P('M30 44 L20 56 M70 44 L80 56', 0.4, 1)]), *tail()]
D['motion_picture_camera'] = [(0, camera(20, 36) + [C(68, 44, 10, None, 1.1), C(68, 44, 3, 0.5, 1), P('M30 64 L30 74 M50 64 L50 74', 0.4, 1)]), *tail()]
D['kinetoscope'] = [(0, [R(22, 40, 56, 30, 3, None, 1.2), C(50, 56, 10, None, 1.1), P('M34 46 L34 64 M66 46 L66 64', 0.3, 1), P('M30 80 L70 80', 0.3, 1)]), *tail()]
D['projector'] = [(0, [R(20, 40, 40, 26, 3, None, 1.2), P('M60 46 L80 36 L80 70 L60 60', None, 1.1), C(40, 53, 6, 0.5, 1), P('M30 66 L22 80 M50 66 L58 80', 0.4, 1)]), *tail()]
D['technicolor'] = [(0, [C(40, 50, 16, 0.5, 1.2), C(56, 50, 16, 0.5, 1.2), C(48, 38, 16, 0.5, 1.2), P('M40 50 L56 50', 0.3, 1)]), *tail()]
D['cinemascope'] = [(0, [R(12, 36, 76, 28, 1, None, 1.2), P('M30 36 L30 64 M50 36 L50 64 M70 36 L70 64', 0.3, 1), P('M16 80 L84 80', 0.3, 1)]), *tail()]
D['imax'] = [(0, [R(12, 26, 76, 48, 1, None, 1.3), P('M24 36 L76 36 M24 64 L76 64', 0.3, 1), C(50, 50, 8, 0.5, 1)]), *tail()]
D['digital_cinema'] = [(0, [R(18, 30, 64, 40, 2, None, 1.2), P('M30 46 L30 56 M40 40 L40 62 M50 46 L50 56 M60 40 L60 62 M70 46 L70 56', 0.4, 1), P('M30 80 L70 80', 0.3, 1)]), *tail()]
D['computer_generated_imagery'] = [(0, [P('M50 20 L80 36 L80 66 L50 82 L20 66 L20 36 Z', None, 1.2), P('M50 20 L50 82 M20 36 L80 66 M80 36 L20 66', 0.3, 1)]), *tail()]
D['ray_tracing'] = [(0, [R(18, 22, 64, 56, 1, None, 1.2), P('M18 78 L50 46 L82 78', 0.4, 1), P('M30 34 L70 34 M40 56 L60 40', 0.3, 1), C(60, 60, 5, 0.5, 1)]), *tail()]
D['virtual_production'] = [(0, [R(18, 24, 64, 36, 2, None, 1.2), P('M18 60 L82 60 L82 80 L18 80 Z', None, 1), P('M30 40 L50 46 L70 34', 0.4, 1), C(72, 74, 3, 0.5, 1)]), *tail()]
D['green_screen'] = [(0, [R(20, 20, 60, 60, 1, None, 1.2), P('M20 46 C40 40 60 50 80 44', 0.4, 1), C(50, 62, 8, None, 1.1), P('M32 80 L28 86 M68 80 L72 86', 0.3, 1)]), *tail()]
D['rototoscoping'] = [(0, [C(36, 40, 6, None, 1.2), P('M30 46 L24 74 M42 46 L48 72 M36 52 L44 56', None, 1.1), P('M58 30 L76 30 M58 40 L76 40 M58 50 L76 50', 0.4, 1), P('M16 84 L84 84', 0.3, 1)]), *tail()]
D['cel_animation'] = [(0, [R(22, 24, 56, 50, 2, None, 1.2), C(50, 46, 10, None, 1.1), P('M40 46 L60 46', 0.3, 1), P('M30 62 C40 70 60 70 70 62', 0.4, 1), P('M16 82 L84 82', 0.3, 1)]), *tail()]
D['anime_production'] = [(0, [C(40, 40, 10, None, 1.2), C(62, 46, 6, None, 1.1), P('M34 56 C40 64 50 64 56 56 L54 80 L38 80 Z', None, 1.1), P('M28 30 L36 34 M54 26 L58 34', 0.4, 1)]), *tail()]
D['motion_graphics'] = [(0, [R(22, 26, 24, 24, 0, None, 1.1), C(68, 40, 12, None, 1.1), P('M22 66 L46 66 L34 80 Z', None, 1.1), P('M58 66 C66 56 76 74 82 66', 0.4, 1)]), *tail()]
D['visual_effects_compositing'] = [(0, [R(18, 22, 40, 30, 1, None, 1.1), R(38, 40, 40, 30, 1, 0.5, 1.1), R(56, 52, 26, 26, 1, None, 1.1), P('M18 52 L30 52', 0.3, 1)]), *tail()]
D['volumetric_capture'] = [(0, [P('M50 16 C34 16 30 34 36 46 C30 56 36 80 50 84 C64 80 70 56 64 46 C70 34 66 16 50 16 Z', None, 1.2), P('M42 34 L58 34 M40 56 L60 56 M40 68 L60 68', 0.3, 1), C(76, 26, 2, 0.6, 1)]), *tail()]
D['led_volume_stage'] = [(0, [P('M16 22 L84 22 L84 70 L16 70 Z', None, 1.2), P('M16 80 L84 80', 0.3, 1), P('M50 22 L50 70 M16 46 L84 46', 0.2, 1), P('M26 56 L40 40 L54 56', 0.4, 1)]), *tail()]
D['3d_animation_pipeline'] = [(0, [P('M20 60 L40 30 L80 30 L60 60 Z', None, 1.2), P('M20 60 L20 74 L60 74 L60 60', None, 1.1), P('M60 60 L60 74 L80 60 L80 30', 0.4, 1), P('M30 80 L70 80', 0.3, 1)]), *tail()]
D['film_editing'] = [(0, [R(14, 40, 72, 26, 1, None, 1.2), R(20, 30, 16, 10, 0, 0.5, 1), R(42, 30, 16, 10, 0, 0.5, 1), P('M30 40 L30 66 M46 40 L46 66 M62 40 L62 66', 0.3, 1)]), *tail()]
D['nonlinear_editing_system'] = [(0, [R(16, 26, 68, 42, 2, None, 1.2), P('M28 34 L72 34', 0.4, 1), R(24, 40, 22, 8, 0, 0.5, 1), R(50, 40, 26, 8, 0, 0.5, 1), R(28, 52, 44, 8, 0, 0.5, 1), P('M16 80 L84 80', 0.3, 1)]), *tail()]
D['television_remote_control'] = [(0, [R(38, 20, 24, 60, 6, None, 1.2), C(50, 32, 4, 0.6, 1), P('M44 46 L56 46 M44 54 L56 54 M44 62 L56 62', 0.4, 1)]), *tail()]
D['cathode_ray_television'] = [(0, [R(16, 22, 60, 50, 6, None, 1.2), C(44, 46, 16, None, 1.1), C(44, 46, 8, 0.5, 1), R(70, 40, 10, 14, 1, 0.4, 1), P('M82 38 L84 32 M82 52 L84 58', 0.4, 1)]), *tail()]
D['lcd_television'] = [(0, [R(14, 26, 72, 44, 2, None, 1.2), P('M14 26 L86 26', 0.2, 1), P('M22 34 L40 56 L52 42 L70 60', 0.4, 1), P('M40 70 L60 70 M50 70 L50 74', 0.3, 1)]), *tail()]
D['oled_display'] = [(0, [R(14, 26, 72, 44, 3, None, 1.2), P('M24 36 L76 36 M24 46 L76 46 M24 56 L76 56', 0.2, 1), C(36, 46, 4, 0.6, 1), C(56, 46, 4, 0.6, 1), C(70, 56, 3, 0.5, 1)]), *tail()]
D['e_ink_reader'] = [(0, [R(30, 18, 40, 64, 4, None, 1.2), R(36, 26, 28, 40, 1, 0.4, 1), P('M38 34 L56 34 M38 42 L52 42 M38 50 L56 50', 0.3, 1), C(50, 74, 3, 0.5, 1)]), *tail()]
D['smartphone_camera'] = [(0, phone(36, 18, 28, 64) + [C(50, 36, 4, None, 1.1), C(50, 36, 1.5, 0.5, 1), P('M42 52 L58 52', 0.3, 1)]), *tail()]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[2000:2050]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_041.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 41 written', len(out))
