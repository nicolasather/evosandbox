# Lô 1 — item 1–50 (sheet Item Catalogue, dòng 2–51)

- `batch01.py`: dữ liệu công thức (2+ cách chế mỗi item) và hình (DSL nét, 100×100, currentColor).
- `build01.py`: kiểm trùng tên/cặp với game (`game.py`), vòng lặp, tham chiếu, grammar; sinh `svg/*_2d.svg` và `svg/*_25d.svg`.
- `sheet_lo1.png`: ảnh xem trước (vàng = 2D, xanh = 2.5D).
- Kết quả kiểm: 0 lỗi. 16 cách chế dùng Sun, Moon, Earth, Ocean (item 51–54, lô 2).
- [Chưa kiểm tra] 2.5D chưa chạy Plate3D; chưa có chuẩn hình được anh Tuấn duyệt.
- Không sửa data/db.json, data/expansion, playDb. Nhánh này không merge main.
