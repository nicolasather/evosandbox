# Đánh giá lô 014 (100 item)

Cách đánh giá: render từng SVG thành PNG (rsvg-convert, hộp 100x100, nền trắng, nét đen) và xem contact sheet 5x5. Đánh giá "đạt" khi hình nhận ra đúng vật ở dạng nét. Lần rà đầu: 6 item không đạt (hình giống đèn/vòng tròn chung chung), đã vẽ lại và kiểm lại bằng check_lot2.py (lỗi: 0).

Tiêu chí 2.5D: mỗi hình dùng 3 lớp data-z (0 thân, 4 chi tiết, 8 nhô đỉnh). Lớp tách được chiều sâu ở mức nhẹ: chi tiết nổi trên thân, chưa có bóng hay khối đổ bóng. Ghi chú chung: đây là đánh giá tự xem hình 2D, chưa dựng 2.5D trong game nên không kiểm được hiệu ứng chiều sâu thật.

Cột: id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã thêm

## Nhóm Pneumatic (1–19)
- ev_pneumatic_microcontroller | đạt | chip có vỏ, chân hai bên, lõi giữa | tách 3 lớp nhẹ | không
- ev_pneumatic_gpu_accelerator | đạt | bo mạch dài, quạt tròn, khe nối | tách lớp nhẹ | không
- ev_pneumatic_nvme_drive | đạt | thân ổ dài, đầu nối, chip nhớ | tách lớp nhẹ | không
- ev_pneumatic_oled_panel | đạt | khung màn hình, lưới điểm ảnh, dải mềm | tách lớp nhẹ | không
- ev_pneumatic_battery_pack | đạt | vỏ bọc với 3 ô pin, hai cực | tách lớp nhẹ | không
- ev_pneumatic_solar_inverter | đạt | tấm pin lưới ô và hộp biến tần | tách lớp nhẹ | không
- ev_pneumatic_heat_pump | đạt (yếu) | hộp với quạt tròn và ống, chưa rõ là bơm nhiệt | tách lớp nhẹ | không
- ev_pneumatic_thermocouple | đạt | đầu dò dài, đầu đo tròn, hộp đầu ra | tách lớp nhẹ | không
- ev_pneumatic_piezoelectric_actuator | đạt | chồng lớp tinh thể, điện cực | tách lớp nhẹ | không
- ev_pneumatic_servo_motor | đạt | thân động cơ, trục, tay gạt | tách lớp nhẹ | không
- ev_pneumatic_stepper_driver | đạt | bo chip và động cơ tròn | tách lớp nhẹ | không
- ev_pneumatic_strain_gauge | đạt | thanh có lưới zigzag, hai đầu dây | tách lớp nhẹ | không
- ev_pneumatic_accelerometer | đạt | hộp với khối nặng và lò xo | tách lớp nhẹ | không
- ev_pneumatic_gyroscope | đạt | vòng cardan lồng nhau | tách lớp nhẹ | không
- ev_pneumatic_gps_receiver | đạt (sau sửa) | ban đầu giống đèn, không nhận ra GPS; sau sửa là máy thu cầm tay có ăng-ten và vệ tinh | tách lớp nhẹ | thêm máy thu, ăng-ten, vệ tinh, nét sóng
- ev_pneumatic_wi_fi_transceiver | đạt | hộp có hai ăng-ten và cung sóng | tách lớp nhẹ | không
- ev_pneumatic_rfid_tag | đạt (yếu) | thẻ có chip tròn và cung sóng | tách lớp nhẹ | không
- ev_pneumatic_euv_lithography_lens | đạt | thấu kính elip, vỏ hình chữ nhật, tia | tách lớp nhẹ | không
- ev_pneumatic_cleanroom_wafer | đạt (yếu) | đĩa tròn có lưới chia ô | tách lớp nhẹ | không

