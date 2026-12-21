# Review vẽ lại lô 039 — 8 item chưa đạt

Phạm vi: chỉ trường "svg" của 8 item trong out/out_lot_039.json. "rec" không đổi. Không đụng lô khác, check_lot2.py, git.
Cách kiểm: render rsvg-convert sang PNG (/tmp/l039), xem bằng mắt, sửa đến khi nhận ra vật. Kết quả cuối được render lại từ chính file out_lot_039.json.

id | đạt/không đạt sau vẽ lại | lý do 2D | nhận xét 2.5D | chi tiết đã vẽ
---|---|---|---|---
ev_relativistic_solar_shade | đạt | khung nghiêng, 3 tấm, giàn đỡ và mặt trời có tia: nhận ra tấm chắn nắng | z0 khung và tấm, z4 giàn và chân, z8 bản lề và dây căng, z12 mặt trời | vẽ lại toàn bộ: khung nghiêng, tấm, mặt trời
ev_relativistic_bishop_ring | đạt (mức vừa) | vòng habitat, trục hub, nan và khung gương phía trên: nhận ra vòng Bishop có khung mặt trời | z0 vòng và khung gương, z4 hub và trục, z8 mô-đun trên vòng, z12 đường đỡ | thêm khung gương có nan chéo, trục đôi, mô-đun trên vòng
ev_autonomous_warp_field_coil | đạt | chuỗi 5 vòng dây solenoid, vỏ, hai drone có cáp và đường trường cong: nhận ra cuộn warp | z0 vỏ và hai đầu, z4 các vòng dây, z8 drone và cáp, z12 đường trường | vẽ lại: vòng dây, drone, đường trường
ev_autonomous_bishop_ring | đạt (mức vừa) | giống vòng Bishop có khung mặt trời, thêm cánh tay robot ở vòng và đường ray: nhận ra bản tự hành | z0 vòng và khung, z4 hub và trục, z8 mô-đun và cánh tay robot, z12 đường ray | cánh tay robot nhỏ, cần nhìn kỹ ở kích thước thường
ev_autonomous_wormhole_stabilizer | đạt | hai cổng vòm có lớp trong, cổ họng nối, nút trung tâm, tay máy gắn đế: nhận ra nút wormhole có cổng | z0 cổng, z4 cổ họng và nút, z8 tay máy và thanh đỡ, z12 cột nối | cổng vòm thay cho vòng tròn cũ
ev_self_replicating_solar_shade | đạt | khung nghiêng với 6 ô tấm, hai khối bản sao ở đáy có mũi tên: nhận ra tấm chắn tự nhân bản | z0 khung và tấm, z4 chân và đường nối, z8 bản sao và mũi tên, z12 mặt trời | vẽ lại: thêm bản sao và mũi tên
ev_self_replicating_gravity_ring | đạt (mức vừa) | vòng, bốn nan chính, trục và bốn ghế quay trên vòng: nhận ra vòng trọng lực có ghế | z0 vòng và trục, z4 nan, z8 ghế quay và cung quay, z12 bản sao nhỏ | ghế quay nhỏ, cần nhìn kỹ
ev_self_replicating_docking_collar | đạt (mức vừa) | mặt bích đồng tâm, bốn chốt, lỗ bulông và côn ở giữa: nhận ra cổ nối docking có chốt | z0 mặt bích, z4 chốt, z8 lỗ bulông và côn, z12 bản sao nhỏ | vẽ lại: chốt, lỗ bulông, côn

Tổng đạt: 8 (trong đó 4 đạt mức vừa: ev_relativistic_bishop_ring, ev_autonomous_bishop_ring, ev_self_replicating_gravity_ring, ev_self_replicating_docking_collar)
Tổng không đạt: 0

Kiểm tra máy:
- check_lot2.py out/out_lot_039.json lots/lot_039.json → lỗi: 0
- So với bản gốc (/tmp/l039/out_lot_039.orig.json): đúng 8 item đổi, mọi trường khác (kể cả "rec") giữ nguyên.
- Cả 8 svg render không lỗi bằng rsvg-convert, mỗi item có data-z 0, 4, 8 (và 12 ở một số item).

Ghi chú:
- Bản vẽ dùng nét currentColor, không màu, không chữ, toạ độ trong 0–100 (một số tia ở y=-1 và mặt trời ở góc, sai số dưới 2 đơn vị cho phép).
- Hai vòng Bishop và ghế quay còn đơn giản; nếu cần rõ hơn thì vẽ thêm khung chi tiết.
- Số giây làm việc: đo từ /tmp/l039/start.txt (không có yêu cầu thời lượng tối thiểu).
