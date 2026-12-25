#!/usr/bin/env python3
"""Makes an animal from its formula: python3 tools/animals/sculpt/sculpt.py <name> <folder for the .glb> [quick]
<name>.c holds the shape and the skin, parts/<name> in this file the small hard things (teeth, eyes). After it: pack.mjs, then split.py.
Needs gcc and, once: pip install numpy scikit-image fast-simplification xatlas opencv-python-headless"""
import ctypes as C, json, struct, subprocess, sys, tempfile, time
from pathlib import Path
import cv2, fast_simplification, numpy as np, xatlas
from skimage.measure import marching_cubes
HERE = Path(__file__).parent
P = lambda a: a.ctypes.data_as(C.c_void_p)

def lib(name):
    so = Path(tempfile.mkdtemp()) / f'{name}.so'; subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-I', str(HERE), '-o', str(so), str(HERE / f'{name}.c'), '-lm', '-lpthread'], check=True)
    L = C.CDLL(str(so)); f = C.c_float; L.grid.argtypes = [C.c_void_p] + [C.c_int] * 3 + [f] * 4; L.snap.argtypes = [C.c_void_p, C.c_void_p, C.c_int, f]; L.bake.argtypes = [C.c_void_p] * 4 + [C.c_int] * 2 + [C.c_void_p] * 4 + [f]; L.at.argtypes = [f] * 3; L.at.restype = f; return L

def surface(L, box, h, tris):
    lo, hi = map(np.array, box); n = np.ceil((hi - lo) / h).astype(int) + 1; g = np.empty((n[2], n[1], n[0]), np.float32); L.grid(P(g), *map(int, n), *map(float, lo), h); g = np.clip(g, -4 * h, 4 * h)
    v, f, _, _ = marching_cubes(g, 0.0); del g; v = v[:, ::-1] * h + lo; f = f[:, ::-1]; v = v.astype(np.float32)
    # one piece only: what is loose is thrown away
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    e = np.vstack([f[:, :2], f[:, 1:]]); _, lab = cc(sp.coo_matrix((np.ones(len(e), bool), (e[:, 0], e[:, 1])), (len(v),) * 2), directed=False); f = f[lab[f[:, 0]] == np.bincount(lab).argmax()]
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    if np.einsum('ij,ij->i', a, np.cross(b, c)).sum() < 0: f = f[:, ::-1]
    print(f'  {n} points, {len(f)} triangles cut'); f = np.ascontiguousarray(f)
    v, f = fast_simplification.simplify(v, f.astype(np.int32), target_reduction=max(0, 1 - tris / len(f)), agg=4); v = np.ascontiguousarray(v, np.float32); nrm = np.empty_like(v); L.snap(P(v), P(nrm), len(v), h * .6); return v, f.astype(np.int32), nrm

def skins(L, v, f, nrm, size, e):
    at = xatlas.Atlas(); at.add_mesh(v, f.astype(np.uint32), nrm); co, po = xatlas.ChartOptions(), xatlas.PackOptions(); co.max_iterations = 2; po.resolution = size; po.padding = 5; po.bilinear = True; at.generate(co, po); vm, fi, uv = at[0]
    v, nrm, f, uv = np.ascontiguousarray(v[vm]), np.ascontiguousarray(nrm[vm]), np.ascontiguousarray(fi.astype(np.int32)), np.ascontiguousarray(uv.astype(np.float32)); col, nor, orm = (np.zeros((size, size, 3), np.uint8) for _ in range(3)); hit = np.zeros((size, size), np.uint8)
    L.bake(P(v), P(nrm), P(uv), P(f), len(f), size, P(col), P(nor), P(orm), P(hit), e); print(f'  skin of {size} px, {at.chart_count} pieces, {(hit > 0).mean():.0%} used')
    # colour runs out over the edges of the pieces, so that no seam shows
    have = hit > 0
    for _ in range(10):
        k = np.ones((3, 3), np.float32); w = cv2.filter2D(have.astype(np.float32), -1, k); new = (~have) & (w > 0)
        for im in (col, nor, orm): s = cv2.filter2D(im.astype(np.float32) * have[..., None], -1, k); im[new] = (s[new] / w[new][:, None]).round()
        have |= new
    nor[~have] = (128, 128, 255); return v, f, nrm, uv, col, nor, orm

