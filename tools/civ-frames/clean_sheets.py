#!/usr/bin/env python3
"""Cleans the AI sprite sheets (Civ_Diorama_Sprites_With_Images_and_Instructions.zip, sheets/generated_sheet_NN.png):
removes each cell's background (magenta, grey, lilac, navy panels), drops the thin grid lines and writes
public/assets/civ-frames/gNN.png (same layout, transparent) plus cells.json with every cell's content box.
Usage: python3 tools/civ-frames/clean_sheets.py <folder with generated_sheet_NN.png> [--preview]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

GRID = {  # sheet -> (cols, rows); anything not listed is 8x8
    **{n: (4, 4) for n in (4, 5, 7, 26, 27, 28, 29, 30, 31, 32, 33, 35, 36, 42)},
    **{n: (10, 8) for n in (10, 11, 13, 19, 22, 24)},
}
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'assets', 'civ-frames')

def clean_cell(c: np.ndarray, inset: int) -> np.ndarray:
    h, w, _ = c.shape
    c = c[inset:h - inset, inset:w - inset].astype(np.float32)
    h, w, _ = c.shape
    rgb = c[:, :, :3]
    border = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d_bg = np.sqrt(((rgb - bg) ** 2).sum(-1))
    mag = (rgb[:, :, 0] > 170) & (rgb[:, :, 2] > 170) & (rgb[:, :, 1] < 130)
    cand = (d_bg < 62) | mag
    lab, n = ndi.label(cand)
    keep = np.zeros(n + 1, bool)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    keep[edge] = True; keep[0] = False
    bgmask = keep[lab]
    alpha = np.where(bgmask, 0.0, 255.0)
    # soften the edge by one pixel, then pull magenta/bg spill out of the semi-transparent rim
    soft = ndi.gaussian_filter(alpha, 0.7)
    alpha = np.minimum(soft * 1.15, 255)
    alpha = np.where(bgmask & (soft < 40), 0, alpha)
    out = np.zeros((h, w, 4), np.uint8)
    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    rim = (alpha > 0) & (alpha < 250)
    r, g, b = out[:, :, 0].astype(int), out[:, :, 1].astype(int), out[:, :, 2].astype(int)
    out[:, :, 0] = np.where(rim, np.minimum(r, g + 40), r); out[:, :, 2] = np.where(rim, np.minimum(b, g + 40), b)
    out[:, :, 3] = alpha.astype(np.uint8)
    # magenta that survived inside holes (between an arm and the body) or as a rim is background too
    mg = (r - g > 55) & (b - g > 55) & (g < 170)
    out[:, :, 3] = np.where(mg, 0, out[:, :, 3])
    # keep the main figure (and anything attached to it); drop specks and the fragments of the neighbouring cell that spill over the edge
    solid = out[:, :, 3] > 40
    lab2, n2 = ndi.label(ndi.binary_dilation(solid, iterations=3))
    if n2:
        area = ndi.sum(solid, lab2, range(1, n2 + 1)); main = 1 + int(np.argmax(area))
        for i in range(1, n2 + 1):
            if i == main: continue
            ys, xs = np.where((lab2 == i) & solid)
            if not len(ys): continue
            touches = ys.min() <= 1 or xs.min() <= 1 or ys.max() >= h - 2 or xs.max() >= w - 2
            if area[i - 1] < max(40, area[main - 1] * 0.004) or (touches and area[i - 1] < area[main - 1] * 0.6): out[(lab2 == i), 3] = 0
    return out

def main():
    src = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    cells = {}
    for n in range(1, 60):
        p = os.path.join(src, f'generated_sheet_{n:02d}.png')
        if not os.path.exists(p): continue
        im = np.asarray(Image.open(p).convert('RGBA'))
        cols, rows = GRID.get(n, (8, 8)); H, W = im.shape[:2]; cw, ch = W // cols, H // rows
        dst = np.zeros_like(im); info = []
        for r in range(rows):
            for c in range(cols):
                cell = im[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
                cl = clean_cell(cell, 3 if cw < 200 else 4)
                dst[r * ch + 3:(r + 1) * ch - 3, c * cw + 3:(c + 1) * cw - 3] = cl if cw < 200 else dst[r * ch + 3:(r + 1) * ch - 3, c * cw + 3:(c + 1) * cw - 3]
                if cw >= 200: dst[r * ch + 4:(r + 1) * ch - 4, c * cw + 4:(c + 1) * cw - 4] = cl
                ys, xs = np.where(cl[:, :, 3] > 40)
                info.append(None if not len(ys) else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1])
        Image.fromarray(dst).save(os.path.join(OUT, f'g{n:02d}.png'), optimize=True)
        cells[f'g{n:02d}'] = {'cols': cols, 'rows': rows, 'cw': cw, 'ch': ch, 'inset': 3 if cw < 200 else 4, 'boxes': info}
        print(n, cols, rows, sum(1 for i in info if i), 'cells with content')
    json.dump(cells, open(os.path.join(OUT, 'cells.json'), 'w'), separators=(',', ':'))

if __name__ == '__main__': main()
