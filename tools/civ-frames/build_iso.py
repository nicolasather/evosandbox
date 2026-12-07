"""Swap the v4 diorama sprites in public/assets/civ-iso for sprites cut from the new AI sheets (cleaned by clean_sheets.py).
Every key keeps its name, so all three views pick the new art up without code changes; manifest sizes and tile anchors are rewritten.
usage: python3 tools/civ-frames/build_iso.py <cleaned dir with gNN.png + cells.json> [civ-iso dir]"""
import json, os, sys, random
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = sys.argv[1]; DST = sys.argv[2] if len(sys.argv) > 2 else 'public/assets/civ-iso'
META = json.load(open(os.path.join(SRC, 'cells.json')))
_sheets = {}
def sheet(g):
    if g not in _sheets: _sheets[g] = Image.open(os.path.join(SRC, f'{g}.png')).convert('RGBA')
    return _sheets[g]

def fix_bg(a):
    """A few cells kept their sky-blue background: flood it away from the transparent border."""
    h, w = a.shape[:2]; ref = a[8, 8, :3].astype(int)
    close = (np.abs(a[:, :, :3].astype(int) - ref).sum(axis=2) < 70) & (a[:, :, 3] > 0)
    lab, n = ndi.label(close)
    seeds = ndi.binary_dilation(a[:, :, 3] == 0, iterations=3) & close
    keep = set(lab[seeds]); keep.discard(0)
    a = a.copy(); a[np.isin(lab, list(keep)), 3] = 0
    return a

def despill(a):
    """Pink/magenta fringe on soft edges: pull it back to the neighbouring green/brown."""
    al = a[:, :, 3] > 20
    edge = al & ~ndi.binary_erosion(al, iterations=2)
    r, g, b = [a[:, :, i].astype(int) for i in range(3)]
    pink = edge & (r - g > 25) & (b - g > 18)
    a = a.copy()
    a[:, :, 2][pink] = np.minimum(b, g + 6)[pink].astype(np.uint8)
    a[:, :, 0][pink] = np.minimum(r, g + 22)[pink].astype(np.uint8)
    return a

def cut(g, idx, mirror=False, pad=2, fix=False):
    m = META[g]; cw, ch = m['cw'], m['ch']; col, row = idx % m['cols'], idx // m['cols']
    a = np.asarray(sheet(g).crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))).copy()
    if fix: a = fix_bg(a)
    a = despill(a)
    ys, xs = np.where(a[:, :, 3] > 24)
    if not len(ys): raise SystemExit(f'empty cell {g}:{idx}')
    a = a[max(0, ys.min() - pad):ys.max() + 1 + pad, max(0, xs.min() - pad):xs.max() + 1 + pad]
    im = Image.fromarray(a)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if mirror else im

def gray_smoke(im):
    a = np.asarray(im).copy(); l = (a[:, :, :3] @ np.array([0.3, 0.59, 0.11])).astype(np.uint8)
    for i in range(3): a[:, :, i] = np.clip(l.astype(int) * 0.9 + 40, 0, 255)
    a[:, :, 3] = (a[:, :, 3] * 0.55).astype(np.uint8); return Image.fromarray(a)

def snowy(im):
    a = np.asarray(im).astype(float); h, w = a.shape[:2]; rnd = np.random.RandomState(3)
    al = a[:, :, 3] > 40; top = np.where(al.any(0), al.argmax(0), h)
    yy = np.arange(h)[:, None]; depth = (yy - top[None, :]) / (h * 0.62)
    k = np.clip(1 - depth, 0, 1) ** 1.2 * (0.62 + 0.38 * rnd.rand(h, w))
    k = ndi.gaussian_filter(k, 1.2) * al
    for i in range(3): a[:, :, i] = a[:, :, i] * (1 - k * 0.85) + np.array([240, 245, 252])[i] * k * 0.85
    return Image.fromarray(a.astype(np.uint8))

