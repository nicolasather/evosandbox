# Vẽ lại lô 040 — 5 item CHƯA ĐẠT
Cột: id | đạt/không đạt | lý do 2D | nhận xét 2.5D (data-z 0/4/8) | chi tiết đã thêm

ev_self_replicating_matrioshka_shell | đạt (sau vẽ lại) | ba vỏ tròn đồng tâm có ô cửa, lõi và cánh tay robot nhận ra là vỏ lồng nhau | tách được: vỏ ngoài z0, vỏ giữa z4, vỏ trong và lõi z8 | đường xích đạo, khung ô cửa, 4 cánh tay robot
ev_modular_matrioshka_shell | đạt (sau vẽ lại) | ba vỏ đồng tâm có ô cửa và vạch khớp panel ở ngoài | tách được: vỏ ngoài z0, vỏ giữa z4, vỏ trong và lõi z8 | đường xích đạo, khung ô cửa, 8 vạch khớp module
ev_biospheric_matrioshka_shell | đạt (sau vẽ lại) | ba vỏ đồng tâm có ô cửa và lá trong lõi | tách được: vỏ ngoài z0, vỏ giữa z4, vỏ trong và lõi z8 | đường xích đạo, khung ô cửa, 3 lá
ev_modular_alcubierre_ring | đạt (sau vẽ lại, tàu còn nhỏ) | vòng nghiêng có cuộn ở mặt trước, tàu hình thoi ở lỗ giữa và lưới bọc trường | tách được: thân vòng z0, cuộn và tàu z4, lưới trường z8 | 4 cuộn, tàu thân thuôn có cánh, lưới bọc trường, vạch module trên đỉnh
ev_biospheric_alcubierre_ring | đạt (sau vẽ lại, tàu còn nhỏ) | như bản modular: vòng, cuộn, tàu trong lỗ và lưới trường | tách được: thân vòng z0, cuộn và tàu z4, lưới trường z8 | 4 cuộn, tàu thân thuôn có cánh, lưới bọc trường, 2 lá ở đáy

Ghi chú:
- Chỉ đổi trường "svg" của 5 item trên trong out/out_lot_040.json; "rec" và 95 item còn lại không đổi (đã đối chiếu với bản backup work/l040/out_lot_040.before_redraw.json).
- Đã render rsvg-convert sang PNG 400x400 trong /tmp/l040 và xem bằng Read; qua 2 vòng sửa (thêm đường xích đạo cho vỏ, đổi hình thoi thành tàu thân thuôn).
- check_lot2.py out/out_lot_040.json lots/lot_040.json: lỗi: 0.
- Tàu trong vòng Alcubierre chỉ chiếm vùng nhỏ của hộp 100x100; nếu muốn rõ hơn cần thu nhỏ vòng hoặc vẽ tàu lớn hơn.

Tổng đạt: 5 (đều ghi "sau vẽ lại")
Tổng không đạt: 0
Số giây làm việc: không đặt thời lượng tối thiểu theo yêu cầu.
