#!/usr/bin/env python3
"""creatures.txt + chains.txt -> data/life/food.json, and the globe of climates -> public/life/climate.bin
usage: python3 tools/life/build_food.py [RASTER.png WORLD-ATLAS-DIR TZ.json]
RASTER = kmz_int_reshape.png of the package kgcpy (Koeppen-Geiger, Kottek and Rubel); WORLD-ATLAS = npm world-atlas (Natural Earth); TZ.json = tools/life/tz.mjs"""
import gzip, json, struct, sys
from pathlib import Path
here = Path(__file__).parent; root = here.parent.parent
rows = lambda f: [l.split('|') for l in (here / f).read_text().splitlines() if l and not l.startswith('#')]
C, order = {}, []
for r in rows('creatures.txt'):
    assert len(r) == 9, r
    i, n, plan, spec, size, kg, yrs, eats, t = r; assert i not in C, i
    C[i] = dict(id=i, n=n, plan=plan, spec=spec, size=[size[-1], float(size[:-1])], kg=float(kg), years=float(yrs), eats=eats.split(','), t=t); order.append(i)
    assert size[-1] in 'ltsw', r
SUN = {'sun', 'vent'}
for c in C.values():
    for e in c['eats']: assert e in C or e in SUN | {'dead'}, (c['id'], e)
Z, bad = [], []
for r in rows('chains.txt'):
    i, belt, n, climate, where, p, who, t, *when = r; who = who.split(','); S = set(who); assert len(S) == len(who), (i, [w for w in who if who.count(w) > 1])
    for w in who: assert w in C, (i, w)
    lvl = {}
    for w in who:
        if SUN & set(C[w]['eats']): lvl[w] = 0
    for _ in range(9):
        for w in who:
            if w in lvl and lvl[w] == 0: continue
            f = [e for e in C[w]['eats'] if e in S and e != w]
            if not f and 'dead' in C[w]['eats']: lvl[w] = 9; continue
            if not f: continue
            ls = [min(lvl[e], 1) if lvl[e] == 9 else lvl[e] for e in f if e in lvl]
            if ls: lvl[w] = 1 if max(ls) == 0 else 2
    for w in who:
        if w not in lvl: bad.append(f'{i}: {w} has nothing to eat')
    eaten = {e for w in who for e in C[w]['eats'] if e in S and e != w}
    for w in who:
        if lvl.get(w) == 2 and w not in eaten: lvl[w] = 3
        # what lives mostly from the dead stands with the cleaners
        if C[w]['eats'][0] == 'dead': lvl[w] = 9
    if any(lvl.get(w) == 9 for w in who) is False: pass
    Z.append(dict(id=i, belt=belt, n=n, climate=climate, where=where, p=[float(x) for x in p.split(',')], who=[[w, 4 if lvl[w] == 9 else lvl[w]] for w in who if w in lvl], t=t, **({'when': when[0]} if when else {})))
used = {w for z in Z for w, _ in z['who']}; print('creatures', len(C), 'in chains', len(used), 'not used:', [i for i in order if i not in used]); print('\n'.join(bad)); assert not bad
for z in Z: print(z['id'], len(z['who']), [sum(1 for _, l in z['who'] if l == q) for q in range(5)])
(root / 'data/life').mkdir(exist_ok=True); (root / 'data/life/food.json').write_text(json.dumps(dict(creatures=[C[i] for i in order if i in used], chains=Z), ensure_ascii=False, separators=(',', ':')))
if len(sys.argv) < 4: sys.exit()

