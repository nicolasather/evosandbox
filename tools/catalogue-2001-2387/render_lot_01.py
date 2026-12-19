"""Dựng SVG 2D và 2.5D cho lô 1. Chạy: python3 -I render_lot_01.py <thư_mục_ra>
2D: lớp nét data-z, currentColor, không màu. 2.5D: cùng nét, lặp nhiều lớp dịch chuyển (đùn nét) — [Đề xuất], chờ duyệt schema."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lot_01_shapes import SHAPES, P, C
from lot_01_countries import COUNTRIES, blob

def prim_to_svg(p):
    if p[0] == "P":
        return '<path d="%s"/>' % p[1]
    return '<circle cx="%s" cy="%s" r="%s"/>' % (p[1], p[2], p[3])

def shapes_for(num):
    if num in SHAPES:
        return SHAPES[num][1], SHAPES[num][0]
    d, dots = blob(num)
    name = COUNTRIES[num]
    prims = [P(d)] + [C(round(x, 1), round(y, 1), 2.5) for x, y in dots]
    return prims, name

def svg_2d(num, prims, name):
    frame = '<g data-z="0" opacity="0.35"><path d="M4 4h92v92h-92z"/></g>'
    main = "".join(prim_to_svg(p) for p in prims[:1])
    rest = "".join(prim_to_svg(p) for p in prims[1:])
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" '
            'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-item="%d">%s'
            '<g data-z="1">%s</g><g data-z="2" opacity="0.8">%s</g></svg>') % (num, frame, main, rest)

def svg_25d(num, prims, name):
    layers = []
    for k, dz in enumerate((0, 2, 4, 6)):
        body = "".join(prim_to_svg(p) for p in prims)
        op = 0.35 if k == 0 else 0.8
        layers.append('<g data-z="%d" opacity="%s" transform="translate(%d -%d)">%s</g>' % (k, op, dz, dz, body))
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
