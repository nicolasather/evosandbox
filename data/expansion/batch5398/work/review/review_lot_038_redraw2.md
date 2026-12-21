# Vẽ lại lô 038 — lần 2 (8 item còn lại)

Cột: id | đạt/còn lại | lý do (nhận ra hình 2D chưa) | chi tiết đã vẽ lại

Nguồn: review/review_lot_038_redraw.md (8 item "còn lại"). Chỉ đổi trường svg trong out/out_lot_038.json; rec không đổi. Bản trước: l038/out_lot_038.before_redraw2.json (bản sao trong l038/ và /tmp/l038/).

ev_martian_bishop_ring | đạt (mức vừa) | khung mặt trời chữ nhật có đĩa mặt trời và tia nổi rõ; vẫn có vòng ngoài nên còn gần bánh xe | vòng 2 lớp, khung chữ nhật, đĩa + 8 tia, 2 cặp thanh nối trên/dưới, 2 thanh nối ngang, 4 chốt xoay, vạch nền sao Hỏa
ev_martian_stellar_engine | đạt | 4 tấm gương hình cung lớn bao quanh ngôi sao, có cần nối từ sao tới tấm; nhận ra đúng động cơ sao | ngôi sao 5 cánh, 4 tấm cung (mỗi tấm 2 cung + 2 cạnh), 4 cần nối, 4 chốt, vòng quỹ đạo, vạch nền sao Hỏa
ev_asteroid_docking_collar | đạt (mức vừa) | mặt bích có 8 lỗ bu lông, 4 chốt móc hướng tâm, hatch trung tâm có khoang và cổng; nhận ra một khớp nối cơ khí, nhưng vẫn là vòng đồng tâm | mặt bích 8 lỗ, vành trong, 4 chốt móc, 4 rãnh trong vành, vòng làm kín, hatch có cổng chữ nhật, vạch nền đá tiểu hành tinh
ev_asteroid_bishop_ring | đạt (mức vừa) | như bản martian (cùng hình) | như bản martian, nền đá tiểu hành tinh
ev_asteroid_stellar_engine | đạt | như bản martian (cùng hình) | như bản martian, nền đá tiểu hành tinh
ev_interstellar_docking_collar | đạt (mức vừa) | như bản asteroid (cùng hình), thêm chấm sao | như bản asteroid, nền sao
ev_interstellar_bishop_ring | đạt (mức vừa) | như bản martian (cùng hình), thêm chấm sao | như bản martian, thêm chấm sao
ev_interstellar_stellar_engine | đạt | như bản martian (cùng hình), thêm chấm sao | như bản martian, thêm chấm sao

Ghi chú: ba bản Bishop ring giống hệt nhau, ba bản Stellar Engine giống hệt nhau, hai bản Docking Collar giống hệt nhau (đúng như lô gốc: các bản chỉ khác nền). Nếu muốn mỗi bản khác hẳn nhau thì cần vẽ riêng từng bản — chưa làm vì yêu cầu là vẽ lại 8 item trong danh sách.

## Kết quả
- Số item vẽ lại: 8 (3 Bishop ring, 3 Stellar Engine, 2 Docking Collar)
- Đạt: 8 (trong đó 5 ở mức vừa: Bishop ring ×3, Docking Collar ×2; Stellar Engine ×3 đạt rõ)
- Không đạt: 0
- Lưu ý mức vừa: Bishop vẫn có vòng ngoài, Docking Collar vẫn có các vòng đồng tâm; nhận ra nhờ khung chữ nhật (Bishop) và chốt móc + hatch (Collar).
- Kiểm: python3 check_lot2.py out/out_lot_038.json lots/lot_038.json → lỗi: 0
- Đã xác minh: chỉ trường svg của 8 item thay đổi; rec và 92 item còn lại giữ nguyên.
- Đã render rsvg-convert và xem bằng ảnh (xem /tmp/l038/*.png).
- Thời gian làm việc: không đo (yêu cầu lần này không có thời lượng tối thiểu).
