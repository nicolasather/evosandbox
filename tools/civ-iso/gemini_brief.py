#!/usr/bin/env python3
"""Sinh bộ brief gửi Gemini để làm sprite Civilisation theo ảnh mẫu v4 (miniature 3D diorama).

Chạy:  python3 tools/civ-iso/gemini_brief.py
Ghi:   docs/visual-redesign/GEMINI_BRIEF_v4.md   (đọc / copy từng prompt)
       docs/visual-redesign/gemini_brief_v4.json (cùng nội dung, dạng máy đọc)

Mỗi sheet = 1 ảnh gửi Gemini. Tên key trùng manifest hiện có (public/assets/civ-iso/manifest.json) nên ảnh mới
thay thẳng vào, không phải sửa game; key mới được đánh dấu NEW.
"""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_MD = os.path.join(ROOT, "docs/visual-redesign/GEMINI_BRIEF_v4.md")
OUT_JSON = os.path.join(ROOT, "docs/visual-redesign/gemini_brief_v4.json")

# 1 ô đất = hình thoi 128x64 px ở bản 2x (game hiển thị 64x32 ở zoom 1). Nền công trình rộng (W+H)*64 px.
TILE_W, TILE_H = 128, 64

STYLE = """STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border."""

BG = "BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch."

TECH = "OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order."

REF = "Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout."

def b(key, w, h, note, stages=None):
    return {"key": key, "tiles": f"{w}x{h}", "base_px": f"{(w + h) * TILE_W // 2}x{(w + h) * TILE_H // 2}", "note": note, **({"stages": stages} if stages else {})}

SHEETS = []

SHEETS.append({
    "id": "A1", "file": "civ-02-scenery-vegetation-rocks.png", "title": "Cây, bụi, đá, hoa (thay civ-02)", "cell": "512x640",
    "items": [
        {"key": "tree_con_0..3", "note": "4 cây thông/tùng hình nón nhiều tầng, cao 3 kích cỡ khác nhau, tán xanh đậm, bóng nhẹ; cao 1.6-2.4 ô"},
        {"key": "tree_br_0..3", "note": "4 cây lá rộng tán tròn (như ảnh mẫu), 2 xanh lá, 1 vàng-cam thu, 1 xanh nhạt non; thân nâu rõ"},
        {"key": "tree_fruit_0..1 (NEW)", "note": "2 cây ăn quả thấp tán tròn có quả đỏ/vàng, dùng cho vườn cây"},
        {"key": "bush_0..3", "note": "4 bụi cây xanh, 1 có quả mọng đỏ"},
        {"key": "rock_0..2", "note": "3 tảng đá xám nhám, rêu ở chân, nhỏ/vừa/lớn"},
        {"key": "flowers_0..3 (NEW)", "note": "4 mảng hoa dại nhỏ (vàng, trắng, tím, hỗn hợp) + cỏ cao, đường kính ~1 ô, thấp sát đất"},
        {"key": "reeds_0..1 (NEW)", "note": "2 cụm sậy/lau bên bờ nước"},
    ]})

SHEETS.append({
    "id": "A2", "file": "civ-04-scenery-hearth-water-vfx.png", "title": "Lửa trại, khói, bọt nước, gỗ đá (thay civ-04)", "cell": "512x512",
    "items": [
        {"key": "fire_0..3", "note": "đống lửa trại vòng đá, 4 khung lửa khác nhau (nhỏ→to→chao nghiêng), than hồng, KHÔNG có nền đất"},
        {"key": "smoke_0..3 (NEW)", "note": "4 cụm khói bồng bềnh mềm màu trắng-xám, bán trong suốt, từ nhỏ đến lớn"},
        {"key": "foam_straight / foam_corner (NEW)", "note": "viền bọt sóng trắng dọc bờ sông, 1 đoạn thẳng 1 ô và 1 góc cong, dạng dải mỏng trên nền xanh nhạt trong suốt"},
        {"key": "prop_woodpile, prop_stonepile", "note": "chồng củi, chồng đá đẽo"},
        {"key": "res_stump", "note": "gốc cây chặt"},
        {"key": "prop_pier (NEW)", "note": "cầu tàu gỗ nhỏ 1x2 ô nhô ra sông, có cọc và 1 thùng, như ảnh mẫu"},
    ]})

