import numpy as np
from check import vec, unit, lint
from variants import vary


def make_unique(builders, existing, thr=0.86, maxk=60):
    """builders: id -> fn(var)->markup (base). Greedy: first variant whose max cosine vs all accepted+existing < thr."""
    ids_e = list(existing)
    M = [unit(vec(existing[i])) for i in ids_e]
    mat = np.array(M) if M else np.zeros((0, 1024))
    out, stats = {}, {}
    for i, fn in builders.items():
        best = None
        for k in range(maxk):
            try:
                m = vary(fn(k // 6), i, k % 6 if False else k)
            except Exception:
                continue
            if lint(m):
                continue
            v = unit(vec(m))
            s = float((mat @ v).max()) if len(mat) else 0.0
            if best is None or s < best[0]:
                best = (s, m, v)
            if s < thr:
                break
        s, m, v = best
        out[i] = m; stats[i] = s
        mat = np.vstack([mat, v]) if len(mat) else v[None]
    return out, stats
