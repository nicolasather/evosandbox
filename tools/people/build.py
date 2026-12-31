"""Builds the people of the game out of body.py. Needs Blender's Python module (pip install bpy) and the MakeHuman data (see body.py).
  python3 tools/people/build.py folk    -> public/people/folk.bin, public/people/close/*.bin   (Timeline, living background: colours in the corners, no pictures)
  python3 tools/people/build.py stage   -> /tmp/people/{man,woman}.glb                           (seen from close by, with pictures; packed by pack.sh)
Every outfit is a list of parts; a part has a kind, which says how it is drawn: skin and hair take the colour the game asks for, `dyed` the wearer's own."""
import sys, os, json, struct, gzip
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body import *
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
DM, LM, AM = 'young_african_male/textures/young_darkskinned_male_diffuse.png', 'young_caucasian_male/textures/young_lightskinned_male_diffuse.png', 'young_asian_male/textures/young_lightskinned_male_diffuse3.png'
LF, AF = 'young_caucasian_female/textures/young_lightskinned_female_diffuse.png', 'young_asian_female/textures/young_lightskinned_female_diffuse3.png'
KIND = {'skin': 0, 'hair': 1, 'dyed': 2, 'fabric': 3, 'straw': 4, 'eye': 5, 'shoe': 6, 'porcelain': 7, 'glow': 8}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def paint(m, colour, kind=None):
    m.col = np.tile(rgb(colour), (len(m.v), 1)); m.kind = kind or m.kind; m.tex = None; return m
def dyed(m, share=None):
    """a real garment whose upper part takes the wearer's colour: only light and dark of its cloth are kept"""
    m.dye = share; return m
def split_y(m, y, a, b):
    """one garment, two cloths: above y and below"""
    m.two = (y, a, b); return m

