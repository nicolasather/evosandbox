# Lô 8 — item 351–400 (Item Catalogue, dòng dữ liệu 351–400): khoáng sản, kim loại, hóa chất công nghiệp, cây ăn quả

- `batch08.py`: 50 item × 2 cách chế + hình DSL 100×100 nét currentColor. `build_any.py batch08 svg batch01,...,batch07`: kiểm trùng tên/cặp với game và lô 1–7, vòng lặp, grammar. `render.py batch08 sheet_lo8.png`: ảnh xem trước.
- Kết quả: 0 lỗi. Xem ảnh, sửa Chestnut, Coconut, Methanol (hình hiểu nhầm); đổi 9 cặp trùng.
- [Giả định] Cây ăn quả: game chưa có Seed/Tree nên công thức dùng vườn/ruộng + hạt, kèm Rain/Sun/Wind; logic mỏng, cần duyệt. Một số cặp hóa chất (Rutile = Sand + Wind, Propane = Natural Gas + Ice) là xấp xỉ vì cặp hợp lý hơn đã bị item khác chiếm.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.
