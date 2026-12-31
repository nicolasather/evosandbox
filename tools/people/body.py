"""PEOPLE, built from the MakeHuman base mesh, body shapes, clothes and hair (all CC0 1.0, makehumancommunity.org). This file knows the body: how it is
shaped, what is worn on it and how it stands. build.py turns it into the files that the game loads. Lengths here are decimetres, y up, looking to +z."""
import json, os, glob
import numpy as np

MH = os.environ.get('MH', '/tmp/src/mh/makehuman/data')      # git: makehumancommunity/makehuman, folder makehuman/data
MHD = os.environ.get('MHD', '/tmp/src/mhd/package/public/data')  # npm: makehuman-data, only what is also in the official "system assets" (CC0)

def _obj(path):
    V, T, g, cur = [], [], {}, None
    for l in open(path):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): cur = l.split()[1]
        elif l.startswith('f '): g.setdefault(cur, []).append([tuple(int(x) - 1 for x in c.split('/')[:2]) for c in l.split()[1:]])
    return np.array(V), np.array(T), g
BASE, UV, GROUPS = _obj(f'{MH}/3dobjs/base.obj')
_t = {}
def target(name):
    if name not in _t:
        a = np.array([[float(x) for x in l.split()] for l in open(f'{MH}/targets/{name}.target') if l.strip() and l[0] != '#']); a = a.reshape(-1, 4); _t[name] = (a[:, 0].astype(int), a[:, 1:4])
    return _t[name]
RIG = json.load(open(f'{MH}/rigs/default.mhskel')); WEIGHTS = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
BONES = list(RIG['bones']); BI = {b: i for i, b in enumerate(BONES)}
W = np.zeros((len(BASE), len(BONES)), np.float32)
for b, l in WEIGHTS.items():
    for i, w in l: W[int(i), BI[b]] += w
W[W.sum(1) == 0, BI['root']] = 1; W /= W.sum(1, keepdims=True)

def shape(gender='male', race=(0.34, 0.33, 0.33), age='young', muscle='average', weight='average', more=()):
    """race: african, asian, european shares"""
    v = BASE.copy()
    def add(n, k):
        i, d = target(n); v[i] += d * k
    for r, k in zip(('african', 'asian', 'caucasian'), race):
        if k: add(f'macrodetails/{r}-{gender}-{age}', k)
    add(f'macrodetails/universal-{gender}-{age}-{muscle}muscle-{weight}weight', 1)
    for n, k in more: add(n, k)
    return v

class Mesh:
    """corners share a vertex when they share place and picture point"""
    def __init__(s, v, w, faces, uv, tex, kind, name=''): s.v, s.w, s.f, s.uv, s.tex, s.kind, s.name = v, w, faces, uv, tex, kind, name; s.col = None
def cut(v, w, faces, uvs, tex, kind, name=''):
    """faces: lists of (vertex, uv) -> own small mesh"""
    ids, idx, F = {}, [], []
    for f in faces:
        q = []
        for c in f:
            if c not in ids: ids[c] = len(idx); idx.append(c)
            q.append(ids[c])
        F.append(q)
    a = np.array([c[0] for c in idx]); t = np.array([uvs[c[1]] for c in idx]) if uvs is not None else np.zeros((len(a), 2))
    m = Mesh(v[a].copy(), w[a].copy(), F, t, tex, kind, name); m.src = a; return m

def _json(kind, name): return json.load(open(f'{MHD}/proxies/{kind}/{name}/{name}.json'))
def wear(V, kind, name, tex=None, k='cloth'):
    """a garment or hair of the official set, fitted to this body"""
    d = _json(kind, name); r = np.array(d['ref_vIdxs']); w = np.array(d['weights'])[:, :, None]; v = (V[r] * w).sum(1) + np.array(d['offsets']) * (d.get('scale') or 1); ww = (W[r] * w).sum(1); ww = np.clip(ww, 0, None); ww /= ww.sum(1, keepdims=True)
    F, a, i = [], d['faces'], 0
    while i < len(a):
        t = a[i]; n = 4 if t & 1 else 3; i += 1; vi = a[i:i + n]; i += n
        if t & 2: i += 1
        if t & 4: i += 1
        ui = [0] * n
        if t & 8: ui = a[i:i + n]; i += n
        if t & 16: i += 1
        if t & 32: i += n
        if t & 64: i += 1
        if t & 128: i += n
        F.append(list(zip(vi, ui)))
    uv = np.array(d['uvs'][0]).reshape(-1, 2) if d['uvs'] else None; T = f'{MHD}/proxies/{kind}/{name}/textures/'
    if tex is None: tex = next((os.path.basename(p) for p in sorted(glob.glob(T + '*')) if 'diffuse' in p), None) or os.path.basename(sorted(glob.glob(T + '*'))[0])
    m = cut(v, ww, F, uv, T + tex, k, name); hide = d['metadata'].get('deleteVerts'); m.hides = np.array(hide, bool) if hide else None; return m

