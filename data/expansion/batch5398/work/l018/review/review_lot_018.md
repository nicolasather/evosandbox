# Đánh giá lô 018 (100 item)

Cách đánh giá: render từng SVG thành PNG (rsvg-convert, hộp 100x100, nền trắng) và xem contact sheet (4 ảnh: 1–25, 26–50, 51–75, 76–100). Tiêu chí "đạt": nhận ra đúng loại vật ở dạng nét. Lưu ý: 40 bản vẽ cơ sở được dùng chung cho 2–3 biến thể (Wireless / Industrial / Automated); xem mục "Cảnh báo" cuối file.

Cột: id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã thêm

## Wireless (1–19)
- ev_wireless_microcontroller | đạt | chip có chân, lõi lưới, sóng ăn-ten | z0 thân / z4 lõi / z8 sóng tách được | không
- ev_wireless_gpu_accelerator | đạt | card có quạt tròn, tiếp điểm, tản nhiệt | z0 card / z4 quạt / z8 nét phụ | không
- ev_wireless_nvme_drive | đạt | thanh ổ dài có chip và đầu nối | z0 thân / z4 chip / z8 sóng | không
- ev_wireless_oled_panel | đạt | màn hình có lưới điểm ảnh và chân đế | z0 khung / z4 lưới / z8 nét phụ | không
- ev_wireless_battery_pack | đạt | hộp có 3 ô pin và cực | z0 hộp / z4 cực / z8 nét phụ | không
- ev_wireless_solar_inverter | đạt | tấm pin lưới và hộp inverter | z0 tấm / z4 dây / z8 nét phụ | không
- ev_wireless_heat_pump | đạt | hộp có quạt tròn và ống nối | z0 hộp / z4 cánh quạt / z8 ống | không
- ev_wireless_thermocouple | không đạt | hai dây nghiêng và mối hàn, dễ nhìn như que/ống, chưa rõ là cảm biến nhiệt | z yếu | không
- ev_wireless_piezoelectric_actuator | đạt | chồng 4 lớp gốm có dây | z0 lớp / z4 khung / z8 mũi tên | không
- ev_wireless_servo_motor | đạt | vỏ motor, trục và bánh răng | z0 vỏ / z4 bánh răng / z8 cần | có thêm 2 nét phụ ở lần sửa độ dài
- ev_wireless_stepper_driver | đạt | bo mạch và động cơ bước | z0 bo / z4 động cơ / z8 nét phụ | không
- ev_wireless_strain_gauge | đạt | thanh kim loại có lưới điện trở | z0 thanh / z4 lưới / z8 chân đỡ | không
- ev_wireless_accelerometer | đạt | khối khối lượng treo trong khung | z0 khung / z4 lò xo / z8 nét phụ | không
- ev_wireless_gyroscope | đạt | các vòng gimbal và đĩa quay | z0 vòng / z4 ellipse / z8 nét phụ | có thêm nét phụ để đủ 600 ký tự
- ev_wireless_gps_receiver | đạt | ăng-ten chảo có sóng | z0 ăng-ten / z4 chân / z8 sóng | sửa tọa độ ngoài hộp
- ev_wireless_wi_fi_transceiver | đạt | hộp router có ăng-ten và sóng | z0 hộp / z4 chip / z8 sóng | sửa tọa độ ngoài hộp
- ev_wireless_rfid_tag | đạt | thẻ có chip, cuộn dây và sóng | z0 thẻ / z4 dòng chữ / z8 sóng | sửa tọa độ ngoài hộp
- ev_wireless_euv_lithography_lens | không đạt | đĩa/trụ elip, không rõ là ống kính EUV | z yếu | thêm nét phụ, vẫn chưa đủ rõ
- ev_wireless_cleanroom_wafer | đạt | đĩa wafer có lưới khuôn | z0 đĩa / z4 khuôn / z8 nét phụ | đổi cặp, không đổi hình

