# Review lô 039 — tự đánh giá hình 2D và mô hình 2.5D

Cách đánh giá: đọc trực tiếp markup SVG (không render ảnh). "2.5D" xét theo cấu trúc data-z: 0 = thân, 4 = chi tiết, 8 = phụ kiện, 12 = lớp thêm sau khi sửa. Lớp z tách được, nhưng chiều sâu thực tế phụ thuộc renderer.

id | đạt/không đạt | lý do 2D | nhận xét 2.5D | chi tiết đã thêm
---|---|---|---|---
ev_relativistic_mass_driver | đạt | nòng dài, vành cuộn, viên đạn: nhận ra bệ phóng | z0 nòng, z4 cuộn, z8 đạn tách lớp | —
ev_relativistic_orbital_tug | đạt | thân, 4 tấm pin, cụm đẩy: nhận ra tàu kéo | z0 thân, z4 pin, z8 đẩy | —
ev_relativistic_refueling_depot | đạt | hai bồn, ống nối, bơm: nhận ra kho nhiên liệu | z0 bồn, z4 ống, z8 bơm | —
ev_relativistic_lagrange_relay | đạt | vệ tinh có pin và chảo: nhận ra trạm chuyển tiếp | z0 thân, z4 pin, z8 chảo | —
ev_relativistic_solar_shade | không đạt | khung chữ nhật chia ô, khó thấy là tấm chắn nắng | z0 tấm, z4 cần, z8 chi tiết; tách lớp yếu | thêm tia nắng và dây căng (z12), vẫn chung chung
ev_relativistic_atmosphere_processor | đạt | trụ có quạt và ống: nhận ra máy xử lý khí | z0 trụ, z4 quạt, z8 ống | —
ev_relativistic_ice_extractor | đạt | sườn dốc, giàn khoan, băng: nhận ra máy khai thác băng | z0 nền, z4 giàn, z8 chi tiết | —
ev_relativistic_hydroponic_tower | đạt | tháp đứng có các ô cây: nhận ra tháp thủy canh | z0 tháp, z4 cây, z8 chi tiết | —
ev_relativistic_gravity_ring | đạt | vòng và nan hoa: nhận ra trạm vòng quay | z0 vòng, z4 nan, z8 nút | —
ev_relativistic_docking_collar | đạt | vòng đồng tâm có bulông: nhận ra mặt bích ghép nối | z0 vòng, z4 bulông, z8 chốt | —
ev_relativistic_heat_shield_tile | đạt | lưới gạch chữ nhật: nhận ra tấm chắn nhiệt | z0 lưới, z4 gạch, z8 điểm | —
ev_relativistic_sail_deployment_boom | đạt | cần dài có các tam giác buồm gấp: nhận ra cần buồm | z0 cần, z4 buồm, z8 khớp | —
ev_relativistic_warp_field_coil | đạt (sau sửa) | cuộn elip đơn lẻ, chưa rõ là cuộn trường; sau sửa có vòng trường bao quanh | z0 cuộn, z4 lõi, z8 đầu dò, z12 đường trường | thêm elip bao và hai đường trường (z12)
ev_relativistic_alcubierre_ring | đạt (sau sửa) | vòng elip và chấm tròn, chưa rõ là bong bóng; sau sửa có bong bóng và tàu nhỏ | z0 vòng, z4 bong bóng, z8 điểm, z12 tàu | thêm bong bóng elip và tàu nhỏ (z12)
ev_relativistic_bussard_scoop | đạt | phễu có đường từ: nhận ra máy hớt bụi | z0 phễu, z4 đường từ, z8 cửa | —
ev_relativistic_generation_ship_hull | đạt | thân tàu có dải cửa sổ và vòng ở giữa | z0 thân, z4 cửa sổ, z8 vòng | —
ev_relativistic_hibernation_pod | đạt | viên nang có giá đỡ: nhận ra khoang ngủ đông | z0 nang, z4 giá, z8 đường | —
ev_relativistic_shield_generator | đạt | đĩa phát có cung lực: nhận ra máy phát khiên | z0 đế, z4 đĩa và cung, z8 đầu | —
ev_relativistic_micrometeoroid_bumper | đạt (sau sửa) | tấm phẳng với các điểm va đập, chưa đủ rõ; sau sửa có hai tấm và trụ đỡ | z0 tấm, z4 va đập, z8 chi tiết, z12 trụ đỡ | thêm tấm trên, tấm dưới và các trụ đỡ (z12), lớp tách rõ hơn
ev_relativistic_laser_broom | đạt | bệ phát và chùm tia quét: nhận ra chổi laser | z0 đế, z4 bệ, z8 tia | —
ev_relativistic_beacon_buoy | đạt | phao nổi có ăng-ten và sóng: nhận ra phao báo hiệu | z0 phao, z4 cột, z8 sóng | —
ev_relativistic_sub_surface_probe | đạt | đầu dò hình trụ có tang cuộn cáp: nhận ra đầu dò | z0 thân, z4 tang, z8 cảm biến | —
ev_relativistic_europa_drill | đạt | mũi khoan trên lớp băng gợn: nhận ra máy khoan | z0 băng, z4 mũi, z8 chi tiết | —
ev_relativistic_titan_submarine | đạt | thân tàu, tháp chỉ huy, chân vịt: nhận ra tàu ngầm | z0 thân, z4 tháp, z8 chân vịt | —
ev_relativistic_venus_aerostat | đạt | khinh khí cầu có giỏ treo: nhận ra khinh khí cầu | z0 bóng, z4 giỏ, z8 dây | —
ev_relativistic_asteroid_tether | đạt | tiểu hành tinh và dây buộc: nhận ra dây neo | z0 khối đá, z4 dây, z8 đối trọng | —
ev_relativistic_o_neill_cylinder | đạt | trụ dài có dải cửa sổ và gương: nhận ra trụ O'Neill | z0 trụ, z4 cửa sổ, z8 gương | —
ev_relativistic_bishop_ring | không đạt | vòng có nan đối xứng, giống vòng chung; thêm bảng pin vẫn chưa đủ đặc trưng | z0 vòng, z4 nan, z8 chi tiết; tách lớp yếu | thêm bốn bảng pin (z12), vẫn là vòng chung
ev_relativistic_stanford_torus | đạt | xuyến có nan và trục: nhận ra Stanford torus | z0 xuyến, z4 nan, z8 trục | —
ev_relativistic_matrioshka_shell | đạt | các vỏ cầu lồng nhau có chấm vệ tinh: nhận ra Matrioshka | z0 vỏ ngoài, z4 lõi, z8 chấm | —
ev_relativistic_stellar_engine | đạt | sao ở giữa, vòng quanh, bộ thu: nhận ra động cơ sao | z0 sao, z4 vòng, z8 bộ thu | —
ev_relativistic_shkadov_thruster | đạt | sao nhỏ với gương cung lớn: nhận ra bộ đẩy Shkadov | z0 sao và gương, z4 lực đẩy, z8 chi tiết | —
ev_relativistic_black_hole_battery | đạt | khối tối có vòng bồi tụ và cực: nhận ra pin lỗ đen | z0 khối, z4 vòng, z8 cực | —
ev_relativistic_wormhole_stabilizer | đạt | hai vòng nối bằng cổ họng: nhận ra bộ ổn định lỗ sâu | z0 vòng, z4 cổ họng, z8 thanh | —
ev_relativistic_quantum_comm_array | đạt | hàng chảo và đường nối: nhận ra mảng truyền thông | z0 nền, z4 chảo, z8 tia | —
ev_relativistic_exoplanet_telescope | đạt | ống kính, gương, hành tinh nhỏ: nhận ra kính thiên văn | z0 ống, z4 gương, z8 hành tinh | —
ev_relativistic_biosignature_sniffer | đạt | hình nón cảm biến có phân tử: nhận ra máy dò sinh học | z0 nón, z4 chân, z8 phân tử | —
ev_relativistic_seed_vault_pod | đạt | khoang kín có khay hạt: nhận ra kho hạt giống | z0 khoang, z4 khay, z8 đầu | —
ev_autonomous_habitat_dome | đạt | mái vòm có module: nhận ra nhà ở vòm | z0 vòm, z4 vách, z8 cần robot | —
ev_autonomous_regolith_printer | đạt | máy in trên khối đá, có gạch lớp: nhận ra máy in regolith | z0 đế, z4 đầu in, z8 gạch | —
ev_autonomous_mass_driver | đạt | nòng có ray và xe trượt cảm biến: nhận ra bệ phóng tự hành | z0 nòng, z4 cuộn, z8 xe và cảm biến | —
ev_autonomous_orbital_tug | đạt | thân có cánh tay robot: nhận ra tàu kéo tự hành | z0 thân, z4 pin, z8 tay máy | —
ev_autonomous_refueling_depot | đạt | hai bồn và cánh tay tiếp nhiên liệu: nhận ra kho tự hành | z0 bồn, z4 ống, z8 tay máy | —
ev_autonomous_lagrange_relay | đạt | vệ tinh có cảm biến: nhận ra trạm chuyển tiếp tự hành | z0 thân, z4 pin, z8 cảm biến | —
ev_autonomous_solar_shade | đạt | tấm phẳng có drone ở góc: nhận ra tấm chắn nắng tự hành | z0 tấm, z4 drone góc, z8 cần | —
ev_autonomous_atmosphere_processor | đạt | trụ có ống và tay máy: nhận ra máy xử lý khí tự hành | z0 trụ, z4 quạt, z8 ống và tay | —
ev_autonomous_ice_extractor | đạt | sườn băng có cánh tay khoan: nhận ra máy khai thác tự hành | z0 nền, z4 cánh tay, z8 bánh xích | —
ev_autonomous_hydroponic_tower | đạt | tháp có robot chạy trên ray: nhận ra tháp tự hành | z0 tháp, z4 ô cây, z8 ray và robot | —
ev_autonomous_gravity_ring | đạt | vòng có robot bò: nhận ra vòng tự hành | z0 vòng, z4 nan, z8 robot | —
ev_autonomous_docking_collar | đạt | vòng ghép có chốt: nhận ra mặt bích tự động | z0 vòng, z4 chốt, z8 chốt tự động | —
ev_autonomous_heat_shield_tile | đạt | lưới gạch kèm tay máy sửa chữa: nhận ra tấm chắn nhiệt tự hành | z0 lưới, z4 gạch, z8 tay máy | —
ev_autonomous_sail_deployment_boom | đạt | cần có buồm và bộ trải tự động: nhận ra cần buồm tự hành | z0 cần, z4 buồm, z8 cảm biến | —
ev_autonomous_warp_field_coil | không đạt | cuộn elip có drone, vẫn giống cuộn chung; chưa đủ đặc trưng | z0 cuộn, z4 lõi, z8 drone; tách lớp yếu | thêm hai drone hai bên (z12), vẫn chung chung
ev_autonomous_alcubierre_ring | đạt (sau sửa) | vòng và chấm, chưa rõ là bong bóng; sau sửa có bong bóng và tàu | z0 vòng, z4 bong bóng, z8 chấm, z12 tàu | thêm bong bóng elip và tàu nhỏ (z12)
ev_autonomous_bussard_scoop | đạt | phễu có đường từ và cảm biến: nhận ra máy hớt bụi tự hành | z0 phễu, z4 đường từ, z8 cảm biến | —
ev_autonomous_generation_ship_hull | đạt | thân tàu có ô cửa và robot bảo trì: nhận ra thân tàu thế hệ | z0 thân, z4 cửa, z8 robot | —
ev_autonomous_hibernation_pod | đạt | viên nang có giá và cảm biến: nhận ra khoang ngủ tự hành | z0 nang, z4 giá, z8 cảm biến | —
ev_autonomous_shield_generator | đạt | đĩa phát có cung và drone: nhận ra máy phát khiên tự hành | z0 đế, z4 đĩa, z8 drone | —
ev_autonomous_micrometeoroid_bumper | đạt (sau sửa) | tấm phẳng với điểm va đập, chưa đủ rõ; sau sửa có hai tấm và trụ đỡ | z0 tấm, z4 va đập, z8 cảm biến, z12 trụ đỡ | thêm tấm trên, tấm dưới và trụ đỡ (z12)
ev_autonomous_laser_broom | đạt | bệ phát và tia quét, có xích: nhận ra chổi laser tự hành | z0 đế, z4 bệ, z8 tia và bánh | —
ev_autonomous_beacon_buoy | đạt | phao nổi có pin và ăng-ten: nhận ra phao tự hành | z0 phao, z4 cột, z8 pin và sóng | —
ev_autonomous_sub_surface_probe | đạt | đầu dò có tang và kẹp: nhận ra đầu dò tự hành | z0 thân, z4 tang, z8 kẹp | —
ev_autonomous_europa_drill | đạt | mũi khoan và drone trên băng: nhận ra máy khoan tự hành | z0 băng, z4 mũi, z8 drone | —
ev_autonomous_titan_submarine | đạt | thân tàu, cánh tay, cột cảm biến: nhận ra tàu ngầm tự hành | z0 thân, z4 tháp, z8 tay | —
ev_autonomous_venus_aerostat | đạt | khinh khí cầu có giỏ và drone: nhận ra khinh khí cầu tự hành | z0 bóng, z4 giỏ, z8 drone | —
ev_autonomous_asteroid_tether | đạt | tiểu hành tinh có dây và robot leo: nhận ra dây neo tự hành | z0 khối đá, z4 dây và robot, z8 chi tiết | —
ev_autonomous_o_neill_cylinder | đạt | trụ có dải cửa sổ và cánh tay gương: nhận ra trụ O'Neill tự hành | z0 trụ, z4 cửa sổ, z8 gương và tay | —
ev_autonomous_bishop_ring | không đạt | vòng nan giống vòng chung, thêm robot và pin chưa đủ đặc trưng | z0 vòng, z4 nan, z8 chi tiết; tách lớp yếu | thêm bốn bảng pin (z12), vẫn chung chung
ev_autonomous_stanford_torus | đạt | xuyến có nan và robot bảo trì: nhận ra Stanford torus tự hành | z0 xuyến, z4 nan, z8 robot | —
ev_autonomous_matrioshka_shell | đạt | vỏ cầu lồng nhau có drone: nhận ra Matrioshka tự hành | z0 vỏ, z4 lõi, z8 drone | —
ev_autonomous_stellar_engine | đạt | sao, vòng và bộ thu có robot: nhận ra động cơ sao tự hành | z0 sao, z4 vòng, z8 bộ thu | —
ev_autonomous_shkadov_thruster | đạt | sao nhỏ và gương cung có cảm biến: nhận ra bộ đẩy Shkadov tự hành | z0 sao và gương, z4 lực đẩy, z8 cảm biến | —
ev_autonomous_black_hole_battery | đạt | khối tối, vòng và cực có kẹp: nhận ra pin lỗ đen tự hành | z0 khối, z4 vòng, z8 cực và kẹp | —
ev_autonomous_wormhole_stabilizer | không đạt | hai vòng nối cổ họng giống bản thường, thêm tay máy chưa đủ | z0 vòng, z4 cổ họng, z8 thanh; tách lớp yếu | thêm tay máy (z12), vẫn giống bản thường
ev_autonomous_quantum_comm_array | đạt | hàng chảo và đường nối có module: nhận ra mảng truyền thông tự hành | z0 nền, z4 chảo, z8 module | —
ev_autonomous_exoplanet_telescope | đạt | ống kính, gương và bệ định vị: nhận ra kính thiên văn tự hành | z0 ống, z4 gương, z8 bệ | —
ev_autonomous_biosignature_sniffer | đạt | hình nón cảm biến và cần dò: nhận ra máy dò sinh học tự hành | z0 nón, z4 chân, z8 cần | —
ev_autonomous_seed_vault_pod | đạt | khoang kín có khay và tay nạp: nhận ra kho hạt tự hành | z0 khoang, z4 khay, z8 tay nạp | —
ev_self_replicating_habitat_dome | đạt | mái vòm có cần in và module: nhận ra nhà vòm tự nhân bản | z0 vòm, z4 vách, z8 cần in | —
ev_self_replicating_regolith_printer | đạt | máy in trên khối đá có bản sao: nhận ra máy in tự nhân bản | z0 đế, z4 đầu in, z8 bản sao | —
ev_self_replicating_mass_driver | đạt | nòng có cuộn và bản sao bên trên: nhận ra bệ phóng tự nhân bản | z0 nòng, z4 cuộn, z8 bản sao | —
ev_self_replicating_orbital_tug | đạt | thân kèm bản sao phía dưới: nhận ra tàu kéo tự nhân bản | z0 thân, z4 pin, z8 bản sao | —
ev_self_replicating_refueling_depot | đạt | hai bồn, ống, bản sao nhỏ: nhận ra kho nhiên liệu tự nhân bản | z0 bồn, z4 ống, z8 bản sao | —
ev_self_replicating_lagrange_relay | đạt | vệ tinh có chảo và bản sao: nhận ra trạm chuyển tiếp tự nhân bản | z0 thân, z4 pin, z8 chảo | —
ev_self_replicating_solar_shade | không đạt | tấm phẳng và bản sao, vẫn là tấm chung; chưa đủ đặc trưng | z0 tấm, z4 góc, z8 chi tiết; tách lớp yếu | thêm bản sao (z12), vẫn chung chung
ev_self_replicating_atmosphere_processor | đạt | trụ có quạt và bản sao hai bên: nhận ra máy xử lý khí tự nhân bản | z0 trụ, z4 quạt, z8 bản sao | —
ev_self_replicating_ice_extractor | đạt | sườn băng có giàn khoan và bản sao: nhận ra máy khai thác tự nhân bản | z0 nền, z4 giàn, z8 bản sao | —
ev_self_replicating_hydroponic_tower | đạt | tháp có ô cây và module phụ: nhận ra tháp thủy canh tự nhân bản | z0 tháp, z4 ô cây, z8 module | —
ev_self_replicating_gravity_ring | không đạt | vòng và nan giống vòng chung; thêm pod chưa đủ đặc trưng | z0 vòng, z4 nan, z8 nút; tách lớp yếu | thêm hai pod trên dưới (z12), vẫn chung chung
ev_self_replicating_docking_collar | không đạt | vòng ghép giống bản thường; thêm chốt chưa đủ | z0 vòng, z4 bulông, z8 chốt; tách lớp yếu | thêm bốn chốt chéo (z12), vẫn chung chung
ev_self_replicating_heat_shield_tile | đạt | lưới gạch có bản sao và điểm: nhận ra tấm chắn nhiệt | z0 lưới, z4 gạch, z8 điểm | —
ev_self_replicating_sail_deployment_boom | đạt | cần có buồm và bản sao: nhận ra cần buồm tự nhân bản | z0 cần, z4 buồm, z8 bản sao | —
ev_self_replicating_warp_field_coil | đạt (sau sửa) | cuộn elip đơn lẻ, chưa rõ là cuộn trường; sau sửa có vòng trường | z0 cuộn, z4 lõi, z8 đầu, z12 đường trường | thêm elip bao và hai đường trường (z12)
ev_self_replicating_alcubierre_ring | đạt (sau sửa) | vòng và chấm, chưa rõ là bong bóng; sau sửa có bong bóng và tàu | z0 vòng, z4 bong bóng, z8 chấm, z12 tàu | thêm bong bóng elip và tàu nhỏ (z12)
ev_self_replicating_bussard_scoop | đạt | phễu có đường từ và bản sao: nhận ra máy hớt bụi tự nhân bản | z0 phễu, z4 đường từ, z8 bản sao | —
ev_self_replicating_generation_ship_hull | đạt | thân tàu có ô cửa và bệ xây: nhận ra thân tàu tự nhân bản | z0 thân, z4 cửa, z8 bệ | —
ev_self_replicating_hibernation_pod | đạt | viên nang có giá và bản sao: nhận ra khoang ngủ đông tự nhân bản | z0 nang, z4 giá, z8 bản sao | —
ev_self_replicating_shield_generator | đạt | đĩa phát có cung và bản sao: nhận ra máy phát khiên tự nhân bản | z0 đế, z4 đĩa, z8 bản sao | —
ev_self_replicating_micrometeoroid_bumper | đạt (sau sửa) | tấm phẳng có điểm va đập, chưa đủ rõ; sau sửa có hai tấm và trụ đỡ | z0 tấm, z4 va đập, z8 chi tiết, z12 trụ đỡ | thêm tấm trên, tấm dưới và trụ đỡ (z12)
ev_self_replicating_laser_broom | đạt | bệ phát và tia quét, có khối bản sao: nhận ra chổi laser tự nhân bản | z0 đế, z4 bệ, z8 tia | —

Tổng đạt: 92 (trong đó 8 đạt sau sửa)
Tổng không đạt: 8 (ev_relativistic_solar_shade, ev_relativistic_bishop_ring, ev_autonomous_warp_field_coil, ev_autonomous_bishop_ring, ev_autonomous_wormhole_stabilizer, ev_self_replicating_solar_shade, ev_self_replicating_gravity_ring, ev_self_replicating_docking_collar)
Lý do chưa đạt: hình là vòng, tấm hoặc cuộn chung. Đã thêm chi tiết lớp z12 nhưng nét vẫn chung chung. Muốn đạt cần vẽ lại từng vật cụ thể, không chỉ thêm nét.
Số giây làm việc: 736 giây (đo bằng date, từ l039/start_l039.txt)
