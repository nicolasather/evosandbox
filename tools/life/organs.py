"""The organs that the bodies of the animals hold (components/life/body3d.ts): heart, brain, windpipe with its branches, stomach, kidney, bowels, spleen, eye,
from BodyParts3D (© The Database Center for Life Science, CC BY 4.0) in the packed copy github.com/ashemag/human-atlas. → public/life/organs.bin
Each is a mesh of its own, middle at 0, longest side 1; x to its left, y up, z to the front, as in a standing person.   ATLAS=/tmp/src/bp3d/a python3 tools/life/organs.py"""
import gzip, json, os, re, struct
import numpy as np, bpy
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); A = os.environ.get('ATLAS', '/tmp/src/bp3d/a') + '/public/models'; P = json.load(open(f'{A}/atlas.json'))['parts']; _c = {}
def mesh(p):
    i = p['chunk']; _c.setdefault(i, None); _c[i] = _c[i] or gzip.open(f'{A}/body-{i}.bin.gz').read(); b = _c[i]; n, m = p['vertexCount'], p['indexCount']
    return np.frombuffer(b, '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float), np.frombuffer(b, '<u4', m, p['indices']).reshape(-1, 3).astype(int)
def fewer(v, F, share):
    if share >= .99: return v, F
    me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], F.tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = share; d.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    V = np.array([x.co[:] for x in e.vertices]); G = np.array([t.vertices[:] for t in e.loop_triangles]); bpy.data.objects.remove(o); return V, G
def normals(v, F):
    n = np.zeros_like(v); f = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
WHAT = {
    'heart': (9000, r'^wall of (ventricle|left atrium|right atrium)$|^ascending aorta$|^arch of aorta$|^pulmonary trunk$|^superior vena cava$'),
    'brain': (13000, r'gyrus$|gyrus proper$|occipital lobe$|parietal lobule$|^cerebellum$|^pons$|^medulla oblongata$'),
    'airways': (12000, r'bronch|^trachea$'), 'stomach': (1700, r'^stomach$|^duodenum$'), 'kidney': (1500, r'^left kidney$'), 'bowel': (9000, r'(ileum|jejunum)$'), 'colon': (4500, r'^(ascending|transverse|descending) colon$|^rectum$|^appendix$'), 'spleen': (1200, r'^spleen$'), 'eye': (4200, r'^left (sclera|cornea|iris)$'), 'pancreas': (1600, r'^pancreas$')}
blob, info = b'', []
for n, (most, pat) in WHAT.items():
    vs, fs, tone, k = [], [], [], 0
    for p in P:
        q = p['name'].lower()
        if not re.search(pat, q) or 'accompany' in q: continue
        v, F = mesh(p); t = 1 if re.search(r'aorta', q) else 2 if re.search(r'vena|pulmonary trunk', q) else 3 if re.search(r'cerebellum', q) else 4 if re.search(r'pons|medulla', q) else 5 if 'cornea' in q else 6 if 'iris' in q else 7 if 'atrium' in q else 0
        vs.append(v); fs.append(F); tone.append(t)
    all_ = sum(len(f) for f in fs); share = min(1, most / all_); V, G, T, k = [], [], [], 0
    for v, F, t in zip(vs, fs, tone): v, F = fewer(v, F, share); V.append(v); G.append(F + k); T.append(np.full(len(v), t, 'u1')); k += len(v)
    V, G, T = np.concatenate(V), np.concatenate(G), np.concatenate(T); c = (V.min(0) + V.max(0)) / 2; s = (V.max(0) - V.min(0)).max(); N = normals(V, G); V = (V - c) / s; assert len(V) < 65536
    at = []
    for a in (np.round(V * 32000).astype('<i2'), np.round(N * 127).astype('i1'), T, G.astype('<u2')):
        at.append(len(blob)); blob += a.tobytes(); blob += b'\0' * (-len(blob) % 4)
    info.append(dict(n=n, v=len(V), t=len(G), at=at, size=[round(float(x), 4) for x in (V.max(0) - V.min(0))])); print(n, len(tone), all_, '->', len(G), info[-1]['size'])
h = json.dumps(info, separators=(',', ':')).encode(); h += b' ' * (-(4 + len(h)) % 4); out = f'{ROOT}/public/life/organs.bin'; open(out, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + blob, 9, mtime=0)); print(os.path.getsize(out))
