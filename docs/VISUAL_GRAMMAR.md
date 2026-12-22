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
