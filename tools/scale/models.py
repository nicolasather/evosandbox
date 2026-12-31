"""Real shapes for the journey through all sizes, packed into one light file: public/scale/models.bin (same layout as people, tools/people/build.py; the two
bytes that tell kind and limb there are roughness and metal here). Colours are baked into the corners, so no pictures are needed.
Sources: github.com/nasa/NASA-3D-Resources ("free and without copyright"), github.com/KhronosGroup/glTF-Sample-Assets (only those under CC0 1.0), and the animals
that are in public/animals already (licences in lib/life/animals.ts).  Needs: pip install bpy, npx @gltf-transform/cli.  python3 tools/scale/models.py [id ...]"""
import sys, os, subprocess, json
import numpy as np, bpy
from mathutils.kdtree import KDTree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, ROOT + '/tools/people'); TMP = '/tmp/scale'; os.makedirs(TMP, exist_ok=True)
NASA, KH = os.environ.get('NASA3D', '/tmp/src/nasa'), os.environ.get('GLTF', '/tmp/src/gltf')
G, P, K = lambda n, f=None: ('nasa', f'3D Models/{n}/{f or n}.glb'), lambda n, *f: ('stl', [f'3D Printing/{n}/{q}.stl' for q in (f or (n,))]), lambda n: ('khr', f'Models/{n}/glTF')
A = lambda n: ('own', f'public/animals/{n}.glb')
# id: source, triangles, turn about x y z in degrees (Blender axes), one colour where the source has none
L = {
 'hubble': (G('Hubble Space Telescope (A)'), 7000), 'webb': (G('James Webb Space Telescope (B)'), 7000), 'voyager': (G('Voyager Probe (B)'), 7000), 'cassini': (G('Cassini-Huygens (A)'), 8000), 'perseverance': (G('Mars 2020 Perseverance Rover'), 12000), 'ingenuity': (G('Ingenuity Mars Helicopter'), 6000),
 'lander': (G('Apollo Lunar Module'), 7000), 'saturnv': (G('Saturn V'), 7000), 'shuttle': (G('Space Shuttle (A)'), 7000), 'cubesat': (G('CubeSat - 1 RU Generic'), 2500), 'mir': (G('Mir'), 3000), 'skylab': (G('Skylab'), 4000), 'parker': (G('Parker Solar Probe'), 5000), 'rosetta': (G('Rosetta'), 5000), 'juno': (G('Juno (B)'), 5000), 'pioneer': (G('Pioneer 10'), 5000),
 'dish70': (G('70-meter Dish', '70 meter dish'), 7000), 'gemini': (G('Gemini'), 4000), 'suit': (G('Astronaut'), 8000), 'viking': (G('Viking Lander'), 6000), 'crawler': (G('Crawler'), 7000), 'glove': (G('Astronaut Glove'), 4000), 'messenger': (G('MErcury Surface, Space ENvironment, GEochemistry, and Ranging (MESSENGER)'), 5000), 'ulysses': (G('Ulysses'), 4000), 'tdrs': (G('Tracking and Data Relay Satellites (TDRS) (A)'), 4000), 'vab': (G('Vehicle Assembly Building (VAB)'), 5000), 'ladee': (G('Lunar Atmosphere and Dust Environment Explorer (LADEE)'), 4000), 'globalhawk': (G('Global Hawk'), 5000), 'x57': (G('X-57'), 5000), 'casa': (G('Cassiopeia A Supernova'), 9000), 'cygnusloop': (G('Cygnus Loop Supernova'), 9000), 'stardust': (G('Stardust'), 4000),
 'bennu': (P('Asteroid 101955 Bennu'), 5000, 0, '#4a4744'), 'itokawa': (P('Asteroid 25143 Itokawa'), 6000, 0, '#8d8072'), 'eros': (P('Asteroid 433 Eros'), 6000, 0, '#a58a6c'), 'vesta': (P('Asteroid 4 Vesta (A)'), 8000, 0, '#a39c92'), 'kleopatra': (P('Asteroid 216 Kleopatra'), 3000, 0, '#8f8a84'), 'toutatis': (P('Asteroid 4179 Toutatis'), 4000, 0, '#9a8672'), 'golevka': (P('Asteroid 6489 Golevka'), 3000, 0, '#8a7f74'), 'geographos': (P('Asteroid 1620 Geographos'), 4000, 0, '#93806b'), 'mithra': (P('Asteroid 4486 Mithra'), 3000, 0, '#857a70'),
 'homunculus': (P('Eta Carinae Homunculus Nebula'), 6000, 0, '#ff9f6a'), 'sn1987a': (P('SN 1987A', 'Ring'), 6000, 0, '#ff7a5a'), 'pillars': (P('Pillars of Creation', 'Pillars of Creation (pillar 1A)', 'Pillars of Creation (pillar 2)', 'Pillars of Creation (pillar 3)'), 12000, 0, '#a5673f'), 'gale': (P('Mars - Gale Crater'), 9000, 0, '#a8603a'), 'valles': (P('Mars - Valles Marineris', 'Mars - Valles Marineris (part 1)', 'Mars - Valles Marineris (part 2)', 'Mars - Valles Marineris (part 3)'), 12000, 0, '#a9623c'), 'victoria': (P('Mars - Victoria Crater'), 8000, 0, '#b0714a'), 'copernicus': (P('Moon - Copernicus Crater'), 9000, 0, '#8b8984'), 'tycho': (P('Moon - Tycho'), 9000, 0, '#918f8a'), 'katrina': (P('Hurricane Katrina', 'Hurricane Katrina (small)'), 9000, 0, '#e8eef4'), 'orion': (P('Orion Capsule', 'Orion Capsule (no fbc)'), 5000, 0, '#c9c6be'), 'tychosnr': (P('Tycho Supernova Remnant', 'Tycho Supernova Remnant (left inner)'), 7000, 0, '#ff6a7a'),
 'avocado': (K('Avocado'), 4000), 'bottle': (K('WaterBottle'), 5000), 'boombox': (K('BoomBox'), 6000), 'barramundi': (K('BarramundiFish'), 6000), 'camera': (K('AntiqueCamera'), 9000), 'corset': (K('Corset'), 6000), 'lantern': (K('Lantern'), 5000), 'toycar': (K('ToyCar'), 9000), 'skull': (K('ScatteringSkull'), 9000), 'helmet': (K('FlightHelmet'), 10000), 'vase': (K('GlassVaseFlowers'), 8000), 'teacup': (K('DiffuseTransmissionTeacup'), 6000), 'chair': (K('SheenChair'), 7000),
 **{n: (A(n), 14000) for n in 'giraffe cheetah rhino horse camel crocodile polarbear penguin shark turtle octopus frog mammoth triceratops'.split()},
}
# not shown anywhere so far, so not packed
for n in 'tdrs ladee casa cygnusloop itokawa eros golevka pillars katrina orion tychosnr corset vase'.split(): del L[n]
def fetch(src):
    kind, path = src
    if kind == 'own': return [f'{ROOT}/{path}']
    base = NASA if kind != 'khr' else KH; paths = path if isinstance(path, list) else [path]; subprocess.run(['git', 'checkout', 'HEAD', '--', *paths], cwd=base, check=True, capture_output=True)
    if kind == 'khr': d = f'{base}/{path}'; return [d + '/' + next(f for f in os.listdir(d) if f.endswith('.gltf'))]
    return [f'{base}/{p}' for p in paths]
