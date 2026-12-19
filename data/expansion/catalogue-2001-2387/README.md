# Catalogue 2001–2387: công thức và hình (giai đoạn 2)

[Giả định] Toàn bộ công thức và hình là đề xuất của Claude, chưa đối chiếu nguồn chính thức, chưa đưa vào game.

- `lot_01…lot_08_*.csv`: công thức, ≥2 dòng mỗi item, mỗi dòng đúng 2 nguyên liệu. Cột `trang_thai`: "đạt tự kiểm nghĩa" hoặc "tạm chấp nhận: gần nghĩa, cần rà lại".
- `art/lot_NN/2d`, `art/lot_NN/25d`: SVG 100×100, nét không màu (currentColor), có `data-z`. `preview_2d.png`, `preview_25d.png`: bảng xem trước.
- `base_items_proposed.csv`: 5 item nền đề xuất ở giai đoạn 1 (Number, Angle, Atom, Molecule, Space); lô 2–8 không dùng.
- Công cụ: `tools/catalogue-2001-2387/` (`build_lot_csv.py`, `check_lot.py`, `check_all.sh`, `render_lot.py`, `finish_lot.sh`, nguồn dòng ở `src/`).
- Kiểm: `sh tools/catalogue-2001-2387/check_all.sh <catalogue.tsv>` (tsv xuất từ sheet "Item Catalogue", cột tên đứng đầu). Kiểm: tên item không trùng game, không cặp nguyên liệu trùng (trong lô, giữa các lô, và với `data/db.json`), không vòng lặp, nguyên liệu có trong game/catalogue.
- Giới hạn: kiểm bằng script chỉ bắt lỗi cấu trúc; nghĩa do Claude tự đọc từng dòng. Nhân vật được vẽ bằng biểu tượng gắn với họ, không vẽ chân dung. Hình quốc gia là biểu tượng đại diện, không phải biên giới.
