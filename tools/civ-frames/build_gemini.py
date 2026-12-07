"""Add the animation strips cut from the 5 green-screen sheets (merchant + donkey, lantern post, deer, perched bird) to public/assets/civ-iso.
The sheets have a #00FF00 background and a thin dark grid; grids are 6x6 (merchant), 4x4 (lantern), 8x8 (deer/bird) - NOT the sizes in the old slice script.
Every strip uses one shared crop box so frames keep their relative position (feet do not jump). Writes anim_<key>.png + <key>.png + manifest entries.
usage: python3 tools/civ-frames/build_gemini.py <dir with the 5 viecN_*.png> [civ-iso dir]"""
import json, os, sys
import numpy as np
from PIL import Image

SRC = sys.argv[1]; DST = sys.argv[2] if len(sys.argv) > 2 else 'public/assets/civ-iso'
INSET = 6

def key_green(a):
    """Chroma key: how far green exceeds red/blue decides the alpha; green spill on soft edges is pulled back."""
    r, g, b = [a[:, :, i].astype(int) for i in range(3)]
    d = g - np.maximum(r, b)
    alpha = np.clip((115 - d) / 70.0, 0, 1)
    out = a.copy(); out[:, :, 3] = (alpha * 255).astype(np.uint8)
    edge = (alpha > 0) & (alpha < 1) | ((alpha == 1) & (d > 25))
    out[:, :, 1] = np.where(edge, np.minimum(g, np.maximum(r, b) + 12), g).astype(np.uint8)
    return out

def cell(im, cols, rows, c, r):
    w, h = im.size; cw, ch = w / cols, h / rows
    box = (round(c * cw) + INSET, round(r * ch) + INSET, round((c + 1) * cw) - INSET, round((r + 1) * ch) - INSET)
    return key_green(np.asarray(im.crop(box).convert('RGBA')).copy())

def lift(a):   # the renderers already darken at night, so a painted lit frame is brightened to avoid a double dusk
    a = a.copy(); a[:, :, :3] = np.clip(a[:, :, :3].astype(float) * 1.9 + 14, 0, 255).astype(np.uint8); return a

# key -> (sheet file, cols, rows, [(col, row)...], fps, brighten)
S = {'m': ('viec2_merchant_donkey_8x4_00FF00.png', 6, 6), 'l': ('viec3_lantern_post_4x2_day_night_00FF00.png', 4, 4), 'd': ('viec5_deer_bird_perch_00FF00.png', 8, 8)}
def row(sh, r, cs): return [(sh, c, r) for c in cs]
ANIMS = {
    # trader at the fire: the man talks and offers wares beside the loaded donkey (row 5 of the merchant sheet)
    'npc_trader': (row('m', 4, range(6)), 4, False),
    # lantern post: 4 calm day frames, 7 flickering lit frames (the 8th has a watermark in the corner)
    'prop_lantern': (row('l', 0, range(4)), 1.5, False),
    'prop_lantern_lit': (row('l', 2, range(4)) + row('l', 3, range(3)), 7, True),
    'critter_deer_walk': (row('d', 0, range(8)), 9, False),
    'critter_deer_run': (row('d', 2, range(8)), 14, False),
    'critter_deer_alert': (row('d', 4, range(4)), 2.5, False),
    # bird on a twig: look around, hop, wings (row 5 cols 5-8, row 6 cols 5-6)
    'critter_perch': (row('d', 4, range(4, 8)) + row('d', 5, range(4, 6)), 2.5, False),
}
man = json.load(open(os.path.join(DST, 'manifest.json'))); man.setdefault('anims', {})
sheets = {k: Image.open(os.path.join(SRC, v[0])).convert('RGBA') for k, v in S.items()}
for key, (frames, fps, bright) in ANIMS.items():
    cells = [cell(sheets[sh], S[sh][1], S[sh][2], c, r) for sh, c, r in frames]
    if bright: cells = [lift(c) for c in cells]
    ys = np.concatenate([np.where(c[:, :, 3] > 24)[0] for c in cells]); xs = np.concatenate([np.where(c[:, :, 3] > 24)[1] for c in cells])
    y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
    ims = [Image.fromarray(c[y0:y1, x0:x1]) for c in cells]; w, h = ims[0].size
    strip = Image.new('RGBA', (w * len(ims), h))
    for i, im in enumerate(ims): strip.paste(im, (i * w, 0))
    strip.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(DST, f'anim_{key}.png'), optimize=True)
    ims[0].save(os.path.join(DST, f'{key}.png'), optimize=True)
    man['sprites'][key] = {'w': w, 'h': h}
    man['anims'][key] = {'n': len(ims), 'night': False, 'w': w, 'h': h, 'fps': fps}
    print(key, len(ims), 'frames', w, 'x', h)
json.dump(man, open(os.path.join(DST, 'manifest.json'), 'w'), indent=1)
