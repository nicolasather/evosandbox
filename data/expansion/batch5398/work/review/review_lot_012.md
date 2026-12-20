# Đánh giá lô 012 (100 item): hình 2D, mô hình 2.5D
Ghi chú chung: lớp data-z 0 là thân chính, lớp 4 và 8 là chi tiết phụ (nét opacity 0.5); lớp 6 có ở item được thêm chi tiết. Mô hình 2.5D tách được lớp, nhưng chiều sâu chỉ rõ ở lớp 0; lớp 4/8 mỏng nên độ nổi chỉ vừa phải. Độ giống giữa các hình đo bằng difflib.SequenceMatcher trên chuỗi SVG.

id | đạt/không đạt | lý do 2D | 2.5D | chi tiết đã thêm
ev_precision_printing_press | đạt | khung, bàn ép và trục vít nhận ra máy in ép | lớp 0 khung, lớp 4 bàn ép, lớp 8 nền: tách một phần | không (bản đầu)
ev_precision_movable_type | đạt | khay có hàng khối chữ rời | lớp 0 khay, lớp 4 dòng chữ: tách một phần | không
ev_precision_astrolabic_clock | đạt | mặt tròn, kim và bánh răng nhận ra đồng hồ thiên văn | lớp 0 mặt, lớp 4 bánh răng: tách một phần | không
ev_precision_verge_escapement | đạt | bánh chốt và cần chốt nhận ra cơ cấu thoát | lớp 0 bánh, lớp 4 cần chốt: tách một phần | không
ev_precision_pendulum_mechanism | đạt | khung, trục treo và quả lắc nhận ra con lắc | lớp 0 khung, lớp 4 quả lắc: tách một phần | không
ev_precision_armillary_sphere | đạt | các vòng kinh tuyến và xích đạo nhận ra quả cầu thiên văn | lớp 0 vòng, lớp 4 vòng phụ: tách một phần | không
ev_precision_dioptra | đạt | chân ba, ống ngắm và cung chia độ | lớp 0 chân và cung, lớp 4 vạch chia: tách một phần | không
ev_precision_groma | đạt | thập tự có dây dọi | lớp 0 thập tự, lớp 4 dây dọi: tách một phần | không
ev_precision_crossbow_trigger | đạt | thân cung và cò nhận ra, nét còn thưa | lớp 0 thân, lớp 4 cò: tách một phần | không
ev_precision_chainmail_ring | đạt | lưới vòng liên kết nhận ra áo mắt xích, các vòng đơn điệu | lớp 0 lưới, lớp 4 vòng dưới: tách một phần | không
ev_precision_plate_cuirass | đạt | đường viền áo giáp ngực và gân giáp nhận ra | lớp 0 viền, lớp 4 đai: tách một phần | không
ev_precision_compass_rose | đạt | sao 8 cánh và vòng chia độ | lớp 0 sao, lớp 4 vạch: tách một phần | không
ev_precision_mercator_chart | đạt | lưới kinh vĩ và đường bờ | lớp 0 lưới, lớp 4 điểm đánh dấu: tách một phần | không
ev_precision_glass_lens | đạt | thấu kính hai mặt cong và viền | lớp 0 thấu kính, lớp 4 nét mờ: tách một phần | không
ev_precision_camera_obscura | đạt | hộp, lỗ kim và mặt chiếu | lớp 0 hộp, lớp 4 tia sáng: tách một phần | không
ev_precision_blast_furnace | không đạt | thân lò và ống gió nhận ra; hình giống bản Spring-Loaded Blast Furnace (0,93) | lớp 0 thân, lớp 4 cửa: tách một phần | thêm ống bễ lớp 6; vẫn giống bản spring, cần vẽ lại riêng
ev_precision_trip_hammer | đạt | khung, búa và trục nhận ra máy búa | lớp 0 khung, lớp 4 cam: tách một phần | không
ev_precision_spinning_wheel | đạt | bánh xe nan hoa và tay quay | lớp 0 bánh, lớp 4 tay quay: tách một phần | không
ev_precision_jacquard_loom | đạt | khung dọc, sợi dọc và thoi | lớp 0 khung, lớp 4 sợi: tách một phần | không
ev_precision_sailing_keel | đạt | thân thuyền và ky nhận ra | lớp 0 thân, lớp 4 nét nước: tách một phần | không
ev_counterweight_astrolabe | đạt | đĩa astrolabe, thanh alidade và khối đối trọng | lớp 0 đĩa, lớp 4 kim: tách một phần | không
ev_counterweight_capstan | đạt | trống tời có chốt và dây, khối nặng treo | lớp 0 trống, lớp 4 dây: tách một phần | không
ev_counterweight_archimedes_screw | đạt | vít xoắn trong ống nhận ra vít Archimedes | lớp 0 ống và vít, lớp 4 đầu vít: tách một phần | không
ev_counterweight_torsion_ballista | đạt | khung, hai bó xoắn và cánh tay (0,86 với bản spring) | lớp 0 khung, lớp 4 dây: tách một phần | không
ev_counterweight_sundial | đạt | mặt đồng hồ mặt trời, gnomon và đế | lớp 0 mặt, lớp 4 vạch: tách một phần | không
ev_counterweight_orrery | đạt | mặt trời, quỹ đạo và đế (0,86 với bản spring) | lớp 0 quỹ đạo, lớp 4 hành tinh: tách một phần | không
ev_counterweight_sextant | không đạt | cung và ống ngắm nhận ra; giống bản Spring-Loaded Sextant (0,90) | lớp 0 cung, lớp 4 ống: tách một phần | không; cần vẽ lại riêng
ev_counterweight_quadrant | đạt | cung phần tư và dây dọi (0,885 với bản spring) | lớp 0 cung, lớp 4 dây: tách một phần | không
ev_counterweight_pulley_block | đạt | hai ròng rọc và khối treo (0,88 với bản spring) | lớp 0 ròng rọc, lớp 4 dây: tách một phần | không
ev_counterweight_crankshaft | không đạt | trục khuỷu nhận ra; giống bản spring (0,92) | lớp 0 trục, lớp 4 khuỷu: tách một phần | không; cần vẽ lại riêng
ev_counterweight_flywheel | đạt | bánh đà có trục, vành và nan | lớp 0 bánh, lớp 4 trục: tách một phần | không
ev_counterweight_camshaft | không đạt | trục và các cam nhận ra; giống bản spring (0,91) | lớp 0 trục, lớp 4 follower: tách một phần | thêm khối treo lớp 6; vẫn giống, cần vẽ lại
ev_counterweight_bellows | đạt | bễ gấp nếp, tay cầm và vòi | lớp 0 bễ, lớp 4 nếp: tách một phần | không
ev_counterweight_waterwheel | không đạt | bánh xe nước và cánh; giống bản spring (0,90) | lớp 0 bánh, lớp 4 cánh: tách một phần | không; cần vẽ lại riêng
ev_counterweight_windmill_sails | không đạt | bốn cánh gió; giống bản spring (0,91) | lớp 0 cánh, lớp 4 lưới: tách một phần | thêm khối nặng dưới trục lớp 6; vẫn giống
ev_counterweight_drawbridge | không đạt | cầu kéo; giống bản spring (0,94) | lớp 0 cầu, lớp 4 xích: tách một phần | thêm đối trọng đuôi cầu lớp 6; vẫn giống
ev_counterweight_portcullis | đạt | chấn song và khung nhận ra (0,895 với bản spring) | lớp 0 khung, lớp 4 bản lề: tách một phần | không
ev_counterweight_aqueduct_arch | không đạt | nhịp vòm; hình gốc gần như trùng bản spring (0,96) | lớp 0 vòm, lớp 4 gạch: tách một phần | thêm khối treo lớp 6; vẫn trùng, cần vẽ lại
ev_counterweight_canal_lock | không đạt | cửa âu thuyền; giống bản spring (0,94) | lớp 0 cửa, lớp 4 nước: tách một phần | thêm dây treo lớp 6; vẫn giống
ev_counterweight_printing_press | đạt | máy ép và quả nặng ở tay đòn (0,887 với bản spring) | lớp 0 khung, lớp 4 tay đòn: tách một phần | không
ev_counterweight_movable_type | đạt | khay chữ rời và khối nặng | lớp 0 khay, lớp 4 khối: tách một phần | không
ev_counterweight_astrolabic_clock | đạt | mặt đồng hồ và quả nặng dây | lớp 0 mặt, lớp 4 kim: tách một phần | không
ev_counterweight_verge_escapement | không đạt | bánh chốt; giống bản spring (0,91) | lớp 0 bánh, lớp 4 cần: tách một phần | không; cần vẽ lại riêng
ev_counterweight_pendulum_mechanism | đạt | khung, quả lắc và khối đế | lớp 0 khung, lớp 4 quả: tách một phần | không
ev_counterweight_armillary_sphere | đạt | vòng cầu và khối treo (0,86 với bản spring) | lớp 0 vòng, lớp 4 khối: tách một phần | không
ev_counterweight_dioptra | không đạt | chân ba và cung; giống bản spring (0,94) | lớp 0 chân, lớp 4 vạch: tách một phần | không; cần vẽ lại riêng
ev_counterweight_groma | không đạt | thập tự và quả dọi; giống bản spring (0,92) | lớp 0 thập tự, lớp 4 dọi: tách một phần | không; cần vẽ lại riêng
ev_counterweight_crossbow_trigger | đạt | thân cung, cò và khối nặng móc | lớp 0 thân, lớp 4 cò: tách một phần | không
ev_counterweight_chainmail_ring | không đạt | lưới vòng; giống bản spring (0,91) | lớp 0 lưới, lớp 4 vòng: tách một phần | không; cần vẽ lại riêng
ev_counterweight_plate_cuirass | không đạt | áo giáp ngực; giống bản spring (0,92) và cùng hình gốc với bản Precision | lớp 0 viền, lớp 4 đai: tách một phần | không; cần vẽ lại riêng
ev_counterweight_compass_rose | không đạt | sao 8 cánh; giống bản spring (0,92) | lớp 0 sao, lớp 4 vạch: tách một phần | không; cần vẽ lại riêng
ev_counterweight_mercator_chart | đạt | lưới và đường bờ | lớp 0 lưới, lớp 4 đánh dấu: tách một phần | không
ev_counterweight_glass_lens | đạt | thấu kính và viền (0,86 với bản spring) | lớp 0 thấu kính, lớp 4 viền: tách một phần | không
ev_counterweight_camera_obscura | đạt | hộp và lỗ kim | lớp 0 hộp, lớp 4 tia: tách một phần | không
ev_counterweight_blast_furnace | đạt | thân lò (0,86 với bản spring) | lớp 0 thân, lớp 4 cửa: tách một phần | không
ev_counterweight_trip_hammer | đạt | khung, búa và khối nặng | lớp 0 khung, lớp 4 khối: tách một phần | không
ev_counterweight_spinning_wheel | đạt | bánh xe (0,88 với bản spring) | lớp 0 bánh, lớp 4 tay: tách một phần | không
ev_counterweight_jacquard_loom | không đạt | khung dệt; giống bản spring (0,91) | lớp 0 khung, lớp 4 sợi: tách một phần | không; cần vẽ lại riêng
ev_counterweight_sailing_keel | đạt | thân thuyền, ky và khối nặng (0,89 với bản spring) | lớp 0 thân, lớp 4 ky: tách một phần | không
ev_spring_loaded_astrolabe | đạt | đĩa astrolabe và zigzag lò xo ở đáy | lớp 0 đĩa, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_trebuchet | đạt | khung, tay ném và lò xo cuộn | lớp 0 khung, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_capstan | đạt | trống tời và lò xo chốt | lớp 0 trống, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_archimedes_screw | đạt | vít xoắn và lò xo quấn | lớp 0 ống và vít, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_torsion_ballista | đạt | khung, bó xoắn và lò xo (0,86 với bản counterweight) | lớp 0 khung, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_sundial | đạt | mặt đồng hồ mặt trời, gnomon và lò xo | lớp 0 mặt, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_orrery | đạt | quỹ đạo và lò xo (0,86 với bản counterweight) | lớp 0 quỹ đạo, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_sextant | không đạt | cung và ống ngắm; giống bản counterweight (0,90) | lớp 0 cung, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_quadrant | đạt | cung phần tư và lò xo (0,885 với bản counterweight) | lớp 0 cung, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_pulley_block | đạt | ròng rọc và lò xo (0,88 với bản counterweight) | lớp 0 ròng rọc, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_crankshaft | không đạt | trục khuỷu; giống bản counterweight (0,92) | lớp 0 trục, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_flywheel | đạt | bánh đà, vành và lò xo nhỏ | lớp 0 bánh, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_camshaft | không đạt | trục cam; giống bản counterweight (0,91) | lớp 0 trục, lớp 4 cam: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_bellows | đạt | bễ và lò xo ở đầu | lớp 0 bễ, lớp 4 nếp: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_waterwheel | không đạt | bánh xe nước; giống bản counterweight (0,90) | lớp 0 bánh, lớp 4 cánh: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_windmill_sails | không đạt | cánh gió; giống bản counterweight (0,91) | lớp 0 cánh, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_drawbridge | không đạt | cầu; giống bản counterweight (0,94) | lớp 0 cầu, lớp 4 xích: tách một phần | thêm lò xo bản lề lớp 6; vẫn giống
ev_spring_loaded_portcullis | đạt | chấn song và lò xo zigzag (0,895 với bản counterweight) | lớp 0 khung, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_aqueduct_arch | không đạt | nhịp vòm; hình gốc trùng bản counterweight (0,96) | lớp 0 vòm, lớp 4 lò xo: tách một phần | thêm lò xo và thanh giằng lớp 6; vẫn trùng
ev_spring_loaded_canal_lock | không đạt | cửa âu; giống bản counterweight (0,94) | lớp 0 cửa, lớp 4 nước: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_printing_press | đạt | máy ép và lò xo (0,887 với bản counterweight) | lớp 0 khung, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_movable_type | đạt | khay chữ rời và zigzag lò xo nhỏ | lớp 0 khay, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_astrolabic_clock | đạt | mặt đồng hồ và zigzag lò xo | lớp 0 mặt, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_verge_escapement | không đạt | bánh chốt; giống bản counterweight (0,91) | lớp 0 bánh, lớp 4 cần: tách một phần | không; cần vẽ lại riêng
ev_spring_loaded_pendulum_mechanism | đạt | khung, quả lắc và lò xo | lớp 0 khung, lớp 4 quả: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_armillary_sphere | đạt | vòng cầu và lò xo (0,86 với bản counterweight) | lớp 0 vòng, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_dioptra | không đạt | chân ba và cung; giống bản counterweight (0,94) | lớp 0 chân, lớp 4 vạch: tách một phần | thêm lò xo bản lề lớp 6; vẫn giống
ev_spring_loaded_groma | không đạt | thập tự; giống bản counterweight (0,92) | lớp 0 thập tự, lớp 4 dọi: tách một phần | không; cần vẽ lại riêng
ev_spring_loaded_crossbow_trigger | đạt | thân cung và lò xo cò | lớp 0 thân, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_chainmail_ring | không đạt | lưới vòng; giống bản counterweight (0,91) | lớp 0 lưới, lớp 4 vòng: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_plate_cuirass | không đạt | áo giáp; giống bản counterweight (0,92) | lớp 0 viền, lớp 4 đai: tách một phần | không; cần vẽ lại riêng
ev_spring_loaded_compass_rose | không đạt | sao 8 cánh; giống bản counterweight (0,92) | lớp 0 sao, lớp 4 lò xo: tách một phần | không; cần vẽ lại riêng
ev_spring_loaded_mercator_chart | đạt | lưới và đường bờ | lớp 0 lưới, lớp 4 điểm: tách một phần | không
ev_spring_loaded_glass_lens | đạt | thấu kính (0,86 với bản counterweight) | lớp 0 thấu kính, lớp 4 viền: tách một phần | không
ev_spring_loaded_camera_obscura | đạt | hộp, lỗ kim và zigzag lò xo | lớp 0 hộp, lớp 4 lò xo: tách một phần | không
ev_spring_loaded_blast_furnace | không đạt | thân lò; giống bản Precision Blast Furnace (0,93) | lớp 0 thân, lớp 4 cửa: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_trip_hammer | đạt | khung, búa và lò xo cuộn | lớp 0 khung, lớp 4 búa: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_spinning_wheel | đạt | bánh xe và lò xo (0,88 với bản counterweight) | lớp 0 bánh, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6
ev_spring_loaded_jacquard_loom | không đạt | khung dệt; giống bản counterweight (0,91) | lớp 0 khung, lớp 4 lò xo: tách một phần | thêm lò xo lớp 6; vẫn giống
ev_spring_loaded_sailing_keel | đạt | thân thuyền và ky (0,89 với bản counterweight) | lớp 0 thân, lớp 4 ky: tách một phần | không
ev_steam_piston_valve | đạt | xi lanh, piston, van và đồng hồ áp nhận ra | lớp 0 xi lanh, lớp 4 van: tách một phần | không

## Tổng kết
- Tổng đạt: 68
- Tổng không đạt: 32 (chi tiết ở dòng tương ứng; lý do cuối: cùng hình gốc với bản đối ứng, độ giống 0,86–0,96, khác biệt chỉ là lò xo hoặc khối nặng)
- Số giây làm việc: 862
