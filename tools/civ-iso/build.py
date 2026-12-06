#!/usr/bin/env python3
"""Dựng bộ sprite isometric cho chế độ Civilisation "diorama" từ các sheet v3.

Chạy:  python3 tools/civ-iso/build.py
Đọc:   public/assets/visual-reference/civilisation/*.png   (không sửa)
Ghi:   public/assets/civ-iso/*.png + public/assets/civ-iso/manifest.json

Mỗi sprite có nền trong suốt, neo ở giữa-đáy. Khóa trong manifest là tên ổn định
mà components/civworld/isoAssets.ts dùng; sheet nào thay đổi chỉ cần chạy lại script.
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "public/assets/visual-reference/civilisation")
OUT = os.path.join(ROOT, "public/assets/civ-iso")
SLICE = os.path.join(os.path.dirname(__file__), "slice.py")

SHEETS = {
    "c02": ("civ-02-scenery-vegetation-rocks.png", []),
    "c03": ("civ-03-scenery-buildings-farms-stages.png", []),
    "c04": ("civ-04-scenery-hearth-water-vfx.png", []),
    "c07": ("civ-07-era2-era3-buildings.png", []),
    "c08": ("civ-08-props-fences-terrain-tiles.png", []),
    "c10": ("civ-10-npc-portraits-cast.png", []),
    "c13": ("civ-13-resource-node-depletion.png", []),
    "c14": ("civ-14-era4-civic-landmarks.png", []),
    "c05": ("civ-05-human-villager-directions-anim.png", ["--grid", "4x4"]),
    "c09": ("civ-09-villager-task-animations.png", ["--grid", "4x4"]),
    "c12": ("civ-12-villager-idle-emotional-states.png", ["--grid", "6x4"]),
}
COMMON = ["--dilate", "7", "--rowtol", "55"]


def run_slice(tmp):
    out = {}
    for key, (name, extra) in SHEETS.items():
        d = os.path.join(tmp, key)
        args = [sys.executable, "-I", SLICE, os.path.join(SRC, name), d, "--prefix", key] + (extra or COMMON)
        subprocess.run(args, check=True, stdout=subprocess.DEVNULL)
        meta = json.load(open(os.path.join(d, "index.json")))["items"]
        out[key] = [np.asarray(Image.open(os.path.join(d, m["name"])).convert("RGBA")) for m in meta]
    return out


def trim(a, pad=1):
    ys, xs = np.where(a[:, :, 3] > 12)
    if len(xs) == 0:
        return a
    return a[max(0, ys.min() - pad):ys.max() + 1 + pad, max(0, xs.min() - pad):xs.max() + 1 + pad]


def split_cols(a, n, gap=2):
    """Chia một dải ngang thành n sprite theo các khe trống theo cột."""
    occ = (a[:, :, 3] > 40).any(axis=0)
    runs, s0, prev = [], None, None
    for i, v in enumerate(occ):
        if v and s0 is None:
            s0 = i
        if v:
            prev = i
        if (not v) and s0 is not None and i - prev > gap:
            runs.append((s0, prev + 1)); s0 = None
    if s0 is not None:
        runs.append((s0, prev + 1))
    runs = [r for r in runs if r[1] - r[0] > 8]
    if len(runs) != n:  # không đủ khe: chia đều
        w = a.shape[1] / n
        runs = [(int(i * w), int((i + 1) * w)) for i in range(n)]
    return [trim(a[:, x0:x1]) for x0, x1 in runs]


def split_rows(a, n=2):
    """Cắt theo chiều dọc tại hàng ít điểm ảnh nhất trong khoảng giữa."""
    h = a.shape[0]
    occ = (a[:, :, 3] > 40).sum(axis=1)
    lo, hi = int(h * 0.3), int(h * 0.7)
    cut = lo + int(np.argmin(occ[lo:hi]))
    return [trim(a[:cut]), trim(a[cut:])]


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".png") or f == "manifest.json":
            os.remove(os.path.join(OUT, f))
    with tempfile.TemporaryDirectory() as tmp:
        S = run_slice(tmp)
    sp = {}

    def put(key, arr):
        sp[key] = trim(arr)

    c02, c03, c04, c05, c07, c08, c09, c10, c12, c13, c14 = (S[k] for k in ["c02", "c03", "c04", "c05", "c07", "c08", "c09", "c10", "c12", "c13", "c14"])
    for i, n in enumerate([0, 1, 2, 3]):
        put(f"tree_con_{i}", c02[n])
    for i, n in enumerate([5, 6, 7, 8]):
        put(f"tree_br_{i}", c02[n])
    for i, n in enumerate([9, 10, 11]):
        put(f"rock_{i}", c02[n])
    for i, n in enumerate([12, 13, 14, 15]):
        put(f"bush_{i}", c02[n])
    put("res_bush_full", c13[0]); put("res_bush_part", c13[1]); put("res_bush_empty", c13[9])
    put("res_rock_full", c13[5]); put("res_rock_part", c13[6]); put("res_rock_empty", c08[7])
    put("res_stump", c13[4]); put("res_wood_full", c13[7]); put("res_wood_part", c13[8])
    # nhà: 0 móng, 1 khung, 2 hoàn thiện
    for i in range(3):
        put(f"bld_shelter_{i}", c03[i])
    put("bld_storage_0", c03[3]); put("bld_storage_1", c03[4])
    top, bottom = split_rows(c03[5])
    put("bld_workshop_2", top); put("bld_storage_2", bottom)
    put("bld_workshop_0", c03[6]); put("bld_workshop_1", c03[7])
    put("farm_plowed", c03[8])
    for i, a in enumerate(split_cols(c03[9], 4)):
        put(f"farm_{['bare', 'furrow', 'grow', 'ripe'][i]}", a)
    for i in range(3):
        put(f"bld_granary_{i}", c07[i])
    put("bld_forge_0", c07[3]); put("bld_forge_1", c07[5]); put("bld_forge_2", c07[4])
    for i, a in enumerate(split_cols(c07[6], 3)):
        put(f"bld_market_{i}", a)
    put("bld_well_0", c07[7]); put("bld_well_1", c07[8]); put("bld_well_2", c07[9])
    put("bld_pottery_kiln_0", c07[10]); put("bld_pottery_kiln_1", c07[10]); put("bld_pottery_kiln_2", c07[11])
    for i in range(3):
        put(f"bld_assembly_{i}", c07[12 + i])
    put("bld_records_hall_2", c14[0]); put("gatehouse", c14[1]); put("watermill", c14[2]); put("orchard", c14[3])
    put("prop_fence", c08[0]); put("prop_woodpile", c08[2]); put("prop_stonepile", c08[4]); put("prop_bridge", c08[6])
    put("prop_cobble", c08[8]); put("prop_channel", c08[9]); put("prop_rack", c08[10])
    # lửa trại 4 khung
    f3 = split_cols(c04[0], 3)
    for i, a in enumerate(f3 + [c04[1]]):
        put(f"fire_{i}", a)
    # dân làng: hàng = tư thế (đứng, đi, ngồi nhặt, chặt), cột = hướng (s, n, w, e)
    dirs = ["s", "n", "w", "e"]
    for r, pose in enumerate(["idle", "walk", "crouch", "chop"]):
        for c, d in enumerate(dirs):
            put(f"v_{pose}_{d}", c05[r * 4 + c])
    put("v_carry_wood", c09[0]); put("v_carry_wood_b", c09[1]); put("v_haul_stone", c09[5]); put("v_sow", c09[6])
    put("v_harvest", c09[8]); put("v_cook", c09[12]); put("v_sleep", c09[14])
    for k, n in [("elder", 4), ("trader", 2), ("child", 6), ("toolmaker", 8), ("hunter", 10)]:
        put(f"npc_{k}", c10[n])
    for k, n in [("elder", 5), ("toolmaker", 9), ("child", 7), ("trader", 3), ("hunter", 11)]:
        put(f"bust_{k}", c10[n])

    # Ivo (hướng dẫn viên): người áo cam trên cùng bên trái của civ-10
    put("npc_ivo", c10[0]); put("bust_ivo", c10[1])
    # civ-12: lưới 6x4 -> trạng thái nhu cầu / cảm xúc
    for k, n in [("hungry", 7), ("tired", 8), ("alert", 15), ("celebrate", 19)]:
        put(f"v_{k}", c12[n])

    manifest = {}
    for k, a in sp.items():
        Image.fromarray(a, "RGBA").save(os.path.join(OUT, f"{k}.png"), optimize=True)
        manifest[k] = {"w": int(a.shape[1]), "h": int(a.shape[0])}
    json.dump({"version": 1, "source": "Evolution Sandbox Visual Assets Bundle v3", "sprites": manifest}, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f"{len(sp)} sprite, {total // 1024} KB -> {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main()
