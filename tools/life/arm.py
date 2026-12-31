"""One arm, from a real one: bones, muscles, vessels and skin of BodyParts3D (© The Database Center for Life Science, CC BY 4.0,
https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), taken from the packed copy in github.com/ashemag/human-atlas (folder public/models).
The nerves of the arm are not in it; they are laid here along their courses in the anatomy books. → public/life/arm.bin
Every corner hangs on up to three of 25 parts (upper arm, two bones of the lower arm, wrist, palm, fingers), so the game can stretch and thicken each part as
it is in a whale, a bat or a horse (lib/life/reach.ts).   ATLAS=/tmp/src/bp3d/a python3 tools/life/arm.py"""
import gzip, json, os, struct, sys
import numpy as np, bpy
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = os.environ.get('ATLAS', '/tmp/src/bp3d/a') + '/public/models'
D = json.load(open(f'{A}/atlas.json')); P = D['parts']; _c = {}
def chunk(i):
    if i not in _c: _c[i] = gzip.open(f'{A}/body-{i}.bin.gz').read()
    return _c[i]
def mesh(p):
    b = chunk(p['chunk']); n, m = p['vertexCount'], p['indexCount']; v = np.frombuffer(b, '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float)
    lo, hi = np.array(p['bounds'][0]), np.array(p['bounds'][1]); ix = np.frombuffer(b, '<u4', m, p['indices']).reshape(-1, 3).astype(int); assert np.allclose(v.min(0), lo, atol=2e-3) and ix.max() < n, (p['name'], v.min(0), lo, ix.max(), n); return v, ix
name = lambda p: p['name'].lower(); mid = lambda p: (np.array(p['bounds'][0]) + np.array(p['bounds'][1])) / 2
bone = {name(p): p for p in P if p['system'] == 'skeletal'}
FING = ['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger']; ORD = ['first', 'second', 'third', 'fourth', 'fifth']; WR = ['scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate']
SEG = ['upper', 'radius', 'ulna', 'wrist'] + [f'palm{i}' for i in range(5)] + [f'f{i}{j}' for i in range(5) for j in range(3)]; S = {s: i for i, s in enumerate(SEG)}
B = {'left humerus': 'upper', 'left radius': 'radius', 'left ulna': 'ulna', **{f'left {w}': 'wrist' for w in WR}, **{f'left {o} metacarpal bone': f'palm{i}' for i, o in enumerate(ORD)}}
for i, f in enumerate(FING):
    B[f'proximal phalanx of left {f}'] = f'f{i}0'
    if i: B[f'middle phalanx of left {f}'] = f'f{i}1'
    B[f'distal phalanx of left {f}'] = f'f{i}{2 if i else 1}'
bones = {n: mesh(bone[n]) for n in B}
def ends(v, up):
    """the two ends of a long bone: the middle of the topmost and of the lowest tenth"""
    c = v.mean(0); u, s, w = np.linalg.svd(v - c, full_matrices=False); a = w[0] * (1 if w[0] @ up > 0 else -1); t = (v - c) @ a; k = (t.max() - t.min()) * .06; hi, lo = v[t > t.max() - k].mean(0), v[t < t.min() + k].mean(0); mid_ = lambda q: c + a * ((q - c) @ a) + ((q - c) - a * ((q - c) @ a)) * .6; return mid_(hi), mid_(lo)
UP = np.array([0, 1., 0]); seg = {}
for n, s in B.items():
    if s == 'wrist': continue
    seg[s] = ends(bones[n][0], UP)
wr = np.concatenate([bones[f'left {w}'][0] for w in WR]); top = (seg['radius'][1] + seg['ulna'][1]) / 2; seg['wrist'] = (np.array([wr[:, 0].mean(), wr[:, 1].max(), wr[:, 2].mean()]), np.array([wr[:, 0].mean(), wr[:, 1].min(), wr[:, 2].mean()]))
seg['f02'] = (seg['f01'][1], seg['f01'][1] + (seg['f01'][1] - seg['f01'][0]) * .5)
def near(v):
    """how far each corner is from each of the parts"""
    out = np.empty((len(v), len(SEG)))
    for s, i in S.items():
        a, b = seg[s]; d = b - a; t = np.clip(((v - a) @ d) / (d @ d), 0, 1); out[:, i] = np.linalg.norm(v - a - t[:, None] * d, axis=1)
    out[:, S['f02']] = 9; out[:, S['wrist']] = np.maximum(0, out[:, S['wrist']] - .008); return out
def weights(v, sharp=4):
    d = near(v) + .003; w = 1 / d ** sharp; k = np.argsort(-w, 1)[:, :3]; q = np.take_along_axis(w, k, 1); q /= q.sum(1, keepdims=True); return k.astype('u1'), q
def fewer(v, F, share):
    if share >= .99: return v, F
    me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], F.tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = share; d.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); V = np.array([p.co[:] for p in e.vertices]); T = np.array([p.vertices[:] for p in e.loop_triangles]); bpy.data.objects.remove(o); return V, T
