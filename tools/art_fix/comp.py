"""Compositor: place small drawing functions (local 100x100 frame) on the plate with scale / rotation / flip."""
from __future__ import annotations
import hashlib, math
from lib import *  # noqa: F401,F403


def H(*parts) -> int:
    return int(hashlib.md5("|".join(map(str, parts)).encode()).hexdigest()[:8], 16)


class Comp:
    def __init__(self):
        self.parts: list[tuple[int, str, str]] = []

    def put(self, fn, x=50, y=50, s=1.0, rot_=0.0, flip=False, dz=0, **kw):
        a = Art()
        fn(a, **kw)
        sx = -s if flip else s
        tr = f"translate({n(x)} {n(y)})" + (f" rotate({n(rot_)})" if rot_ else "") + f" scale({sx:g} {s:g}) translate(-50 -50)"
        if abs(s - 1) < 1e-6 and not flip and not rot_ and x == 50 and y == 50:
            tr = ""
        for z, els in a.layers.items():
            self.parts.append((z + dz, "".join(els), tr))
        return self

    def art(self, a: Art, dz=0):
        for z, els in a.layers.items():
            self.parts.append((z + dz, "".join(els), ""))
        return self

    def markup(self) -> str:
        out = []
        order = sorted(range(len(self.parts)), key=lambda i: (self.parts[i][0] != 0, self.parts[i][0], i))
        for i in order:
            z, m, tr = self.parts[i]
            out.append(f'<g data-z="{z}"' + (f' transform="{tr}"' if tr else "") + f">{m}</g>")
        return "".join(out)
