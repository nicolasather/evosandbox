"""The people who stand in the DRAWN places (components/kardashev/ground2d.ts). The places are drawn in plain planes of colour, so a photograph of a body looked
glued on (owner, 31/12/2026). Here the same real bodies are drawn in the manner of the places: one colour for each piece of clothing, three steps of light, no
textures. The traveller is seen from behind and looks at what there is to see, as one does. The game itself lays the light of the place over them.
  python3 tools/people/flat.py [stand early ape astronaut diver hand]   -> public/people/*.webp   (needs what build.py needs; the spacesuit: SUIT=/tmp/nasa/suit.glb)"""
import sys, os
import numpy as np, bpy, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import *
from build import _arm_of
OUT = f'{ROOT}/public/people'; BIG = 2
def scene(w, h, sun):
    """no light but one sun; everything white: what comes out is how much light falls on it"""
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 12; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = w * BIG, h * BIG; s.render.film_transparent = True; s.view_settings.view_transform = 'Raw'; s.render.image_settings.color_mode = 'RGBA'
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.12, .12, .12, 1)
    l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.2; l.angle = .02; o = bpy.data.objects.new('s', l); import mathutils; o.rotation_euler = mathutils.Vector(sun).to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(o); return s
def stuff(o, colour, glow):
    m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); out = n.nodes.new('ShaderNodeOutputMaterial'); e = n.nodes.new('ShaderNodeEmission' if glow else 'ShaderNodeBsdfDiffuse'); e.inputs[0].default_value = (*(np.array(colour) / 255), 1) if glow else (.9, .9, .9, 1); n.links.new(e.outputs[0], out.inputs[0]); o.data.materials.clear(); o.data.materials.append(m)
def objects(ms, k):
    out = []
    for m in ms:
        me = bpy.data.meshes.new(m.name); v = np.c_[m.v[:, 0], -m.v[:, 2], m.v[:, 1]] * k; me.from_pydata(v.tolist(), [], m.f); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new(m.name, me); bpy.context.scene.collection.objects.link(o); q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 1 if len(m.f) < 9000 else 0; out.append((o, m))
    return out
def shoot(obs, colour_of):
    """colour and light, put together: light in three steps with soft edges, shadows turned a little to blue"""
    for o, m in obs: stuff(o, colour_of(m), True)
    a = np.asarray(snap(f'{TMP}/f.png'), float)
    for o, m in obs: stuff(o, (0, 0, 0), False)
    b = np.asarray(snap(f'{TMP}/f.png'), float)[..., :3].mean(2); return steps(a[..., :3], b / 255, a[..., 3])