def tile(g, idx, w=128, lip=14, boost=True):
    """Ground tile for the game's 2:1 grid: the AI tiles are steeper (about 1.2:1), so squash the height until the top diamond is
    w x w/2, anchor at the centre of that diamond, and keep only a short lip of the thick slab (the tiles in front hide the rest)."""
    from PIL import ImageEnhance
    im = cut(g, idx, pad=0); k = w / im.width; im = im.resize((w, max(1, round(im.height * k))), Image.LANCZOS)
    al = np.asarray(im)[:, :, 3] > 40; ys, xs = np.where(al)
    corner = (ys[xs <= xs.min() + 1].min() + ys[xs >= xs.max() - 1].min()) / 2.0 - ys.min()
    f = (w / 4.0) / max(8.0, corner)
    im = im.resize((w, max(1, round(im.height * f))), Image.LANCZOS)
    ay = w // 4
    if lip is not None: im = im.crop((0, 0, w, min(im.height, ay + w // 4 + lip)))
    if boost:
        rgb = ImageEnhance.Color(im.convert('RGB')).enhance(1.25); rgb = ImageEnhance.Brightness(rgb).enhance(1.1)
        im = Image.merge('RGBA', (*rgb.split(), im.getchannel('A')))
    return im, (w // 2, ay)

OLD = '/tmp/civ-iso-v4-backup'
def add_foam(water, key):
    """Foam edge: the white pixels of the v4 foam tile, laid over the new water tile in the same place."""
    old = np.asarray(Image.open(os.path.join(OLD, key + '.png')).convert('RGBA')).astype(int)
    mask = ((old[:, :, :3].min(axis=2) > 175) & (old[:, :, 3] > 100)).astype(float)
    m = Image.fromarray((mask * 255).astype(np.uint8)).resize(water.size, Image.LANCZOS)
    m = np.asarray(m.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(1.4))).astype(float) / 255
    a = np.asarray(water).astype(float).copy()
    for i in range(3): a[:, :, i] = a[:, :, i] * (1 - m * 0.9) + 250 * m * 0.9
    return Image.fromarray(a.astype(np.uint8))

# (key, sheet, cell, options)
MAP = []
def add(key, g, idx, **o): MAP.append((key, g, idx, o))
for i, c in enumerate([0, 1, 2, 3, 4]): add(f'tile_grass_{i}', 'g34', c, tile=True)
add('tile_dirt', 'g34', 24, tile=True); add('tile_cobble', 'g34', 28, tile=True)
add('tile_sand', 'g34', 36, tile=True); add('tile_sand_1', 'g34', 37, tile=True)
add('tile_water', 'g20', 0, tile=True)
add('tile_cliff_edge_L', 'g34', 40, tile=True, lip=None); add('tile_cliff_edge_R', 'g34', 41, tile=True, lip=None)
add('foam_straight', 'g20', 1, tile=True, foam='foam_straight'); add('foam_corner', 'g20', 2, tile=True, foam='foam_corner')
for i, c in enumerate(range(28, 36)): add(f'prop_cobble_{i}', 'g34', c)
for i, c in enumerate([0, 2, 4, 6]): add(f'tree_con_{i}', 'g31', c)
for i, c in enumerate([8, 9, 10, 11]): add(f'tree_br_{i}', 'g31', c)
add('tree_fruit_0', 'g32', 0); add('tree_fruit_1', 'g32', 4)
add('tree_br_autumn', 'g27', 0); add('tree_br_winter', 'g27', 8); add('tree_con_winter', 'g31', 0, snowy=True)
for i, c in enumerate([0, 8, 1, 9]): add(f'bush_{i}', 'g38', c)
for i, c in enumerate([24, 32, 40, 25]): add(f'flowers_{i}', 'g38', c)
add('reeds_0', 'g38', 16); add('reeds_1', 'g38', 18)
for i, c in enumerate([5, 6, 7]): add(f'rock_{i}', 'g40', c)
for i, c in enumerate([0, 2, 4, 6]): add(f'fire_{i}', 'g25', c)
for i, c in enumerate([19, 20, 21, 22, 23, 24]): add(f'smoke_{i}', 'g25', c, smoke=True)
add('puddle', 'g39', 8); add('puddle_1', 'g39', 10)
add('prop_woodpile', 'g40', 3); add('prop_woodpile_b', 'g40', 2); add('prop_stonepile', 'g40', 7)
add('res_stump', 'g39', 12); add('prop_pier', 'g35', 9)
add('res_bush_full', 'g39', 24); add('res_bush_part', 'g39', 25); add('res_bush_empty', 'g39', 26)
add('res_rock_full', 'g40', 7); add('res_rock_part', 'g40', 6); add('res_rock_empty', 'g40', 4)
add('res_wood_full', 'g40', 3); add('res_wood_part', 'g40', 2); add('res_wood_empty', 'g40', 0)
for k, st in {'shelter': ['g07:1', 'g07:2', 'g07:4'], 'house': ['g07:6', 'g07:12', 'g07:14'], 'storage': ['g07:10', 'g07:8', 'g07:9'],
              'workshop': ['g28:5', 'g28:7', 'g28:8'], 'granary': ['g28:9', 'g28:11', 'g28:13'], 'forge': ['g30:0', 'g30:2', 'g30:3'],
              'market': ['g30:4', 'g30:6', 'g30:7'], 'well': ['g30:13', 'g30:15', 'g30:14'], 'assembly': ['g26:15', 'g30:5', 'g26:12'],
              'pottery_kiln': ['g28:14', 'g28:15', 'g25:36']}.items():
    for i, s in enumerate(st):
        g, c = s.split(':'); add(f'bld_{k}_{i}', g, int(c), fix=(g == 'g30' and c == '3'))
add('bld_records_hall_2', 'g42', 0); add('gatehouse', 'g42', 1); add('watermill', 'g29', 15); add('orchard', 'g32', 0)
add('prop_bridge', 'g29', 11); add('prop_bridge_1', 'g29', 11, mirror=True)
add('prop_channel', 'g29', 7); add('prop_channel_1', 'g29', 7, mirror=True)
add('prop_fence', 'g30', 10); add('prop_rack', 'g40', 19)
for k, (g, c) in {'farm_bare': ('g30', 8), 'farm_plowed': ('g30', 9), 'farm_furrow': ('g30', 10), 'farm_grow': ('g30', 11), 'farm_grow_1': ('g36', 2), 'farm_ripe': ('g30', 12)}.items(): add(k, g, c)

man = json.load(open(os.path.join(DST, 'manifest.json')))
for key, g, idx, o in MAP:
    if o.get('tile'):
        im, (ax, ay) = tile(g, idx, lip=o.get('lip', 14))
        if o.get('foam'): im = add_foam(im, o['foam'])
        man['sprites'][key] = {'w': im.width, 'h': im.height, 'ax': ax, 'ay': ay}
    else:
        im = cut(g, idx, mirror=o.get('mirror', False), fix=o.get('fix', False))
        if o.get('smoke'): im = gray_smoke(im)
        if o.get('snowy'): im = snowy(im)
        man['sprites'][key] = {'w': im.width, 'h': im.height}
    im.save(os.path.join(DST, f'{key}.png'), optimize=True)
# ---- animated sprites: key -> (frames [(sheet, cell)...], fps, optional night frame). Written as a strip anim_<key>.png (day frames, then the night one) ----
def F(g, *cells): return [(g, c) for c in cells]
ANIMS = {
    'fire_loop': (F('g25', *range(10)), 12, None),
    'bld_market_2': (F('g26', 7, 8, 9, 10, 11), 5, ('g33', 8)),
    'watermill': (F('g26', 0, 1, 2, 1), 4, ('g33', 13)),
    'bld_well_2': (F('g35', 4, 5, 6, 7), 1.5, ('g33', 10)),
    'prop_pier': (F('g35', 9, 10, 11, 12, 13, 14), 3, ('g33', 11)),
    'bld_house_2': (F('g36', 14, 14, 15, 15), 1, ('g33', 3)),
    'bld_storage_2': (F('g36', 12, 13), 0.8, ('g33', 6)),
    'gatehouse': (F('g42', 1, 2, 3, 2), 1, None),
    'farm_ripe': (F('g36', *range(3, 11)), 4, ('g33', 9)),
    'bld_assembly_2': (F('g35', 0, 1, 2, 1), 3, None),
    'bld_pottery_kiln_2': (F('g25', *range(36, 42)), 8, None),
    'bld_forge_2': (F('g30', 3), 1, ('g33', 7)),
    'bld_shelter_2': (F('g07', 4), 1, ('g33', 1)),
    'bld_workshop_2': (F('g28', 8), 1, ('g33', 5)),
    # wind: the sheets hold 8 sway frames per tree; each variant starts at a different frame so trees do not move in unison
    **{f'tree_con_{i}': (F('g31', *[(j + 2 * i) % 8 for j in range(8)]), 5, None) for i in range(4)},
    **{f'tree_br_{i}': (F('g31', *[8 + (j + 2 * i) % 8 for j in range(8)]), 5, None) for i in range(4)},
    'tree_fruit_0': (F('g32', 0, 1, 2, 3), 4, None), 'tree_fruit_1': (F('g32', 4, 5, 6, 7), 4, None),
    'tree_br_autumn': (F('g27', *range(8)), 5, None), 'tree_br_winter': (F('g27', *range(8, 16)), 4, None),
    'bush_0': (F('g38', *range(6)), 4, None), 'bush_1': (F('g38', *range(8, 14)), 4, None),
    'bush_2': (F('g38', 2, 3, 4, 5, 0, 1), 4, None), 'bush_3': (F('g38', 10, 11, 12, 13, 8, 9), 4, None),
    'flowers_0': (F('g38', *range(24, 30)), 4, None), 'flowers_1': (F('g38', *range(32, 38)), 4, None),
    'flowers_2': (F('g38', *range(40, 46)), 4, None), 'flowers_3': (F('g38', 27, 28, 29, 24, 25, 26), 4, None),
    'reeds_0': (F('g38', *range(16, 24)), 5, None), 'reeds_1': (F('g38', 20, 21, 22, 23, 16, 17, 18, 19), 5, None),
    # ambient animals (drawn by critters.ts)
    'critter_bird': (F('g37', 0, 1, 2, 3), 8, None),
    'critter_butterfly': (F('g37', 16, 17, 20, 21, 22, 23), 10, None),
    'critter_fish': (F('g37', 6, 7, 8, 9, 10, 11), 9, None),
    'critter_deer': (F('g41', 16, 17, 18, 19, 20, 21), 3, None),
}
def raw(g, idx, fix=False):
    m = META[g]; cw, ch = m['cw'], m['ch']; col, row = idx % m['cols'], idx // m['cols']
    a = np.asarray(sheet(g).crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))).copy()
    if fix: a = fix_bg(a)
    return despill(a)
man.setdefault('anims', {})
for key, (frames, fps, night) in ANIMS.items():
    def lift(a):   # the renderers already darken at night, so the painted night frame is brightened to avoid a double dusk
        a = a.copy(); a[:, :, :3] = np.clip(a[:, :, :3].astype(float) * 1.9 + 14, 0, 255).astype(np.uint8); return a
    cells = [raw(g, c, fix=(g, c) == ('g30', 3)) for g, c in frames] + ([lift(raw(*night))] if night else [])
    ys = np.concatenate([np.where(c[:, :, 3] > 24)[0] for c in cells]); xs = np.concatenate([np.where(c[:, :, 3] > 24)[1] for c in cells])
    y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
    ims = [Image.fromarray(c[y0:y1, x0:x1]) for c in cells]; w, h = ims[0].size
    strip = Image.new('RGBA', (w * len(ims), h))
    for i, im in enumerate(ims): strip.paste(im, (i * w, 0))
    strip.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(DST, f'anim_{key}.png'), optimize=True)
    ims[0].save(os.path.join(DST, f'{key}.png'), optimize=True)
    man['sprites'][key] = {'w': w, 'h': h}
    man['anims'][key] = {'n': len(frames), 'night': bool(night), 'w': w, 'h': h, 'fps': fps}
# water tiles: 8 rippling frames of the water tile and of the two foam tiles (same anchor and size as the static ones)
for key, foam in (('tile_water', None), ('foam_straight', 'foam_straight'), ('foam_corner', 'foam_corner')):
    ims = []
    for c in range(8):
        im, _ = tile('g20', c, lip=14)
        ims.append(add_foam(im, foam) if foam else im)
    w, h = ims[0].size; strip = Image.new('RGBA', (w * 8, h))
    for i, im in enumerate(ims): strip.paste(im, (i * w, 0))
    strip.quantize(256, method=Image.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(DST, f'anim_{key}.png'), optimize=True)
    ims[0].save(os.path.join(DST, f'{key}.png'), optimize=True)
    man['anims'][key] = {'n': 8, 'night': False, 'w': w, 'h': h, 'fps': 4}
json.dump(man, open(os.path.join(DST, 'manifest.json'), 'w'), indent=1)
print(len(MAP), 'sprites swapped,', len(ANIMS), 'animated')