bld = [
    ("bld_shelter", 3, 2, "lều/nhà tranh mái rơm vàng, khung gỗ, cửa tối; 3 giai đoạn: _0 nền móng đất+đá, _1 khung gỗ dựng chưa mái, _2 hoàn thiện"),
    ("bld_storage", 2, 2, "kho gỗ mái ván nâu, thùng và bao bên cạnh; 3 giai đoạn"),
    ("bld_workshop", 2, 2, "xưởng mái ván gỗ nâu, bàn làm việc, đe nhỏ, dụng cụ treo; 3 giai đoạn"),
    ("bld_granary", 2, 2, "kho thóc nhấc cao trên cột, mái rơm, thang; 3 giai đoạn"),
    ("bld_forge", 2, 2, "lò rèn tường đá, mái ván tối, ống khói đá (KHÔNG vẽ khói, khói là sprite riêng); 3 giai đoạn"),
    ("bld_market", 2, 2, "quầy chợ mái vải sọc ĐỎ-TRẮNG như ảnh mẫu, sạp hàng, thùng; 3 giai đoạn"),
    ("bld_assembly", 3, 2, "nhà họp lớn mái rơm dài, hiên cột gỗ, băng rôn; 3 giai đoạn"),
    ("bld_well", 1, 1, "giếng đá tròn, mái gỗ nhỏ, tời xô; 3 giai đoạn"),
    ("bld_pottery_kiln", 1, 1, "lò nung gốm tổ ong bằng đất sét đỏ nâu, miệng lò tối; 3 giai đoạn"),
    ("bld_records_hall_2", 2, 2, "đền/nhà lưu trữ đá có cột kiểu Hy Lạp, mái ngói đỏ-cam, bậc thềm — như tòa nhà bên trái sông trong ảnh mẫu (chỉ cần bản hoàn thiện)"),
    ("bld_house_0..2 (NEW)", 2, 2, "nhà ở xây tường vữa kem, MÁI NGÓI ĐỎ-CAM như ảnh mẫu, cửa sổ nhỏ, 3 giai đoạn (hiện đang mượn sprite lều)"),
]
SHEETS.append({
    "id": "B1", "file": "civ-03-scenery-buildings-farms-stages.png", "title": "Công trình giai đoạn 1 (thay civ-03)", "cell": "640x640", "stage_rule": "Mỗi công trình = 3 ảnh liền nhau theo hàng: _0 mới đặt móng (sàn đất, vài cọc, đống vật liệu), _1 đang dựng (khung/tường nửa chừng, giàn giáo nhỏ), _2 hoàn thiện. Cùng một vị trí, cùng góc nhìn, cùng kích thước nền.",
    "items": [b(k, w, h, n) for k, w, h, n in bld[:6]]})
SHEETS.append({
    "id": "B2", "file": "civ-07-era2-era3-buildings.png", "title": "Công trình giai đoạn 2 (thay civ-07)", "cell": "640x640", "stage_rule": "Như B1: mỗi công trình 3 ảnh _0, _1, _2 trên một hàng.",
    "items": [b(k, w, h, n) for k, w, h, n in bld[6:]]})

SHEETS.append({
    "id": "C1", "file": "civ-14-era4-civic-landmarks.png", "title": "Công trình MỚI trong game (5 cái vừa thêm) + đường + cầu", "cell": "704x704",
    "items": [
        b("orchard", 3, 2, "vườn cây ăn quả: 6 cây ăn quả xếp hàng trong ô đất, có hàng rào gỗ thấp, quả đỏ/vàng"),
        b("watermill", 2, 2, "cối xay nước: nhà đá-gỗ mái ngói đỏ, BÁNH XE NƯỚC gỗ lớn bên phải (mặt đông-nam), mương nước nhỏ chảy qua"),
        b("gatehouse", 2, 2, "cổng thành: 2 tháp đá vuông có lỗ châu mai nối bằng cổng vòm gỗ, cửa lớn, cờ nhỏ đỏ"),
        b("prop_bridge", 1, 2, "cầu ván gỗ thẳng 1x2 ô bắc qua nước, lan can dây thừng, như cầu dưới cùng ảnh mẫu (2 hướng: chạy dọc trục x, chạy dọc trục y)"),
        b("prop_channel", 1, 1, "mương tưới 1 ô: lòng đá xếp, nước xanh trong chảy, 1 viên đá bậc"),
        b("prop_cobble", 1, 1, "ô đường lát đá cuội xám-be (như đường trong ảnh mẫu); cần 4 biến thể để ghép không lặp (_0.._3)"),
    ]})

