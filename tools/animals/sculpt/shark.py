import ctypes, numpy as np
BOX, STEP, TRIS = ((-.24, -.20, -.53), (.24, .22, .53)), .00145, 84000
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
bend = lambda s: .055 * ss(.25, 1.05, s) * np.sin((s - .25) * 4.4) - .004 * ss(.2, 0, s)
def parts(L, k):
    teeth, eyes = [], []; rng = np.random.default_rng(4); mouth = ctypes.c_int.in_dll(L, 'MOUTH'); C = .106
    def lip(a, y):
        """from the middle of the mouth outwards to the skin of the shut mouth"""
        r = .0
        while L.at(np.sin(a) * r + bend(C - np.cos(a) * r), y, .5 - C + np.cos(a) * r) < 0: r += .0003
        return r
    mouth.value = 0
    for lower in (0, 1):
        for row in range(2):
            n = 14 if not lower else 13
            for sd in (-1, 1):
                for i in range(n):
                    a = np.radians(3 + (i + row * .5) / (n - 1) * 74); y = -.032 if not lower else -.052
                    for _ in range(3): r = lip(sd * a, y); s = C - np.cos(a) * r; u = np.clip((s - .0525) / .054, 0, 1); ym = -.0410 + .0015 * u; g = (1 - u) ** .6; y = ym + g * .0105 + .0012 if not lower else ym - g * .0125 - .0012
                    if g < .24: continue
                    r -= .0026 + .0030 * row; big = (1 - .55 * (i / n)) * (.92 + .14 * rng.random()) * (1 - .2 * row) * min(1, .35 + g); h = (.0100 if not lower else .0088) * big; w = (.0034 if not lower else .0021) * big
                    out = np.array([sd * np.sin(a), 0, np.cos(a)]); t = np.array([np.cos(a), 0, -sd * np.sin(a)]); s = C - np.cos(a) * r; base = np.array([sd * np.sin(a) * r + bend(s), y, .5 - s]); tip = base + np.array([0, h if lower else -h, 0]) - out * (.0012 + .0010 * row + (0 if lower else .0008))
                    v, f = k.tooth(base, tip, t * w, .0009 * big + .0002); q = v.mean(0); f = f if np.einsum('ij,ij->i', np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), v[f[:, 0]] - q).sum() > 0 else f[:, ::-1]; teeth.append((v, k.normals(v, f), f))
    mouth.value = 1
    for sd in (-1, 1):
        s, y = .069, .0105; x = .02
        while L.at(sd * x + bend(s), y, .5 - s) < 0: x += .0002
        v, n, f = k.ball((sd * (x - .0030) + bend(s), y, .5 - s), (.0070, .0070, .0072)); eyes.append((v, n, k.right(v, n, f)))
    return [(k.join(teeth), k.plain('teeth', (.86, .83, .74), .35)), (k.join(eyes), k.plain('eye', (.006, .006, .008), .06))]
