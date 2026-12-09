# art_fix — sinh lại icon/mô hình 3D trùng lặp

## Mục đích
Các vật phẩm có icon là đa giác chung (hexagon + 3 gạch) hoặc icon gần giống nhau được vẽ lại để mỗi vật phẩm có hình riêng. Mô hình 3D (`components/Plate3D.tsx`) được dựng từ chính SVG này (theo `data-z`), nên hình mới kéo theo 3D mới.

## Kết quả (đã đo)
- 182 trạng thái phụ phẩm (rx_*, chế biến) chưa có hình -> `data/art_states.json`, nạp qua `lib/processing/art.ts`.
- 1.202 node trong `data/art.json` có hình trùng/gần trùng -> vẽ lại.
- Toàn bộ 3.180 hình: 0 cặp có độ tương đồng cosine >= 0.90 (ngưỡng 32x32).
- Lint art + `lib/__tests__/art.test.ts` + `lib/processing`: 31 test pass. Lấy mẫu 3D bằng Chromium headless: 1.202/1.202 hình có >= 2 lớp z, điểm lấy mẫu hữu hạn.

## Cách chạy lại (cần python3, rsvg-convert, ImageMagick, numpy)
1. Đặt `/tmp/work/targets.json` (danh sách id cần vẽ lại) và sao lưu `data/art.json` thành `/tmp/work/art.json.orig`.
2. `python3 tools/art_fix/build_states.py --write`  (hình trạng thái)
3. `python3 tools/art_fix/build_core.py`  (nhóm core/origins)
4. `python3 tools/art_fix/build_anc.py`  (nhóm anc27/exp26)
5. `python3 tools/art_fix/merge.py`  (ghi vào data/art.json, chỉ thay id đích)
6. `npx jest lib/__tests__/art.test.ts lib/processing`

Đường dẫn /tmp/work là thư mục tạm; sửa trong script nếu cần đổi.

## Cấu trúc
`comp.py` ghép hình; `core_items.py`, `anc_items.py`, `props_core.py` thư viện hình; `variants.py` + `search.py` tìm biến thể đủ khác; `check.py` lint + độ tương đồng; `sheet.py` xuất bảng xem nhanh.

## Giới hạn
Hình được ghép theo quy tắc (danh từ chính + biểu tượng chất liệu), không phải minh họa thủ công; một số vật phẩm (ví dụ field, harness) còn đơn giản. Muốn tinh chỉnh một vật phẩm: sửa glyph trong `anc_items.py` (bảng `G`/`NOUN`) rồi chạy lại bước 4-5.

## Khôi phục
Chép lại `art.json.orig` đè `data/art.json`; xóa mục `STATE_ART` trong `lib/processing/art.ts` nếu muốn bỏ hình trạng thái.