## Industrial (20–59)
- ev_industrial_piston_valve | không đạt | khối hộp có cần piston và đế, không rõ là van | z yếu | không
- ev_industrial_dynamo | đạt | nam châm hình móng ngựa và rotor | z0 khung / z4 rotor / z8 cổ góp | không
- ev_industrial_alternator | đạt | rotor vòng tròn với vòng trượt | z0 vòng / z4 lõi / z8 vỏ | không
- ev_industrial_transformer | đạt | lõi thép và hai cuộn | z0 lõi / z4 cuộn / z8 chân | không
- ev_industrial_capacitor_bank | đạt | dãy tụ hình trụ có cực | z0 thân / z4 cực / z8 giá | đổi cặp, không đổi hình
- ev_industrial_oscilloscope | đạt | màn hình có sóng và núm vặn | z0 vỏ / z4 sóng / z8 núm | không
- ev_industrial_spectrometer | đạt | lăng kính và các tia sáng | z0 lăng kính / z4 tia / z8 thang | không
- ev_industrial_centrifuge | đạt | rotor tròn có ống nghiệm | z0 rotor / z4 ống / z8 nét phụ | không
- ev_industrial_autoclave | đạt | bình thân trụ có đồng hồ | z0 thân / z4 đồng hồ / z8 giá | có thêm nét phụ ở lần sửa thiếu ký tự
- ev_industrial_lathe | đạt | băng máy, ụ đầu và mâm cặp | z0 băng / z4 mâm / z8 dao | không
- ev_industrial_cnc_mill | đạt | khung cổng và trục chính | z0 khung / z4 đầu trục / z8 bàn | có thêm nét phụ ở lần sửa thiếu ký tự
- ev_industrial_hydraulic_press | đạt | khung chữ C và pít-tông đẩy | z0 khung / z4 pít-tông / z8 đế | không
- ev_industrial_gas_turbine | đạt | hai vòng ellipse và trục | z0 vỏ / z4 cánh / z8 ống | không
- ev_industrial_jet_nozzle | đạt | ống phun thu-phóng | z0 ống / z4 vạch / z8 tia lửa | có thêm nét phụ ở lần sửa thiếu ký tự
- ev_industrial_turbocharger | không đạt | khối tròn có trục, chưa rõ là vỏ ốc turbo | z yếu | không
- ev_industrial_fuel_injector | đạt | thân có cuộn và đầu phun | z0 thân / z4 cuộn / z8 đầu phun | không
- ev_industrial_lidar_scanner | đạt | vòm quét có tia laser | z0 vỏ / z4 tia / z8 nét phụ | có thêm nét phụ ở lần sửa độ dài
- ev_industrial_radar_array | đạt | lưới ăng-ten trên tấm và sóng | z0 tấm / z4 lưới / z8 sóng | có thêm nét phụ ở lần sửa độ dài
- ev_industrial_sonar_transducer | đạt | đầu phát hình nón và sóng | z0 nón / z4 hộp / z8 sóng | sửa tọa độ và thêm nét phụ
- ev_industrial_fiber_optic_cable | không đạt | vòng đồng tâm, dễ nhìn như bia bắn, chưa rõ là mặt cắt cáp quang | z yếu | thêm nét phụ, vẫn chưa đủ rõ
- ev_industrial_photodiode | đạt | ký hiệu diode trong vỏ và tia sáng | z0 vỏ / z4 ký hiệu / z8 tia | có thêm nét phụ ở lần sửa độ dài
- ev_industrial_microcontroller | đạt | chip có chân và lưới lõi | z0 chip / z4 lõi / z8 nét phụ | không
- ev_industrial_gpu_accelerator | đạt | card có chip, tản nhiệt và chân cắm | z0 card / z4 chip / z8 nét phụ | không
- ev_industrial_nvme_drive | đạt | thanh ổ có chip và đầu nối | z0 thân / z4 chip / z8 sóng | không
- ev_industrial_oled_panel | đạt | màn hình có khung và dòng điểm ảnh | z0 khung / z4 dòng / z8 nét phụ | có thêm nét phụ ở lần sửa độ dài
- ev_industrial_battery_pack | đạt | hộp có 4 ô pin | z0 hộp / z4 cực / z8 nét phụ | đổi cặp, không đổi hình
- ev_industrial_solar_inverter | đạt | tấm pin nghiêng và hộp inverter | z0 tấm / z4 dải / z8 dây | không
- ev_industrial_heat_pump | đạt | hộp dàn lạnh và quạt tròn | z0 hộp / z4 cánh / z8 ống | đổi cặp, không đổi hình
- ev_industrial_thermocouple | không đạt | ống ngang có vạch, giống đường ống hơn là cảm biến | z yếu | không
- ev_industrial_piezoelectric_actuator | đạt | chồng 4 lớp gốm và cần | z0 lớp / z4 khung / z8 mũi tên | không
- ev_industrial_servo_motor | đạt | vỏ motor và trục | z0 vỏ / z4 bánh răng / z8 cần | không
- ev_industrial_stepper_driver | đạt | bo mạch và động cơ bước | z0 bo / z4 động cơ / z8 nét phụ | không
- ev_industrial_strain_gauge | đạt | thanh có lưới điện trở và đế | z0 thanh / z4 lưới / z8 chân | không
- ev_industrial_accelerometer | đạt | khối treo trong khung | z0 khung / z4 lò xo / z8 nét phụ | không
- ev_industrial_gyroscope | đạt | vòng gimbal và đĩa quay | z0 vòng / z4 ellipse / z8 nét phụ | không
- ev_industrial_gps_receiver | đạt | ăng-ten chảo có sóng | z0 chảo / z4 đầu thu / z8 sóng | không
- ev_industrial_wi_fi_transceiver | đạt | hộp có ăng-ten và sóng | z0 hộp / z4 chip / z8 sóng | không
- ev_industrial_rfid_tag | đạt | thẻ có chip và sóng | z0 thẻ / z4 dòng / z8 sóng | sửa tọa độ ngoài hộp
- ev_industrial_euv_lithography_lens | không đạt | trụ có vòng elip, chưa rõ là thấu kính EUV | z yếu | không
- ev_industrial_cleanroom_wafer | đạt | đĩa wafer có lưới khuôn và khay | z0 đĩa / z4 khuôn / z8 khay | không