## Nhóm Hydraulic (20–59)
- ev_hydraulic_piston_valve | đạt | thân van, cổng hai bên, pít-tông | tách lớp nhẹ | không
- ev_hydraulic_dynamo | đạt | thân máy có cổ góp và ống dẫn | tách lớp nhẹ | không
- ev_hydraulic_alternator | đạt | vòng stato và rôto có trục | tách lớp nhẹ | không
- ev_hydraulic_transformer | đạt | lõi sắt và hai cuộn dây | tách lớp nhẹ | không
- ev_hydraulic_capacitor_bank | đạt | dãy tụ hình trụ có nắp | tách lớp nhẹ | không
- ev_hydraulic_oscilloscope | đạt | màn hình sóng sin và núm chỉnh | tách lớp nhẹ | không
- ev_hydraulic_spectrometer | đạt | lăng kính và tia phân tán | tách lớp nhẹ | không
- ev_hydraulic_centrifuge | đạt | rôto tròn với các ống | tách lớp nhẹ | không
- ev_hydraulic_autoclave | đạt | nồi kín, đồng hồ áp | tách lớp nhẹ | không
- ev_hydraulic_lathe | đạt | băng máy, mâm cặp, đầu ụ | tách lớp nhẹ | không
- ev_hydraulic_cnc_mill | đạt | cột, trục chính, bàn gia công | tách lớp nhẹ | không
- ev_hydraulic_hydraulic_press | đạt | khung chữ C và pít-tông | tách lớp nhẹ | không
- ev_hydraulic_gas_turbine | đạt | vỏ có cánh tuabin | tách lớp nhẹ | không
- ev_hydraulic_jet_nozzle | đạt | vòi phun loe | tách lớp nhẹ | không
- ev_hydraulic_turbocharger | đạt | ốc tuabin và vỏ xoắn | tách lớp nhẹ | không
- ev_hydraulic_fuel_injector | đạt | thân kim phun có đầu nhọn | tách lớp nhẹ | không
- ev_hydraulic_lidar_scanner | đạt (sau sửa) | ban đầu giống mái vòm và đèn; sau sửa là đầu quét quay có chùm tia | tách lớp nhẹ | thêm đầu quét, chùm tia, đế
- ev_hydraulic_radar_array | đạt | chảo ăng-ten và khung dàn | tách lớp nhẹ | không
- ev_hydraulic_sonar_transducer | đạt (yếu) | hộp có sóng, dễ bị nhầm với loa | tách lớp nhẹ | không
- ev_hydraulic_fiber_optic_cable | đạt | mặt cắt đồng tâm của sợi | tách lớp nhẹ | không
- ev_hydraulic_photodiode | đạt | vòm thấu kính trên vỏ có chân | tách lớp nhẹ | không
- ev_hydraulic_microcontroller | đạt | chip có chân và lõi | tách lớp nhẹ | không
- ev_hydraulic_gpu_accelerator | đạt | bo mạch với khối làm mát | tách lớp nhẹ | không
- ev_hydraulic_nvme_drive | đạt | thân ổ có chip và đầu nối | tách lớp nhẹ | không
- ev_hydraulic_oled_panel | đạt | khung màn hình, dải điểm | tách lớp nhẹ | không
- ev_hydraulic_battery_pack | đạt | ô pin hình trụ có nắp | tách lớp nhẹ | không
- ev_hydraulic_solar_inverter | đạt | mặt trời và hộp biến tần | tách lớp nhẹ | không
- ev_hydraulic_heat_pump | đạt | hộp bơm nhiệt có đường ống | tách lớp nhẹ | không
- ev_hydraulic_thermocouple | đạt | đầu dò xoắn và đầu đo | tách lớp nhẹ | không
- ev_hydraulic_piezoelectric_actuator | đạt | chồng đĩa và dây điện cực | tách lớp nhẹ | không
- ev_hydraulic_servo_motor | đạt | động cơ có tay gạt | tách lớp nhẹ | không
- ev_hydraulic_stepper_driver | đạt | bo mạch có cuộn dây và chip | tách lớp nhẹ | không
- ev_hydraulic_strain_gauge | đạt | thanh có lưới đo | tách lớp nhẹ | không
- ev_hydraulic_accelerometer | đạt (sau sửa) | ban đầu giống bia ngắm; sau sửa là hộp với khối treo trên lò xo | tách lớp nhẹ | vẽ lại khung, khối treo, lò xo, mũi tên trục
- ev_hydraulic_gyroscope | đạt | vòng cardan có trục | tách lớp nhẹ | không
- ev_hydraulic_gps_receiver | đạt | quả địa cầu có vòng quỹ đạo và ăng-ten | tách lớp nhẹ | không
- ev_hydraulic_wi_fi_transceiver | đạt | hộp router có ăng-ten và cung sóng | tách lớp nhẹ | không
- ev_hydraulic_rfid_tag | đạt (sau sửa) | ban đầu giống vòng và hộp; sau sửa là thẻ có cuộn ăng-ten xoắn và chip | tách lớp nhẹ | vẽ lại thẻ, cuộn ăng-ten, cung sóng
- ev_hydraulic_euv_lithography_lens | đạt | thân ống có các phiến thấu kính elip | tách lớp nhẹ | không
- ev_hydraulic_cleanroom_wafer | đạt | đĩa tròn trong khung có lưới chia ô | tách lớp nhẹ | không

