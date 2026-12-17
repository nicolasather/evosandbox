"""Assemble hand-drawn item art into the data/art.json glyph format.

Each drawing is written by hand as layers: a list of (data-z, [svg element strings]).
The shared decoration the 2,998 existing items use is added here, unchanged in style:
  - a ground line (line-only, opacity 0.3-0.4) at data-z -4,
  - a small particle cloud (circle r=0.8, opacity 0.5, fill currentColor) at data-z 0.
This file does not decide the silhouette; the silhouette is in the hand-written layers.
"""
import random


def particles(seed: str, n: int = 8, box=(18, 30, 82, 86)) -> list[str]:
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    return [f'<circle cx="{rnd.randint(x0, x1)}" cy="{rnd.randint(y0, y1)}" r="0.8" opacity="0.5" fill="currentColor" stroke="none"/>'
            for _ in range(n)]


def render(item_id: str, layers: list[tuple[int, list[str]]], ground: bool = True) -> str:
    out = []
    if ground:
        out.append('<g data-z="-4"><path d="M10 88 C30 86 60 86 90 84" opacity="0.35" stroke-width="1.1"/></g>')
    for z, elems in layers:
        out.append(f'<g data-z="{z}">' + ''.join(elems) + '</g>')
    out.append('<g data-z="0">' + ''.join(particles(item_id)) + '</g>')
    return ''.join(out)
