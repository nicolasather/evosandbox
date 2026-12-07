#!/usr/bin/env python3
"""Dựng bộ sprite isometric cho chế độ Civilisation "diorama" từ các sheet v4 (4096 px, nền chroma #FF00FF).

Chạy:  python3 tools/civ-iso/build.py [--contact]
Đọc:   public/assets/visual-reference/civilisation/*.png   (không sửa)
Ghi:   public/assets/civ-iso/*.png + public/assets/civ-iso/manifest.json
       --contact: ghi thêm ảnh duyệt bằng mắt tools/civ-iso/_contact.png (không đưa vào repo)

Mỗi sprite có nền trong suốt, neo ở giữa-đáy. Khóa trong manifest là tên ổn định mà components/civworld/isoAssets.ts
dùng. Sheet v4 là lưới đều (có vạch đen giữa các ô) hoặc bố cục tự do có nhãn chữ, nên mỗi sprite được cắt theo
ô lưới (g) hoặc hộp tọa độ (b, tính theo ảnh hiển thị 2000 px rộng) khai báo ngay dưới đây; sheet nào đổi bố cục chỉ cần
sửa bảng này. Ô đất (tile_*) giữ nguyên khối 3D, xuất rộng 128 px kèm điểm neo tâm mặt thoi (ax, ay) trong manifest.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "public/assets/visual-reference/civilisation")
OUT = os.path.join(ROOT, "public/assets/civ-iso")

D = 4096 / 2000  # tọa độ hộp (b) viết theo ảnh hiển thị 2000 px
INSET = 8        # bỏ vạch kẻ lưới ở mép ô

SHEETS = {
    "A1": ("civ-02-scenery-vegetation-rocks.png", 8, 4),
    "B1": ("civ-03-scenery-buildings-farms-stages.png", 6, 3),
    "A2": ("civ-04-scenery-hearth-water-vfx.png", 6, 3),
    "E1": ("civ-05-human-villager-directions-anim.png", 8, 4),
    "B2": ("civ-07-era2-era3-buildings.png", 6, 3),
    "D1": ("civ-08-props-fences-terrain-tiles.png", 0, 0),
    "E2": ("civ-09-villager-task-animations.png", 8, 4),
    "F1": ("civ-10-npc-portraits-cast.png", 0, 0),
    "H1": ("civ-11-seasonal-weather-lighting.png", 8, 4),
    "E3": ("civ-12-villager-idle-emotional-states.png", 8, 4),
    "G1": ("civ-13-resource-node-depletion.png", 5, 3),
    "C1": ("civ-14-era4-civic-landmarks.png", 0, 0),
}

# hệ số thu nhỏ theo sheet (sprite cuối cùng cỡ gần bản v3 cũ; game tự co theo chiều cao/rộng đích)
SCALE = {"A1": 0.45, "H1": 0.45, "A2": 0.45, "G1": 0.45, "B1": 0.45, "B2": 0.45, "C1": 0.45, "D1": 0.45, "E1": 0.4, "E2": 0.4, "E3": 0.4, "F1": 0.28}


def g(c, r):
    return ("g", c, r)


def b(x0, y0, x1, y1):
    return ("b", x0, y0, x1, y1)


# (khóa, sheet, vị trí, tùy chọn) — tùy chọn: "m" lật ngang, "t" ô đất (neo mặt thoi), "p" chân dung (nền ô riêng)
ITEMS = []


def add(key, sheet, pos, opt=""):
    ITEMS.append((key, sheet, pos, opt))


# --- A1: cây, bụi, đá, hoa, sậy (lưới 8x4) ---
for i in range(4):
    add(f"tree_con_{i}", "A1", g(i, 0))
    add(f"tree_br_{i}", "A1", g(4 + i, 0))
add("tree_fruit_0", "A1", g(0, 1)); add("tree_fruit_1", "A1", g(1, 1))
for i in range(4):
    add(f"bush_{i}", "A1", g(2 + i, 1))
add("rock_0", "A1", g(6, 1)); add("rock_1", "A1", g(7, 1)); add("rock_2", "A1", g(0, 2))
for i in range(4):
    add(f"flowers_{i}", "A1", g(1 + i, 2))
add("reeds_0", "A1", g(5, 2)); add("reeds_1", "A1", g(6, 2))

# --- H1: mùa / thời tiết (lưới 8x4) ---
add("tree_br_winter", "H1", g(0, 0)); add("tree_con_winter", "H1", g(1, 0)); add("tree_br_autumn", "H1", g(2, 0))
add("snow_pile", "H1", g(3, 0)); add("puddle", "H1", g(4, 0)); add("puddle_1", "H1", g(5, 0)); add("leaf_pile", "H1", g(7, 0))

# --- A2: lửa, khói, bọt sóng, củi đá, cầu tàu (lưới 6x3) ---
for i in range(4):
    add(f"fire_{i}", "A2", g(i, 0))
add("smoke_0", "A2", g(4, 0)); add("smoke_1", "A2", g(5, 0))
for i in range(4):
    add(f"smoke_{2 + i}", "A2", g(i, 1))
add("foam_straight", "A2", g(4, 1), "t"); add("foam_corner", "A2", g(5, 1), "t")
add("prop_woodpile", "A2", g(0, 2)); add("prop_woodpile_b", "A2", g(1, 2)); add("prop_stonepile", "A2", g(2, 2))
add("res_stump", "A2", g(3, 2)); add("prop_pier", "A2", g(4, 2))

# --- G1: tài nguyên cạn dần (lưới 5x3, 3 ô đầu mỗi hàng) ---
for r, k in enumerate(["bush", "rock", "wood"]):
    for c, st in enumerate(["full", "part", "empty"]):
        add(f"res_{k}_{st}", "G1", g(c, r))

# --- B1: công trình giai đoạn 1 (lưới 6x3, mỗi công trình 3 ô liền nhau) ---
for name, (c0, r) in {"shelter": (0, 0), "storage": (3, 0), "workshop": (0, 1), "granary": (3, 1), "forge": (0, 2), "market": (3, 2)}.items():
    for st in range(3):
        add(f"bld_{name}_{st}", "B1", g(c0 + st, r))

# --- B2: công trình giai đoạn 2 (lưới 6x3) ---
for name, (c0, r) in {"assembly": (0, 0), "well": (3, 0), "pottery_kiln": (0, 1)}.items():
    for st in range(3):
        add(f"bld_{name}_{st}", "B2", g(c0 + st, r))
add("bld_records_hall_2", "B2", g(3, 1))
add("bld_house_0", "B2", g(4, 1)); add("bld_house_1", "B2", g(5, 1)); add("bld_house_2", "B2", g(0, 2))

# --- C1: công trình mới, cầu, mương, đường (3 ô lớn + 2 hàng 6 ô) ---
add("orchard", "C1", b(0, 0, 667, 558)); add("watermill", "C1", b(667, 0, 1333, 558)); add("gatehouse", "C1", b(1333, 0, 2000, 558))
add("prop_bridge", "C1", b(0, 558, 333, 837)); add("prop_bridge_1", "C1", b(333, 558, 667, 837))
add("prop_channel", "C1", b(667, 558, 1000, 837)); add("prop_channel_1", "C1", b(1000, 558, 1333, 837))
for i in range(8):
    add(f"prop_cobble_{i}", "C1", b(1333 + (i % 2) * 333, 558, 1333 + (i % 2) * 333 + 333, 837) if i < 2 else b((i - 2) * 333, 837, (i - 2) * 333 + 333, 1116))

# --- D1: chuồng, giá phơi, ruộng, ô đất (bố cục tự do, có nhãn chữ dưới vật) ---
add("prop_fence", "D1", b(15, 15, 345, 262)); add("prop_rack", "D1", b(425, 0, 675, 268))
add("farm_bare", "D1", b(765, 22, 1175, 272)); add("farm_plowed", "D1", b(1200, 22, 1610, 272)); add("farm_furrow", "D1", b(1625, 28, 1995, 262))
add("farm_grow", "D1", b(0, 315, 365, 548)); add("farm_grow_1", "D1", b(385, 315, 760, 548)); add("farm_ripe", "D1", b(815, 292, 1185, 552))
add("tile_grass_0", "D1", b(1270, 300, 1610, 523), "t"); add("tile_grass_1", "D1", b(1645, 300, 1990, 523), "t")
add("tile_grass_2", "D1", b(10, 570, 350, 797), "t"); add("tile_grass_3", "D1", b(395, 570, 740, 797), "t"); add("tile_grass_4", "D1", b(830, 570, 1175, 797), "t")
add("tile_dirt", "D1", b(1265, 575, 1618, 797), "t"); add("tile_sand_1", "D1", b(1640, 575, 1990, 797), "t")
add("tile_sand", "D1", b(5, 860, 355, 1072), "t"); add("tile_water", "D1", b(382, 860, 730, 1072), "t"); add("tile_cobble", "D1", b(835, 860, 1185, 1072), "t")
add("tile_cliff_edge_L", "D1", b(1345, 812, 1600, 1078), "t")
add("tile_cliff_edge_R", "D1", b(1345, 812, 1600, 1078), "tm")  # bản gốc R có dấu sao Gemini ở góc: lật L cho sạch

# --- E1: dân làng đứng / đi (lưới 8x4: hàng 0 đứng, hàng 1-2 đi khung 0/1, hàng 3 vác) ---
# hướng game: s = xuống-trái (thấy mặt), e = xuống-phải (thấy mặt), n = lên-phải (thấy lưng), w = lên-trái (thấy lưng)
for d, c in {"s": 0, "e": 5, "n": 6, "w": 4}.items():
    add(f"v_idle_{d}", "E1", g(c, 0))
for d, c in {"s": 0, "e": 4, "n": 7, "w": 5}.items():
    add(f"v_walk_{d}", "E1", g(c, 1)); add(f"v_walk_{d}_1", "E1", g(c, 2))
add("v_carry_wood", "E1", g(4, 3)); add("v_carry_wood_b", "E1", g(5, 3)); add("v_haul_stone", "E1", g(6, 3))

# --- E2: dân làng làm việc (lưới 8x4: hàng 0-1 chặt khung 0/1; hàng 2-3 ngồi xổm, gieo, gặt, nấu, ngủ khung 0/1) ---
for d, (c0, c1, o) in {"s": ((2, 0), (3, 0), ""), "e": ((6, 0), (7, 0), ""), "n": ((1, 0), (5, 1), ""), "w": ((1, 0), (5, 1), "m")}.items():
    add(f"v_chop_{d}", "E2", g(*c0), o); add(f"v_chop_{d}_1", "E2", g(*c1), o)
for d, c in {"s": 0, "e": 3, "n": 1, "w": 2}.items():
    add(f"v_crouch_{d}", "E2", g(c, 2)); add(f"v_crouch_{d}_1", "E2", g(c, 3))
for k, c in {"sow": 4, "harvest": 5, "cook": 6, "sleep": 7}.items():
    add(f"v_{k}", "E2", g(c, 2)); add(f"v_{k}_1", "E2", g(c, 3))

# --- E3: cảm xúc (lưới 8x4: hàng = đói, mệt, cảnh giác, ăn mừng) ---
add("v_hungry", "E3", g(1, 0)); add("v_tired", "E3", g(1, 1)); add("v_alert", "E3", g(2, 2)); add("v_celebrate", "E3", g(1, 3))

# --- F1: NPC + chân dung (bố cục tự do, có nhãn chữ) ---
add("npc_elder", "F1", b(30, 35, 300, 362)); add("bust_elder", "F1", b(370, 38, 632, 305), "p")
add("npc_trader", "F1", b(690, 40, 1015, 345)); add("bust_trader", "F1", b(1060, 38, 1315, 305), "p")
add("npc_child", "F1", b(1420, 90, 1600, 340)); add("bust_child", "F1", b(1700, 38, 1972, 305), "p")
add("npc_hunter", "F1", b(40, 630, 295, 1037)); add("bust_hunter", "F1", b(370, 830, 632, 1062), "p")
add("npc_toolmaker", "F1", b(700, 640, 1010, 1037)); add("bust_toolmaker", "F1", b(1060, 830, 1315, 1062), "p")
add("npc_ivo", "F1", b(1420, 655, 1640, 1037)); add("bust_ivo", "F1", b(1702, 465, 1962, 783), "p")


def cell_box(img, sheet, pos):
    W, H = img.size
    if pos[0] == "g":
        _, cols, rows = SHEETS[sheet]
        cw, ch = W / cols, H / rows
        c, r = pos[1], pos[2]
        return (int(c * cw + INSET), int(r * ch + INSET), int((c + 1) * cw - INSET), int((r + 1) * ch - INSET))
    _, x0, y0, x1, y1 = pos
    return (int(x0 * D), int(y0 * D), int(x1 * D), int(y1 * D))


MAG = np.array([255.0, 0.0, 255.0], np.float32)


def key_magenta(crop, soft=False):
    """Khử nền chroma #FF00FF kể cả bóng đổ tím đậm và viền hồng ở mép.

    Màu nền/bóng có R và B cùng cao còn G thấp, nên "độ magenta" = min(R,B) - G (cam, nâu, đỏ, xanh đều thấp).
    soft=True cho vật bán trong suốt (khói): nền magenta pha vào làm G tăng theo độ che, nên alpha = G / G của lõi."""
    px = np.asarray(crop.convert("RGB")).astype(np.float32)
    r, gg, bl = px[:, :, 0], px[:, :, 1], px[:, :, 2]
    if soft:
        ref = max(1.0, float(np.percentile(gg[gg > 40], 97))) if (gg > 40).any() else 255.0
        alpha = np.clip(gg / ref, 0, 1)
        alpha = np.where(alpha < 0.04, 0, alpha)
    else:
        mag = np.clip((np.minimum(r, bl) - gg - 55.0) / 55.0, 0, 1)
        alpha = 1.0 - mag
    if soft:  # khói: màu xám-trắng theo độ che, không để sắc nền lọt vào
        v = np.clip(gg / np.maximum(alpha, 0.04), 0, 255)
        return np.dstack([v, v, v * 0.99 + 2.0, alpha * 255]).astype(np.uint8)
    rgb = px.copy()
    # điểm ảnh mép (alpha < 1 hoặc sát mép) lấy màu của điểm lõi gần nhất: hết viền hồng
    core = ndimage.binary_erosion(alpha > 0.98, iterations=2)
    if core.any():
        idx = ndimage.distance_transform_edt(~core, return_distances=False, return_indices=True)
        rgb = np.where(core[:, :, None], rgb, rgb[idx[0], idx[1]])
    return np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)


def clean(out):
    """Giữ khối chính và các mảnh gần nó, xóa mảnh rác (vạch lưới, chữ, dấu sao)."""
    out = out.copy()
    mask = out[:, :, 3] > 40
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=9))
    if n == 0:
        return out
    areas = ndimage.sum(mask, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = areas >= max(60, 0.04 * areas.max())
    out[:, :, 3] = np.where(keep[lab], out[:, :, 3], 0)
    return out


def trim(a, pad=1):
    ys, xs = np.where(a[:, :, 3] > 12)
    if len(xs) == 0:
        return a
    return a[max(0, ys.min() - pad):ys.max() + 1 + pad, max(0, xs.min() - pad):xs.max() + 1 + pad]


def resize(a, factor=None, width=None):
    im = Image.fromarray(a, "RGBA")
    if width:
        factor = width / im.width
    return np.asarray(im.resize((max(1, round(im.width * factor)), max(1, round(im.height * factor))), Image.LANCZOS))


def tile_anchor(a):
    """Tâm mặt thoi của ô đất: góc trái/phải nằm ở chỗ cao nhất của dải cột ngoài cùng."""
    h, w = a.shape[:2]
    band = max(4, int(w * 0.03))
    ys = []
    for cols in (a[:, :band, 3], a[:, w - band:, 3]):
        rows = np.where((cols > 40).any(axis=1))[0]
        ys.append(rows.min() if len(rows) else h // 3)
    return w // 2, int(round(sum(ys) / 2))


def save_png(im, path):
    """PNG đầy đủ màu; nếu nặng hơn ~60 KB thì lượng tử 256 màu có dither (nhẹ hơn 3-4 lần, mắt thường không thấy ở cỡ hiển thị)."""
    im.save(path, optimize=True)
    if os.path.getsize(path) > 60 * 1024:
        im.quantize(256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG).save(path, optimize=True)


def main():
    contact = "--contact" in sys.argv
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".png") or f == "manifest.json":
            os.remove(os.path.join(OUT, f))
    imgs = {k: Image.open(os.path.join(SRC, v[0])).convert("RGB") for k, v in SHEETS.items()}
    sp, extra = {}, {}
    for key, sheet, pos, opt in ITEMS:
        img = imgs[sheet]
        crop = img.crop(cell_box(img, sheet, pos))
        a = trim(clean(key_magenta(crop, soft=key.startswith("smoke_"))))
        if "m" in opt:
            a = np.ascontiguousarray(a[:, ::-1])
        if "t" in opt:
            a = resize(a, width=128)
            ax, ay = tile_anchor(a)
            extra[key] = {"ax": int(ax), "ay": int(ay)}
        else:
            a = resize(a, factor=SCALE[sheet])
        sp[key] = a
    manifest = {}
    for k, a in sp.items():
        save_png(Image.fromarray(a, "RGBA"), os.path.join(OUT, f"{k}.png"))
        manifest[k] = {"w": int(a.shape[1]), "h": int(a.shape[0]), **extra.get(k, {})}
    json.dump({"version": 2, "source": "Evolution Sandbox Civilisation sprite sheets v4", "sprites": manifest}, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f"{len(sp)} sprite, {total // 1024} KB -> {os.path.relpath(OUT, ROOT)}")
    if contact:
        cols, cell = 10, 150
        keys = list(sp)
        rows = (len(keys) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * cell, rows * (cell + 14)), (70, 70, 70))
        d = ImageDraw.Draw(sheet)
        for n, k in enumerate(keys):
            t = Image.fromarray(sp[k], "RGBA")
            t.thumbnail((cell - 6, cell - 6))
            x, y = (n % cols) * cell, (n // cols) * (cell + 14)
            sheet.paste(t, (x + 3, y + 14), t)
            d.text((x + 3, y + 1), k[:24], fill=(255, 255, 0))
        sheet.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_contact.png"))


if __name__ == "__main__":
    main()
