# Vẽ lại lô 050 — 81 item không đạt

Nguồn: review/review_lot_050.md (81 dòng "không đạt"). Chỉ đổi trường "svg" trong out/out_lot_050.json; "rec" không đổi (đã kiểm: 0 khác). 19 item "đạt" không đụng.
Bản sao trước khi sửa: l050/out_lot_050.before_redraw.json. Script: l050/redraw_l050.py.
Kiểm: `python3 check_lot2.py out/out_lot_050.json lots/lot_050.json` → lỗi: 0 (sau khi thêm nét cho ev_guild_patent_ledger và ev_guild_civic_voting_system).
Render: rsvg-convert → /tmp/l050/svg và /tmp/l050/*.png; contact sheet /tmp/l050/sheet81.png (xem bằng mắt).

## Cách vẽ
- Mỗi khái niệm có hình riêng (40 khái niệm): z0 = vật chính, z4 = chi tiết, z8 = nét phụ opacity 0.5.
- Hình không còn dùng khung sách mở chung.
- Tiền tố id (codex/guild/academic/public) thêm huy hiệu nhỏ góc trên-phải để phân biệt. Hệ quả: cùng khái niệm ở guild và academic có hình gần giống, chỉ khác huy hiệu.

## Kết quả
- Số item vẽ lại: 81.
- Đạt (nhận ra vật, khác item khác): 75.
- Còn lại: 6 — ba item neuro_cinema (codex/guild/academic) và ba item living_history_sim (codex/guild/academic). Lý do: neuro_cinema vẽ "não" trong khung phim, nhìn như đám mây; living_history_sim chỉ là đồng hồ cát, không thể hiện "lịch sử sống".
- Ghi chú: 31 cặp guild/academic cùng khái niệm chỉ khác huy hiệu, nên đánh giá "nhận ra" là đạt có điều kiện.
- Thời gian làm việc: khoảng 8.900 giây (tính từ start_redraw.txt, gồm cả thời gian chờ bị tạm dừng).