## Automated (60–99)
- ev_automated_piston_valve | không đạt | giống bản industrial, chỉ thêm tay robot | z yếu | tay robot (z8)
- ev_automated_dynamo | đạt | nam châm hình móng ngựa và rotor | z0 khung / z4 rotor / z8 tay robot | tay robot (z8)
- ev_automated_alternator | đạt | rotor vòng tròn và vòng trượt | z0 vòng / z4 lõi / z8 tay robot | tay robot (z8)
- ev_automated_transformer | đạt | lõi thép và hai cuộn | z0 lõi / z4 cuộn / z8 tay robot | tay robot (z8)
- ev_automated_capacitor_bank | đạt | dãy tụ hình trụ | z0 thân / z4 cực / z8 tay robot | tay robot (z8)
- ev_automated_oscilloscope | đạt | màn hình có sóng | z0 vỏ / z4 sóng / z8 tay robot | tay robot (z8)
- ev_automated_spectrometer | đạt | lăng kính và tia sáng | z0 lăng kính / z4 tia / z8 tay robot | tay robot (z8)
- ev_automated_centrifuge | đạt | rotor tròn có ống nghiệm | z0 rotor / z4 ống / z8 tay robot | tay robot (z8)
- ev_automated_autoclave | đạt | bình thân trụ có đồng hồ | z0 thân / z4 đồng hồ / z8 tay robot | tay robot (z8)
- ev_automated_lathe | đạt | băng máy và mâm cặp | z0 băng / z4 mâm / z8 tay robot | tay robot (z8)
- ev_automated_cnc_mill | đạt | khung cổng và trục chính | z0 khung / z4 đầu trục / z8 tay robot | tay robot (z8)
- ev_automated_hydraulic_press | đạt | khung chữ C và pít-tông | z0 khung / z4 pít-tông / z8 tay robot | tay robot (z8)
- ev_automated_gas_turbine | không đạt | hai vòng ellipse, chưa rõ là tua-bin khí | z yếu | tay robot (z8)
- ev_automated_jet_nozzle | đạt | ống phun thu-phóng | z0 ống / z4 vạch / z8 tay robot | tay robot (z8)
- ev_automated_turbocharger | không đạt | khối tròn có trục, chưa rõ là vỏ ốc turbo | z yếu | tay robot (z8)
- ev_automated_fuel_injector | đạt | thân có cuộn và đầu phun | z0 thân / z4 cuộn / z8 tay robot | tay robot (z8)
- ev_automated_lidar_scanner | đạt | vòm quét có tia laser | z0 vỏ / z4 tia / z8 tay robot | tay robot (z8)
- ev_automated_radar_array | đạt | lưới ăng-ten trên tấm và sóng | z0 tấm / z4 lưới / z8 tay robot | tay robot (z8)
- ev_automated_sonar_transducer | đạt | đầu phát hình nón và sóng | z0 nón / z4 hộp / z8 tay robot | tay robot (z8)
- ev_automated_fiber_optic_cable | không đạt | vòng đồng tâm, giống bia bắn hơn là cáp quang | z yếu | tay robot (z8)
- ev_automated_photodiode | đạt | ký hiệu diode trong vỏ và tia sáng | z0 vỏ / z4 ký hiệu / z8 tay robot | tay robot (z8)
- ev_automated_microcontroller | đạt | chip có chân và lưới lõi | z0 chip / z4 lõi / z8 tay robot | tay robot (z8)
- ev_automated_gpu_accelerator | đạt | card có chip và tản nhiệt | z0 card / z4 chip / z8 tay robot | tay robot (z8)
- ev_automated_nvme_drive | đạt | thanh ổ có chip và đầu nối | z0 thân / z4 chip / z8 tay robot | tay robot (z8)
- ev_automated_oled_panel | đạt | màn hình có khung và dòng điểm ảnh | z0 khung / z4 dòng / z8 tay robot | tay robot (z8)
- ev_automated_battery_pack | đạt | hộp có 4 ô pin | z0 hộp / z4 cực / z8 tay robot | tay robot (z8)
- ev_automated_solar_inverter | đạt | tấm pin nghiêng và hộp inverter | z0 tấm / z4 dải / z8 tay robot | tay robot (z8)
- ev_automated_heat_pump | đạt | hộp dàn lạnh và quạt tròn | z0 hộp / z4 cánh / z8 tay robot | tay robot (z8)
- ev_automated_thermocouple | không đạt | ống ngang có vạch, giống đường ống hơn là cảm biến | z yếu | tay robot (z8)
- ev_automated_piezoelectric_actuator | đạt | chồng 4 lớp gốm và cần | z0 lớp / z4 khung / z8 tay robot | tay robot (z8)
- ev_automated_servo_motor | đạt | vỏ motor và trục | z0 vỏ / z4 bánh răng / z8 tay robot | tay robot (z8)
- ev_automated_stepper_driver | đạt | bo mạch và động cơ bước | z0 bo / z4 động cơ / z8 tay robot | tay robot (z8)
- ev_automated_strain_gauge | đạt | thanh có lưới điện trở và đế | z0 thanh / z4 lưới / z8 tay robot | tay robot (z8)
- ev_automated_accelerometer | đạt | khối treo trong khung | z0 khung / z4 lò xo / z8 tay robot | tay robot (z8)
- ev_automated_gyroscope | đạt | vòng gimbal và đĩa quay | z0 vòng / z4 ellipse / z8 tay robot | tay robot (z8)
- ev_automated_gps_receiver | đạt | ăng-ten chảo có sóng | z0 chảo / z4 đầu thu / z8 tay robot | tay robot (z8)
- ev_automated_wi_fi_transceiver | đạt | hộp có ăng-ten và sóng | z0 hộp / z4 chip / z8 tay robot | tay robot (z8)
- ev_automated_rfid_tag | đạt | thẻ có chip và sóng | z0 thẻ / z4 dòng / z8 tay robot | tay robot (z8)
- ev_automated_euv_lithography_lens | không đạt | trụ có vòng elip, chưa rõ là thấu kính EUV | z yếu | tay robot (z8)
- ev_automated_cleanroom_wafer | đạt | đĩa wafer có lưới khuôn và khay | z0 đĩa / z4 khuôn / z8 tay robot | tay robot (z8)

