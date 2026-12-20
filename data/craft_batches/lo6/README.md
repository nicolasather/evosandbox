# Lô 6 — item 251–300 (Item Catalogue, dòng dữ liệu 251–300): món ăn, đồ uống

- `batch06.py`: 50 item × 2 cách chế (nguyên liệu theo tên) + hình DSL 100×100 nét currentColor. `build_any.py batch06 svg batch01,...,batch05`: kiểm trùng tên/cặp với game và lô 1–5, vòng lặp, grammar. `render.py batch06 sheet_lo6.png`: ảnh xem trước.
- Kết quả: 0 lỗi. Đã xem ảnh, làm lại Whipped Cream và Cheesecake; đổi 12 cặp công thức trùng game/lô trước.
- [Giả định] Garlic Bread thiếu tỏi (game chưa có Garlic) nên dùng dầu thực vật. Pho dùng Wheat Noodle (chưa có bánh phở gạo). Công thức là kiến thức Claude, chưa tra nguồn.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.
