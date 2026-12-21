# expansion5398: nạp bundle v4 (5.398 item mới + 47 tiền thân)

## Trạng thái (20/12/2026)
- XONG: lớp node (`build_nodes.py`) → `data/expansion/batch5398/nodes_5398.json` (5.445 node, schema `evo.layer/1`, mô tả lấy từ bundle).
- XONG: kiểm trùng ID/tên với 8.439 item hiện có (0 trùng).
- CHƯA: công thức riêng cho từng item (`rec` đang trống, `recipe_state` = `pending_authoring`). Lý do: bundle chỉ dùng 75 cặp nguyên liệu, không dùng được (xem `bao_cao/BAO_CAO_KIEM_TRA_BUNDLE_5398.md`).
- CHƯA: hình 2D và 2.5D dạng đường nét (chỉ có prompt văn bản trong `art_prompts.json`).
- CHƯA: nối vào `playDb` / loader. Cần anh duyệt trước (D7).

## Cách chạy
```
python3 tools/expansion5398/build_nodes.py <repo-root> <thư-mục-chứa-CSV-bundle>
```
Không hard-code đường dẫn. Script dừng (assert) nếu trùng ID.

## File sinh ra (`data/expansion/batch5398/`)
- `nodes_5398.json`: node. Trường `future` = năm > 2026. `rar_src` giữ rarity gốc (EPIC, LEGENDARY gộp vào `rare`).
- `art_prompts.json`: prompt 2D/3D gốc của bundle. Prompt 2D nêu nền #0F1012 và nét trắng ngà, mâu thuẫn D18; chỉ dùng làm ngữ nghĩa, không dùng màu.
- `bundle_recipes_draft.json`: công thức gốc của bundle, chỉ để đối chiếu. KHÔNG nạp.
- `validation.json`: số liệu kiểm.

## Quy tắc đã áp dụng
- Niên đại của bundle không có nguồn → caution ghi `[Ước tính]`.
- Item năm > 2026 → caution ghi `[Giả định] dự đoán tương lai`.
- Mô tả (`l1`, `l2`, `l3`) lấy từ DISCOVERY / WHAT IT'S LIKE / WHY IT MATTERS, theo quyết định của anh Tuấn 20/12/2026 (ghi đè D3).
- Era theo năm, cùng hàm `era_by_year` của `expansion3255/build_layer.py`.

## Kiểm tra
- `validation.json`: số node 5.445, trùng 0, prompt đủ 5.445 (2D và 3D).
- Chưa chạy jest/tsc vì chưa có thay đổi code trong `app/` hay `lib/`.

## Hợp nhất vào game (lớp 5398)

Phạm vi: chỉ các item có công thức và SVG đã duyệt trong `data/expansion/batch5398/work/out/out_lot_*.json` (3.598 item). Item chưa có công thức không được hợp nhất.

Tiêu chí nghiệm thu (viết trước khi code):
- AC1: số node hợp nhất = số item có `rec` trong out; id duy nhất; không trùng id với `data/db.json` hay `data/expansion/merge/layer.json`.
- AC2: mọi nguyên liệu trong `rec` tồn tại trong db gốc ∪ layer 3255 ∪ lớp 5398.
- AC3: không cặp nguyên liệu nào trùng với cặp đã có trong game (kiểm bằng `sync_global.py`: va chạm = 0).
- AC4: mỗi item có SVG ≥ 600 ký tự, `check_lot2.py` lỗi 0 cho mọi lô.
- AC5: `data/db.json` không đổi (sha256 trước và sau khớp).
- AC6: `npx tsc --noEmit` không lỗi; `NEXT_PUBLIC_EXPANSION_3255=on npx jest lib/expansion` pass.
- AC7: số node sau `withExpansion` = số node base + layer 3255 + 3598.

Cách chạy: `python3 tools/expansion5398/merge_layer.py` (ghi `data/expansion/batch5398/layer_5398.json` và `art_5398.json`). Rồi `lib/expansion/index.ts` đọc hai file này, cùng cơ chế với lớp 3255.
