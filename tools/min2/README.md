# tools/min2: thêm cách chế cho item có < 2 cách

1. `npx tsx --tsconfig tsconfig.json tools/min2/dump.ts <play.json>`: ghi trạng thái playDb ra JSON.
2. Soạn file dòng `Item|A+B|C+D` (tên chính xác trong game).
3. `python3 tools/min2/resolve.py <play.json> <batch.txt> [--write]`: kiểm tên, cặp chưa dùng, không vòng; `--write` ghi vào `data/crew/routes.min2.json`.
4. Chạy lại bước 1 sau khi ghi. Nghĩa công thức [Giả định], phải tự đọc từng dòng trước khi `--write`.

Hạn chế đã biết (20/12/2026): game thiếu nhiều danh từ nền (Water, Egg, Rice, Bread, Potato, Chair, Hydrogen, Blood...), nên khoảng 1.092 item còn 0 cách chưa thể có công thức có nghĩa. Cần nối các item nền (hàng "Item mới" trong candidates/new_items_craft.csv) vào game trước.
