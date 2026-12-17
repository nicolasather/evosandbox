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
