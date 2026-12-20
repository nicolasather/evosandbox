"""Dựng SVG 2D/2.5D + bảng xem trước PNG cho một lô.
Cách dùng: python3 -I tools/catalogue-2001-2387/render_lot.py <module_shapes> <stt_dau> <stt_cuoi> <thu_muc_ra>
Module shapes có SHAPES = {stt: [primitive...]} và tên item lấy từ CSV lô (cột item) ở đường dẫn truyền qua biến NAMES_CSV.
Nét không màu, currentColor, 100×100, data-z. 2.5D = lặp nét với dịch chuyển [Đề xuất]."""
import csv, importlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from render_lot_01 import prim_to_svg, svg_2d, svg_25d

def names_from(csv_path):
    d = {}
    for r in csv.DictReader(open(csv_path, encoding="utf-8")):
        d[int(r["stt"])] = r["item"]
    return d

if __name__ == "__main__":
    mod, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    m = importlib.import_module(mod)
    root = os.path.abspath(os.path.join(HERE, "..", ".."))
    names = names_from(m.NAMES_CSV.replace("<ROOT>", root))
    for sub in ("2d", "25d"):
        os.makedirs(os.path.join(out, sub), exist_ok=True)
    cells = []
    for n in range(a, b + 1):
        prims = m.SHAPES[n]
        name = names[n]
        safe = name.lower().replace(" ", "_")
        s2 = svg_2d(n, prims, name); s25 = svg_25d(n, prims, name)
        open(os.path.join(out, "2d", "%d_%s.svg" % (n, safe)), "w", encoding="utf-8").write(s2)
        open(os.path.join(out, "25d", "%d_%s.svg" % (n, safe)), "w", encoding="utf-8").write(s25)
        cells.append((n, name, s2, s25))
    for kind, idx in (("2d", 2), ("25d", 3)):
        html = ['<html><body style="margin:0;background:#fff;color:#111;font:11px sans-serif"><div style="display:grid;grid-template-columns:repeat(10,150px);gap:4px;padding:4px">']
        for c in cells:
            html.append('<div style="width:150px;text-align:center"><div style="width:140px;height:140px;margin:auto">%s</div>%d %s</div>' % (c[idx].replace('<svg ', '<svg width="140" height="140" ', 1), c[0], c[1]))
        html.append("</div></body></html>")
        open(os.path.join(out, "sheet_%s.html" % kind), "w", encoding="utf-8").write("".join(html))
    print("ok", len(cells))
