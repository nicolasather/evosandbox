# Lô 5 — item 201–250 (Item Catalogue, dòng dữ liệu 201–250)

- `batch05.py`: 50 item × 2 cách chế (nguyên liệu theo tên) + hình DSL 100×100 nét currentColor. Import helper từ `lo4/batch04.py`.
- `build_any.py batch05 svg batch01,batch02,batch03,batch04`: kiểm trùng tên/cặp với game và lô 1–4, vòng lặp, tham chiếu, grammar; sinh `svg/*`. `render.py batch05 sheet_lo5.png`: ảnh xem trước.
- Kết quả: 0 lỗi, 0 item không mở được. Xem ảnh, làm lại Botticelli (vỏ sò) và Munch (The Scream); sửa 5 cặp công thức trùng game/lô trước.
- [Giả định] Nghĩa công thức là kiến thức Claude, chưa tra nguồn. Chân dung dùng khung đầu-vai chung, khác nhau bằng đạo cụ. Hofstadter, Rodin hình còn đơn giản.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.