SHEETS.append({
    "id": "D1", "file": "civ-08-props-fences-terrain-tiles.png", "title": "Hàng rào, giá phơi, đồ nhỏ, ô đất (thay civ-08)", "cell": "512x512",
    "items": [
        {"key": "prop_fence", "note": "chuồng thú 2x1 ô: hàng rào gỗ vây quanh, cỏ khô, 2 con cừu trắng"},
        {"key": "prop_rack", "note": "giá phơi/khung dệt 1x1: khung gỗ, treo cá-thịt khô và sợi len đỏ"},
        {"key": "farm_bare / farm_plowed / farm_grow / farm_ripe", "note": "ruộng 3x2 ô: đất trống, đất đã cày luống, mạ xanh nhỏ, lúa vàng chín — 4 ảnh cùng khung, luống chạy cùng một hướng"},
        {"key": "tile_grass_0..3 (NEW)", "note": "4 ô cỏ hình thoi 128x64 liền mạch (ghép không thấy mép), xanh tươi, vài hoa nhỏ; KHÔNG cần nền magenta, tự cắt đúng hình thoi"},
        {"key": "tile_dirt, tile_sand, tile_water, tile_cobble (NEW)", "note": "4 ô thoi 128x64: đất sân khô nâu cam, cát mịn, nước xanh gợn sóng (như sông ảnh mẫu), đá cuội xám-be"},
        {"key": "tile_cliff_edge (NEW)", "note": "mép khối đất dưới cùng của mặt bản đồ: lớp đất nâu + cỏ trên mép, như cạnh tấm diorama trong ảnh mẫu (1 mảnh dài 1 ô, hai mặt trái/phải)"},
    ]})

SHEETS.append({
    "id": "E1", "file": "civ-05-human-villager-directions-anim.png", "title": "Dân làng: đứng/đi 4 hướng (thay civ-05)", "cell": "320x400",
    "style_extra": "Nhân vật như búp bê voxel nhỏ trong ảnh mẫu: đầu to, thân chunky, áo thô màu đất (nâu, xanh rêu, đỏ gạch), cao ~ 0.8 ô (≈ 100 px). MỘT nhân vật duy nhất (cùng mặt, cùng áo) xuyên suốt cả sheet.",
    "items": [
        {"key": "v_idle_s / _n / _w / _e", "note": "đứng nhìn xuống-phải(s), lên-trái(n), trái(w), phải(e) — tay buông"},
        {"key": "v_walk_s/_n/_w/_e (2 khung mỗi hướng: _0 chân trái trước, _1 chân phải trước) (NEW: khung thứ 2)", "note": "8 ảnh đi bộ"},
        {"key": "v_carry_wood, v_carry_wood_b, v_haul_stone", "note": "vác khúc gỗ trên vai (nhìn trước, nhìn sau), ôm tảng đá"},
    ]})
SHEETS.append({
    "id": "E2", "file": "civ-09-villager-task-animations.png", "title": "Dân làng: làm việc (thay civ-09)", "cell": "320x400",
    "style_extra": "Cùng nhân vật với sheet E1.",
    "items": [
        {"key": "v_chop_s/_n/_w/_e (mỗi hướng 2 khung: giơ rìu / vung xuống) (NEW: khung 2)", "note": "chặt cây/đập đá"},
        {"key": "v_crouch_s/_n/_w/_e", "note": "ngồi xổm hái quả/nhặt"},
        {"key": "v_sow, v_harvest, v_cook, v_sleep", "note": "gieo hạt, gặt lúa, nấu ăn bên lửa, nằm ngủ trên đất"},
    ]})
SHEETS.append({
    "id": "E3", "file": "civ-12-villager-idle-emotional-states.png", "title": "Dân làng: cảm xúc (thay civ-12)", "cell": "320x400",
    "style_extra": "Cùng nhân vật với sheet E1.",
    "items": [{"key": "v_hungry, v_tired, v_alert, v_celebrate", "note": "đói (ôm bụng), mệt (gục vai), cảnh giác (giơ tay nhìn xa), vui mừng (giơ hai tay)"}]})
SHEETS.append({
    "id": "F1", "file": "civ-10-npc-portraits-cast.png", "title": "Các nhân vật đặc biệt + chân dung (thay civ-10)", "cell": "384x512",
    "style_extra": "Mỗi nhân vật có 1 ảnh ĐỨNG TOÀN THÂN (npc_*) và 1 ảnh CHÂN DUNG NỬA NGƯỜI (bust_*) khung vuông 256x256, nhìn thẳng, cùng nhân vật. Cùng phong cách búp bê voxel.",
    "items": [
        {"key": "npc_elder / bust_elder", "note": "cụ già râu bạc, gậy, áo choàng"},
        {"key": "npc_trader / bust_trader (+ con la chở hàng cho npc_trader, ngang 2 ô)", "note": "thương nhân mũ rộng, bọc hàng"},
        {"key": "npc_child / bust_child", "note": "trẻ con cao ~0.5 ô, áo ngắn, đang chạy nhảy"},
        {"key": "npc_hunter / bust_hunter", "note": "thợ săn đeo cung và giáo, áo da thú, mũ lông"},
        {"key": "npc_toolmaker / bust_toolmaker", "note": "thợ làm dụng cụ, tạp dề da, cầm búa đá và rìu"},
        {"key": "npc_ivo / bust_ivo", "note": "Ivo - người dẫn đường của game: trẻ, nhanh nhẹn, khăn quàng đỏ-cam, túi đeo; cùng nhân vật với villager"},
    ]})