import numpy as np
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None; W, H = 1440, 720
kg = np.array(Image.open(sys.argv[1]))[4::9, 4::9]; assert kg.shape == (H, W), kg.shape
NAMES = 'x Af Am As Aw BSh BSk BWh BWk Cfa Cfb Cfc Csa Csb Csc Cwa Cwb Cwc Dfa Dfb Dfc Dfd Dsa Dsb Dsc Dsd Dwa Dwb Dwc Dwd EF ET sea'.split()
ids = [z['id'] for z in Z]; ix = {n: i + 1 for i, n in enumerate(ids)}
def cast(c, la, lo):
    """which chain lives in climate class c at that place"""
    if c == 'EF': return 'antarctic' if la < 0 else 'arctic'
    af = -20 < lo < 60 and la < (36 if lo < 12 else 37 if lo < 36 else 33) and not (lo > 52 and la < 12); eu = -25 < lo < 60 and not af and la > 30; sa = -92 < lo < -30 and la < 13; na = lo < -50 and la >= 13; au = 110 < lo and la < -10.5; asia = lo >= 60 and not au
    if na and la < 24 and c in ('Af', 'Am', 'Aw', 'As', 'Cwa', 'Cwb', 'Cfa', 'Cfb'): return 'amazon' if c in ('Af', 'Am', 'Aw', 'As') else 'naforest'
    if c == 'ET': return ('tundra' if la > 57 else 'antarctic' if la < -50 else 'andes' if sa else 'himalaya' if asia else 'alps')
    if c in ('Dfc', 'Dfd', 'Dsc', 'Dsd', 'Dwc', 'Dwd'): return 'himalaya' if asia and la < 40 and 70 < lo < 105 else 'alps' if (eu and la < 48) else 'taiga'
    if au and lo > 165: return 'nz' if la < -30 else 'papua'
    if 43 < lo < 51 and -26 < la < -11: return 'madagascar'
    if 130 < lo < 155 and -12 < la < 0 or (au and c in ('Af', 'Am') and la > -20): return 'papua'
    dry = c[0] == 'B'
    if au: return 'outback' if dry or c in ('Aw', 'As', 'Cwa') else 'bush'
    if sa: return 'andes' if (dry and (lo < -64 or la < -38)) or c in ('Csa', 'Csb', 'Csc', 'Cwb', 'Cwc', 'Cfc') or (c == 'Cfb' and lo < -62) else 'amazon' if c in ('Af', 'Am') else 'cerrado'
    if na: return ('usdesert' if c[:2] == 'BW' or c == 'BSh' or lo < -114 and c == 'Csa' or la < 28 and dry else 'prairie' if dry or (c in ('Dfa', 'Dfb', 'Cfa', 'Dwa', 'Dwb') and -106 < lo < -96) else 'naforest')
    if af:
        if c[:2] == 'BW': return 'sahara' if la > 8 else 'savanna'
        if c in ('Csa', 'Csb') and la > 28: return 'med'
        if c in ('BSk', 'BSh') and la > 28: return 'med' if lo > -10 and la > 33 else 'sahara'
        return 'congo' if c in ('Af', 'Am') else 'savanna'
    if eu and c == 'Cfc': return 'tundra'
    if eu: return 'med' if c[:2] == 'Cs' or (dry and lo < 25) else 'steppe' if dry and la > 38 else 'sahara' if c[:2] == 'BW' else 'med' if dry else 'euforest'
    # Asia
    if dry: return 'india' if c == 'BSh' and la < 30 else 'sahara' if lo < 75 and la < 34 else 'steppe'
    if c in ('Csa', 'Csb', 'Dsa', 'Dsb'): return 'med' if lo < 70 else 'himalaya' if la > 30 else 'india'
    if c[0] == 'D': return 'euforest' if lo < 90 and la > 48 else 'eaforest'
    if lo < 92 and la > 5: return 'india' if la < 30 else 'himalaya'
    if c in ('Af', 'Am', 'Aw', 'As'): return 'annam' if la > 9 and lo < 112 else 'borneo'
    return 'annam' if la < 26 and lo < 112 else 'eaforest' if la > 10 else 'borneo'
lat = 90 - (np.arange(H) + 0.5) / 4; lon = (np.arange(W) + 0.5) / 4 - 180; zone = np.zeros((H, W), np.uint8)
land = kg != 32; land[lat < -78] = True
for y in range(H):
    for x in np.nonzero(land[y])[0]:
        c = NAMES[kg[y, x]] if kg[y, x] != 32 else 'EF'; zone[y, x] = ix[cast(c, lat[y], lon[x])]
# the sea: polar water, reefs, kelp coasts, and the open ocean
near = land.copy()
def grow(m, n):
    m = m.copy()
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m
coast, wide = grow(land, 4), grow(land, 9)
for y in range(H):
    la = lat[y]
    for x in np.nonzero(~land[y])[0]:
        lo = lon[x]; west = (-20 < lo < 15) or (-120 < lo < -70 and la < 24 and not (-90 < lo and la > 9)) # cold or muddy west coasts have no reefs
        z = 'arctic' if la > 66 or (la > 58 and lo > 175) else 'antarctic' if la < -58 else 'reef' if abs(la) < 27 and wide[y, x] and not west else 'kelp' if 28 < abs(la) <= 66 and coast[y, x] else 'ocean'
        zone[y, x] = ix[z]
