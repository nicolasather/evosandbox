# Craft item 1001–1500 (thread gvvf15)

Nội dung là [Giả định] của Claude, chưa tra nguồn chính thức. Không đưa vào playDb, không merge main.

- `batch_NN_items_A-B.csv`: mỗi item 2 cách chế (dòng "Item mới" + "Cách chế thay thế"), lô 1–10, item 1001–1500 (1.000 dòng, 500 item).
- `art/batch_NN_svg.json`: hình nét 100x100, `currentColor`, nhóm `data-z` (0 = thân, 4 = chi tiết, 8 = nét phụ). `art/batch_NN_sheet_2d.png` và `_25d.png` là ảnh kiểm.
- Ảnh 2.5D chỉ là bản xem trước tự dựng (dịch lớp theo z), chưa chạy qua Plate3D của game.
- Công cụ: `tools/craft-1001-1500/` (`universe.py` nạp game + catalogue; `check.py` kiểm; `build_csv.py` đổi `src/batch_NN.txt` thành CSV; `svglib.py` + `art/batch_NN.py` vẽ; `render.js` ra ảnh; `finish_batch.sh N`).
- Cần file catalogue: đặt biến `EVO_CATALOGUE_JSON` trỏ tới JSON xuất từ sheet "Item Catalogue" (mặc định `/home/user/work/cat_Item_Catalogue.json`, không có trong repo). Lô 1–2 không có `src` (CSV chỉnh trực tiếp).
- Lệnh kiểm: `PYTHONPATH=tools/craft-1001-1500 python3 tools/craft-1001-1500/check.py` → kỳ vọng `dòng 1000 item 500 lỗi 0`.
- Quy tắc kiểm: nguyên liệu phải có trong game hoặc là item catalogue có số nhỏ hơn; hai nguyên liệu khác nhau; một cặp chỉ cho một kết quả (toàn game và toàn lô); mỗi item ≥ 2 cách.