def outfit(name):
    """-> body, parts already standing, in decimetres"""
    n, f = name[:-1], name[-1] == 'F'; g = 'female' if f else 'male'; V = shape(g, (0.4, 0.3, 0.3)); st = stand(); hid = np.zeros(len(V), bool); P, late = [], []
    skin = LF if f else (DM if n in ('hide', 'tunic', 'robe') else LM); hair = 'long01' if f else {'hide': 'afro01', 'tunic': 'short02', 'robe': 'short01', 'cloak': 'short02', 'doublet': 'short03', 'frock': 'ponytail01', 'topcoat': 'short02', 'suit': 'short04', 'jacket': 'short01'}.get(n, 'short04')
    if n == 'gown': hair = 'ponytail01'
    W0 = 2.6 if not f else 2.9
    def suit(what, two=None, tex=None):
        m = wear(V, 'clothes', what, tex, 'fabric'); hid[:] |= m.hides if m.hides is not None else False; m.two = two; P.append(m); return m
    def shoes(what, col=None):
        m = wear(V, 'clothes', what, None, 'shoe'); hid[:] |= m.hides if m.hides is not None else False; m.tone = col; P.append(m)
    def leg(col, puff=0.05, low=-7.4, widen=0.0, kind='fabric'): P.append(paint(legs(V, low, 2.4, puff, widen=widen), col, kind)); hide(lambda p: (p[:, 1] < 1.8) & (p[:, 1] > low + 0.5))
    def shirt(sleeve, col='#ffffff', kind='dyed', puff=0.17, **k): P.append(paint(top(V, sleeve, 2.1, puff=puff, **k), col, kind)); q = _q(); hide(lambda p: (p[:, 1] > 2.4) & (p[:, 1] < (k.get('neck') or joints(V)['upperarm01.L____head'][1] - 0.2) - 0.3) & (q < sleeve - 0.12) & (abs(p[:, 0]) + p[:, 1] * 0.0 < 9))
    def _q():
        from body import _arm
        return np.maximum(_arm(V, joints(V), V), -1)
    def hide(f_): i = f_(V); hid[:] |= i
    def hang(low, flare, folds, depth, col='#ffffff', kind='dyed', **k): P.append(paint(drape(V, W0 + 0.1, low, flare, folds, depth, gap=k.pop('gap', 0.25), **k), col, kind))
    def belt(col='#4a3220', high=0.32, kind='fabric', out=0.36): P.append(paint(band(V, W0, high, out), col, kind))
    def boot(high, col): P.append(paint(boots(V, high), col, 'shoe')); hide(lambda p: p[:, 1] < high - 0.3)
    if n == 'hide': hang(-2.0, 1.1, 7, 0.17, '#7d6242', 'straw', ragged=0.35, gap=0.14); belt('#3d2c1c', out=0.2, kind='straw'); 
    if n == 'hide' and f: P.append(paint(top(V, 0.05, 3.2, puff=0.16, neck=joints(V)['upperarm01.L____head'][1] - 0.45), '#7d6242', 'straw'))
    if n == 'tunic': shirt(0.4); hang(-2.4, 1.18, 11, 0.16); belt(); boot(-7.5, '#7a5636')
    if n == 'robe': shirt(0.94, puff=0.2); hang(-7.2, 1.22, 13, 0.27); belt('#6b4a2c'); boot(-7.5, '#7a5636')
    if n == 'cloak': shirt(0.94, '#8a7a5c', 'fabric', puff=0.18); hang(-6.2, 1.2, 12, 0.24, '#8a7a5c', 'fabric'); belt(); boot(-6.6, '#4a3524'); late.append(('cloak', joints(V)['upperarm01.L____head'][1] - 0.05, -5.6, '#ffffff', 'dyed'))
    if n == 'doublet': shirt(0.92, puff=0.22); hang(-0.9, 1.3, 16, 0.24, '#5a3a34', 'fabric', gap=0.42); belt('#2c2017'); leg('#4a3a32'); boot(-6.4, '#33241a')
    if n == 'frock': shirt(0.94, puff=0.24); hang(-2.9, 1.34, 7, 0.16, open_front=0.34, gap=0.34); leg('#d9d2c0'); boot(-7.0, '#241c18')
    if n == 'topcoat': suit('male_elegantsuit01'); hang(-3.2, 1.2, 5, 0.1, '#26252a', 'fabric', open_front=0.4, gap=0.3); shoes('shoes02')
    if n == 'suit': suit('male_elegantsuit01', 'suit'); shoes('shoes02')
    if n == 'gown': shirt(0.62, puff=0.12, neck=joints(V)['upperarm01.L____head'][1] - 0.6); hang(-7.7, 1.72, 16, 0.32, gap=0.2); belt('#c9b07a', 0.22, 'fabric', 0.3)
    if n == 'dress': suit('female_elegantsuit01', 'dress'); shoes('shoes03')
    if n == 'jacket' and not f: suit('male_casualsuit05', 'coat'); shoes('shoes01')
    if n == 'jacket' and f: suit('female_casualsuit01', 'shirt'); shoes('shoes05')
    if n == 'shell': shirt(0.96, '#e6ecee', 'porcelain', puff=0.2); leg('#5c6970', 0.09); boot(-6.2, '#dfe5e8'); belt('#8fe0ff', 0.12, 'glow', 0.24)
    if n == 'light': shirt(0.96, '#f2f6f4', 'porcelain', puff=0.14); leg('#b9c8d0', 0.06); boot(-6.6, '#f2f6f4'); belt('#ffd9a0', 0.12, 'glow', 0.24)
    if n == 'mantle': shirt(0.94, '#d3dbe4', 'fabric', puff=0.22); hang(-7.6, 1.36, 11, 0.3, '#d3dbe4', 'fabric'); boot(-7.4, '#b9c4d0'); late.append(('cloak', joints(V)['upperarm01.L____head'][1] - 0.02, -6.8, '#aab8c8', 'fabric'))
    if n == 'space': P.append(paint(top(V, 0.98, 1.2, puff=0.42, neck=6.6), '#e4e6e4', 'fabric')); P.append(paint(legs(V, -7.2, 1.9, 0.4), '#dfe2e0', 'fabric')); boot(-6.0, '#c9cdcf'); belt('#c4662c', 0.4, 'fabric', 0.6); hide(lambda p: p[:, 1] < 6.3); hair = None
    if n == 'shine': leg('#8fc4ea', 0.05, kind='glow'); shirt(0.98, '#8fc4ea', 'glow', puff=0.05, neck=6.5)
    if n in ('jacket', 'suit', 'topcoat'): hide(lambda p: (p[:, 1] < 5.2) & (p[:, 1] > -6.6) & (_q() < 0.55) & (abs(p[:, 0]) < 3))
    J = joints(V); wrist = _q(); hands = wrist > 0.9
    hid &= ~hands | (n == 'space')
    ms = [body(V, skin, hid)]
    if n != 'space': ms += [wear(V, 'eyes', 'Low-Poly', 'brown_eye.png', 'eye'), wear(V, 'eyebrows', 'eyebrow001', k='hair')]
    if hair: ms.append(wear(V, 'hair', {'braid01': 'Braid01'}.get(hair, hair), k='hair'))
    out = pose(V, st, ms + P)
    for a, b in zip(ms + P, out):
        for k in ('two', 'tone'): setattr(b, k, getattr(a, k, None))
    if late:
        whole = Mesh(V, W, [], np.zeros((len(V), 2)), None, 'x'); V2 = pose(V, st, [whole])[0].v
        for what, y0, y1, col, kind in late: c = paint(cloak(V2, y0, y1, open_front=0.62), col, kind); c.two = c.tone = None; out.append(c)
    if n == 'shine':
        for m in out: paint(m, '#8fc4ea', 'glow')
    lo = min(m.v[:, 1].min() for m in out)
    for m in out: m.v[:, 1] -= lo
    return V, out, lo