def body(V, skin, hidden=None, keep=None):
    hidden = np.zeros(len(V), bool) if hidden is None else hidden
    F = [f for f in GROUPS['body'] if not all(hidden[c[0]] for c in f) and (keep is None or keep(V[[c[0] for c in f]].mean(0)))]
    return cut(V, W, F, UV, f'{MHD}/skins/{skin}', 'skin', 'body')
def eyes(V, colour='brown'):
    return wear(V, 'eyes', 'Low-Poly', f'{colour}_eye.png', 'eye')

# ---- joints and standing ----
def joints(V): return {k: V[np.array(i)].mean(0) for k, i in RIG['joints'].items()}
def rot(axis, deg):
    a = np.radians(deg); x, y, z = np.array(axis, float) / np.linalg.norm(axis); c, s = np.cos(a), np.sin(a); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
def pose(V, turns, meshes, lift=0.0):
    """turns: bone -> list of (axis, degrees), in the axes of the world, applied at the head of the bone"""
    J = joints(V); M = {}
    def mat(b):
        if b in M: return M[b]
        B = RIG['bones'][b]; P = mat(B['parent']) if B['parent'] else np.eye(4); L = np.eye(4); h = J[B['head']]; R = np.eye(3)
        for ax, deg in turns.get(b, ()): R = rot(ax, deg) @ R
        L[:3, :3] = R; L[:3, 3] = h - R @ h; M[b] = P @ L; return M[b]
    A = np.stack([mat(b) for b in BONES]); out = []
    for m in meshes:
        T = np.tensordot(m.w, A, 1); v = np.einsum('nij,nj->ni', T, np.c_[m.v, np.ones(len(m.v))])[:, :3]; q = Mesh(v, m.w, m.f, m.uv, m.tex, m.kind, m.name); q.col = m.col; q.v[:, 1] += lift; out.append(q)
    return out
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def stand(arms=36, fore=8, bend=10):
    """arms hanging, elbows a little bent, hands relaxed"""
    t = {}
    for s, k in (('L', 1), ('R', -1)):
        t[f'upperarm01.{s}'] = [(Z, -k * arms), (X, 4)]; t[f'lowerarm01.{s}'] = [(X, -bend), (Z, -k * fore * 0.5)]; t[f'clavicle.{s}'] = [(Z, -k * 3)]; t[f'upperleg01.{s}'] = [(Z, -k * 4.6)]; t[f'foot.{s}'] = [(Z, k * 4.6)]
        for f in range(2, 6):
            for j in (1, 2, 3): t[f'finger{f}-{j}.{s}'] = [(Z, -k * (7 + 3 * j))]
        t[f'finger1-2.{s}'] = [(Y, -k * 10)]
    return t

# ---- garments of other times, cut out of the mannequin that MakeHuman gives for making clothes ----
def _arm(V, J, v):
    """how far down the arm a point lies: 0 shoulder, 1 wrist; below zero: not on an arm"""
    out = np.full(len(v), -1.0)
    for s, k in (('L', 1), ('R', -1)):
        a, b = J[f'upperarm01.{s}____head'], J[f'wrist.{s}____head']; d = b - a; q = ((v - a) @ d) / (d @ d); on = (v[:, 0] * k > abs(a[0]) * 0.98) & (np.linalg.norm(v - a - np.outer(q, d), axis=1) < 1.4); out[on] = np.maximum(out[on], q[on])
    return out
def _normals(v, F):
    n = np.zeros_like(v)
    for f in F:
        a, b, c = v[f[0]], v[f[1]], v[f[2]]; k = np.cross(b - a, c - a); n[f] += k
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def top(V, sleeve=0.4, low=None, high=None, puff=0.12, one=None, kind='dyed', name='top', belly=0.0, neck=None):
    """what covers trunk and arms, down to `low` (height), sleeves to `sleeve` of the arm"""
    J = joints(V); F = GROUPS['helper-tights']; low = J['upperleg01.L____head'][1] - 0.4 if low is None else low; neck = J['upperarm01.L____head'][1] - 0.2 if neck is None else neck; q = _arm(V, J, V)
    def ok(f):
        i = [c[0] for c in f]; c = V[i].mean(0); a = q[i].max()
        if one is not None and one(c): return False
        if c[1] > neck and np.hypot(c[0], c[2] - J['neck01____head'][2]) < 1.05: return False
        return (a < sleeve + 0.04 if q[i].min() >= 0 else True) and V[i, 1].max() > low and (high is None or V[i, 1].min() < high)
    m = cut(V, W, [f for f in F if ok(f)], None, None, kind, name); n = _normals(m.v, m.f); a = q[m.src]; loose = np.where(a > 0, np.clip(a, 0, 1), 0); m.v += n * (puff * (1 + 0.9 * loose))[:, None]; m.v[:, 1] = np.where(a < 0, np.maximum(m.v[:, 1], low), m.v[:, 1])
    if belly: m.v[:, 2] += belly * np.exp(-((m.v[:, 1] - 1.4) / 1.6) ** 2) * (m.v[:, 2] > 0)
    return m

