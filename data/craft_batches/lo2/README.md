# Lô 2 — item 51–100 (sheet Item Catalogue, dòng 52–101)

- `batch02.py`: công thức (2 cách chế mỗi item) và hình (DSL nét, 100×100, currentColor).
- `build02.py`: kiểm trùng tên và cặp với game (`game.py`) và lô 1, vòng lặp, tham chiếu, grammar; sinh `svg/*_2d.svg`, `svg/*_25d.svg`.
- `sheet_lo2.png`: ảnh xem trước (vàng = 2D, xanh = 2.5D).
- Kết quả kiểm: 0 lỗi. Lô 1 vẫn 0 lỗi; 16 cách chế lô 1 phụ thuộc Sun/Moon/Earth/Ocean đã có công thức ở lô 2.
- [Giả định] Sun, Moon, Earth, Ocean dùng nguyên liệu nền của game để tránh vòng lặp; logic còn yếu, cần anh Tuấn duyệt.
- [Chưa kiểm tra] 2.5D chưa chạy Plate3D; chưa có chuẩn hình được duyệt.
- Không sửa data/db.json, data/expansion, playDb. Nhánh này không merge main.