_img = {}
def picture(p):
    if p not in _img: _img[p] = np.asarray(Image.open(p).convert('RGBA'), float)
    return _img[p]
def colours(m):
    """colour of each corner, 0..255; skin and hair relative to their middle (128 = just the colour asked for)"""
    if m.col is not None: c = m.col
    else:
        a = picture(m.tex); h, w = a.shape[:2]; u = np.clip((m.uv[:, 0] % 1) * w, 0, w - 1).astype(int); v = np.clip((1 - m.uv[:, 1] % 1) * h, 0, h - 1).astype(int); c = np.zeros((len(u), 3)); R = 2
        for dx in range(-R, R + 1):
            for dy in range(-R, R + 1): c += a[np.clip(v + dy, 0, h - 1), np.clip(u + dx, 0, w - 1), :3]
        c /= (2 * R + 1) ** 2
    if m.kind in ('skin', 'hair') and m.col is None: mid = np.median(c, 0); c = np.clip(c / np.maximum(mid, 8) * 128, 20, 250)
    return c
def finish(m):
    """-> colour, kind of each corner"""
    c = colours(m); k = np.full(len(m.v), KIND[m.kind]); two = getattr(m, 'two', None); tone = getattr(m, 'tone', None)
    if two: # the part that is dyed: the coat, shirt or suit; trousers, ties and collars stay
        lum = c.mean(1); sat = c.max(1) - c.min(1); y = m.v[:, 1]
        on = {'suit': lum < 75, 'dress': y > 8.5, 'coat': (y > 7.7) & ~(c[:, 0] > c[:, 1] + 5) & ~(c[:, 2] > c[:, 1] + 12), 'shirt': (y > 9.0) | ((c[:, 0] > c[:, 2] + 8) & (y > 7.5))}[two]
        if two == 'dress': on = np.ones(len(y), bool)
        ref = np.median(lum[on]); c[on] = np.clip(lum[on] / max(ref, 1) * 205, 60, 255)[:, None]; k[on] = KIND['dyed']
        if two == 'shirt': c[on] = 215
    return c, k

import bpy
from mathutils.kdtree import KDTree
def fewer(v, F, share, sub=0):
    """the same surface with fewer corners"""
    # corners that were split for the sake of a picture are one again, else the seams tear open
    u, back = np.unique((v * 400).round().astype(int), axis=0, return_inverse=True); back = back.ravel(); w = np.zeros((len(u), 3)); np.add.at(w, back, v); w /= np.bincount(back)[:, None]; F = [f for f in ([int(back[i]) for i in f] for f in F) if len(set(f)) == len(f)]
    me = bpy.data.meshes.new('m'); me.from_pydata(w.tolist(), [], F); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub; share /= 4 ** sub
    if share < 0.99: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = share; d.use_collapse_triangulate = True
    else: o.modifiers.new('t', 'TRIANGULATE')
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = np.array([p.co[:] for p in e.vertices]); T = np.array([p.vertices[:] for p in e.polygons]); N = np.array([p.normal[:] for p in e.vertices]); bpy.data.objects.remove(o); return V, T, N
LEG = {s: [BI[b] for b in BONES if b.endswith('.' + s) and any(b.startswith(q) for q in ('upperleg', 'lowerleg', 'foot', 'toe'))] for s in 'LR'}; ARM = {s: [BI[b] for b in BONES if b.endswith('.' + s) and any(b.startswith(q) for q in ('upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger'))] for s in 'LR'}
def limbs(m, name):
    """body 0, legs 1 2, arms 3 4, what hangs 5; the game's traveller has his left at x < 0"""
    if m.name in ('skirt', 'cloak') or (m.name == 'belt'): return np.full(len(m.v), 5 if m.name != 'belt' else 0)
    w = np.c_[1e-3 + 0 * m.w[:, 0], m.w[:, LEG['R']].sum(1), m.w[:, LEG['L']].sum(1), m.w[:, ARM['R']].sum(1), m.w[:, ARM['L']].sum(1)]; rest = 1 - w[:, 1:].sum(1); w[:, 0] = rest; return w.argmax(1)
