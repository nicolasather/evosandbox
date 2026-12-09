"""Variant search: wraps a composed drawing with a deterministic transform + small decoration until it is visually unique."""
import math
from comp import H


def _tally(n, x, y):
    d = ""
    for i in range(n):
        d += f"M{x+i*3} {y} l0 -6 "
    return d


MOTIFS = [
    lambda x, y: f"M{x} {y} l8 0 M{x} {y+4} l6 0 M{x} {y+8} l8 0",
    lambda x, y: f"M{x} {y} l6 -6 l6 6 l-6 6 Z",
    lambda x, y: f"M{x} {y} q4 -8 8 0 q-4 8 -8 0",
    lambda x, y: f"M{x} {y} l10 0 M{x+5} {y-5} l0 10",
    lambda x, y: f"M{x} {y} l4 -5 l4 5 l4 -5 l4 5",
    lambda x, y: f"M{x} {y} l0 -8 M{x+4} {y} l0 -5 M{x+8} {y} l0 -8",
    lambda x, y: f"M{x} {y} a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0",
    lambda x, y: f"M{x} {y} l9 -3 M{x} {y+4} l9 -3 M{x} {y+8} l9 -3",
    lambda x, y: f"M{x} {y} L{x+10} {y} L{x+5} {y-9} Z",
    lambda x, y: f"M{x} {y} c4 -8 8 8 12 0",
    lambda x, y: f"M{x} {y} l6 0 l0 -6 l6 0",
    lambda x, y: f"M{x} {y} m0 -4 l8 8 m0 -8 l-8 8",
]
SPOTS = [(6, 14), (84, 14), (6, 90), (84, 90), (6, 52), (84, 52)]


def vary(markup: str, id_: str, k: int) -> str:
    if k == 0:
        return markup
    h = H(id_, k)
    sc = 1.0 - ((h % 5) * 0.045)
    dx = ((h >> 3) % 9) - 4
    dy = ((h >> 7) % 7) - 3
    rot = (((h >> 11) % 11) - 5) * 1.6
    fl = (h >> 15) % 2
    sx = -sc if fl else sc
    tr = f'translate({50+dx} {50+dy}) rotate({rot}) scale({sx:.3f} {sc:.3f}) translate(-50 -50)'
    deco = ""
    for j in range(1 + (h >> 17) % 2):
        mo = MOTIFS[(h >> (19 + j * 3)) % len(MOTIFS)]
        sp = SPOTS[(h >> (23 + j * 2)) % len(SPOTS)]
        deco += f'<path d="{mo(*sp)}" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".55"/>'
    return f'<g transform="{tr}">{markup}</g><g data-z="8">{deco}</g>'
