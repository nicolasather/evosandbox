"""Dựng SVG 2D và 2.5D cho lô 1. Chạy: python3 -I render_lot_01.py <thư_mục_ra>
2D: lớp nét data-z, currentColor, không màu. 2.5D: cùng nét, lặp nhiều lớp dịch chuyển (đùn nét) — [Đề xuất], chờ duyệt schema."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lot_01_shapes import SHAPES
from shapes_common import P, C
from lot_01_countries import COUNTRIES, EMBLEMS

def prim_to_svg(p):
    if p[0] == "P":
        return '<path d="%s"/>' % p[1]
    return '<circle cx="%s" cy="%s" r="%s"/>' % (p[1], p[2], p[3])

def shapes_for(num):
    if num in SHAPES:
        return SHAPES[num][1], SHAPES[num][0]
    return EMBLEMS[num], COUNTRIES[num]

def svg_2d(num, prims, name):
    frame = '<g data-z="0" opacity="0.35"><path d="M4 4h92v92h-92z"/></g>'
    main = "".join(prim_to_svg(p) for p in prims[:1])
    rest = "".join(prim_to_svg(p) for p in prims[1:])
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" '
            'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-item="%d">%s'
            '<g data-z="1">%s</g><g data-z="2" opacity="0.8">%s</g></svg>') % (num, frame, main, rest)

def svg_25d(num, prims, name):
    layers = []
    body = "".join(prim_to_svg(p) for p in prims)
    for k in range(4):
        dz = round(k * 1.5, 1)
        op = 0.35 if k == 0 else 0.8
        layers.append('<g data-z="%d" opacity="%s" transform="translate(%s -%s)">%s</g>' % (k, op, dz, dz, body))
    layers = ['<g transform="translate(4 4) scale(0.92)">' + "".join(layers) + "</g>"]
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" '
            'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-item="%d" data-mode="2.5d">%s</svg>') % (num, "".join(layers))

if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(os.path.join(out, "2d"), exist_ok=True)
    os.makedirs(os.path.join(out, "25d"), exist_ok=True)
    for num in range(2001, 2051):
        prims, name = shapes_for(num)
        safe = name.lower().replace(" ", "_")
        with open(os.path.join(out, "2d", "%d_%s.svg" % (num, safe)), "w", encoding="utf-8") as f:
            f.write(svg_2d(num, prims, name))
        with open(os.path.join(out, "25d", "%d_%s.svg" % (num, safe)), "w", encoding="utf-8") as f:
            f.write(svg_25d(num, prims, name))
    print("ok", 50)