def _hull(V, y, n, arms=False, band=0.35):
    """how far the body reaches in each direction at a height: n radii round (0, zc)"""
    i = GROUP_IDS['helper-tights'] if not arms else GROUP_IDS['body']; v = V[i]; J = joints(V); q = _arm(V, J, V)[i]; ok = (abs(v[:, 1] - y) < band) & ((q < 0) if not arms else True); p = v[ok][:, [0, 2]]
    if len(p) < 6: return None
    zc = (p[:, 1].min() + p[:, 1].max()) / 2; a = np.arange(n) / n * 2 * np.pi; d = np.c_[np.cos(a), np.sin(a)]; r = (d @ (p - [0, zc]).T).max(1); return r, zc
GROUP_IDS = {k: np.array(sorted({c[0] for f in fs for c in f})) for k, fs in GROUPS.items()}
def drape(V, y0, y1, flare=1.25, folds=10, depth=0.14, n=72, rings=16, gap=0.12, kind='dyed', name='skirt', open_front=0.0, arms=False, seed=0.0, legs=0.6, ragged=0.0):
    """cloth that hangs from height y0 to y1 round the body: as wide as what it lies on, never narrower again below, with folds that deepen downwards"""
    a = np.arange(n) / n * 2 * np.pi; P, last, zc0 = [], None, None
    for k in range(rings + 1):
        t = k / rings; y = y0 + (y1 - y0) * t; h = _hull(V, y, n, arms); r, zc = h if h else (last, zc0); r = r + gap; r = r if last is None else np.maximum(r, last); zc0 = zc if zc0 is None else zc0 + (zc - zc0) * 0.25; last = r
        smooth = np.minimum(r, 9); R = np.array([np.cos(a), np.sin(a)]).T; ell = 1 / np.sqrt((np.cos(a) / smooth.max()) ** 2 + (np.sin(a) / max(smooth[n // 4], smooth[3 * n // 4])) ** 2); rr = smooth * (1 - t) + np.maximum(ell, smooth * 0.92) * t
        w = np.sin(a * folds + seed + 1.1 * np.sin(a * 3 + seed) + t * 1.3) * 0.7 + np.sin(a * folds * 1.9 + seed * 2 + 2) * 0.3; rr = rr * (1 + (flare - 1) * t) + w * depth * t ** 0.8
        yy = np.full(n, y) + (ragged * np.sin(a * 13 + 5 * np.sin(a * 4)) * t if ragged else 0); P.append(np.c_[rr * np.cos(a), yy, zc0 + rr * np.sin(a)])
    v = np.concatenate(P); F = []; skip = lambda j: open_front and abs(((a[j] + np.pi / n) - np.pi / 2 + np.pi) % (2 * np.pi) - np.pi) < open_front
    for k in range(rings):
        for j in range(n):
            if skip(j): continue
            F.append([k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j])
    w = np.zeros((len(v), len(BONES)), np.float32); J = joints(V); hip = J['upperleg01.L____head'][1]
    for i, p in enumerate(v):
        s = np.clip((hip - p[1]) / 5, 0, 1) * legs; side = np.clip(0.5 + p[0] / 2.6, 0, 1); w[i, BI['root']] = 1 - s; w[i, BI['upperleg01.L']] = s * side; w[i, BI['upperleg01.R']] = s * (1 - side)
        up = np.clip((p[1] - hip - 1.5) / 2, 0, 1); w[i] *= 1 - up; w[i, BI['spine02'] if 'spine02' in BI else BI['root']] += up
    m = Mesh(v, w, F, np.zeros((len(v), 2)), None, kind, name); return m
def band(V, y, high=0.35, out=0.22, kind='belt', name='belt', n=48):
    return drape(V, y + high / 2, y - high / 2, 1.0, 1, 0, n, 2, out, kind, name, legs=0)
def legs(V, low=-9, high=2.4, puff=0.06, kind='fabric', name='legs', widen=0.0):
    m = cut(V, W, [f for f in GROUPS['helper-tights'] if V[[c[0] for c in f], 1].max() > low and V[[c[0] for c in f], 1].min() < high and _arm(V, joints(V), V[[c[0] for c in f]]).max() < 0], None, None, kind, name); n = _normals(m.v, m.f); m.v += n * (puff + widen * np.clip((-2 - m.v[:, 1]) / 5, 0, 1))[:, None]; m.v[:, 1] = np.minimum(np.maximum(m.v[:, 1], low), high); return m
def boots(V, high, puff=0.14, kind='shoe', name='boots'):
    """shoes or boots up to a height, with a sole"""
    m = legs(V, -9, high, puff, kind, name); lo = m.v[:, 1].min(); m.v[:, 1] = np.where(m.v[:, 1] < lo + 0.3, lo - 0.08, m.v[:, 1]); return m
def cloak(V, y0, y1, flare=1.15, kind='dyed', name='cloak', folds=9, open_front=0.75, gap=0.2, depth=0.22): return drape(V, y0, y1, flare, folds, depth, 88, 20, gap, kind, name, open_front, True, 1.7, 0.25)