def pixels(im):
    if im.name not in _px: w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); _px[im.name] = a.reshape(h, w, 4)
    return _px[im.name]
_px = {}
def looks(mt):
    """colour, picture, roughness, metal of a material"""
    col, img, ro, me = np.array([.7, .7, .7]), None, .6, 0.
    b = mt and mt.use_nodes and next((n for n in mt.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b:
        i = b.inputs['Base Color']; col = np.array(i.default_value[:3]); ro = b.inputs['Roughness'].default_value; me = b.inputs['Metallic'].default_value; todo = [l.from_node for l in i.links]
        for _ in range(6):
            nxt = []
            for n in todo:
                if n.type == 'TEX_IMAGE' and n.image and n.image.size[0]: img = n.image; break
                if n.type in ('MIX', 'MIX_RGB'):
                    for q in n.inputs:
                        if q.type == 'RGBA' and not q.links: col = np.array(q.default_value[:3])
                nxt += [l.from_node for q in n.inputs for l in q.links]
            if img or not nxt: break
            todo = nxt
        if img and not any(n.type in ('MIX', 'MIX_RGB') for n in mt.node_tree.nodes): col = np.ones(3)
    return col, img, ro, me
def one(name):
    src, tris, *more = L[name]; tint = more[1] if len(more) > 1 else None; bpy.ops.wm.read_factory_settings(use_empty=True); _px.clear(); V, N, C, R, M, T, at = [], [], [], [], [], [], 0
    for f in fetch(src):
        if f.endswith('.stl'): bpy.ops.wm.stl_import(filepath=f)
        else:
            if src[0] != 'khr': out = f'{TMP}/{name}.glb'; subprocess.run(['npx', '-y', '@gltf-transform/cli', 'optimize', f, out, '--compress', 'false', '--texture-compress', 'false', '--simplify', 'false', '--instance', 'false', '--palette', 'false', '--join', 'false', '--weld', 'false', '--flatten', 'false'], capture_output=True, check=True); f = out
            bpy.ops.import_scene.gltf(filepath=f)
    dg = bpy.context.evaluated_depsgraph_get(); obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.hide_get() and not o.name.startswith('Icosphere')]; full = sum(len(p.vertices) - 2 for o in obs for p in o.data.polygons)
    for o in obs:
        me = o.evaluated_get(dg).to_mesh(); me.transform(o.matrix_world); n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
        if not len(t): continue
        c = np.zeros((n, 3)); ro = np.zeros(n); mt = np.zeros(n); hit = np.zeros(n); mi = np.empty(len(me.polygons), int); me.polygons.foreach_get('material_index', mi); li = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', li); lp = np.empty(len(me.loops), int)
        for p in me.polygons: lp[p.loop_start:p.loop_start + p.loop_total] = p.material_index
        uv = None
        if me.uv_layers: uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        for k in set(lp.tolist()):
            on = lp == k; col, img, r_, m_ = looks(o.material_slots[k].material if k < len(o.material_slots) else None); q = np.tile(col, (on.sum(), 1))
            if img is not None and uv is not None: a = pixels(img); h, w = a.shape[:2]; x = ((uv[on, 0] % 1) * w).astype(int) % w; y = ((uv[on, 1] % 1) * h).astype(int) % h; s = np.mean([a[(y + dy) % h, (x + dx) % w, :3] for dx in (-1, 0, 1) for dy in (-1, 0, 1)], 0); s = np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4) if img.colorspace_settings.name == 'sRGB' else s; q = q * s
            np.add.at(c, li[on], q); np.add.at(ro, li[on], r_); np.add.at(mt, li[on], m_); np.add.at(hit, li[on], 1)
        hit = np.maximum(hit, 1); c /= hit[:, None]; ro /= hit; mt /= hit
        if tint: h = tint.lstrip('#'); g = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2; c[:] = g; ro[:] = .95; mt[:] = 0
        # fewer triangles, then the colours of the nearest corners of the original
        u, back = np.unique((v / max(np.ptp(v, 0).max(), 1e-9) * 40000).round().astype(np.int64), axis=0, return_inverse=True); back = back.ravel(); w = np.zeros((len(u), 3)); np.add.at(w, back, v); w /= np.bincount(back)[:, None]; F = back[t]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
        if not len(F): continue
        q = bpy.data.meshes.new('q'); q.from_pydata(w.tolist(), [], F.tolist()); ob = bpy.data.objects.new('q', q); bpy.context.scene.collection.objects.link(ob); want = max(24, tris * len(t) / full)
        if want < len(F): d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = want / len(F)
        e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); ev = np.array([x.co[:] for x in e.vertices]); et = np.array([x.vertices[:] for x in e.loop_triangles]); en = np.array([x.normal[:] for x in e.vertices]); bpy.data.objects.remove(ob)
        if not len(et): continue
        kd = KDTree(n); [kd.insert(x, i) for i, x in enumerate(v)]; kd.balance(); ix = [[i for _, i, _ in kd.find_n(x, 4 if len(F) > want * 2 else 1)] for x in ev]
        # hard edges stay hard: a corner whose faces look very different ways is given to each of them
        V.append(ev); N.append(en); C.append(np.array([c[i].mean(0) for i in ix])); R.append(np.array([ro[i].mean() for i in ix])); M.append(np.array([mt[i].mean() for i in ix])); T.append(et + at); at += len(ev)
    V, N, C, R, M, T = map(np.concatenate, (V, N, C, R, M, T)); lo, hi = V.min(0), V.max(0); s = 1 / (hi - lo).max(); V = (V - (lo + hi) / 2) * s
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12); key, idx, nn = {}, [], []; NT = np.empty_like(T)
    for a in range(len(T)):
        for b in range(3):
            i = T[a, b]; sharp = fn[a] @ N[i] < .72; k = (i, tuple((fn[a] * 6).round().astype(int)) if sharp else None)
            if k not in key: key[k] = len(idx); idx.append(i); nn.append(fn[a] if sharp else N[i])
            NT[a, b] = key[k]
    idx = np.array(idx); N = np.array(nn); V, C, R, M = V[idx], C[idx], R[idx], M[idx]; C = np.clip(C, 0, 1) ** (1 / 2.2) * 255
    return np.c_[V[:, 0], V[:, 2], -V[:, 1]], np.c_[N[:, 0], N[:, 2], -N[:, 1]], C, (R * 255).clip(0, 255), (M * 255).clip(0, 255), NT
if __name__ == '__main__':
    import pickle
    for n in (sys.argv[1:] or L):
        p = f'{TMP}/{n}.pkl'
        if os.path.exists(p) and not sys.argv[1:]: continue
        try: r = one(n); pickle.dump(r, open(p, 'wb')); print(n, len(r[0]), len(r[5]), flush=True)
        except Exception as e: print(n, 'FAILED', repr(e)[:200], flush=True)
    from build import pack
    have = {n: pickle.load(open(f'{TMP}/{n}.pkl', 'rb')) for n in L if os.path.exists(f'{TMP}/{n}.pkl')}; pack(have, f'{ROOT}/public/scale/models.bin'); print(len(have), 'models')
