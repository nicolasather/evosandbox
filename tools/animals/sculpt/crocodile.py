import numpy as np
BOX, STEP, TRIS = ((-.19, -.062, -.52), (.19, .10, .515)), .00125, 118000
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
bend = lambda s: .070 * ss(.50, 1.05, s) * np.sin((s - .50) * 7.2) - .016 * ss(.22, 0, s)
mouthy = lambda s: -.0032 + .0030 * np.sin(s * 118 - .6) * ss(0, .02, s) * ss(.125, .07, s) + .0045 * ss(.09, .135, s)
def parts(L, k):
    """teeth: conical, outside the lips; the large fourth lower one fits the notch behind the nose"""
    T = []; rng = np.random.default_rng(7)
    for lower in (0, 1):
        at = np.concatenate([[.0035, .0095, .0155, .0215, .0265], np.arange(.037, .126, .0068)]) if not lower else np.concatenate([[.0060, .0125, .0185], [.0315], np.arange(.0402, .118, .0068)])
        for sd in (-1, 1):
            for i, s in enumerate(at):
                y = .0142 + mouthy(s) + (.0022 if not lower else -.0022); x = 0.
                while x < .06 and L.at(sd * x + bend(s), y, .5 - s) < 0: x += .0002
                x -= .0010; big = 1.0 * (1.25 if (not lower and i in (3, 9, 10)) or (lower and i == 3) else .82) * (.85 + .3 * rng.random()) * (1 - .35 * ss(.07, .125, s)); h, r = .0062 * big, .0014 * big ** .6
                base = np.array([sd * x + bend(s), y, .5 - s]); tip = base + np.array([sd * .0010, -h if not lower else h, -.0004]); v, f = k.tooth(base, tip, np.array([0, 0, r]), r * .9); q = v.mean(0); f = f if np.einsum('ij,ij->i', np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), v[f[:, 0]] - q).sum() > 0 else f[:, ::-1]; T.append((v, k.normals(v, f), f))
    return [(k.join(T), k.plain('teeth', (.82, .76, .60), .4))]
