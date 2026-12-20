# Đánh giá lô 015 (100 item)

Cách đánh giá: render từng SVG bằng rsvg-convert (hộp 100x100, nền trắng) và xem contact sheet 10 item mỗi tờ; đánh giá trên hình đã render, không đánh giá chỉ bằng số liệu.
Tiêu chí 2.5D: z0 là thân, z4/z8/z12 là lớp chi tiết. Chiều sâu tách được ở mức nhẹ (chi tiết nổi trên thân); chưa có bóng hoặc khối tách lớp rõ.

Cột: id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã thêm

ev_solid_state_dynamo | đạt | Vỏ máy, stato tròn và rôto, cực nối; nhận ra máy điện | z0 vỏ/rôto, z4 cuộn, z8 đầu nối; tách lớp nhẹ | không (hình nhận ra ở mức máy điện chung)
ev_solid_state_alternator | đạt | Vỏ máy, rôto, trục và cụm đầu nối; gần giống dynamo | z0 vỏ, z4 cuộn, z8 đầu nối; tách lớp nhẹ | không
ev_solid_state_transformer | đạt | Lõi thép nhiều lớp và hai cuộn dây; nhận ra máy biến áp | z0 lõi/cuộn, z4 lá thép, z8 chân; tách nhẹ | không
ev_solid_state_capacitor_bank | đạt | Giá đỡ có các tụ hình trụ; nhận ra cụm tụ | z0 giá, z4 tụ, z8 chi tiết; tách nhẹ | không
ev_solid_state_oscilloscope | đạt | Màn hình có sóng và núm vặn; nhận ra máy hiện sóng | z0 khung/màn, z4 lưới và sóng, z12 núm; tách nhẹ | không
ev_solid_state_spectrometer | đạt | Lăng kính và khe thu sáng; nhận ra máy quang phổ | z0 lăng kính/detector, z4 tia, z8 khe; tách nhẹ | không
ev_solid_state_centrifuge | không đạt ban đầu → đạt sau sửa | Ban đầu là vòm cong, không giống rôto ly tâm | z0 vòm/trục yếu; chưa tách rôto | đã vẽ lại: rôto 4 nhánh, 4 giá ống, lớp đế; sau sửa đạt
ev_solid_state_autoclave | đạt | Bình kín hình trụ có nắp vòm và cửa; nhận ra nồi hấp | z0 thân/nắp, z4 khoang, z8 van; tách nhẹ | không
ev_solid_state_lathe | đạt | Băng máy, ụ trục và ụ động; nhận ra máy tiện | z0 băng/ụ, z4 trục/dao, z8 bàn; tách nhẹ | không
ev_solid_state_cnc_mill | đạt | Khung cổng, trục chính và bàn gia công; nhận ra máy phay CNC | z0 khung/trục, z4 bàn rãnh, z8 dao; tách nhẹ | không
ev_solid_state_hydraulic_press | đạt | Khung chữ C, xy-lanh và bàn ép; nhận ra máy ép thủy lực | z0 khung/xilanh, z4 bàn ép, z8 đồng hồ; tách nhẹ | không
ev_solid_state_gas_turbine | đạt | Thân elip, cánh rôto và buồng đốt; gần giống tua-bin khí | z0 vỏ/trục, z4 cánh, z8 dòng khí; tách nhẹ | không
ev_solid_state_jet_nozzle | đạt | Ống côn hội tụ rồi loe; nhận ra vòi phun | z0 thân ống, z4 vách, z8 đuôi; tách nhẹ | không
ev_solid_state_turbocharger | không đạt ban đầu → đạt sau sửa | Ban đầu là vòng tròn có nan, không giống bộ tăng áp | z0 hai vòng yếu, chưa rõ vỏ xoắn | đã vẽ lại: hai vỏ xoắn (tuabin và máy nén), trục và đường ống; sau sửa đạt
ev_solid_state_fuel_injector | đạt | Thân bơm nhỏ, cổ phun và cuộn điện; nhận ra kim phun nhiên liệu | z0 thân/vòi, z4 lò xo, z8 cuộn; tách nhẹ | không
ev_solid_state_lidar_scanner | đạt | Vòm bảo vệ, gương quét và chùm tia; nhận ra LiDAR | z0 vỏ/gương, z4 tia, z8 đế; tách nhẹ | không
ev_solid_state_radar_array | đạt | Lưới phần tử ăng-ten và khung; nhận ra mảng radar | z0 khung, z4 lưới phần tử, z8 cung sóng; tách nhẹ | không
ev_solid_state_sonar_transducer | đạt | Hộp đầu dò có mặt đĩa và cung sóng; nhận ra đầu dò sonar | z0 hộp/đĩa, z4 sóng, z8 tia; tách nhẹ | không
ev_solid_state_fiber_optic_cable | đạt | Đồng tâm lõi-vỏ-áo cùng sóng ánh sáng; nhận ra cáp quang (mức khái quát) | z0 vòng đồng tâm, z4 sóng, z8 ký hiệu; tách nhẹ | không
ev_solid_state_photodiode | đạt | Vỏ có thấu kính vòm và chân ra; nhận ra photodiode | z0 vỏ/vòm, z4 tia tới, z8 khối; tách nhẹ | không
ev_solid_state_microcontroller | đạt | Chip vuông có chân ở bốn cạnh; nhận ra vi điều khiển | z0 vỏ/chân, z4 khối lõi, z8 cung; tách nhẹ | không
ev_solid_state_gpu_accelerator | đạt | Bảng mạch dài có quạt và khe cắm; nhận ra card GPU | z0 bảng/quạt, z4 tản nhiệt, z8 chân cắm; tách nhẹ | không
ev_solid_state_nvme_drive | đạt | Thanh dài có các chip và đầu nối; nhận ra ổ NVMe | z0 thân thanh, z4 chip, z8 vạch; tách nhẹ | không
ev_solid_state_oled_panel | đạt | Màn hình có lưới điểm ảnh và cáp; nhận ra tấm OLED | z0 khung/màn, z4 lưới, z8 cáp; tách nhẹ | không
ev_solid_state_battery_pack | đạt | Ba ô pin hình trụ nối thanh đồng; nhận ra cụm pin | z0 vỏ/ô pin, z4 cực, z8 thanh nối; tách nhẹ | không
ev_solid_state_solar_inverter | đạt | Hộp biến tần có tấm pin và sóng sin; nhận ra biến tần năng lượng mặt trời | z0 hộp, z4 sóng/mặt trời, z8 tia; tách nhẹ | không
ev_solid_state_heat_pump | đạt | Vỏ có quạt và ống dẫn nhiệt; nhận ra bơm nhiệt (mức khái quát) | z0 vỏ/quạt, z4 ống/mũi tên, z8 sóng nhiệt; tách nhẹ | không
ev_solid_state_thermocouple | đạt | Que dò có đầu tiếp xúc và hai dây; nhận ra cặp nhiệt điện | z0 que dò, z4 ống, z8 mối nối; tách nhẹ | không
ev_solid_state_piezoelectric_actuator | đạt | Chồng lớp đĩa mỏng có mũi tên co giãn; nhận ra bộ truyền áp điện | z0 các lớp, z4 nhãn, z8 mũi tên; tách nhẹ | không
ev_solid_state_servo_motor | đạt | Vỏ trụ, trục và cần ra; nhận ra servo | z0 vỏ/trục, z4 rôto, z8 cáp; tách nhẹ | không
ev_solid_state_stepper_driver | đạt | Bảng mạch, chip và động cơ bước; nhận ra bộ điều khiển bước | z0 bảng/chip/động cơ, z4 nét dẫn, z8 chân; tách nhẹ | không
ev_solid_state_strain_gauge | đạt | Dải lá kim zig-zag trên thanh; nhận ra cảm biến biến dạng | z0 thanh/lá, z4 lưới, z8 dây; tách nhẹ | không
ev_solid_state_accelerometer | đạt | Khung vuông có khối khối lượng và lò xo; nhận ra gia tốc kế | z0 khung/khối, z4 lò xo, z8 trục; tách nhẹ | không
ev_solid_state_gyroscope | đạt | Vòng cardan đồng tâm và trục; nhận ra con quay hồi chuyển | z0 vòng/trục, z4 đường tâm, z8 cung; tách nhẹ | không
ev_solid_state_gps_receiver | đạt | Hộp thu có ăng-ten và cung tín hiệu; gần giống thiết bị GPS | z0 hộp/ăng-ten, z4 cung, z8 vệ tinh; tách nhẹ | không
ev_solid_state_wi_fi_transceiver | đạt | Hộp có hai ăng-ten và cung sóng; nhận ra thiết bị Wi-Fi | z0 hộp/ăng-ten, z4 vạch, z8 cung; tách nhẹ | không
ev_solid_state_rfid_tag | đạt | Vòng đồng tâm có cung sóng; gần giống thẻ RFID (mức khái quát) | z0 vòng, z4 cuộn, z8 sóng; tách nhẹ | không
ev_solid_state_euv_lithography_lens | đạt | Thấu kính hai mặt trong ống viền; nhận ra thấu kính EUV | z0 thấu kính/ống, z4 mặt, z8 tia; tách nhẹ | không
ev_solid_state_cleanroom_wafer | đạt | Đĩa tròn có cạnh phẳng và lưới ô; nhận ra lát bán dẫn | z0 đĩa, z4 lưới ô, z8 vòng; tách nhẹ | không
ev_brushless_piston_valve | đạt | Thân van có piston và lò xo; nhận ra van piston | z0 thân/nắp, z4 piston, z8 lò xo; tách nhẹ | không
ev_brushless_dynamo | không đạt ban đầu → đạt sau sửa | Ban đầu chỉ là các vòng tròn đồng tâm, không rõ là máy phát | z0 vòng yếu, chưa có cuộn | đã thêm 8 cuộn quanh stato, hộp đấu dây, bu-lông; sau sửa đạt
ev_brushless_alternator | đạt | Ròng rọc, vỏ và hộp đầu nối; nhận ra máy phát xoay chiều | z0 ròng rọc/vỏ, z4 cuộn, z8 đầu nối; tách nhẹ | không
ev_brushless_transformer | đạt | Vòng lõi có cuộn quấn; nhận ra biến áp vòng | z0 vòng lõi, z4 cuộn, z8 cung; tách nhẹ | không
ev_brushless_capacitor_bank | đạt | Giá nhiều hàng tụ hình tròn; nhận ra cụm tụ | z0 giá, z4 tụ, z8 chi tiết; tách nhẹ | không
ev_brushless_oscilloscope | đạt | Màn hình có sóng và núm; nhận ra máy hiện sóng | z0 khung/màn, z4 sóng, z12 núm; tách nhẹ | không
ev_brushless_spectrometer | đạt | Lăng kính và các vạch detector; nhận ra máy quang phổ | z0 lăng kính/detector, z4 tia, z8 đế; tách nhẹ | không
ev_brushless_centrifuge | đạt | Rôto có nhánh và ống mẫu; nhận ra máy ly tâm | z0 rôto/nhánh, z4 ống mẫu, z8 đế; tách nhẹ | không
ev_brushless_autoclave | đạt | Thân nằm ngang có hai đầu và tay nắm; nhận ra nồi hấp | z0 thân/nắp, z4 khoang, z8 đồng hồ; tách nhẹ | không
ev_brushless_lathe | đạt | Ụ đỡ, băng và dao; nhận ra máy tiện | z0 ụ/băng, z4 trục, z8 dao; tách nhẹ | không
ev_brushless_cnc_mill | đạt | Khung trụ, đầu trục và bàn; nhận ra máy phay | z0 trụ/đầu/bàn, z4 rãnh, z8 dao; tách nhẹ | không
ev_brushless_hydraulic_press | đạt | Khung ép, xy-lanh và bàn ép; nhận ra máy ép | z0 khung, z4 bàn, z8 đồng hồ; tách nhẹ | không
ev_brushless_gas_turbine | đạt | Thân côn và cánh rôto; gần giống tua-bin khí | z0 vỏ/trục, z4 cánh, z8 dòng; tách nhẹ | không
ev_brushless_jet_nozzle | đạt | Ống phun ba đoạn loe; nhận ra vòi phun phản lực | z0 các đoạn, z4 vách, z8 đuôi; tách nhẹ | không
ev_brushless_turbocharger | không đạt ban đầu → đạt sau sửa | Ban đầu là bánh xe ba nan, không giống bộ tăng áp | z0 bánh xe chung chung | đã vẽ lại: hai vỏ xoắn, trục và đường ống; sau sửa đạt
ev_brushless_fuel_injector | đạt | Thân và vòi phun có đầu kim; nhận ra kim phun nhiên liệu | z0 thân/vòi, z4 lò xo, z8 cuộn; tách nhẹ | không
ev_brushless_lidar_scanner | đạt | Vòm có gương quét và chùm tia; nhận ra LiDAR | z0 vỏ/gương, z4 tia, z8 đế; tách nhẹ | không
ev_brushless_radar_array | đạt | Lưới phần tử và khung; nhận ra mảng radar | z0 khung, z4 lưới, z8 cung; tách nhẹ | không
ev_brushless_sonar_transducer | đạt | Hộp đầu dò có mặt và cung sóng; nhận ra sonar | z0 hộp/đĩa, z4 cung sóng, z8 tia; tách nhẹ | không
ev_brushless_fiber_optic_cable | đạt | Đồng tâm và sóng ánh sáng; nhận ra cáp quang (mức khái quát) | z0 vòng đồng tâm, z4 sóng, z8 tia; tách nhẹ | không
ev_brushless_photodiode | đạt | Vỏ có vòm và chân ra; nhận ra photodiode | z0 vỏ/vòm, z4 tia, z8 khối; tách nhẹ | không
ev_brushless_microcontroller | đạt | Chip vuông có chân ở bốn cạnh; nhận ra vi điều khiển | z0 vỏ/chân, z4 lõi, z8 cung; tách nhẹ | không
ev_brushless_gpu_accelerator | đạt | Bảng mạch dài có quạt và khe cắm; nhận ra GPU | z0 bảng/quạt, z4 tản nhiệt, z8 chân; tách nhẹ | không
ev_brushless_nvme_drive | đạt | Thanh dài có các chip; nhận ra ổ NVMe | z0 thanh, z4 chip, z8 vạch; tách nhẹ | không
ev_brushless_oled_panel | đạt | Màn hình có lưới và cáp; nhận ra tấm OLED | z0 khung/màn, z4 lưới, z8 cáp; tách nhẹ | không
ev_brushless_battery_pack | đạt | Ba ô pin hình trụ nối thanh; nhận ra cụm pin | z0 vỏ/ô, z4 cực, z8 thanh; tách nhẹ | không
ev_brushless_solar_inverter | đạt | Hộp biến tần có sóng và tấm pin; nhận ra biến tần | z0 hộp, z4 sóng, z8 tia; tách nhẹ | không
ev_brushless_heat_pump | đạt | Vỏ có quạt và ống dẫn; nhận ra bơm nhiệt (mức khái quát) | z0 vỏ/quạt, z4 ống, z8 sóng; tách nhẹ | không
ev_brushless_thermocouple | đạt | Que dò có đầu tiếp xúc; nhận ra cặp nhiệt điện | z0 que dò, z4 ống, z8 mối nối; tách nhẹ | không
ev_brushless_piezoelectric_actuator | đạt | Chồng lớp đĩa mỏng; nhận ra bộ truyền áp điện | z0 các lớp, z4 nhãn, z8 mũi tên; tách nhẹ | không
ev_brushless_servo_motor | đạt | Vỏ trụ, trục và cần ra; nhận ra servo | z0 vỏ/trục, z4 rôto, z8 cáp; tách nhẹ | không
ev_brushless_stepper_driver | đạt | Bảng mạch, chip và động cơ; nhận ra bộ điều khiển động cơ bước | z0 bảng/động cơ, z4 nét, z8 chân; tách nhẹ | không
ev_brushless_strain_gauge | đạt | Lá kim zig-zag trên thanh; nhận ra cảm biến biến dạng | z0 thanh, z4 lưới, z8 dây; tách nhẹ | không
ev_brushless_accelerometer | đạt | Khung và khối khối lượng có lò xo; nhận ra gia tốc kế | z0 khung/khối, z4 lò xo, z8 trục; tách nhẹ | không
ev_brushless_gyroscope | đạt | Vòng cardan đồng tâm; nhận ra con quay hồi chuyển | z0 vòng/trục, z4 đường tâm, z8 cung; tách nhẹ | không
ev_brushless_gps_receiver | đạt | Hộp có ăng-ten và cung tín hiệu; gần giống thiết bị GPS | z0 hộp/ăng-ten, z4 cung, z8 vệ tinh; tách nhẹ | không
ev_brushless_wi_fi_transceiver | đạt | Hộp có ăng-ten và cung sóng; nhận ra Wi-Fi | z0 hộp/ăng-ten, z4 vạch, z8 cung; tách nhẹ | không
ev_brushless_rfid_tag | đạt | Vòng đồng tâm có cung sóng; gần giống thẻ RFID (mức khái quát) | z0 vòng, z4 cuộn, z8 sóng; tách nhẹ | không
ev_brushless_euv_lithography_lens | đạt | Thấu kính hai mặt trong ống; nhận ra thấu kính EUV | z0 thấu kính/ống, z4 mặt, z8 tia; tách nhẹ | không
ev_brushless_cleanroom_wafer | đạt | Đĩa tròn có cạnh phẳng và lưới ô; nhận ra lát bán dẫn | z0 đĩa, z4 lưới, z8 hộp; tách nhẹ | không
ev_laser_piston_valve | đạt | Thân van có piston và lò xo; nhận ra van piston | z0 thân/nắp, z4 piston, z8 lò xo; tách nhẹ | không
ev_laser_dynamo | không đạt ban đầu → đạt sau sửa | Ban đầu chỉ là vòng tròn đồng tâm, không rõ là máy phát | z0 vòng yếu, chưa có cuộn | đã thêm 5 cuộn quanh stato, hộp đấu dây, chùm tia; sau sửa đạt
ev_laser_alternator | đạt | Ròng rọc, vỏ và đầu nối; nhận ra máy phát | z0 ròng rọc/vỏ, z4 cuộn, z8 đầu nối; tách nhẹ | không
ev_laser_transformer | đạt | Lõi chữ nhật có cuộn; nhận ra biến áp | z0 lõi, z4 lá, z8 cuộn; tách nhẹ | không
ev_laser_capacitor_bank | đạt | Giá nhiều hàng có tụ; nhận ra cụm tụ | z0 giá, z4 tụ, z8 chi tiết; tách nhẹ | không
ev_laser_oscilloscope | đạt | Màn hình có sóng và núm; nhận ra máy hiện sóng | z0 khung/màn, z4 sóng, z8 đầu dò; tách nhẹ | không
ev_laser_spectrometer | đạt | Lăng kính và các vạch detector; nhận ra máy quang phổ | z0 lăng kính/detector, z4 tia, z8 đế; tách nhẹ | không
ev_laser_centrifuge | đạt | Rôto có nhánh và ống mẫu; nhận ra máy ly tâm | z0 rôto/nhánh, z4 ống, z8 đế; tách nhẹ | không
ev_laser_autoclave | đạt | Thân nằm ngang có đầu và cửa; nhận ra nồi hấp | z0 thân, z4 khoang, z8 đồng hồ; tách nhẹ | không
ev_laser_lathe | đạt | Ụ, băng và dao; nhận ra máy tiện | z0 ụ/băng, z4 trục, z8 dao; tách nhẹ | không
ev_laser_cnc_mill | đạt | Khung trụ, đầu trục và bàn; nhận ra máy phay | z0 trụ/đầu/bàn, z4 rãnh, z8 dao; tách nhẹ | không
ev_laser_hydraulic_press | đạt | Khung ép và xy-lanh; nhận ra máy ép thủy lực | z0 khung/xilanh, z4 bàn, z8 đồng hồ; tách nhẹ | không
ev_laser_gas_turbine | đạt | Thân côn và cánh rôto; gần giống tua-bin khí | z0 vỏ/trục, z4 cánh, z8 dòng; tách nhẹ | không
ev_laser_jet_nozzle | đạt | Ống phun ba đoạn loe; nhận ra vòi phun | z0 các đoạn, z4 vách, z8 đuôi; tách nhẹ | không
ev_laser_turbocharger | không đạt ban đầu → đạt sau sửa | Ban đầu là bánh xe chung chung, không giống bộ tăng áp | z0 bánh xe yếu | đã vẽ lại: hai vỏ xoắn, trục, đường ống và tia laser; sau sửa đạt
ev_laser_fuel_injector | đạt | Thân và vòi phun có đầu kim; nhận ra kim phun | z0 thân/vòi, z4 lò xo, z8 tia; tách nhẹ | không
ev_laser_lidar_scanner | đạt | Vòm có gương quét và chùm tia; nhận ra LiDAR | z0 vỏ/gương, z4 tia, z8 đế; tách nhẹ | không
ev_laser_radar_array | đạt | Lưới phần tử và khung; nhận ra mảng radar | z0 khung, z4 lưới, z8 cung; tách nhẹ | không
ev_laser_sonar_transducer | đạt | Hộp đầu dò có đĩa và cung sóng; nhận ra sonar | z0 hộp/đĩa, z4 cung, z8 tia; tách nhẹ | không
ev_laser_fiber_optic_cable | đạt | Đồng tâm và sóng ánh sáng; nhận ra cáp quang (mức khái quát) | z0 vòng đồng tâm, z4 sóng, z8 tia; tách nhẹ | không
ev_laser_photodiode | đạt | Vỏ có vòm và chân ra; nhận ra photodiode | z0 vỏ/vòm, z4 tia, z8 khối; tách nhẹ | không

Tổng đạt (sau sửa): 100
Không đạt ban đầu: 6 (ev_solid_state_centrifuge, ev_solid_state_turbocharger, ev_brushless_dynamo, ev_brushless_turbocharger, ev_laser_dynamo, ev_laser_turbocharger); đã vẽ lại và kiểm lại bằng check_lot2.py.
Số giây làm việc: 657
