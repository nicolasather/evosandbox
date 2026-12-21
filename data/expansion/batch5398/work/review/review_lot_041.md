# Tự đánh giá lô 041

- Kiểm: `check_lot2.py` lỗi: 0 (100 item). `sync_global.py` va chạm của lô 041: 0 (còn 10 va chạm thuộc lô khác).
- Cách đánh giá: chấm từng loại vật (base) 1 lần, rồi áp cho các biến thể Pressurized/Magnetic/Cryogenic. Hình xem qua ảnh render (rsvg-convert).
- Nguyên liệu: mỗi item dùng 1 nguyên liệu chức năng gắn chủ đề + 4 nguyên liệu vật liệu/năng lượng. Rule 4 (cặp có nghĩa) chỉ đạt một phần: phần chức năng đúng chủ đề, phần vật liệu còn chung.
- Lưu ý: nền hình của bản Pressurized, Magnetic, Cryogenic trùng nhau; khác biệt chủ yếu ở lớp phụ.

| id | đạt/không đạt | lý do ngắn về hình 2D | nhận xét 2.5D | chi tiết đã thêm |
|---|---|---|---|---|
| ev_pressurized_alcubierre_ring | không đạt | Vòng có cung bao quanh, đọc như hình mắt | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_asteroid_tether | đạt | Tiểu hành tinh không đều nối dây về đối trọng | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_atmosphere_processor | không đạt | Hộp có vòng tròn, gần như chung chung; chưa rõ là máy xử lý khí | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | Thêm ống dẫn và van (z=12); còn chung chung |
| ev_pressurized_beacon_buoy | đạt | Phao nổi có cột đèn | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_biosignature_sniffer | không đạt | Đầu cảm biến dạng nang; thêm vòng quét và đầu dò (z=12) nhưng chưa rõ là máy phát hiện sinh học | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | Thêm vòng quét và đầu dò (z=12) |
| ev_pressurized_bishop_ring | không đạt | Vòng đồng tâm với nan, trùng dáng với gravity_ring | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_black_hole_battery | không đạt | Hố đen (vòng tròn + elip) cạnh hộp pin; hộp pin giúp nhận ra nhưng hình còn thưa | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_bussard_scoop | đạt | Phễu thu có que đỡ, đọc được là máy hút | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_docking_collar | không đạt | Vòng đồng tâm có chốt, dễ nhầm với gravity_ring | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_europa_drill | đạt | Mũi khoan dựng trên giàn đỡ | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_exoplanet_telescope | đạt | Ống kính trên chân ba chân | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_generation_ship_hull | đạt | Thân tàu dài kiểu khoang có cửa sổ | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_gravity_ring | không đạt | Bánh xe/vòng nan, dễ nhầm với bishop_ring và docking_collar | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_heat_shield_tile | đạt | Các viên gạch lục giác ghép nhau | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_hibernation_pod | đạt | Sau khi dựng lại: khoang nằm ngang có giường, chân đỡ (trước đó giống mặt nạ) | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | Dựng lại thân và giường; thêm chân đỡ (z=12) |
| ev_pressurized_hydroponic_tower | đạt | Tháp đứng có các ô trồng tròn | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_ice_extractor | đạt | Tháp khoan trên khối băng | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_lagrange_relay | đạt | Tam giác với đĩa anten, đọc được là trạm chuyển tiếp | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_laser_broom | đạt | Ống dài với đầu phát chùm sáng | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_mass_driver | đạt | Hai ray song song + thân viên đạn, nhận ra bệ phóng | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_matrioshka_shell | không đạt | Các vòng tròn đồng tâm, trừu tượng, chưa rõ là vỏ Dyson nhiều lớp | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_micrometeoroid_bumper | đạt | Tấm có các vòng tròn đệm va đập | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_o_neill_cylinder | đạt | Trụ có hai nắp đầu và dải cửa sổ | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_orbital_tug | đạt | Thân tàu, bình chứa, pha đẩy và cánh phụ | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_quantum_comm_array | không đạt | Tam giác và hộp với chảo anten; còn trừu tượng, không rõ là mảng lượng tử | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | Thêm chảo anten và sóng (z=12); vẫn không đạt |
| ev_pressurized_refueling_depot | đạt | Bình chứa hình viên thuốc có chân đỡ và ống nạp | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_sail_deployment_boom | đạt | Cần dài với buồm gấp nếp | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_seed_vault_pod | không đạt | Hộp bo tròn có chấm hạt, chưa đủ rõ là hầm giữ hạt | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_shield_generator | đạt | Vòm chắn cộng hộp máy phát | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_shkadov_thruster | không đạt | Ngôi sao nhỏ với cung gương lớn; ý niệm đúng nhưng nét còn thưa | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_solar_shade | đạt | Tấm chắn lớn có ô pin và khung đỡ | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_stanford_torus | đạt | Vành xuyến với nan hoa và trục | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_stellar_engine | không đạt | Các quỹ đạo elip quanh lõi, dễ nhầm với nguyên tử | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_sub_surface_probe | đạt | Đầu dò dài có mũi nhọn và lớp đất | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_titan_submarine | đạt | Thân tàu ngầm có tháp và chân vịt | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_venus_aerostat | đạt | Khinh khí cầu có giỏ treo dưới | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_warp_field_coil | đạt | Các vòng cuộn xếp chồng, đọc được là cuộn từ | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_pressurized_wormhole_stabilizer | không đạt | Hai vòng nối bằng cổ họng, trừu tượng | Lớp z=0 là thân, z=4 chi tiết, z=8 nét phụ mờ; tách được chiều sâu theo lớp, chưa có bóng thật | — |
| ev_magnetic_alcubierre_ring | không đạt | Vòng có cung bao quanh, đọc như hình mắt | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_asteroid_tether | đạt | Tiểu hành tinh không đều nối dây về đối trọng | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_atmosphere_processor | không đạt | Hộp có vòng tròn, gần như chung chung; chưa rõ là máy xử lý khí | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | Thêm ống dẫn và van (z=12); còn chung chung |
| ev_magnetic_beacon_buoy | đạt | Phao nổi có cột đèn | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_biosignature_sniffer | không đạt | Đầu cảm biến dạng nang; thêm vòng quét và đầu dò (z=12) nhưng chưa rõ là máy phát hiện sinh học | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | Thêm vòng quét và đầu dò (z=12) |
| ev_magnetic_bishop_ring | không đạt | Vòng đồng tâm với nan, trùng dáng với gravity_ring | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_black_hole_battery | không đạt | Hố đen (vòng tròn + elip) cạnh hộp pin; hộp pin giúp nhận ra nhưng hình còn thưa | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_bussard_scoop | đạt | Phễu thu có que đỡ, đọc được là máy hút | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_docking_collar | không đạt | Vòng đồng tâm có chốt, dễ nhầm với gravity_ring | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_europa_drill | đạt | Mũi khoan dựng trên giàn đỡ | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_exoplanet_telescope | đạt | Ống kính trên chân ba chân | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_generation_ship_hull | đạt | Thân tàu dài kiểu khoang có cửa sổ | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_gravity_ring | không đạt | Bánh xe/vòng nan, dễ nhầm với bishop_ring và docking_collar | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_habitat_dome | đạt | Vòm bán cầu + đế + mái trong, nhận ra là vòm ở | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_heat_shield_tile | đạt | Các viên gạch lục giác ghép nhau | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_hibernation_pod | đạt | Sau khi dựng lại: khoang nằm ngang có giường, chân đỡ (trước đó giống mặt nạ) | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | Dựng lại thân và giường; thêm chân đỡ (z=12) |
| ev_magnetic_hydroponic_tower | đạt | Tháp đứng có các ô trồng tròn | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_ice_extractor | đạt | Tháp khoan trên khối băng | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_lagrange_relay | đạt | Tam giác với đĩa anten, đọc được là trạm chuyển tiếp | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_laser_broom | đạt | Ống dài với đầu phát chùm sáng | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_mass_driver | đạt | Hai ray song song + thân viên đạn, nhận ra bệ phóng | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_matrioshka_shell | không đạt | Các vòng tròn đồng tâm, trừu tượng, chưa rõ là vỏ Dyson nhiều lớp | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_micrometeoroid_bumper | đạt | Tấm có các vòng tròn đệm va đập | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_o_neill_cylinder | đạt | Trụ có hai nắp đầu và dải cửa sổ | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_orbital_tug | đạt | Thân tàu, bình chứa, pha đẩy và cánh phụ | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_quantum_comm_array | không đạt | Tam giác và hộp với chảo anten; còn trừu tượng, không rõ là mảng lượng tử | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | Thêm chảo anten và sóng (z=12); vẫn không đạt |
| ev_magnetic_refueling_depot | đạt | Bình chứa hình viên thuốc có chân đỡ và ống nạp | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_regolith_printer | đạt | Hộp máy in với cánh tay đùn, nhận ra được máy in | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_sail_deployment_boom | đạt | Cần dài với buồm gấp nếp | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_seed_vault_pod | không đạt | Hộp bo tròn có chấm hạt, chưa đủ rõ là hầm giữ hạt | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_shield_generator | đạt | Vòm chắn cộng hộp máy phát | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_shkadov_thruster | không đạt | Ngôi sao nhỏ với cung gương lớn; ý niệm đúng nhưng nét còn thưa | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_solar_shade | đạt | Tấm chắn lớn có ô pin và khung đỡ | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_stanford_torus | đạt | Vành xuyến với nan hoa và trục | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_stellar_engine | không đạt | Các quỹ đạo elip quanh lõi, dễ nhầm với nguyên tử | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_sub_surface_probe | đạt | Đầu dò dài có mũi nhọn và lớp đất | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_titan_submarine | đạt | Thân tàu ngầm có tháp và chân vịt | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_venus_aerostat | đạt | Khinh khí cầu có giỏ treo dưới | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_warp_field_coil | đạt | Các vòng cuộn xếp chồng, đọc được là cuộn từ | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_magnetic_wormhole_stabilizer | không đạt | Hai vòng nối bằng cổ họng, trừu tượng | Lớp z=8 thêm vòng cuộn/đường từ trường; chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_alcubierre_ring | không đạt | Vòng có cung bao quanh, đọc như hình mắt | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_atmosphere_processor | không đạt | Hộp có vòng tròn, gần như chung chung; chưa rõ là máy xử lý khí | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | Thêm ống dẫn và van (z=12); còn chung chung |
| ev_cryogenic_bussard_scoop | đạt | Phễu thu có que đỡ, đọc được là máy hút | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_docking_collar | không đạt | Vòng đồng tâm có chốt, dễ nhầm với gravity_ring | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_generation_ship_hull | đạt | Thân tàu dài kiểu khoang có cửa sổ | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_gravity_ring | không đạt | Bánh xe/vòng nan, dễ nhầm với bishop_ring và docking_collar | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_habitat_dome | đạt | Vòm bán cầu + đế + mái trong, nhận ra là vòm ở | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_heat_shield_tile | đạt | Các viên gạch lục giác ghép nhau | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_hibernation_pod | đạt | Sau khi dựng lại: khoang nằm ngang có giường, chân đỡ (trước đó giống mặt nạ) | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | Dựng lại thân và giường; thêm chân đỡ (z=12) |
| ev_cryogenic_hydroponic_tower | đạt | Tháp đứng có các ô trồng tròn | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_ice_extractor | đạt | Tháp khoan trên khối băng | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_lagrange_relay | đạt | Tam giác với đĩa anten, đọc được là trạm chuyển tiếp | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_laser_broom | đạt | Ống dài với đầu phát chùm sáng | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_mass_driver | đạt | Hai ray song song + thân viên đạn, nhận ra bệ phóng | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_micrometeoroid_bumper | đạt | Tấm có các vòng tròn đệm va đập | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_orbital_tug | đạt | Thân tàu, bình chứa, pha đẩy và cánh phụ | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_refueling_depot | đạt | Bình chứa hình viên thuốc có chân đỡ và ống nạp | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_regolith_printer | đạt | Hộp máy in với cánh tay đùn, nhận ra được máy in | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_sail_deployment_boom | đạt | Cần dài với buồm gấp nếp | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_shield_generator | đạt | Vòm chắn cộng hộp máy phát | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_solar_shade | đạt | Tấm chắn lớn có ô pin và khung đỡ | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |
| ev_cryogenic_warp_field_coil | đạt | Các vòng cuộn xếp chồng, đọc được là cuộn từ | Lớp z=8 thêm dấu sương (+); chiều sâu tách theo lớp, nền hình trùng bản Pressurized | — |

**Tổng đạt: 70  |  Tổng không đạt: 30  |  Số giây làm việc: 540**

Ghi chú cuối: 30 item không đạt là các loại vật có hình chung chung. Đã sửa 4 loại (hibernation, atmosphere, biosignature, quantum), chỉ hibernation đạt. Chưa có lượt sửa thứ hai do giới hạn context của lô.
