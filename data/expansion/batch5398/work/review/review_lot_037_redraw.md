# Vẽ lại lô 037 — 8 item trước đó "không đạt"

Cột: id | đạt/không đạt sau vẽ lại | lý do 2D | nhận xét 2.5D (data-z) | chi tiết đã thêm

ev_orbital_atmosphere_processor | đạt | tháp cột trụ có đỉnh elip, ống khí vào/ra, dòng khí, pin mặt trời bên hông | z0 cột và đế, z4 ống và bọt khí, z8 mũi tên và cánh pin, z12 nền | cột có khay lọc, ống vào/ra, cánh pin
ev_lunar_atmosphere_processor | đạt | tháp cột trụ có ống khí, đặt trên nền bụi có miệng hố | z0 cột, z4 ống, z8 chân đế và hố, z12 nền | chân đế, hố miệng, đá nhỏ
ev_martian_atmosphere_processor | đạt | tháp cột trụ có cần gió (cánh chong chóng) và đụn cát | z0 cột, z4 ống và cần gió, z8 gió, z12 đụn cát | cần gió, đụn cát, đường gió
ev_orbital_black_hole_battery | đạt (mức sơ đồ) | vỏ pin chữ nhật có cực + và −, đầu cực, dây dẫn nối tới hố đen có đĩa bồi tụ | z0 pin và hố, z4 dấu cực và dây, z8 quầng hố và tia sét, z12 giá đỡ | dấu cực, dây dẫn, tia sét, quầng
ev_lunar_black_hole_battery | đạt (mức sơ đồ) | pin đặt trên nền có miệng hố, hố đen phía trên nối bằng dây | z0 pin và hố, z4 dây và dấu cực, z8 quầng và hố, z12 đá | nền, miệng hố, dây dẫn
ev_orbital_biosignature_sniffer | đạt | thân cảm biến có thấu kính và đầu dò nhọn, bên cạnh là chuỗi xoắn kép (DNA) | z0 thân và đầu dò, z4 thấu kính và vạch cầm, z8 chuỗi xoắn, z12 quỹ đạo | chuỗi xoắn kép, quỹ đạo
ev_lunar_biosignature_sniffer | đạt | cảm biến cắm đầu dò xuống nền bụi, cạnh là chuỗi xoắn kép | z0 thân, đầu dò và nền, z4 thấu kính, z8 chuỗi xoắn và hố, z12 đá | đầu dò chạm nền, hố, chuỗi xoắn
ev_lunar_quantum_comm_array | đạt | đĩa parabol có cần phát xạ, giá ba chân trên nền, vòng sóng rối phía trên | z0 đĩa và giá, z4 vành và nan đĩa, z8 sóng rối, z12 nền và hố | vành trong, nan đĩa, sóng rối, hố

Lưu ý: tất cả là hình đường nét mức sơ đồ (D18). Hai item hố đen/pin vẫn đơn giản; chi tiết vật lý thật chưa thể hiện.

Tổng đạt: 8. Tổng không đạt: 0.
Kiểm: `python3 check_lot2.py out/out_lot_037.json lots/lot_037.json` → lỗi: 0 (sau khi thêm chi tiết cho hố đen/pin orbital).
Render: /tmp/l037/sheet.png (xem bằng Read). Backup trước khi sửa: /tmp/l037/out_lot_037.backup.json.
Chỉ đổi trường "svg" của 8 item; "rec" và 84 item còn lại không đổi.