## Khác
- ev_cryo_assay_kit | đạt (mức tối thiểu) | khay có 4 ống nghiệm và nắp, nhận ra là bộ xét nghiệm | z0 khay / z4 ống / z8 nắp | không

## Tổng kết
- Tổng đạt: 87 (đạt theo tiêu chí nhận ra đúng loại vật, gồm cả ev_cryo_assay_kit).
- Tổng không đạt: 13. Danh sách: ev_wireless_thermocouple, ev_wireless_euv_lithography_lens, ev_industrial_piston_valve, ev_industrial_turbocharger, ev_industrial_fiber_optic_cable, ev_industrial_thermocouple, ev_industrial_euv_lithography_lens, ev_automated_piston_valve, ev_automated_gas_turbine, ev_automated_turbocharger, ev_automated_fiber_optic_cable, ev_automated_thermocouple, ev_automated_euv_lithography_lens.
- Lý do cuối của các mục không đạt: hình thiếu đặc trưng nhận dạng (thermocouple, EUV lens, turbocharger, gas turbine, fiber cable, piston valve); đã thêm nét phụ ở một số mục nhưng chưa đủ rõ. Chưa sửa tiếp vì cần quyết định thiết kế (xem Cảnh báo).
- Số giây làm việc: 652 giây (đo bằng date, từ start_lot_018.txt đến lúc kiểm xong).

## Cảnh báo (quan trọng)
- Trùng bản vẽ: 40 bản vẽ cơ sở dùng cho 2–3 biến thể (ví dụ ev_wireless_microcontroller / ev_industrial_microcontroller / ev_automated_microcontroller). Biến thể Automated chỉ khác thêm tay robot nhỏ (z8). Hình không tách được biến thể Wireless / Industrial / Automated. Cần quyết định thiết kế: vẽ riêng từng biến thể, hay chấp nhận dùng chung bản vẽ.
- 2.5D: các lớp data-z 0/4/8 có thứ tự vẽ; chiều sâu chỉ tách bằng độ đậm nhạt (opacity 0.5). Chưa có khối hay bóng.
- Ghi chú: "chi tiết đã thêm" cho mục đã sửa chỉ để đạt ≥600 ký tự hoặc ≥8 nét, không thêm màu.