def steps(col, b, alpha):
    b = cv2.GaussianBlur(b.astype('f4'), (0, 0), 2.2); st = lambda e, w=.035: np.clip((b - e + w) / (2 * w), 0, 1)[..., None]; dark, mid = np.array([.50, .52, .64]), np.array([.80, .81, .87]); k = dark + (mid - dark) * st(.20) + (1 - mid) * st(.52) + .10 * st(.86); rgb_ = np.clip(col * k, 0, 255); im = Image.fromarray(np.dstack([rgb_, alpha]).astype('u1')); return im.resize((im.width // BIG, im.height // BIG), Image.LANCZOS)
def strip(ims, name, q=88): w, h = ims[0].size; s = Image.new('RGBA', (w * len(ims), h)); [s.paste(im, (i * w, 0)) for i, im in enumerate(ims)]; s.save(f'{OUT}/{name}.webp', quality=q, method=6); print(name, s.size, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')
def pack_on(ms, V):
    """a rucksack and a rolled mat, on the back"""
    b = next(m for m in ms if m.name == 'top').v; J = joints(V); y1 = J['upperarm01.L____head'][1] + .1; y0 = y1 - 3.3; mid = b[(b[:, 1] > y0 + 1) & (b[:, 1] < y1 - .6) & (abs(b[:, 0]) < .8)]; z = mid[:, 2].min()
    def box(x, ya, yb, za, zb, r, col, name):
        n = 10; u = np.linspace(0, 2 * np.pi, 4 * n, endpoint=False); c = np.sign(np.cos(u)) * abs(np.cos(u)) ** r, np.sign(np.sin(u)) * abs(np.sin(u)) ** r; vs, fs = [], []
        for i, t in enumerate(np.linspace(-1, 1, 9)): s = (1 - abs(t) ** 5) ** .3 * .98 + .02; vs += [(x * s * p, (ya + yb) / 2 + (yb - ya) / 2 * t, (za + zb) / 2 + (zb - za) / 2 * s * q) for p, q in zip(*c)]
        m = 4 * n; fs = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(8) for j in range(m)] + [tuple(range(m))[::-1], tuple(range(8 * m, 9 * m))]; q = Mesh(np.array(vs, float), None, fs, None, None, 'fabric', name); q.col = np.tile(rgb(col), (len(vs), 1)); return q
    roll = box(1.75, y1 - .55, y1 + .45, z - 1.45, z - .45, .9, '#8fa38a', 'mat'); return [box(1.32, y0, y1 - .5, z - 1.35, z + .1, .5, '#e0a83e', 'pack'), box(.95, y0 + .35, y0 + 1.75, z - 1.85, z - 1.1, .5, '#b8822c', 'pocket'), roll]
def traveller(turns=None):
    os.makedirs(TMP, exist_ok=True); V = shape('male', (0.15, 0.6, 0.25)); st = {**stand(arms=33, fore=10, bend=16), 'upperleg01.L': [(Z, -7), (X, 3)], 'upperleg01.R': [(Z, 6), (X, -5)], 'lowerleg01.R': [(X, 7)], **(turns or {})}; hands = np.maximum(_arm_of(V), -1)
    P = [paint(top(V, 0.97, 1.5, puff=0.2), '#c4533a', 'fabric'), paint(legs(V, -7.3, 2.0, 0.13), '#36465c', 'fabric'), paint(boots(V, -6.3, 0.17), '#4b3123', 'shoe'), paint(band(V, 1.7, 0.26, 0.2), '#2a2220', 'fabric')]
    hid = (V[:, 1] < 6.0) & (hands < 0.92); sk = body(V, AM, hid); ms = [paint(sk, '#d79a72', 'skin'), paint(wear(V, 'hair', 'short01', k='hair'), '#2b1c15', 'hair')] + P; out = pose(V, st, ms); return V, out + pack_on(out, V)
flat = lambda m: m.col[0]
def standing():
    H, WW = 640, 520; scene(WW, H, (-1.0, -1.1, 1.5)); f = np.array([.80, -.60]); c = np.array([0, 0]); rows = []
    q = np.array([f[1], -f[0]]) * .13; eye((-6 * f[0] + q[0], 6.0 * abs(f[1]) + q[1], 1.18), (q[0], q[1], .94), 1.98)
    for lift, look in ((0, 0), (0, 32), (.3, 0), (.65, 0), (1, 0), (1, 6)):
        t = {'neck01': [(Y, look * .5), (X, 2)], 'head': [(Y, look * .5)]}
        t |= {'upperarm01.R': [(Z, 36), (X, 13 - 88 * lift)], 'lowerarm01.R': [(X, 17)], 'wrist.R': [(X, 6)], **{f'finger{q}-{j}.R': [(X, -16)] for q in (2, 3, 4, 5) for j in (1, 2, 3)}}
        if lift: t |= { 'finger2-1.R': [(Z, 0)], **{f'finger{q}-{j}.R': [(X, -55 * lift)] for q in (3, 4, 5) for j in (1, 2, 3)}}
        V, ms = traveller(t); k = set_down(ms, 1.75) if any(m.name == 'body' for m in ms) else None; drop(); rows.append(shoot(objects(ms, k), flat))
    strip(rows, 'stand')
def kin(kind):
    scene(400, 640, (.9, -1.2, 1.5)); eye((1.45, -6, 1.15), (-.13, 0, .94), 1.98); ms = early(kind); C = {'body': '#7d4e36' if kind == 'early' else '#4a3426', 'hair': '#231712' if kind == 'early' else '#33231a'}
    for m in ms: paint(m, C.get(m.name, C['hair'] if m.kind == 'hair' else '#1a110d' if m.kind == 'eye' else '#7a5d3a'))
    strip([shoot(objects(ms, set_down(ms, 1.7)), lambda m: rgb('#3f2c1d') if m.name == 'belt' else flat(m))], kind)
def astronaut():
    scene(640, 640, (-1.0, .9, 1.5)); bpy.ops.import_scene.gltf(filepath=os.environ.get('SUIT', '/tmp/nasa/suit.glb')); ob = [o for o in bpy.context.scene.objects if o.type == 'MESH']; pts = np.array([(o.matrix_world @ v.co)[:] for o in ob for v in o.data.vertices]); lo, hi = pts.min(0), pts.max(0); c = (lo + hi) / 2; k = hi[2] - lo[2]
    for o in ob: # the suit comes with its arms held out: let them hang
        M = np.array(o.matrix_world); I = np.linalg.inv(M); v = np.array([q.co[:] for q in o.data.vertices]); w = v @ M[:3, :3].T + M[:3, 3]; sh = .235 * k
        for d in (1, -1):
            x = (w[:, 0] - c[0]) * d; t = np.clip((x - sh) / (.07 * k), 0, 1); t = t * t * (3 - 2 * t) * (w[:, 2] > lo[2] + .45 * k); a = np.radians(-58) * t; px, pz = sh, lo[2] + .74 * k; dx, dz = x - px, w[:, 2] - pz; w[:, 0] = c[0] + d * (px + dx * np.cos(a) - dz * np.sin(a)); w[:, 2] = pz + dx * np.sin(a) + dz * np.cos(a)
        for q, n in zip(o.data.vertices, (w - M[:3, 3]) @ I[:3, :3].T): q.co = n
    eye((c[0] - 2.4 * k, c[1] + 1.9 * k, c[2] + .28 * k), c, k * 1.04); s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; wd = s.world.node_tree.nodes['Background']; wd.inputs[0].default_value = (1, 1, 1, 1); wd.inputs[1].default_value = 1; [setattr(q.data, 'energy', 0) for q in s.objects if q.type == 'LIGHT']; a = np.asarray(snap(f'{TMP}/f.png'), float); s.view_settings.view_transform = 'Raw'; wd.inputs[0].default_value = (.12, .12, .12, 1); [setattr(q.data, 'energy', 3.2) for q in s.objects if q.type == 'LIGHT']
    for o in ob: stuff(o, (0, 0, 0), False)
    b = np.asarray(snap(f'{TMP}/f.png'), float)[..., :3].mean(2); strip([steps(planes(a[..., :3], a[..., 3], 5) * 1.06, b / 255, a[..., 3])], 'astronaut')
def hand():
    """held up, seen from its back, as in build.py"""
    import build; scene(420, 640, (.5, -.75, .7)); build.blend_in = lambda ms: None; got = {}; build.eye = lambda at, look, w: got.update(at=at, look=look, w=w); build.light = lambda *a: None; build.snap = lambda p: None; keep = {}; old = build.body
    def one(*a): keep['b'] = old(*a); return keep['b']
    build.body = one; build.hand_(lambda *a: None); b = keep['b']; b.w = None; paint(b, '#d79a72'); eye(got['at'], got['look'], got['w']); strip([shoot(objects([b], .1), flat)], 'hand')
def planes(col, alpha, n):
    """a picture in n colours, their edges smoothed"""
    c = col.astype('u1')
    for _ in range(5): c = cv2.bilateralFilter(c, 9, 40, 9)
    on = alpha > 128; q = c[on].astype('f4'); _, lab, mid = cv2.kmeans(q, n, None, (3, 40, .5), 3, cv2.KMEANS_PP_CENTERS); out = c.astype('f4'); out[on] = mid[lab.ravel()]; return cv2.medianBlur(out.clip(0, 255).astype('u1'), 7).astype(float)
def redraw(name, n):
    """the diver: his pictures from build.py, in planes; /tmp/people/diver.src.webp is what `build.py pictures` made"""
    im = Image.open(f'{TMP}/{name}.src.webp').convert('RGBA'); w, h = im.size; big = im.resize((w * 2, h * 2), Image.LANCZOS); a = np.asarray(big, float); c = planes(a[..., :3], a[..., 3], n); Image.fromarray(np.dstack([c, a[..., 3]]).astype('u1')).resize((w, h), Image.LANCZOS).save(f'{OUT}/{name}.webp', quality=86, method=6); print(name, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')
if __name__ == '__main__':
    what = sys.argv[1:] or ['stand', 'early', 'ape', 'astronaut', 'diver', 'hand']
    if 'stand' in what: standing()
    for q in ('early', 'ape'):
        if q in what: kin(q)
    if 'astronaut' in what: astronaut()
    if 'diver' in what: redraw('diver', 9)
    if 'hand' in what: hand()
