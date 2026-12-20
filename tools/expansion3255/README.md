# Expansion 3.255 items (catalogue)

Chạy lại (đường dẫn truyền bằng tham số, không cố định):

    python3 tools/expansion3255/build.py --catalogue <đường-dẫn-catalogue.docx>

Đầu ra trong `data/expansion/`: `items_3255.json`, `art_3255.json`, `build_report.json`.

Quy tắc:
- Bỏ 52 dòng trùng tên với 2.998 item hiện có (48 tên duy nhất); bỏ 87 dòng trùng trong catalogue (giữ lần đầu).
- Recipe sinh từ item có sẵn, đánh dấu [Giả định], chưa kiểm chứng.
- Ngày: "Date not yet sourced". ds là mốc đầu thời kỳ (xấp xỉ).
- Hình: procedural, nét đơn, KHÔNG đạt chuẩn 2.998 item. Cần vẽ lại.
- Không sửa `data/db.json`, `data/art.json`, hay recipe gốc.
- Chưa nối vào `playDb`: item chưa chơi được cho tới khi có bước nối và Merge Engine V2.

## Item craft (20/12/2026)
`python3 tools/expansion3255/import_crafts.py .` nối item craft (lô 1–2387) vào game. Đầu ra: `data/expansion/merge/craft_nodes.json`, `data/expansion/craft_art.json`, `craft_import_report.json` (lý do từng item bị bỏ). `lib/expansion/index.ts` nạp thêm các file này. Kết quả: 2.186/2.387 item (4.009 cách chế). 201 item chưa nối: 1 trùng tên, còn lại nguyên liệu chưa có trong game (vd Beef, Noodle, Aircraft) hoặc phụ thuộc item catalogue chưa có công thức (vd quill_pen, Dragon). [Giả định] niên đại/era của item craft suy từ nguyên liệu.