def glb(path, prims, images, mats):
    """prims: (positions, normals, uv or None, faces, material number)"""
    blob, views, acc = bytearray(), [], []
    def put(b, target=None):
        while len(blob) % 4: blob.append(0)
        views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b), **({'target': target} if target else {})}); blob.extend(b); return len(views) - 1
    def ac(a, typ, ct, target, mm=False): acc.append({'bufferView': put(a.tobytes(), target), 'componentType': ct, 'count': len(a) if typ != 'SCALAR' else a.size, 'type': typ, **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {})}); return len(acc) - 1
    out = []
    for v, n, uv, f, m in prims:
        at = {'POSITION': ac(v.astype('<f4'), 'VEC3', 5126, 34962, True), 'NORMAL': ac(n.astype('<f4'), 'VEC3', 5126, 34962)}
        if uv is not None: at['TEXCOORD_0'] = ac(uv.astype('<f4'), 'VEC2', 5126, 34962)
        out.append({'attributes': at, 'indices': ac(f.astype('<u4').ravel(), 'SCALAR', 5125, 34963), 'material': m})
    ims = [{'bufferView': put(cv2.imencode('.png', im[..., ::-1])[1].tobytes()), 'mimeType': 'image/png'} for im in images]
    doc = {'asset': {'version': '2.0', 'generator': 'Evolution Sandbox sculpt.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}], 'meshes': [{'primitives': out}], 'materials': mats, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
    if ims: doc.update(images=ims, textures=[{'source': i} for i in range(len(ims))])
    while len(blob) % 4: blob.append(0)
    j = json.dumps(doc).encode(); j += b' ' * (-len(j) % 4); path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + blob)

def ball(c, r, n=28):
    u, w = np.meshgrid(np.linspace(0, 2 * np.pi, n * 2, endpoint=False), np.linspace(0, np.pi, n)); d = np.stack([np.sin(w) * np.cos(u), np.cos(w), np.sin(w) * np.sin(u)], -1).reshape(-1, 3); m = n * 2; f = []
    for i in range(n - 1):
        for j in range(m): a, b = i * m + j, i * m + (j + 1) % m; f += [[a, b, a + m], [b, b + m, a + m]]
    return np.array(c) + d * np.array(r), d, np.array(f)
def tooth(base, tip, side, thick, n=7):
    """a flat pointed tooth: from the middle of its base to its tip, `side` is half its width as a vector"""
    base, tip, side = map(np.asarray, (base, tip, side)); ax = tip - base; out = np.cross(side, ax); out = out / np.linalg.norm(out) * thick; vs, fs = [], []
    for i in range(n):
        t = i / (n - 1); w = (1 - t) ** .85 + .02; c = base + ax * t
        for a in range(8): q = a / 8 * 2 * np.pi; vs.append(c + side * w * np.cos(q) + out * w ** .7 * np.sin(q))
    for i in range(n - 1):
        for a in range(8): p, q = i * 8 + a, i * 8 + (a + 1) % 8; fs += [[p, q, p + 8], [q, q + 8, p + 8]]
    return np.array(vs), np.array(fs)
def normals(v, f, centre=None):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for k in range(3): np.add.at(n, f[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def join(parts):
    v, n, f, o = [], [], [], 0
    for a, b, c in parts: v.append(a); n.append(b); f.append(c + o); o += len(a)
    return np.vstack(v).astype(np.float32), np.vstack(n).astype(np.float32), np.vstack(f).astype(np.int32)
def right(v, n, f):
    """faces must look outward"""
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); return f[:, ::-1] if (fn * n[f[:, 0]]).sum() < 0 else f

MAT = {'name': 'skin', 'doubleSided': False, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}, 'metallicFactor': 0}, 'normalTexture': {'index': 1}, 'occlusionTexture': {'index': 2}}
plain = lambda name, c, r: {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': [*c, 1], 'metallicFactor': 0, 'roughnessFactor': r}}

def main():
    name, out = sys.argv[1], Path(sys.argv[2]); quick = 'quick' in sys.argv; t = time.time(); import importlib.util
    sp = importlib.util.spec_from_file_location(name, HERE / f'{name}.py'); A = importlib.util.module_from_spec(sp); sp.loader.exec_module(A); L = lib(name); h = A.STEP * (2 if quick else 1)
    v, f, n = surface(L, A.BOX, h, 30000 if quick else A.TRIS); print(f'  {time.time() - t:.0f} s'); v, f, n, uv, *ims = skins(L, v, f, n, 1024 if quick else 2048, A.STEP * .35); prims, mats = [(v, n, uv, f, 0)], [MAT]
    for (pv, pn, pf), m in A.parts(L, sys.modules[__name__]): mats.append(m); prims.append((pv, pn, None, pf, len(mats) - 1))
    glb(out / f'{name}.glb', prims, ims, mats); print(f'{name}: {len(f)} triangles, {time.time() - t:.0f} s')
if __name__ == '__main__': main()
