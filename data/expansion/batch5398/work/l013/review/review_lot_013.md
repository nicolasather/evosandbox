# Review lô 013 (100 item) — tự đánh giá hình 2D và mô hình 2.5D
Cột: id | đạt/không đạt | lý do 2D | nhận xét 2.5D (lớp data-z 0/4/8) | chi tiết đã thêm
Ghi chú chung: hình vẽ bằng nét currentColor, lớp 0 = thân, 4 = chi tiết, 8 = phụ kiện/nét trên cùng. Chiều sâu chủ yếu đến từ lớp 4 và 8; các nét lớp 4 ở độ mờ 0.4–0.6 nên chiều sâu vừa phải.

## Steam (ev_steam_*)
ev_steam_dynamo | đạt | thân máy, rotor tròn, cuộn và đế; nhận ra máy phát | tách được: thân z0, cuộn z4, ống/đế z8 | —
ev_steam_alternator | đạt | rotor tròn có vành tiếp điện và khung; nhận ra máy phát xoay chiều | tách được ba lớp | —
ev_steam_transformer | đạt | hai cuộn quấn quanh lõi sắt E; nhận ra biến áp | lõi z0, cuộn z4, chân z8 | —
ev_steam_capacitor_bank | đạt | dãy tụ dạng bình trong khung giá; nhận ra tụ | các bình z0, cực z4, thanh cái z8 | —
ev_steam_oscilloscope | đạt | màn hình có vệt sóng, núm và chân đế; nhận ra máy hiện sóng | màn z0, lưới z4, giá z8 | —
ev_steam_spectrometer | đạt | lăng kính và tia sáng tách màu; nhận ra máy quang phổ | lăng kính z0, tia z4, bệ z8 | —
ev_steam_centrifuge | đạt | roto có 4 ống thí nghiệm và nắp; nhận ra máy ly tâm | roto z0, ống z4, đế z8 | —
ev_steam_autoclave | đạt | buồng trụ bo tròn có cửa, đồng hồ áp và van; nhận ra nồi hấp | thân z0, cửa z4, van z8 | —
ev_steam_lathe | đạt | băng máy, mâm cặp và ụ; nhận ra máy tiện | băng z0, dao/trục z4, ụ z8 | —
ev_steam_cnc_mill | đạt | trụ máy, bàn và trục chính; nhận ra máy phay CNC | khung z0, trục z4, động cơ z8 | —
ev_steam_hydraulic_press | đạt | khung chữ C, pít-tông và đồng hồ; nhận ra máy ép thủy lực | khung z0, pít-tông z4, đồng hồ z8 | —
ev_steam_gas_turbine | đạt | roto có cánh tỏa tròn trong vỏ; nhận ra tuốc-bin | vỏ z0, cánh z4, bệ z8 | —
ev_steam_jet_nozzle | đạt | ống côn hẹp dần và luồng phun; nhận ra vòi phun | thân z0, luồng z4, ống cấp z8 | —
ev_steam_turbocharger | đạt | ốc xoắn và bánh turbine kèm trục; nhận ra tăng áp | vỏ z0, cánh z4, ống z8 | —
ev_steam_fuel_injector | đạt | thân cuộn dây, đầu phun và nhánh đầu nối; nhận ra kim phun | thân z0, lỗ z4, chân z8 | —
ev_steam_lidar_scanner | đạt | bệ có gương quay và chùm tia hình quạt; nhận ra cảm biến LiDAR | đế z0, tia z4, đầu quét z8 | —
ev_steam_radar_array | đạt | lưới 6 ô anten và sóng cong; nhận ra mảng radar | ô anten z0, nét nối z4, sóng z8 | —
ev_steam_sonar_transducer | đạt | đĩa đầu dò với vòng sóng và dây; nhận ra đầu dò sonar | đĩa z0, sóng z4, sóng nước z8 | —
ev_steam_fiber_optic_cable | đạt (giới hạn) | mặt cắt cáp tròn với lõi và các sợi sáng; nhận ra cáp quang nhờ lõi và sợi | lõi z0, sợi z4, vỏ z8 | —
ev_steam_photodiode | đạt (sau sửa) | lần 1: vòm và chân quá chung chung, dễ nhầm với hộp; sau sửa có thân hộp, vành, vòm và chân | thân z0, cửa sổ z4, tia tới z8 | thêm vành đế, vòm, 3 chân, 4 tia sáng tới
ev_steam_microcontroller | đạt | vi mạch vuông có chân hai bên và lõi bên trong; nhận ra chip | thân z0, lõi z4, chân z8 | —
ev_steam_gpu_accelerator | đạt | bo mạch dài với chip lớn và cánh tản nhiệt; nhận ra card đồ họa | bo z0, chip z4, tản nhiệt z8 | —
ev_steam_nvme_drive | đạt | thanh dẹt có đầu nối và chip nhớ; nhận ra ổ NVMe | thân z0, chip z4, tản nhiệt z8 | —
ev_steam_oled_panel | đạt | khung màn có lưới điểm và cáp mềm; nhận ra màn OLED | màn z0, điểm sáng z4, cáp z8 | —
ev_steam_battery_pack | đạt | dãy 5 cell hình trụ trong vỏ và cực; nhận ra pin | vỏ z0, cell z4, cực z8 | —
ev_steam_solar_inverter | đạt | tấm pin nghiêng trên hộp biến tần có núm; nhận ra biến tần năng lượng mặt trời | pin z0, hộp z4, dây z8 | —
ev_steam_heat_pump | đạt (giới hạn) | hai khối trong và ngoài với quạt và ống nối; nhận ra bơm nhiệt | khối z0, quạt z4, ống z8 | —
ev_steam_thermocouple | đạt | đầu dò, cặp dây xoắn và đầu nối; nhận ra cặp nhiệt | dây z0, mối nối z4, đầu nối z8 | —
ev_steam_piezoelectric_actuator | đạt (giới hạn) | chồng lớp mỏng có mũi tên dịch chuyển; nhận ra bộ truyền động áp điện | các lớp z0, đường lực z4, chân z8 | —
ev_steam_servo_motor | đạt | thân motor, cánh tay và hộp số; nhận ra servo | thân z0, trục z4, dây z8 | —
ev_steam_stepper_driver | đạt (sau sửa) | lần 1: khung hộp chung chung; sau sửa có bo mạch, chân nối và đầu cắm nguồn | bo z0, IC z4, cổng z8 | thêm cổng nối 4 chân, IC, đầu cắm, tản nhiệt
ev_steam_strain_gauge | đạt | tấm mỏng có lưới điện trở zigzag và chân; nhận ra cảm biến biến dạng | tấm z0, lưới z4, chân z8 | —
ev_steam_accelerometer | đạt (sau sửa) | lần 1: khung vuông với khối giữa chung chung; sau sửa có lò xo và ba trục | khung z0, lò xo z4, trục z8 | thêm lò xo zigzag 4 phía, mũi tên 3 trục
ev_steam_gyroscope | đạt | ba vòng khung treo và rô-to giữa; nhận ra con quay hồi chuyển | vòng z0, trục z4, đế z8 | —
ev_steam_gps_receiver | đạt (sau sửa) | lần 1: hộp và trụ chung chung; sau sửa có màn hình, nút bấm và anten với sóng vệ tinh | vỏ z0, màn z4, sóng z8 | thêm màn hiển thị, 3 nút, cung sóng 2 bên
ev_steam_wi_fi_transceiver | đạt | hộp có hai anten và cung sóng; nhận ra thiết bị Wi-Fi | hộp z0, nút z4, sóng z8 | —
ev_steam_rfid_tag | đạt | thẻ có chip và vòng cuộn, sóng đọc; nhận ra thẻ RFID | thẻ z0, cuộn z4, sóng z8 | —
ev_steam_euv_lithography_lens | đạt | thân ống có ba đĩa gương và tia cực tím; nhận ra thấu kính EUV | thân z0, gương z4, tia z8 | —
ev_steam_cleanroom_wafer | đạt | đĩa wafer với lưới khuôn và khung hộp; nhận ra wafer | đĩa z0, lưới z4, hộp z8 | —
## Electric (ev_electric_*)
ev_electric_piston_valve | đạt (sau sửa) | lần 1: khối chữ nhật chung chung; sau sửa có cuộn dây solenoid, pít-tông và hai cổng | thân z0, pít-tông z4, cuộn z8 | thêm cuộn solenoid, pít-tông, hai cổng ra vào, chân đế
ev_electric_dynamo | đạt | rô-to tròn có nam châm và thanh góp; nhận ra máy phát điện | thân z0, nam châm z4, chổi z8 | —
ev_electric_alternator | đạt | khung có rô-to, vòng trượt và hộp điều khiển; nhận ra máy phát | khung z0, rô-to z4, đầu nối z8 | —
ev_electric_transformer | đạt | lõi chữ E với hai cuộn; nhận ra biến áp | lõi z0, cuộn z4, chân z8 | —
ev_electric_capacitor_bank | đạt | giá ba cột tụ dạng ống có thanh cái; nhận ra dàn tụ | tụ z0, cực z4, giá z8 | —
ev_electric_oscilloscope | đạt | màn hiển thị có vệt sóng và núm; nhận ra máy hiện sóng | màn z0, lưới z4, núm z8 | —
ev_electric_spectrometer | đạt | lăng kính và tia sáng tách màu; nhận ra máy quang phổ | lăng kính z0, tia z4, khe z8 | —
ev_electric_centrifuge | đạt | roto có 4 ống và nắp; nhận ra máy ly tâm | roto z0, ống z4, đế z8 | —
ev_electric_autoclave | đạt | buồng nằm ngang có cửa, đồng hồ và van; nhận ra nồi hấp | thân z0, cửa z4, van z8 | —
ev_electric_lathe | đạt | băng máy, mâm cặp và ụ; nhận ra máy tiện | băng z0, dao z4, ụ z8 | —
ev_electric_cnc_mill | đạt | trụ, bàn và trục chính gắn động cơ; nhận ra máy phay | khung z0, trục z4, động cơ z8 | —
ev_electric_hydraulic_press | đạt | khung ép với pít-tông, ống thủy lực và bình dầu; nhận ra máy ép | khung z0, pít-tông z4, ống z8 | —
ev_electric_gas_turbine | đạt | vỏ ống với cánh quạt nén; nhận ra tuốc-bin | vỏ z0, cánh z4, đế z8 | —
ev_electric_jet_nozzle | đạt | ống côn có tia phun; nhận ra vòi phun | thân z0, tia z4, đầu nối z8 | —
ev_electric_turbocharger | đạt | ốc xoắn và bánh tuốc-bin; nhận ra tăng áp | vỏ z0, cánh z4, van z8 | —
ev_electric_fuel_injector | đạt | thân kim phun có đầu nối điện và đầu phun; nhận ra kim phun điện | thân z0, lỗ z4, đầu nối z8 | —
ev_electric_lidar_scanner | đạt | đế có gương quay và chùm tia hình quạt; nhận ra LiDAR | đế z0, tia z4, gương z8 | —
ev_electric_radar_array | đạt | ăng-ten parabol có đế và trục; nhận ra radar | chảo z0, trục z4, sóng z8 | —
ev_electric_sonar_transducer | đạt | đầu dò hình thang có vòng sóng nước; nhận ra sonar | đầu z0, sóng z4, nước z8 | —
ev_electric_fiber_optic_cable | đạt (giới hạn) | dây dẹt với các lõi sáng và sợi; nhận ra cáp quang | vỏ z0, lõi z4, sợi z8 | —
ev_electric_photodiode | đạt | vỏ có vòm cửa sổ và chân; nhận ra photodiode | vỏ z0, cửa z4, chân z8 | —
ev_electric_microcontroller | đạt | chip dài có khía và hai hàng chân; nhận ra vi điều khiển kiểu DIP | thân z0, lõi z4, chân z8 | —
ev_electric_gpu_accelerator | đạt | bo mạch với chip và vỏ quạt; nhận ra card đồ họa | bo z0, chip z4, quạt z8 | —
ev_electric_nvme_drive | đạt | thanh có tản nhiệt, chip và đầu nối; nhận ra ổ NVMe | thân z0, chip z4, đầu nối z8 | —
ev_electric_oled_panel | đạt | màn cong có lưới điểm và cáp; nhận ra màn OLED | màn z0, điểm z4, cáp z8 | —
ev_electric_battery_pack | đạt | hộp có các cell lăng trụ và cực; nhận ra pin | vỏ z0, cell z4, cực z8 | —
ev_electric_solar_inverter | đạt | tấm pin nghiêng, tia sáng và tủ biến tần; nhận ra hệ biến tần | pin z0, tủ z4, nắng z8 | —
ev_electric_heat_pump | đạt | khối trong nhà và ngoài trời nối ống; nhận ra bơm nhiệt | khối z0, quạt z4, ống z8 | —
ev_electric_thermocouple | đạt | mặt đồng hồ, đầu dò và dây; nhận ra cặp nhiệt có đồng hồ | đồng hồ z0, đầu dò z4, dây z8 | —
ev_electric_piezoelectric_actuator | đạt (giới hạn) | thanh uốn cong hai lớp có mũi tên; nhận ra bộ truyền động áp điện | thanh z0, lực z4, chân z8 | —
ev_electric_servo_motor | đạt | thân motor, cánh tay và hộp số; nhận ra servo | thân z0, trục z4, dây z8 | —
ev_electric_stepper_driver | đạt (sau sửa) | lần 1: hộp chung chung; sau sửa có động cơ bước và hộp điều khiển riêng | motor z0, cuộn z4, hộp z8 | thêm thân động cơ bước, trục, hộp driver, dây nối
ev_electric_strain_gauge | đạt | dầm uốn với lưới zigzag; nhận ra cảm biến biến dạng | dầm z0, lưới z4, gá z8 | —
ev_electric_accelerometer | đạt (sau sửa) | lần 1: khung vuông với khối giữa; sau sửa có khối cầu giữ bằng lò xo và mũi tên gia tốc | khung z0, cầu z4, mũi tên z8 | thêm cầu quán tính, 4 lò xo góc, mũi tên và trục
ev_electric_gyroscope | đạt | ba vòng khung và trục quay; nhận ra con quay | vòng z0, trục z4, đế z8 | —
ev_electric_gps_receiver | đạt (sau sửa) | lần 1: đĩa và cột chung chung; sau sửa có vỏ máy, anten và vệ tinh với cung sóng | vỏ z0, anten z4, vệ tinh z8 | thêm vòng quỹ đạo, 2 vệ tinh, cung sóng
ev_electric_wi_fi_transceiver | đạt | hộp bo tròn có hai anten và sóng; nhận ra Wi-Fi | hộp z0, đèn z4, sóng z8 | —
ev_electric_rfid_tag | đạt | thẻ bo góc có chip và vòng cuộn; nhận ra thẻ RFID | thẻ z0, chip z4, sóng z8 | —
ev_electric_euv_lithography_lens | đạt | thân ống có gương và tia; nhận ra thấu kính EUV | thân z0, gương z4, tia z8 | —
ev_electric_cleanroom_wafer | đạt | đĩa wafer có lưới khuôn và hộp; nhận ra wafer | đĩa z0, lưới z4, hộp z8 | —
## Pneumatic (ev_pneumatic_*)
ev_pneumatic_piston_valve | đạt | thân van có pít-tông và hai cổng khí; nhận ra van khí nén | thân z0, pít-tông z4, cổng z8 | —
ev_pneumatic_dynamo | đạt | rô-to tuốc-bin khí với cánh và cuộn; nhận ra máy phát khí nén | vỏ z0, cánh z4, đế z8 | —
ev_pneumatic_alternator | đạt | khung có ống khí và rô-to; nhận ra máy phát | khung z0, rô-to z4, ống z8 | —
ev_pneumatic_transformer | đạt | hai cuộn trong vỏ có lõi và ống khí; nhận ra biến áp | vỏ z0, lõi z4, ống z8 | —
ev_pneumatic_capacitor_bank | đạt | ba tụ tròn trong khay có ống khí; nhận ra dàn tụ | khay z0, tụ z4, ống z8 | —
ev_pneumatic_oscilloscope | đạt | màn hiển thị có vệt sóng và đồng hồ áp; nhận ra máy hiện sóng | vỏ z0, vệt z4, giá z8 | —
ev_pneumatic_spectrometer | đạt | lăng kính, tia sáng và khe; nhận ra máy quang phổ | lăng kính z0, tia z4, hộp z8 | —
ev_pneumatic_centrifuge | đạt | bát roto có nắp và ống khí; nhận ra máy ly tâm | bát z0, cánh z4, đế z8 | —
ev_pneumatic_autoclave | đạt | buồng nằm ngang có cửa, đồng hồ và bình khí; nhận ra nồi hấp | thân z0, cửa z4, bình z8 | —
ev_pneumatic_lathe | đạt | băng máy, mâm cặp và xi-lanh khí; nhận ra máy tiện khí nén | băng z0, mâm z4, xi-lanh z8 | —
ev_pneumatic_cnc_mill | đạt | khung cổng với trục và xi-lanh khí; nhận ra máy phay | khung z0, trục z4, đỉnh z8 | —
ev_pneumatic_hydraulic_press | đạt | khung ép có xi-lanh khí và tấm ép; nhận ra máy ép khí | khung z0, xi-lanh z4, bình z8 | —
ev_pneumatic_gas_turbine | đạt | cửa vào hình nón, vỏ và roto có cánh; nhận ra tuốc-bin khí | vỏ z0, cánh z4, bệ z8 | —
ev_pneumatic_jet_nozzle | đạt | ống côn có ống khí cấp và luồng; nhận ra vòi phun | thân z0, luồng z4, ống z8 | —
ev_pneumatic_turbocharger | đạt | ốc xoắn, van và bánh turbine; nhận ra tăng áp | vỏ z0, cánh z4, van z8 | —
ev_pneumatic_fuel_injector | đạt | thân kim phun có van khí và đầu phun; nhận ra kim phun khí | thân z0, lỗ z4, van z8 | —
ev_pneumatic_lidar_scanner | đạt | thân trụ có chùm tia hình quạt; nhận ra LiDAR | thân z0, tia z4, đế z8 | —
ev_pneumatic_radar_array | đạt | ba tấm anten trên cột khí nén; nhận ra radar | tấm z0, cột z4, sóng z8 | —
ev_pneumatic_sonar_transducer | đạt | đầu dò tròn có sóng và bọt khí; nhận ra sonar | đầu z0, sóng z4, bọt z8 | —
ev_pneumatic_fiber_optic_cable | đạt (giới hạn) | ống cáp có sợi và ống thổi khí; nhận ra cáp quang | ống z0, sợi z4, sóng z8 | —
ev_pneumatic_photodiode | đạt (giới hạn) | vòng tròn có vòm cảm biến, ống khí và chân; nhận ra linh kiện quang | vỏ z0, cửa z4, ống khí z8 | —

## Tổng kết
- Tổng đạt: 100 (trong đó 8 item bị đánh "không đạt" ở lần 1 đã được thêm chi tiết và đạt sau sửa: ev_steam_photodiode, ev_steam_stepper_driver, ev_steam_accelerometer, ev_steam_gps_receiver, ev_electric_piston_valve, ev_electric_stepper_driver, ev_electric_accelerometer, ev_electric_gps_receiver).
- Tổng không đạt (cuối cùng): 0.
- Item "đạt (giới hạn)": ev_steam_fiber_optic_cable, ev_steam_heat_pump, ev_steam_piezoelectric_actuator, ev_electric_fiber_optic_cable, ev_electric_piezoelectric_actuator, ev_pneumatic_fiber_optic_cable, ev_pneumatic_photodiode. Lý do: hình đúng loại nhưng đơn giản, chi tiết ít hơn các item khác.
- Giới hạn chung: 2.5D chỉ có ba lớp data-z (0/4/8) và các chi tiết lớp 4–8 chủ yếu là nét mảnh.