## Nhóm Digital (60–100)
- ev_digital_piston_valve | đạt | thân van dọc, pít-tông và cổng | tách lớp nhẹ | không
- ev_digital_dynamo | đạt | stato tròn có rãnh và hai hộp | tách lớp nhẹ | không
- ev_digital_alternator | đạt | khung vuông có rôto và chổi | tách lớp nhẹ | không
- ev_digital_transformer | đạt | khung lõi và cuộn dây hai bên | tách lớp nhẹ | không
- ev_digital_capacitor_bank | đạt | sáu tụ hình trụ xếp thành hai dãy | tách lớp nhẹ | không
- ev_digital_oscilloscope | đạt | màn hình sóng, núm và chân đế | tách lớp nhẹ | không
- ev_digital_spectrometer | đạt | lăng kính tam giác và tia phân tán | tách lớp nhẹ | không
- ev_digital_centrifuge | đạt | rôto tròn có tay và ống | tách lớp nhẹ | không
- ev_digital_autoclave | đạt | nồi kín có nắp và đồng hồ | tách lớp nhẹ | không
- ev_digital_lathe | đạt | băng máy, đầu ụ và mâm cặp | tách lớp nhẹ | không
- ev_digital_cnc_mill | đạt | cột, trục chính và bàn | tách lớp nhẹ | không
- ev_digital_hydraulic_press | đạt | khung chữ C có bảng điều khiển | tách lớp nhẹ | không
- ev_digital_gas_turbine | đạt | vỏ hình thang với cánh | tách lớp nhẹ | không
- ev_digital_jet_nozzle | đạt | vòi loe và hộp cảm biến | tách lớp nhẹ | không
- ev_digital_turbocharger | đạt | ốc tuabin và vỏ có đầu chip | tách lớp nhẹ | không
- ev_digital_fuel_injector | đạt | thân kim phun có đầu nối và cuộn | tách lớp nhẹ | không
- ev_digital_lidar_scanner | đạt (sau sửa) | ban đầu giống mặt trời; sau sửa là thân quét dạng đĩa có chùm tia | tách lớp nhẹ | vẽ lại thân, chùm tia, đế
- ev_digital_radar_array | đạt | vòng đồng tâm có tia quét | tách lớp nhẹ | không
- ev_digital_sonar_transducer | đạt (yếu) | thân cảm biến có sóng, dễ nhầm với micro | tách lớp nhẹ | không
- ev_digital_fiber_optic_cable | đạt | cáp có đầu nối và các sợi | tách lớp nhẹ | không
- ev_digital_photodiode | đạt | vòm thấu kính trên chip có ô | tách lớp nhẹ | không
- ev_digital_microcontroller | đạt | chip DIP có khuyết và chân | tách lớp nhẹ | không
- ev_digital_gpu_accelerator | đạt | bo mạch với ống làm mát | tách lớp nhẹ | không
- ev_digital_nvme_drive | đạt | thanh dài có nhãn và chân tiếp xúc | tách lớp nhẹ | không
- ev_digital_oled_panel | đạt | màn hình có lưới điểm sáng | tách lớp nhẹ | không
- ev_digital_battery_pack | đạt | hai ô pin bo tròn và một khối giữa | tách lớp nhẹ | không
- ev_digital_solar_inverter | đạt | mặt trời và hộp biến tần | tách lớp nhẹ | không
- ev_digital_heat_pump | đạt | hộp có quạt và màn hình | tách lớp nhẹ | không
- ev_digital_thermocouple | đạt | đầu hiển thị và đầu dò | tách lớp nhẹ | không
- ev_digital_piezoelectric_actuator | đạt | dầm uốn có miếng áp điện | tách lớp nhẹ | không
- ev_digital_servo_motor | đạt | hộp động cơ có bảng mạch và tay gạt | tách lớp nhẹ | không
- ev_digital_stepper_driver | đạt | bo mạch chip có chân | tách lớp nhẹ | không
- ev_digital_strain_gauge | đạt | thanh có lưới zigzag và tai bắt | tách lớp nhẹ | không
- ev_digital_accelerometer | đạt (sau sửa) | ban đầu giống bia ngắm; sau sửa là chip MEMS có răng lược | tách lớp nhẹ | vẽ lại chip, răng lược, khối giữa
- ev_digital_gyroscope | đạt (yếu) | vòng đồng tâm và trục chéo | tách lớp nhẹ | không
- ev_digital_gps_receiver | đạt | quả cầu có lưới và vòng quỹ đạo | tách lớp nhẹ | không
- ev_digital_wi_fi_transceiver | đạt | router có ăng-ten và cung sóng | tách lớp nhẹ | không
- ev_digital_rfid_tag | đạt | thẻ có chip và cung sóng | tách lớp nhẹ | không
- ev_digital_euv_lithography_lens | đạt (yếu) | thấu kính elip có tia | tách lớp nhẹ | không
- ev_digital_cleanroom_wafer | đạt (yếu) | đĩa tròn có lưới chia ô | tách lớp nhẹ | không
- ev_solid_state_piston_valve | đạt | thân van có pít-tông và cổng hai bên | tách lớp nhẹ | không

## Tổng kết
- Tổng đạt: 100 (trong đó 6 item không đạt ở lần rà đầu, đã sửa và kiểm lại: ev_pneumatic_gps_receiver, ev_hydraulic_lidar_scanner, ev_hydraulic_accelerometer, ev_hydraulic_rfid_tag, ev_digital_lidar_scanner, ev_digital_accelerometer).
- Tổng không đạt còn lại: 0.
- Ghi chú mức yếu: 8 item ghi "đạt (yếu)" (pneumatic heat pump, pneumatic RFID, pneumatic cleanroom wafer, hydraulic sonar, digital sonar, digital gyroscope, digital EUV lens, digital cleanroom wafer). Hình nhận ra được nhưng nét chung, chưa thật rõ loại vật. Chưa sửa thêm vì mỗi hình đã có chi tiết đặc trưng.
- Mô hình 2.5D: chỉ tách lớp z 0/4/8, chưa có bóng hay khối. Không kiểm được chiều sâu thật vì chưa dựng trong game.
- Số giây làm việc: 706 giây (đo bằng date từ l014/start_l014.txt, tính đến lúc kiểm lần cuối).