# countries
topo = json.load(open(Path(sys.argv[2]) / 'countries-50m.json')); sx, sy = topo['transform']['scale']; tx, ty = topo['transform']['translate']; arcs = []
for a in topo['arcs']:
    x = y = 0; out = []
    for dx, dy in a: x += dx; y += dy; out.append((x * sx + tx, y * sy + ty))
    arcs.append(out)
def ring(r):
    pts = []
    for i in r: a = arcs[i] if i >= 0 else arcs[~i][::-1]; pts += a if not pts else a[1:]
    return pts
names, im = [''], Image.new('I', (W, H), 0); d = ImageDraw.Draw(im); PX = lambda p: [((x + 180) * 4 - 0.5, (90 - y) * 4 - 0.5) for x, y in p]
FIX = {'United States of America': 'United States', 'Dem. Rep. Congo': 'DR Congo', 'Central African Rep.': 'Central African Republic', 'S. Sudan': 'South Sudan', 'Dominican Rep.': 'Dominican Republic', 'Bosnia and Herz.': 'Bosnia and Herzegovina', 'Eq. Guinea': 'Equatorial Guinea', 'W. Sahara': 'Western Sahara', 'Solomon Is.': 'Solomon Islands', 'Macedonia': 'North Macedonia', 'eSwatini': 'Eswatini', 'Falkland Is.': 'Falkland Islands', 'Fr. Polynesia': 'French Polynesia', "Côte d'Ivoire": 'Ivory Coast', 'Czechia': 'Czech Republic', 'Fr. S. Antarctic Lands': 'French Southern Lands', 'Faeroe Is.': 'Faroe Islands', 'Marshall Is.': 'Marshall Islands', 'Cook Is.': 'Cook Islands', 'S. Geo. and the Is.': 'South Georgia', 'N. Cyprus': 'Cyprus', 'Somaliland': 'Somalia', 'Siachen Glacier': ''}
for g in sorted(topo['objects']['countries']['geometries'], key=lambda g: g['properties']['name']):
    n = g['properties']['name']; n = FIX.get(n, n)
    if not n or 'Spratly' in n or 'Paracel' in n or 'Scarborough' in n: continue
    if n not in names: names.append(n)
    for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']] if g['type'] == 'Polygon' else []): d.polygon(PX(ring(poly[0])), fill=names.index(n))
cty = np.array(im).astype(np.uint8); assert len(names) < 256, len(names); cty[~land] = 0
tz = json.load(open(sys.argv[3])); T = np.array(tz['grid'], np.uint16)
head = json.dumps(dict(w=W, h=H, zones=[''] + ids, countries=names, tw=720, th=360, tz=tz['names']), ensure_ascii=False).encode(); head += b' ' * (-(4 + len(head)) % 4)
raw = struct.pack('<I', len(head)) + head + zone.tobytes() + cty.tobytes() + T.astype('<u2').tobytes(); out = root / 'public/life/climate.bin'; out.write_bytes(gzip.compress(raw, 9, mtime=0)); print('climate.bin', out.stat().st_size, 'countries', len(names))
pal = np.random.RandomState(5).randint(60, 255, (64, 3)); pal[0] = 0; Image.fromarray(pal[zone].astype(np.uint8)).save('/tmp/shots/zones.png')
for la, lo, w in [(21, 105.8, 'Hanoi'), (10.8, 106.7, 'Saigon'), (52, 13, 'Berlin'), (-33.9, 151, 'Sydney'), (40.7, -74, 'NY'), (30, 31, 'Cairo'), (-1.3, 36.8, 'Nairobi'), (-3.1, -60, 'Manaus'), (35.7, 139.7, 'Tokyo'), (28.6, 77.2, 'Delhi'), (64, -21, 'Iceland'), (55.7, 37.6, 'Moscow'), (-12, -77, 'Lima'), (39.9, 116.4, 'Beijing'), (19.4, -99.1, 'Mexico'), (-41.3, 174.8, 'Wellington'), (47.9, 106.9, 'Ulan Bator'), (4.7, -74, 'Bogota'), (1.3, 103.8, 'Singapore'), (-26, 28, 'Johannesburg')]:
    y, x = int((90 - la) * 4), int((lo + 180) * 4); print(w, ids[zone[y, x] - 1], names[cty[y, x]], NAMES[kg[y, x]], tz['names'][T[y // 2 * 720 + x // 2]])