def normals(v, F):
    n = np.zeros_like(v); f = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def tube(pts, r0, r1, m=7, step=.006):
    p = [np.array(pts[0], float)]
    q = np.array(pts, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; n = max(4, int(l[-1] / step)); t = np.linspace(0, l[-1], n); c = np.c_[[np.interp(t, l, q[:, i]) for i in range(3)]].T
    for _ in range(6): c[1:-1] = (c[:-2] + 2 * c[1:-1] + c[2:]) / 4
    d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12; u = np.cross(d, [0.2, 0.1, 1.]); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(d, u); r = np.linspace(r0, r1, n); a = np.arange(m) / m * 2 * np.pi
    v = (c[:, None] + (u[:, None] * np.cos(a)[None, :, None] + w[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]).reshape(-1, 3); F = [[i * m + j, (i + 1) * m + j, i * m + (j + 1) % m] for i in range(n - 1) for j in range(m)] + [[i * m + (j + 1) % m, (i + 1) * m + j, (i + 1) * m + (j + 1) % m] for i in range(n - 1) for j in range(m)]; return v, np.array(F), c
# ---- what is in the arm ----
out = []
def add(n, layer, grp, v, F, k=None, w=None):
    if k is None: k, w = weights(v)
    out.append({'n': n, 'layer': layer, 'g': grp, 'v': v, 'F': F, 'N': normals(v, F), 'k': k, 'w': w})
hx = seg['upper'][0][0]
for n, s in B.items(): v, F = bones[n]; k = np.zeros((len(v), 3), 'u1'); k[:] = S[s]; w = np.zeros((len(v), 3)); w[:, 0] = 1; add(n.replace('left ', '').replace(' of index', ' of the index'), 'bone', s, v, F, k, w)
AX = 1.47; inside = lambda v: (v[:, 0] > .125) & (v[:, 1] < AX + .02)
NERVE = [('axillary', ('deltoid', 'teres minor')), ('musculocutaneous', ('biceps', 'coracobrachialis', 'brachialis')), ('radial', ('triceps', 'anconeus', 'brachioradialis', 'extensor', 'supinator', 'abductor pollicis longus')), ('ulnar', ('flexor carpi ulnaris', 'flexor digitorum profundus', 'digiti minimi', 'interossei', 'adductor pollicis')), ('median', ('pronator', 'flexor', 'palmaris', 'opponens pollicis', 'abductor pollicis brevis', 'lumbrical'))]
JOB = [('openers', ('extensor', 'abductor pollicis longus')), ('shoulder', ('deltoid', 'teres minor', 'coracobrachialis')), ('biceps', ('biceps', 'brachialis')), ('triceps', ('triceps', 'anconeus')), ('turner', ('pronator', 'supinator', 'brachioradialis')), ('hand', ('pollicis brevis', 'opponens', 'adductor pollicis', 'interossei', 'lumbrical', 'digiti minimi of left', 'digiti minimi brevis')), ('closers', ('flexor', 'palmaris'))]
of = lambda t, L: next(k for k, q in L if any(x in t for x in q))
mus = []
for p in P:
    c = mid(p); s = p['system']; n = name(p)
    if c[0] < .14 or not .55 < c[1] < 1.5: continue
    if s == 'muscular' and 'tensor fasc' not in n: v, F = mesh(p); j = of(n, JOB); add(p['name'].replace('left ', '').replace('Left ', '').replace(' of left hand', ''), 'muscle', j + '|' + of(n, NERVE), v, F); mus.append((n, of(n, NERVE), v))
    elif s in ('arterial', 'venous'): v, F = mesh(p); v, F = fewer(v, F, .34); add(p['name'].replace('left ', '').replace('Left ', ''), 'artery' if s == 'arterial' else 'vein', 'blood', v, F)
    elif n in ('flexor retinaculum of left wrist', 'interosseous membrane of left forearm'): v, F = mesh(p); add(p['name'].replace('left ', ''), 'muscle', 'band|median', v, F)
v, F = mesh(next(p for p in P if p['name'] == 'Skin')); d = near(v); on = (d.min(1) < .075) & (v[:, 0] > .165 - np.clip((1.30 - v[:, 1]) * .5, -.03, .03)) & (v[:, 1] > .5) & (v[:, 1] < 1.445) & (np.argmin(d, 1) < 99); keep = on[F].all(1); used = np.unique(F[keep]); back = -np.ones(len(v), int); back[used] = np.arange(len(used)); v, F = fewer(v[used], back[F[keep]], .8); add('Skin', 'skin', 'skin', v, F)
# ---- the nerves: along their courses. x = away from the body, y = up, z = to the front; the palm looks to the front ----
def line(part, n=14):
    """the middle of a vessel, from top to bottom"""
    p = next(q for q in P if q['name'] == part); v = mesh(p)[0]; y = np.linspace(v[:, 1].max(), v[:, 1].min(), n + 1); return [v[(v[:, 1] <= y[i] + 1e-6) & (v[:, 1] >= y[i + 1] - 1e-6)].mean(0) for i in range(n) if ((v[:, 1] <= y[i]) & (v[:, 1] >= y[i + 1])).any()]
hv = bones['left humerus'][0]; ey = seg['upper'][1][1]; low = hv[hv[:, 1] < ey + .03]; med, lat = low[low[:, 0].argmin()], low[low[:, 0].argmax()]; sh, el = seg['upper']; at = lambda s, t, dx=0, dz=0: seg[s][0] + (seg[s][1] - seg[s][0]) * t + np.array([dx, 0, dz])
brach = line('Left brachial artery'); start = np.array([.095, 1.435, -.012]); axil = brach[0] + np.array([-.004, .02, 0]); fore = (at('radius', .3) + at('ulna', .3)) / 2
wristc = seg['wrist'][0]; W = {}
def side(i, q, z): # along both sides of a finger, on the palm (z > 0) or on the back
    w = .0062 if i else .008; return [at(f'palm{i}', .55, q * .004, z * .012), at(f'palm{i}', 1, q * w, z * .009), at(f'f{i}0', .5, q * w, z * .005), at(f'f{i}0', 1, q * w, z * .005), *([at(f'f{i}1', .6, q * w * .9, z * .005), at(f'f{i}2', .5, q * w * .7, z * .005)] if i else [at('f01', .6, q * w * .8, z * .005)])]
med_ = [start + [0, 0, .006], axil, *[b + [-.005, 0, .003] for b in brach[2:-1]], fore + [0, .09, .026], fore + [0, .04, .018], (at('radius', .55) + at('ulna', .55)) / 2 + [0, 0, .016], (at('radius', .85) + at('ulna', .85)) / 2 + [0, 0, .019], wristc + [0, 0, .017], at('wrist', 1, 0, .014)]
uln = [start + [0, -.012, 0], axil + [-.004, -.01, -.006], brach[3] + [-.008, 0, -.008], brach[-4] + [-.012, 0, -.018], med + [.004, .012, -.012], med + [.004, -.012, -.010], at('ulna', .22, -.012, .014), at('ulna', .5, -.004, .018), at('ulna', .8, -.002, .018), at('ulna', 1, -.002, .018), at('wrist', .8, -.014, .014)]
rad = [start + [0, .004, -.012], axil + [.006, -.02, -.014], at('upper', .3, -.012, -.014), at('upper', .45, .004, -.018), at('upper', .6, .018, -.010), at('upper', .8, .02, .010), lat + [.0, .012, .014], at('radius', .05, .010, .016)]
sup = [rad[-1], at('radius', .3, .014, .012), at('radius', .6, .013, .009), at('radius', .82, .014, -.003), at('radius', 1, .010, -.013), at('palm1', .2, .006, -.011)]
deep = [rad[-1], at('radius', .16, .013, -.006), at('radius', .28, -.002, -.018), at('radius', .5, -.012, -.018), at('radius', .8, -.008, -.017), wristc + [.004, .004, -.016]]
mc = [start + [.004, .012, .010], axil + [.01, 0, .008], at('upper', .32, -.002, .018), at('upper', .55, .006, .024), at('upper', .8, .014, .026), lat + [-.004, .008, .026], at('radius', .3, .016, .022), at('radius', .75, .014, .017)]
ax = [start + [0, .008, -.006], axil + [.008, .006, -.012], at('upper', .14, -.014, -.022), at('upper', .13, .012, -.026), at('upper', .15, .028, -.006), at('upper', .19, .03, .014)]
N = {'median': ([(med_, .0027, .0021)] + [([med_[-1]] + side(i, q, 1), .0012, .0005) for i, q in ((0, -1), (0, 1), (1, -1), (1, 1), (2, -1), (2, 1), (3, 1))]), 'ulnar': [(uln, .0024, .0018)] + [([uln[-1]] + side(i, q, 1), .0012, .0005) for i, q in ((4, -1), (4, 1), (3, -1))], 'radial': [(rad, .0028, .0022), (sup, .0014, .001), (deep, .0014, .0006)] + [([sup[-1]] + side(i, q, -1)[1:4], .0009, .0004) for i, q in ((0, 1), (1, 1), (1, -1), (2, 1))], 'musculocutaneous': [(mc, .002, .0007)], 'axillary': [(ax, .0018, .0007)]}
rng = np.random.default_rng(3)
for n, L in N.items():
    V, FF, C, at_ = [], [], [], 0
    for pts, r0, r1 in L: v, F, c = tube(pts, r0, r1); V.append(v); FF.append(F + at_); at_ += len(v); C.append(c)
    line_ = np.concatenate(C[:1] if n != 'radial' else C[:3])
    for m, q, mv in mus: # a twig into each muscle that it moves
        if q != n: continue
        for t in range(2): g = mv[rng.integers(len(mv))] * .35 + mv.mean(0) * .65; i = np.linalg.norm(line_ - g, axis=1).argmin(); i = max(0, i - 4); a = line_[i]; v, F, _ = tube([a, a * .6 + g * .4 + rng.normal(0, .003, 3), g], .0009, .0003, 5); V.append(v); FF.append(F + at_); at_ += len(v)
    v, F = np.concatenate(V), np.concatenate(FF); add(n.capitalize() + ' nerve', 'nerve', n, v, F)
# ---- packed ----
O = seg['upper'][0]; Q = 24000; body = b''; head = []
def put(a):
    global body
    body += bytes(-len(body) % 4); i = len(body); body += a.tobytes(); return i
for o in out:
    v = o['v'] - O; w = np.round(o['w'] * 255).astype(int); w[:, 0] += 255 - w.sum(1); k4 = np.c_[o['k'], np.zeros(len(v), 'u1')].astype('u1'); w4 = np.c_[w, np.zeros(len(v), int)].astype('u1'); assert len(v) < 65536, o['n']
    head.append({'n': o['n'], 'layer': o['layer'], 'g': o['g'], 'v': len(v), 't': len(o['F']), 'at': [put(np.round(v * Q).astype('<i2')), put(np.round(o['N'] * 127).astype('i1')), put(k4), put(w4), put(o['F'].astype('<u2'))]})
meta = {'q': Q, 'seg': {s: [(a - O).round(5).tolist(), (b - O).round(5).tolist()] for s, (a, b) in seg.items()}, 'order': SEG, 'parts': head}; h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); os.makedirs(f'{ROOT}/public/life', exist_ok=True); f = f'{ROOT}/public/life/arm.bin'; open(f, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + body, 9))
import collections
print(os.path.getsize(f) // 1024, 'KB', collections.Counter(o['layer'] for o in out), sum(len(o['F']) for o in out), 'triangles'); print({k: [round(x, 3) for x in (v[0] - O)] + [round(float(np.linalg.norm(v[1] - v[0])), 3)] for k, v in seg.items()})
