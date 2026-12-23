# Ngữ pháp hình học tổ hợp (300 họ) — bản đề xuất, 22/12/2026

Trạng thái: [Đề xuất] đã ghi vào `data/visual-grammar.json` (300 họ, `status: proposed`). Chưa vẽ, chưa nối vào pipeline.

## 1. Vì sao cần hơn 40 họ
- 40 kernel hiện có (`lib/ai-gen/art/kernels.ts`) đã cho 2.998 item khác nhau về markup, nhưng mỗi kernel chỉ có một bố cục. Đo trên lô 031–033: 381 item mới chỉ có 6 dạng lõi khác nhau ở 120 ký tự đầu.
- Một vật thường là tổ hợp nhiều bộ phận (2 đến 10). Cần đủ họ để mỗi bộ phận có dạng riêng.

## 2. Cấu trúc 300 họ
- 30 nguyên thủy (circle, ring, arc, rect, plate, triangle, star, cross, line_bundle, spiral, helix, wave, zigzag, lattice, hex_grid, dot_cluster, tube, cone, funnel, comb, blade, dome, cylinder, gear, chevron, arrow, hook, bracket, rail, mesh).
- 10 biến thể cho mỗi nguyên thủy (đặc, rỗng, lệch, kép, ba lớp, cắt, kéo dài, thu nhỏ, nhiều phần tử, tối giản).
- Mỗi họ có danh sách biến đổi hình học: 8 phép (giữ, xoay 90/180/270, lật ngang, lật dọc, lật cả hai, xoay 90 rồi lật ngang).

## 3. Tổ hợp
- Item = danh sách 2–10 phần: `{family, transform, x, y, scale, z}`.
- `z` quyết định `data-z` (chiều sâu cho 2.5D). Plate3D dựng 2.5D trực tiếp từ markup, nên không cần mô hình riêng.
- Cùng một họ, khác phép biến đổi và vị trí, vẫn cho hình khác. Số tổ hợp tăng rất nhanh theo số phần.

## 4. Đầu vào sinh hình: tên + mô tả + công thức
- Prompt (khi có provider M6): tên, mô tả (D3 đã cho phép), và công thức (tên các nguyên liệu). Provider trả danh sách phần theo schema `evo.linegeom/1` (D19, đang chờ duyệt schema). Server kiểm rồi biên dịch sang markup (D18: không màu).

## 5. Việc chưa làm
- Vẽ 300 họ thành kernel có tham số (hiện chỉ có nhãn).
- Bộ kiểm trùng lặp: đo số dạng lõi khác nhau trên mỗi lô (mục tiêu do anh đặt).
- Kernel hiện có dùng màu (palette, fill). Đi ngược D18. Cần quyết định thay thế hay giữ.
- Tích hợp vào `lib/ai-gen/art/generate.ts` và provider.
- Cần thêm họ nếu bộ kiểm trùng lặp còn báo lỗi. Ước tính sơ bộ: 300 họ là điểm bắt đầu, không phải giới hạn. [Ước tính]

## Cập nhật 22/12/2026 (phiên bản 2)
- **Quét 2.998 item viết tay** (`data/art.json`): 2.998/2.998 item là nhiều phần tử. Nét cong chiếm đa số (path có C: 3.997, Q: 2.755). Phần lớn hình là hữu cơ, khép kín, có chi tiết nét. Nguyên thủy 1–30 chỉ hình học, nên bổ sung 30 nguyên thủy hữu cơ/cấu trúc (31–60): blob, pebble_pair, drop, crescent, leaf, bowl, shard, flame, coil, pinwheel, sprocket, wheel, knot, pod, bulb, sheet_holes, pillar, arch, bridge_span, hook_loop, ribbon, bead_string, flower, seedling, burst, cloud_blob, jar, ingot, ring_gap, net.
- **600 họ** = 60 × 10 biến thể (`data/visual-grammar.json`, version `grammar/2`).
- **Thuật toán**: `partsFor(name, ingredients)` tạo 2–10 phần. Phép biến đổi gồm xoay 90/180/270, lật ngang/dọc, chuyển vị, xoay rồi lật. Áp dụng cho cả 2D.
- **Đo trên mẫu** (`grammar.test.ts`): 2.000 item → 2.000 SVG khác nhau; 600/600 họ được dùng.
- **Database**: migration `20261222000001_grammar_family.sql` nới CHECK cho `family_id` sang `g001..g600`. Chưa áp dụng lên Supabase thật (chưa có project). Test PGlite đã áp dụng migration này.
- **Còn lại**: 2.5D vẫn mượn archetype cũ theo `legacyFamilyOf`; chưa dựng từ các phần 2D.

## Cập nhật 22/12/2026 (phiên bản 3)
- **Nguyên thủy: 158**, mỗi cái 10 biến thể → **1.580 họ**. Nguồn:
  - 1–30: hình học (ban đầu).
  - 31–60: hữu cơ, cấu trúc, rút ra từ quét 2.998 item vẽ tay.
  - 61–150: đề xuất, CHƯA đối chiếu với item vẽ tay.
  - 151–158: từ mẫu 150 item vẽ tay (người, cá, áo, khiên, bong bóng thoại, cỏ, vạch gió, sóng nét đứt).
- **Kiểm trùng**: không có nguyên thủy nào trùng hoàn toàn (hình học giống hệt trên cả 10 biến thể). 9 cặp có cấu trúc SVG giống nhau khi bỏ số: comb/bar_chart, blade/drop, cylinder/scroll, shard/mountain_range, net/diamond_lattice, cactus/column, staff_lines/ladder, nail/speech_bubble, comet/planet_ring. Các cặp này khác nhau về tỷ lệ, nên chưa xóa.
- **Mô tả vào công thức**: `partsFor(name, ingredients, description)`. Thứ tự: tên → từ trong tên → 12 từ đầu của mô tả → nguyên liệu. Mô tả là tùy chọn; schema item chấp nhận mô tả thuần văn bản, tối đa 400 ký tự, không có thẻ.
- Chưa làm: prompt Gemini chưa yêu cầu mô tả (prompt hiện ghi "No description"). Mock provider không tạo mô tả.

## NGỪNG DÙNG 23/12/2026
Ngữ pháp băm từ (158 nguyên thủy, 1.580 họ) không còn vẽ item mới: hình không liên quan đến nghĩa của tên. Thay bằng `lib/ai-gen/art/system`, xem `tools/art-system/README.md`. `grammar.ts` giữ lại cho test cũ và `tools/expansion5398/regrammar.ts`; không chạy lại regrammar vì sẽ ghi đè hình mới.