def walker(kind):
    """the ape on two legs and the first of our kind, as they stand in the Scale"""
    ms = early(kind); lo = min(m.v[:, 1].min() for m in ms)
    for m in ms: m.v[:, 1] -= lo; m.kind = 'fabric' if m.kind == 'fur' else m.kind
    return ape(shape('male', (1, 0, 0)), 1.0 if kind == 'ape' else 0.42), ms, lo
def build(name, budget):
    V, ms, lo = walker(name) if name in ('ape', 'early') else outfit(name); J = joints(V); top_ = max(m.v[:, 1].max() for m in ms if m.kind != 'hair' and m.name == 'body'); knee, hip, sh = J['lowerleg01.L____head'][1] - lo, J['upperleg01.L____head'][1] - lo, J['upperarm01.L____head'][1] - lo
    tri = [sum(len(f) - 2 for f in m.f) for m in ms]; P, N, C, K, L, I, at = [], [], [], [], [], [], 0
    share = {}; tot = sum(t * (2.2 if m.name == 'body' else 0.9 if m.kind == 'hair' else 1) for t, m in zip(tri, ms))
    crown = next((m for m in ms if m.kind == 'hair' and m.name != 'eyebrow001'), None)
    if crown is not None: # the skin under the hair has its colour, so that nobody looks bald where it is thin; and the hair stands off a little
        kd = KDTree(len(crown.v)); [kd.insert(p, i) for i, p in enumerate(crown.v)]; kd.balance(); b = ms[0]; eye = J['eye.L____head'][1] - lo; b.scalp = np.array([p[1] > eye - 0.6 and kd.find(p)[2] < (0.2 if p[2] < 1.0 or p[1] > eye + 0.75 else 0.0) for p in b.v]); crown.v = crown.v + (crown.v - [0, eye, 0.4]) * 0.012
    for m, t in zip(ms, tri):
        if m.kind == 'eye' and budget < 4000: want = 24
        else: want = max(24, t * (2.2 if m.name == 'body' else 0.9 if m.kind == 'hair' else 1) / tot * budget)
        c, k = finish(m); l = limbs(m, name)
        if getattr(m, 'scalp', None) is not None: k[m.scalp] = KIND['hair']; c[m.scalp] = 105
        v, T, n = fewer(m.v, m.f, want / t); kd = KDTree(len(m.v)); [kd.insert(p, i) for i, p in enumerate(m.v)]; kd.balance()
        near = [kd.find_n(p, 3) for p in v]; w = [np.array([1 / (d + 0.02) ** 2 for _, _, d in q]) for q in near]; ix = [[i for _, i, _ in q] for q in near]
        C.append(np.array([(c[i] * q[:, None]).sum(0) / q.sum() for i, q in zip(ix, w)])); K.append(k[[i[0] for i in ix]]); L.append(l[[i[0] for i in ix]]); P.append(v); N.append(n); I.append(T + at); at += len(v)
    P, N, C, K, L, I = map(np.concatenate, (P, N, C, K, L, I))
    if name in ('ape', 'early'): s = 1.755 / top_; return np.c_[P[:, 0] * s, -P[:, 2] * s, P[:, 1] * s], np.c_[N[:, 0], -N[:, 2], N[:, 1]], C, K, L, I
    y = np.interp(P[:, 1], [0, knee, hip, sh, top_, top_ + 5], [0, 0.515, 0.95, 1.435, 1.755, 2.25]); s = 1.76 / 17.4; pos = np.c_[P[:, 0] * s, -(P[:, 2]) * s, y]; nor = np.c_[N[:, 0], -N[:, 2], N[:, 1]]
    return pos, nor, C, K, L, I
def drawn(name, budget=900):
    """for the living background, which is drawn in lines: everything grown together into one smooth skin, or each cloth would bring its own contour"""
    pos, nor, C, K, L, I = build(name, 9000); me = bpy.data.meshes.new('m'); me.from_pydata(pos.tolist(), [], I.tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = 0.022; s = o.modifiers.new('s', 'SMOOTH'); s.factor = 0.5; s.iterations = 5
    n = len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().polygons) * 2; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = budget / n; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); V = np.array([q.co[:] for q in e.vertices]); T = np.array([q.vertices[:] for q in e.loop_triangles]); N = np.array([q.normal[:] for q in e.vertices]); bpy.data.objects.remove(o)
    kd = KDTree(len(pos)); [kd.insert(q, i) for i, q in enumerate(pos)]; kd.balance(); ix = np.array([kd.find(q)[1] for q in V]); print(name, len(V), len(T)); return V, N, C[ix], K[ix], L[ix], T
