"""Lint + visual-uniqueness gate shared by every batch."""
from __future__ import annotations
import re, subprocess, os, json, hashlib
import numpy as np
from PIL import Image
from lib import ROOT

ALLOWED = {"g", "path", "line", "circle", "ellipse", "rect", "polyline", "polygon"}
MAX_BYTES, MAX_ELEMENTS = 6500, 140
CACHE = ROOT / "tools" / "art_fix" / ".cache"


def lint(m: str) -> list[str]:
    p = []
    for tag in re.findall(r"<\s*([A-Za-z][A-Za-z0-9]*)", m):
        if tag not in ALLOWED:
            p.append(f"element <{tag}> not allowed")
    if re.search(r"(?i)<script|javascript:|\bon[a-z]+\s*=|href\s*=|xlink|<text|<image|<use|style\s*=|url\(", m):
        p.append("forbidden construct")
    if "NaN" in m or "inf" in m.lower().replace("info", ""):
        p.append("non-finite number")
    if not m.startswith("<g"):
        p.append("must start with <g data-z>")
    if len(set(re.findall(r'data-z="(-?\d+)"', m))) < 2:
        p.append("needs 2+ depth layers")
    if not re.search(r'opacity="0?\.\d+"', m):
        p.append("no hairline (opacity<1) detail")
    if len(m.encode()) > MAX_BYTES:
        p.append(f"{len(m.encode())} bytes > {MAX_BYTES}")
    if len(re.findall(r"<(?!g\b|/g)", m)) > MAX_ELEMENTS:
        p.append("too many elements")
    for f in re.findall(r'fill="[^"]*"', m):
        if f not in ('fill="none"', 'fill="currentColor"'):
            p.append("bad fill " + f)
    return p


def _wrap(m: str) -> bytes:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="64" height="64"><rect width="100" height="100" fill="white"/>'
            f'<g fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{m}</g></svg>').encode()


def vec(m: str) -> np.ndarray:
    """32x32 ink-density vector, same pipeline for every drawing (cached by content hash)."""
    CACHE.mkdir(exist_ok=True)
    h = hashlib.md5(m.encode()).hexdigest()
    f = CACHE / (h + ".npy")
    if f.exists():
        return np.load(f)
    png = CACHE / (h + ".png")
    subprocess.run(["rsvg-convert", "-o", str(png)], input=_wrap(m), check=True)
    im = Image.open(png).convert("L").resize((32, 32), Image.BILINEAR)
    v = (1 - np.asarray(im, dtype=np.float32) / 255).ravel()
    np.save(f, v)
    png.unlink()
    return v


def unit(v: np.ndarray) -> np.ndarray:
    n = np.linalg.norm(v)
    return v / (n or 1)


def neighbours(new: dict[str, str], existing: dict[str, str], thr: float = 0.88):
    """For every new drawing: (best other id, similarity). 'other' = every existing drawing + every other new one."""
    ids_e = list(existing)
    E = np.array([unit(vec(existing[i])) for i in ids_e]) if ids_e else np.zeros((0, 1024))
    ids_n = list(new)
    N = np.array([unit(vec(new[i])) for i in ids_n])
    out = {}
    SE = N @ E.T if len(E) else np.zeros((len(N), 0))
    SN = N @ N.T
    np.fill_diagonal(SN, -1)
    for k, i in enumerate(ids_n):
        be = SE[k].argmax() if SE.shape[1] else -1
        bn = SN[k].argmax()
        se = SE[k, be] if be >= 0 else -1
        sn = SN[k, bn]
        out[i] = (ids_e[be], float(se)) if se >= sn else (ids_n[bn], float(sn))
    return out
