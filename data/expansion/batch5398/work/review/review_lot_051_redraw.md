# Vẽ lại vòng 2 — lô 051 (item "không đạt")

Phạm vi: 68 item "không đạt" trong review/review_lot_051.md. Chỉ đổi trường "svg" trong out/out_lot_051.json; "rec" giữ nguyên (đã kiểm: 0 cặp thay đổi); không đụng lô khác.
Kiểm tự động: `python3 check_lot2.py out/out_lot_051.json lots/lot_051.json` → **lỗi: 0**. Mỗi hình có data-z 0/4/8, ≥8 nét, độ dài 672–1312 ký tự, chỉ currentColor.
Kiểm thị giác: render rsvg-convert, xem ảnh lưới (`/tmp/l051/sheet_1..3.png`). Đây là đánh giá của tôi bằng mắt, không phải kiểm tra của người dùng.

## Cách vẽ lại
- Mỗi vật (khoảng 38 vật) có một hình gốc riêng: cuộn giấy, phòng trưng bày, bảng + bàn, cân thương mại, bản đồ gấp, đền cột kiểu Hy Lạp, máy ảnh quay phim, bộ não + cuộn phim, bảng liệt kê kệ sách, mỏ neo, bóng đèn + sổ, tủ hồ sơ + mặt nạ, bình amphora, mẫu thực vật ép, thước đo nhiệt độ + mây, hòm phiếu, huy chương, ổ khóa mở, két sắt, thành phố ba chiều, nhà cổ, quả cầu, vòng đá Stonehenge, radio…
- Broadcast: hình gốc thu nhỏ còn 78% + dấu phát sóng (cung sóng + ăng-ten).
- Interactive: hình gốc thu nhỏ còn 78% + con trỏ.
- Public: hình gốc đầy đủ.

## Kết quả
- **Đạt (nhận ra vật theo tên): 63 item.**
- **Còn yếu: 5 item** (vật vẫn đọc được nhưng chi tiết nhận dạng chưa đủ rõ):
  - ev_broadcast_geological_survey: lớp địa tầng rõ, búa địa chất còn khó nhận.
  - ev_broadcast_open_source_license: ổ khóa rõ, ngoặc mã <> ở hai bên còn mờ.
  - ev_broadcast_creative_commons_vault: két sắt rõ, biểu tượng CC vẽ bằng hai cung, còn trừu tượng.
  - ev_public_supply_chain_twin và ev_broadcast_supply_chain_twin: container xếp chồng và bản "bóng" mờ, nhưng vẫn khá chung.

## Ghi chú (cần người dùng biết)
1. Biến thể Broadcast và Interactive dùng cùng hình gốc với Public (chỉ thu nhỏ và thêm dấu). Vật nhận ra được, nhưng ba biến thể của cùng một khái niệm trông gần giống nhau. Nếu cần khác biệt rõ hơn, phải vẽ riêng từng biến thể.
2. Lỗi checker 0 chỉ xác nhận cấu trúc và ngưỡng kỹ thuật, không xác nhận chất lượng hình.
3. Các hình chưa được đưa qua người dùng duyệt. Đánh giá "đạt" là của tôi, dựa trên ảnh render.

Tổng: đạt 63 · còn yếu 5 · tổng 68.