def pack(sets, path):
    """a line of JSON with what is where, then all numbers; gzip"""
    head, body_ = [], b''
    def put(a):
        nonlocal body_
        body_ += b'\\0' * (-len(body_) % 4) if False else bytes(-len(body_) % 4); at = len(body_); body_ += a.tobytes(); return at
    for name, (p, n, c, k, l, i) in sets.items(): head.append({'n': name, 'v': len(p), 't': len(i), 'at': [put((p * 8000).round().astype('<i2')), put((n * 127).round().astype('i1')), put(c.round().clip(0, 255).astype('u1')), put(k.astype('u1')), put(l.astype('u1')), put(i.astype('<u2'))]})
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + body_, 9)); print(path, os.path.getsize(path) // 1024, 'KB')
# ---- seen from close by: with pictures ----
def clean(path, out, tone=None):
    """a shirt without the badge of its maker: what is orange or grey on the blue cloth becomes cloth"""
    a = np.asarray(Image.open(path).convert('RGB'), float).copy(); r, g_, b_ = a[..., 0], a[..., 1], a[..., 2]; h = a.shape[0]; low = np.arange(h)[:, None] < h * 0.43; right = (np.arange(a.shape[1])[None, :] > a.shape[1] * 0.68) & (np.arange(h)[:, None] > h * 0.55)
    on = low | right; blue = np.array([44, 94, 160.]); rng = np.random.default_rng(1); a[on] = blue * (1 + rng.normal(0, 0.035, (int(on.sum()), 1)))
    if tone is not None: a[on] = a[on] / blue * rgb(tone)
    Image.fromarray(a.clip(0, 255).astype('u1')).save(out); return out
TMP = '/tmp/people'
def figure(who, turns=None, extra=()):
    """man or woman of today, or a diver: parts with pictures, standing (or in a pose of its own)"""
    os.makedirs(TMP, exist_ok=True); f = who == 'woman'; V = shape('female' if f else 'male', (0.15, 0.6, 0.25)); hid = np.zeros(len(V), bool); st = {**stand(), **(turns or {})}
    if who == 'diver': P = [paint(top(V, 0.98, 1.6, puff=0.07), '#22303c', 'rubber'), paint(legs(V, -7.6, 2.0, 0.07), '#22303c', 'rubber'), paint(boots(V, -7.2, 0.1), '#e2703a', 'rubber'), paint(band(V, 2.6, 0.3, 0.16), '#c9a13c', 'rubber')]; hid = (V[:, 1] < 6.0) & (np.maximum(_arm_of(V), -1) < 0.9); hair = 'short04'
    else:
        P = [wear(V, 'clothes', 'female_casualsuit01' if f else 'male_casualsuit01', k='fabric'), wear(V, 'clothes', 'shoes05' if f else 'shoes01', k='shoe')]; hair = 'long01' if f else 'short01'
        if f: P[0].tex = clean(P[0].tex, f'{TMP}/shirt.png', '#b8503c')
        for m in P: hid |= m.hides if m.hides is not None else False
    ms = [body(V, AF if f else AM, hid), wear(V, 'eyes', 'Low-Poly', 'brown_eye.png', 'eye'), wear(V, 'eyebrows', 'eyebrow002' if f else 'eyebrow001', k='hair'), wear(V, 'eyelashes', 'eyelashes02', k='hair'), wear(V, 'hair', hair, k='hair')] + P; out = pose(V, st, ms)
    return V, out
def _arm_of(V):
    from body import _arm
    return _arm(V, joints(V), V)
def blend_in(ms, scale=0.1, tex=1024, move=(0, 0, 0)):
    """into Blender, one object for each picture"""
    out = []
    for m in ms:
        me = bpy.data.meshes.new(m.name); v = np.c_[m.v[:, 0], -m.v[:, 2], m.v[:, 1]] * scale + move; me.from_pydata(v.tolist(), [], m.f); uv = me.uv_layers.new(); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', m.uv[li].ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        mt = bpy.data.materials.new(m.name); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = {'skin': 0.52, 'eye': 0.12, 'hair': 0.55, 'rubber': 0.35}.get(m.kind, 0.82); b.inputs['Metallic'].default_value = 0
        if m.tex:
            key = m.tex; im = bpy.data.images.get(os.path.basename(key)) or bpy.data.images.load(key)
            if max(im.size) > tex: im.scale(tex, int(im.size[1] * tex / im.size[0]))
            t = mt.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; mt.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
            if m.kind == 'hair': mt.node_tree.links.new(t.outputs[1], b.inputs['Alpha']); mt.surface_render_method = 'DITHERED'
            if m.kind == 'skin': b.inputs['Subsurface Weight'].default_value = 0.0
        else: b.inputs['Base Color'].default_value = (*((m.col[0] / 255) ** 2.2), 1)
        me.materials.append(mt); o = bpy.data.objects.new(m.name, me); bpy.context.scene.collection.objects.link(o); out.append(o)
        if m.tex is None and m.kind == 'rubber' and len(m.f) < 6000: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1
    return out
def stage(who):
    bpy.ops.wm.read_factory_settings(use_empty=True); V, ms = figure(who); lo = min(m.v[:, 1].min() for m in ms); tall = max(m.v[:, 1].max() for m in ms if m.name == 'body') - lo; k = (1.62 if who == 'woman' else 1.75) / tall
    for m in ms: m.v[:, 1] -= lo
    blend_in(ms, k); bpy.ops.export_scene.gltf(filepath=f'{TMP}/{who}.glb', export_format='GLB', export_yup=True, export_image_format='WEBP', export_image_quality=86, export_apply=True); print(who, os.path.getsize(f'{TMP}/{who}.glb') // 1024, 'KB', sum(len(m.f) for m in ms), 'faces')

# ---- pictures for the drawn scenes (since 31/12/2026 flat.py draws them anew in the manner of the scenes: run it afterwards): rendered from the bodies above and from NASA's spacesuit ----
def light(w, h, samples=20):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs[0].default_value = (.8, .87, 1, 1); bg.inputs[1].default_value = .75
    for e, rx, rz, c in ((2.7, .85, .75, (1, .95, .87)), (.9, 1.2, -2.5, (.75, .85, 1))): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = .15; l.color = c; o = bpy.data.objects.new('s', l); o.rotation_euler = (rx, 0, rz); s.collection.objects.link(o)
    return s
def eye(at, look, scale):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = scale; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); import mathutils; p = mathutils.Vector(at); o.location = p; o.rotation_euler = (mathutils.Vector(look) - p).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
def snap(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True); return Image.open(path).convert('RGBA')
def drop():
    for o in list(bpy.context.scene.collection.objects):
        if o.type == 'MESH': bpy.data.objects.remove(o)
def set_down(ms, tall):
    lo = min(m.v[:, 1].min() for m in ms); k = tall / (max(m.v[:, 1].max() for m in ms if m.name == 'body') - lo)
    for m in ms: m.v[:, 1] -= lo
    return k
def ape(V, much=1.0):
    """towards the early walkers: long arms, short legs, small brow and strong jaw. A likeness for the size, not a portrait"""
    v = V.copy(); J = joints(V); hip = J['upperleg01.L____head'][1]; low = v[:, 1] < hip; v[low, 1] = hip + (v[low, 1] - hip) * (1 - 0.22 * much); q = np.maximum(_arm_of(V), 0)
    for s, k in (('L', 1), ('R', -1)):
        a, b_ = J[f'upperarm01.{s}____head'], J[f'wrist.{s}____head']; on = (_arm_of(V) > 0) & (v[:, 0] * k > 0); v[on] += np.outer(q[on], b_ - a) * 0.16 * much
    e = J['eye.L____head']; head = v[:, 1] > e[1] - 2.2; up = np.clip((v[:, 1] - e[1] - 0.25) / 1.6, 0, 1); v[:, 1] -= up * 0.75 * much; v[:, 2] -= up * 0.25 * much * (v[:, 2] > 0.6); jaw = np.exp(-((v[:, 1] - (e[1] - 1.05)) / 0.55) ** 2) * (v[:, 2] > 0.7) * head; v[:, 2] += jaw * 0.42 * much; brow = np.exp(-((v[:, 1] - e[1] - 0.22) / 0.16) ** 2) * (v[:, 2] > 1.0) * head; v[:, 2] += brow * 0.16 * much; return v
def early(kind):
    V = shape('male', (1, 0, 0)); V = ape(V, 1.0 if kind == 'ape' else 0.42); ms = [body(V, DM), wear(V, 'eyes', 'Low-Poly', 'brown_eye.png', 'eye'), wear(V, 'hair', 'afro01' if kind != 'ape' else 'short04', k='hair')]; P = []
    if kind != 'ape': P = [paint(drape(V, 2.5, -1.6, 1.12, 7, 0.17, gap=0.14, ragged=0.35), '#6d5436', 'straw'), paint(band(V, 2.4, 0.3, 0.2), '#3d2c1c', 'straw')]
    else:
        import colorsys; a = np.asarray(Image.open(ms[0].tex).convert('RGB'), float); g_ = a.mean(2, keepdims=True); rng = np.random.default_rng(3); h = a.shape[0]; fur = np.clip(g_ * 0.75 + np.repeat(rng.normal(0, 16, (h // 6 + 1, a.shape[1], 1)), 6, 0)[:h], 22, 150) * np.array([1.12, 0.86, 0.66]); Image.fromarray(fur.clip(0, 255).astype('u1')).save(f'{TMP}/fur.png'); ms[0].tex = f'{TMP}/fur.png'
    ms[0].kind = 'fur' if kind == 'ape' else 'skin'; return pose(V, stand(bend=16 if kind == 'ape' else 10), ms + P)
def pictures(only=()):
    os.makedirs(TMP, exist_ok=True); out = f'{ROOT}/public/people'; H, WW = 640, 400
    def strip(ims, name, q=84): w, h = ims[0].size; s = Image.new('RGBA', (w * len(ims), h)); [s.paste(im, (i * w, 0)) for i, im in enumerate(ims)]; s.save(f'{out}/{name}.webp', quality=q, method=6); print(name, s.size, os.path.getsize(f'{out}/{name}.webp') // 1024, 'KB')
    if only: return few(only)
    light(WW, H); eye((1.45, -6, 1.15), (-.13, 0, .94), 1.98); rows = []
    # he stands, then lifts his arm and waves
    for lift, sway in ((0, 0), (0.35, 0), (0.75, 0), (1, -1), (1, 0), (1, 1)):
        t = {}
        if lift: t = {'upperarm01.R': [(Z, 36 - 66 * lift), (X, 4 - 24 * lift)], 'lowerarm01.R': [(X, -10 - 12 * lift), (Z, -108 * lift + 15 * sway)], 'wrist.R': [(Z, 9 * sway)], **{f'finger{f}-{j}.R': [(Z, 3)] for f in range(2, 6) for j in (1, 2, 3)}}
        V, ms = figure('man', t); k = set_down(ms, 1.75); drop(); blend_in(ms, k); rows.append(snap(f'{TMP}/s.png'))
    strip(rows, 'stand')
    for kind, tall in (('early', 1.7), ('ape', 1.7)):
        drop(); ms = early(kind); blend_in(ms, set_down(ms, tall)); strip([snap(f'{TMP}/s.png')], kind)
    # a diver, on his way to the left: the legs beat
    light(640, 300); eye((0, -6, 0), (0, 0, 0), 2.35); rows = []
    for i in range(8):
        a = np.sin(i / 8 * 2 * np.pi) * 13; b_ = np.cos(i / 8 * 2 * np.pi) * 9; t = {}
        for s, k in (('L', 1), ('R', -1)): t[f'upperleg01.{s}'] = [(X, k * a), (Z, -k * 5)]; t[f'lowerleg01.{s}'] = [(X, 10 + max(0, k * b_))]; t[f'foot.{s}'] = [(X, 62 + k * b_ * 0.8)]; t[f'upperarm01.{s}'] = [(Z, -k * 42), (X, 18)]; t[f'lowerarm01.{s}'] = [(X, -14)]
        t['neck01'] = [(X, -26)]; t['head'] = [(X, -22)]; V, ms = figure('diver', t); J = joints(V)
        for m in ms: v = m.v.copy(); m.v = np.c_[-v[:, 1], v[:, 2] * -1, -v[:, 0] * 0 + v[:, 0]] # lying, face down, head to the left
        drop(); o = blend_in([m for m in ms], 0.1); boot = next(m for m in ms if m.name == 'boots')
        mid = np.mean([m.v.mean(0) for m in ms if m.name == 'body'], 0) * 0.1
        for q in o: q.location = (-(-0.1 * 0), 0, 0)
        # fins, a tank and a mask
        def solid(vs, fs, col, name): me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); mt = bpy.data.materials.new(name); mt.use_nodes = True; bb = mt.node_tree.nodes['Principled BSDF']; bb.inputs['Base Color'].default_value = (*((rgb(col) / 255) ** 2.2), 1); bb.inputs['Roughness'].default_value = .35; me.materials.append(mt); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
        for side in (1, -1):
            f = boot.v[(boot.v[:, 2] * side > 0)]; tip = f[f[:, 0].argmax()] if False else f[np.argsort(f[:, 0])[-40:]].mean(0); w = np.array([tip[0], -tip[2], tip[1]]) * 0.1; sw = side * b_ * 0.006; vs = [(w[0] - .12, w[1] - .04, w[2]), (w[0] - .12, w[1] + .04, w[2]), (w[0] + .36, w[1] + .11, w[2] - .05 + sw), (w[0] + .36, w[1] - .11, w[2] - .05 + sw)]; ob = solid(vs, [(0, 1, 2, 3)], '#e2703a', 'fin'); q = ob.modifiers.new('t', 'SOLIDIFY'); q.thickness = .02
        bk = next(m for m in ms if m.name == 'top').v; top_ = bk[:, 1].max() * 0.1; bpy.ops.mesh.primitive_cylinder_add(radius=.062, depth=.5, location=((bk[:, 0].mean()) * 0.1, 0, top_ + .045), rotation=(0, np.pi / 2, 0)); ob = bpy.context.object; mt = bpy.data.materials.new('tank'); mt.use_nodes = True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.42, .45, .48, 1); ob.data.materials.append(mt); bv = ob.modifiers.new('b', 'BEVEL'); bv.width = .05; bv.segments = 5
        allv = np.concatenate([m.v for m in ms]); cx = (allv[:, 0].min() + allv[:, 0].max()) / 2 * 0.1 + .12; bpy.context.scene.camera.location.x = cx; bpy.context.scene.camera.location.z = (allv[:, 1].mean()) * 0.1 + .02; rows.append(snap(f'{TMP}/s.png'))
    strip(rows, 'diver', 80)
    few(('suit', 'hand'))
def few(only):
    out = f'{ROOT}/public/people'
    def strip(ims, name, q=84): ims[0].save(f'{out}/{name}.webp', quality=q, method=6); print(name, ims[0].size, os.path.getsize(f'{out}/{name}.webp') // 1024, 'KB')
    if 'suit' in only: suit_(strip)
    if 'hand' in only: hand_(strip)
def suit_(strip):
    # in a spacesuit: NASA, no copyright, github.com/nasa/NASA-3D-Resources, unpacked with gltf-transform
    light(640, 640); suit = os.environ.get('SUIT', '/tmp/nasa/suit.glb'); bpy.ops.import_scene.gltf(filepath=suit); ob = [o for o in bpy.context.scene.objects if o.type == 'MESH']; pts = np.array([(o.matrix_world @ v.co)[:] for o in ob for v in o.data.vertices]); lo, hi = pts.min(0), pts.max(0); print('suit', lo, hi); c = (lo + hi) / 2; k = hi[2] - lo[2]; eye((c[0] + k, c[1] - 3 * k, c[2] + .3 * k), c, k * 1.04); strip([snap(f'{TMP}/s.png')], 'astronaut')
def hand_(strip):
    # a hand, held up, seen from its palm
    light(420, 640); V, ms = figure('man'); V = shape('male', (0.15, 0.6, 0.25)); J = joints(V); b0 = body(V, AM); q = b0.w[:, ARM['R']].sum(1) > 0.99; wr = J['wrist.R____head']; tip = J['finger3-3.R____tail']; up = tip - wr; up /= np.linalg.norm(up); across = J['finger5-1.R____head'] - J['finger2-1.R____head']; across -= up * (across @ up); across /= np.linalg.norm(across); face = np.cross(across, up)
    on = q & ((b0.v - wr) @ up > -0.55); b0.v = np.c_[(b0.v - wr) @ across, (b0.v - wr) @ up, (b0.v - wr) @ face]; b0.f = [f for f in b0.f if all(on[i] for i in f)]; g_ = b0.v[on]; print('hand', g_.min(0), g_.max(0)); blend_in([b0]); m = (g_.min(0) + g_.max(0)) / 20; eye((m[0], -m[2] - 3, m[1]), (m[0], -m[2], m[1]), max(g_[:, 1].max() - g_[:, 1].min(), 0) * .104); strip([snap(f'{TMP}/s.png')], 'hand')

ALL = 'hideM hideF tunicM robeM robeF cloakM doubletM frockM topcoatM gownF suitM dressF jacketM jacketF shellM lightF lightM mantleF mantleM shineM spaceM'.split()
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); what = sys.argv[1]
    if what == 'folk':
        only = sys.argv[2:] or ALL; far = {}
        for n in only: far[n] = build(n, 2900); far[n + '.'] = build(n, 950); print(n, len(far[n][0]), len(far[n + '.'][0]))
        pack(far, f'{ROOT}/public/people/folk.bin')
        for n in only: pack({n: build(n, 11000)}, f'{ROOT}/public/people/close/{n}.bin')
    if what == 'walkers': [pack({n: build(n, 11000)}, f'{ROOT}/public/people/close/{n}.bin') for n in ('ape', 'early')]
    if what == 'stage':
        for w in ('man', 'woman'): stage(w)
    if what == 'drawn': pack({n: drawn(n) for n in ('hideM', 'tunicM', 'suitM', 'jacketM', 'gownF')}, f'{ROOT}/public/people/drawn.bin')
    if what == 'pictures': pictures(sys.argv[2:])