SHEETS.append({
    "id": "G1", "file": "civ-13-resource-node-depletion.png", "title": "Tài nguyên cạn dần (thay civ-13)", "cell": "512x448",
    "items": [
        {"key": "res_bush_full / part / empty", "note": "bụi quả mọng: đầy quả → còn ít → trụi lá"},
        {"key": "res_rock_full / part / empty", "note": "mỏ đá: cụm đá lớn → đã đục bớt → chỉ còn nền sỏi"},
        {"key": "res_wood_full / part / empty", "note": "khúc gỗ: chồng gỗ lớn → còn vài khúc → còn dăm vụn"},
    ]})
SHEETS.append({
    "id": "H1", "file": "civ-11-seasonal-weather-lighting.png", "title": "Mùa & thời tiết (TÙY CHỌN, thay civ-11)", "cell": "512x512",
    "items": [
        {"key": "tree_br_winter, tree_con_winter (NEW)", "note": "cùng cây A1 nhưng phủ tuyết"},
        {"key": "tree_br_autumn (NEW)", "note": "cây lá rộng lá đỏ-cam"},
        {"key": "snow_pile, puddle, leaf_pile (NEW)", "note": "đống tuyết nhỏ, vũng nước mưa, đống lá khô"},
    ]})

def render_md():
    L = []
    L.append("# Brief gửi Gemini: Civilisation theo ảnh mẫu v4\n")
    L.append("Cách làm: với MỖI sheet, mở một cuộc trò chuyện Gemini mới, đính kèm ảnh mẫu (ảnh village xanh mà Anh Tuấn gửi), dán nguyên khối 'PROMPT' bên dưới, rồi tải ảnh về. Đặt tên file đúng như dòng `file:` và bỏ vào `public/assets/visual-reference/civilisation/`; sau đó chạy `python3 tools/civ-iso/build.py` để cắt thành sprite. Nếu Gemini cho nền không phải magenta, nói: 'make the background exactly #FF00FF'. Nếu sai thứ tự hoặc thiếu món, yêu cầu tạo lại chỉ sheet đó.\n")
    L.append("Quy ước: 1 ô đất = hình thoi 128x64 px. Công trình W x H ô có nền rộng (W+H)*64 px. Tên `key` là tên sprite game đang dùng; `(NEW)` = chưa có trong game, cần em viết thêm code đọc.\n")
    L.append("Lưu ý thật [Sự thật]: Gemini hay làm lệch nhất quán nhân vật giữa các sheet và hay ra nền không đều; sheet nào lệch thì làm lại từng hàng. Ảnh sinh ra là ảnh phẳng 2D, không phải model 3D.\n")
    for s in SHEETS:
        L.append(f"\n---\n\n## Sheet {s['id']}: {s['title']}\n")
        L.append(f"- file: `{s['file']}`\n- ô lưới: {s['cell']} px\n")
        P = [REF, STYLE + (" " + s["style_extra"] if s.get("style_extra") else ""), BG, TECH + f" Cell size: {s['cell']} px."]
        if s.get("stage_rule"): P.append(s["stage_rule"])
        lst = []
        for i, it in enumerate(s["items"], 1):
            extra = f" [nền {it['base_px']} px, {it['tiles']} ô]" if it.get("tiles") else ""
            lst.append(f"{i}. {it['key']}{extra}: {it['note']}")
        P.append("OBJECTS, in this exact order:\n" + "\n".join(lst))
        L.append("PROMPT:\n\n```\n" + "\n\n".join(P) + "\n```\n")
    L.append("\n---\n\n## Thứ tự ưu tiên (nếu không muốn làm hết)\n1. C1 (5 công trình mới + cầu + đường) và B1/B2 (nhà ngói đỏ, chợ sọc đỏ-trắng): thay đổi nhìn thấy rõ nhất.\n2. A1 (cây, hoa) và D1 (ô đất, ruộng): tạo cảm giác 'xanh mướt' như ảnh mẫu.\n3. E1-E3, F1 (dân làng): cần nhất quán nhân vật, làm sau cùng.\n4. A2 (lửa, khói, bọt nước), G1, H1.\n")
    return "\n".join(L)

if __name__ == "__main__":
    os.makedirs(os.path.dirname(OUT_MD), exist_ok=True)
    open(OUT_MD, "w").write(render_md())
    json.dump({"tile_px": [TILE_W, TILE_H], "style": STYLE, "background": BG, "sheets": SHEETS}, open(OUT_JSON, "w"), ensure_ascii=False, indent=1)
    print("OK", len(SHEETS), "sheets,", sum(len(s["items"]) for s in SHEETS), "lines ->", OUT_MD)
