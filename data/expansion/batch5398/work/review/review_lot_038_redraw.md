# Review vẽ lại lô 038 — 21 item "không đạt"

Cột: id | đạt/còn lại | lý do (nhận ra hình 2D chưa) | chi tiết đã vẽ lại

Nguồn: review/review_lot_038.md. Chỉ đổi trường svg trong out/out_lot_038.json (rec giữ nguyên). Bản trước đó: l038/out_lot_038.before_redraw.json.

ev_martian_bishop_ring | còn lại | vẫn giống bánh xe: vòng, hub, nan, chưa thấy khung mặt trời rõ | vòng 2 lớp, hub, 4 nan, khung hub, 8 bulông, vòng giữa, vạch nền sao Hỏa
ev_martian_matrioshka_shell | đạt | nhận ra các vỏ đồng tâm có cửa sổ | 3 vỏ, cửa sổ ở từng vỏ, kinh/vĩ tuyến, lõi sao, nền sao Hỏa
ev_martian_stellar_engine | còn lại | ring quanh sao nhưng tấm thu nhỏ, vẫn gần sơ đồ | vòng, sao, tia, 8 tấm thu, vòng quỹ đạo phụ, nền sao Hỏa
ev_martian_shkadov_thruster | đạt | nhận ra gương cung bên trái, sao, tia phản xạ và tia phụt | gương 2 lớp, thanh đỡ, tia phản xạ, tia phụt, nền sao Hỏa
ev_martian_wormhole_stabilizer | đạt | nhận ra họng hai miệng có vòng cuộn và cuộn hai bên | 2 miệng elip, thành họng, 2 vòng cuộn, cuộn xoắn hai bên, 4 nút, nền sao Hỏa
ev_asteroid_docking_collar | còn lại | vẫn là vòng có kẹp, chưa đủ khác vòng chung | vành ngoài và trong, nón giữa, 6 kẹp chốt, 6 chốt, đá tiểu hành tinh
ev_asteroid_warp_field_coil | đạt | nhận ra thân elip có các vòng cuộn và nút cuộn hai đầu | thân, lõi, 5 vòng cuộn, 2 nút, đường trường, đá tiểu hành tinh
ev_asteroid_alcubierre_ring | đạt | nhận ra bong bóng dẹt có vòng và con tàu, có vệt chuyển động | bong bóng, vòng, tàu, 6 vệt chuyển động và sóng, đá tiểu hành tinh
ev_asteroid_bishop_ring | còn lại | như bản martian, vẫn giống bánh xe | như bản martian, nền đá tiểu hành tinh
ev_asteroid_matrioshka_shell | đạt | nhận ra các vỏ đồng tâm có cửa sổ | 3 vỏ, cửa sổ, kinh/vĩ tuyến, lõi sao, đá tiểu hành tinh
ev_asteroid_stellar_engine | còn lại | như bản martian, vẫn gần sơ đồ | như bản martian, đá tiểu hành tinh
ev_asteroid_shkadov_thruster | đạt | nhận ra gương cung và sao phụt tia | như bản martian, đá tiểu hành tinh
ev_asteroid_wormhole_stabilizer | đạt | nhận ra họng có cuộn | như bản martian, đá tiểu hành tinh
ev_interstellar_docking_collar | còn lại | vẫn là vòng nối chung | như bản asteroid, thêm 6 chấm sao
ev_interstellar_warp_field_coil | đạt | nhận ra thân có cuộn và nút hai đầu | như bản asteroid, thêm chấm sao
ev_interstellar_alcubierre_ring | đạt | nhận ra bong bóng và vòng, có tàu | như bản asteroid, thêm chấm sao
ev_interstellar_bishop_ring | còn lại | như bản martian, vẫn giống bánh xe | như bản martian, thêm chấm sao
ev_interstellar_matrioshka_shell | đạt | nhận ra các vỏ đồng tâm có cửa sổ | 3 vỏ, cửa sổ, kinh/vĩ tuyến, lõi sao, thêm chấm sao
ev_interstellar_stellar_engine | còn lại | như bản martian, vẫn gần sơ đồ | như bản martian, thêm chấm sao
ev_interstellar_shkadov_thruster | đạt | nhận ra gương cung và sao phụt tia | như bản martian, thêm chấm sao
ev_interstellar_wormhole_stabilizer | đạt | nhận ra họng có cuộn | như bản martian, thêm chấm sao

## Kết quả
- Số item vẽ lại: 21
- Đạt (nhận ra được): 13
- Còn lại (chưa đạt): 8 — bánh xe Bishop (3), động cơ sao Stellar Engine (3), vòng nối Docking Collar (2). Lý do: hình vẫn giống bánh xe hoặc vòng sơ đồ; cần thêm nét đặc trưng (ví dụ khung mặt trời rõ hơn, tấm thu lớn hơn, kẹp chốt có móc).
- Kiểm: check_lot2.py out/out_lot_038.json lots/lot_038.json → lỗi: 0
- Ảnh xem lại: /tmp/l038/sheet_final.png (21 hình, thứ tự theo review, 7 cột)
- Số giây làm việc: khoảng 131 giây (không có thời lượng tối thiểu theo yêu cầu)
