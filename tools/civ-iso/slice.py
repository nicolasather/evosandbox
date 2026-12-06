#!/usr/bin/env python3
"""Cắt các sheet Civilisation (v3) thành sprite PNG trong suốt + chỉ mục để duyệt bằng mắt.

Dùng:  python3 tools/civ-iso/slice.py <sheet.png> <thư_mục_ra> [--grid CxR] [--tol 30]

- Không sửa file nguồn. Chỉ đọc sheet và ghi vào thư mục ra.
- Nền được ước lượng từ khung viền ảnh (màu trung vị), khử nền mềm theo khoảng cách màu.
- Chế độ mặc định: tách theo thành phần liên thông (có giãn nở để gộp các phần của cùng một vật).
- Chế độ --grid CxR: cắt theo lưới đều rồi cắt sát (dùng cho sheet hoạt ảnh dân làng).
- Ghi kèm index.json (tên, bbox, kích thước) và index.png (ảnh chỉ mục có đánh số).
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

import warnings
warnings.simplefilter("ignore")


def key_alpha(im: Image.Image, tol: float):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    h, w, _ = a.shape
    b = 14
    border = np.concatenate([a[:b].reshape(-1, 3), a[-b:].reshape(-1, 3), a[:, :b].reshape(-1, 3), a[:, -b:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    # bóng đổ giữ cùng hướng màu với nền nhưng tối hơn; vật thể có hướng màu khác hoặc rất tối/rất sáng
    d = np.sqrt(((a - bg) ** 2).sum(axis=2))
    na = np.linalg.norm(a, axis=2) + 1e-6
    nb = float(np.linalg.norm(bg))
    cosang = np.clip((a * bg).sum(axis=2) / (na * nb), -1, 1)
    ang = np.arccos(cosang)
    ratio = na / nb
    shadow = (ang < 0.075) & (ratio > 0.5) & (ratio < 1.04)
    d = np.where(shadow, 0, d)
    lo, hi = tol * 0.55, tol * 1.6
    alpha = np.clip((d - lo) / (hi - lo), 0, 1)
    rgba = np.dstack([a, alpha * 255]).astype(np.uint8)
    return rgba, alpha, bg


def trim(rgba: np.ndarray, pad: int = 2):
    al = rgba[:, :, 3]
    ys, xs = np.where(al > 12)
    if len(xs) == 0:
        return None
    x0, x1, y0, y1 = max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + 1 + pad), max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + 1 + pad)
    return rgba[y0:y1, x0:x1], (int(x0), int(y0), int(x1), int(y1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet")
    ap.add_argument("out")
    ap.add_argument("--grid", default=None)
    ap.add_argument("--tol", type=float, default=30.0)
    ap.add_argument("--min-area", type=int, default=900)
    ap.add_argument("--dilate", type=int, default=6)
    ap.add_argument("--prefix", default="s")
    ap.add_argument("--rowtol", type=int, default=60)
    ap.add_argument("--rowgap", type=int, default=6)
    ap.add_argument("--colgap", type=int, default=6)
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    im = Image.open(args.sheet)
    rgba, alpha, bg = key_alpha(im, args.tol)
    H, W = alpha.shape
    items = []
    if args.grid:
        c, r = [int(x) for x in args.grid.lower().split("x")]
        cw, ch = W / c, H / r
        for j in range(r):
            for i in range(c):
                x0, y0, x1, y1 = int(i * cw), int(j * ch), int((i + 1) * cw), int((j + 1) * ch)
                cell = rgba[y0:y1, x0:x1].copy()
                t = trim(cell)
                if not t:
                    continue
                crop, (bx0, by0, bx1, by1) = t
                items.append({"row": j, "col": i, "bbox": [x0 + bx0, y0 + by0, x0 + bx1, y0 + by1], "img": crop})
    else:
        mask = alpha > 0.5
        mask = ndimage.binary_opening(mask, iterations=1)
        lab, n = ndimage.label(mask)
        sizes = ndimage.sum(mask, lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sizes >= max(40, args.min_area // 20)
        mask = keep[lab]

        def runs(v, gap):
            """đoạn liên tiếp có dữ liệu, bỏ qua khe trống nhỏ hơn gap"""
            idx = np.where(v)[0]
            if len(idx) == 0:
                return []
            out, s0, prev = [], idx[0], idx[0]
            for i in idx[1:]:
                if i - prev > gap:
                    out.append((s0, prev + 1)); s0 = i
                prev = i
            out.append((s0, prev + 1))
            return out

        dil = ndimage.binary_dilation(mask, iterations=args.dilate)
        lab2, n2 = ndimage.label(dil)
        found = []
        for k, sl in enumerate(ndimage.find_objects(lab2), start=1):
            if sl is None:
                continue
            y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
            sub = mask[y0:y1, x0:x1] & (lab2[y0:y1, x0:x1] == k)
            if int(sub.sum()) < args.min_area:
                continue
            cell = rgba[y0:y1, x0:x1].copy()
            cell[:, :, 3] = np.where(ndimage.binary_dilation(sub, iterations=3), cell[:, :, 3], 0)
            t = trim(cell)
            if not t:
                continue
            crop, (bx0, by0, bx1, by1) = t
            found.append({"bbox": [x0 + bx0, y0 + by0, x0 + bx1, y0 + by1], "img": crop})
        # gom hàng theo tâm y, trong hàng sắp theo x
        found.sort(key=lambda it: (it["bbox"][1] + it["bbox"][3]) / 2)
        rows_, cur = [], []
        for it in found:
            cy = (it["bbox"][1] + it["bbox"][3]) / 2
            if cur and cy - np.mean([(c["bbox"][1] + c["bbox"][3]) / 2 for c in cur]) > args.rowtol:
                rows_.append(cur); cur = []
            cur.append(it)
        if cur:
            rows_.append(cur)
        for j, rw in enumerate(rows_):
            rw.sort(key=lambda it: it["bbox"][0])
            for i, it in enumerate(rw):
                items.append({"row": j, "col": i, "bbox": it["bbox"], "img": it["img"]})
    meta = []
    pad_l = 16
    cols = 6
    cell = 150
    rows_n = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows_n * (cell + pad_l)), (70, 70, 70))
    d = ImageDraw.Draw(sheet)
    for n, it in enumerate(items):
        name = f"{args.prefix}-r{it['row']}c{it['col']}.png"
        Image.fromarray(it["img"], "RGBA").save(os.path.join(args.out, name), optimize=True)
        h, w = it["img"].shape[:2]
        meta.append({"name": name, "row": int(it["row"]), "col": int(it["col"]), "bbox": [int(v) for v in it["bbox"]], "w": int(w), "h": int(h)})
        t = Image.fromarray(it["img"], "RGBA")
        t.thumbnail((cell - 6, cell - 6))
        x, y = (n % cols) * cell, (n // cols) * (cell + pad_l)
        sheet.paste(t, (x + 3, y + pad_l + 3), t)
        d.text((x + 3, y + 2), f"{n}:{name[len(args.prefix)+1:-4]} {w}x{h}", fill=(255, 255, 0))
    sheet.save(os.path.join(args.out, "index.png"))
    json.dump({"sheet": os.path.basename(args.sheet), "bg": [int(v) for v in bg], "items": meta}, open(os.path.join(args.out, "index.json"), "w"), indent=1)
    print(args.sheet, "->", len(meta), "sprite")


if __name__ == "__main__":
    sys.exit(main())
