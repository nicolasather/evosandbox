# Lô 7 — item 301–350 (Item Catalogue, dòng dữ liệu 301–350): món ăn, nước sốt, khí và hóa chất cơ bản

- `batch07.py`: 50 item × 2 cách chế + hình DSL 100×100 nét currentColor. `build_any.py batch07 svg batch01,...,batch06`: kiểm trùng tên/cặp với game và lô 1–6, vòng lặp, grammar. `render.py batch07 sheet_lo7.png`: ảnh xem trước.
- Kết quả: 0 lỗi. Xem ảnh, làm lại Roast Chicken và Hot Dog; đổi 5 cặp trùng.
- [Giả định] Coleslaw thiếu mayonnaise nên dùng rau ủ muối + dầu. Chlorine/Lye/Bleach/HCl: nghĩa hóa học đúng mức khái quát, cặp "Chlorine + Water" cho Bleach đơn giản hóa. Công thức là kiến thức Claude, chưa tra nguồn.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.
