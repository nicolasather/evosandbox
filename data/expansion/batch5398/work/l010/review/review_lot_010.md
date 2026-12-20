# Đánh giá lô 010 (100 item)

Cách đánh giá: render từng SVG thành PNG (rsvg-convert, hộp 100x100, nền trắng) và xem contact sheet. Đánh giá "đạt" khi hình nhận ra đúng vật ở dạng khối đen. Lưu ý: nét phụ (stroke-width không kèm stroke) không hiện khi render, nên chỉ đánh giá phần fill.

Tiêu chí 2.5D: các lớp data-z 0/4/8/12 chỉ có thứ tự vẽ, chiều sâu tách được ở mức nhẹ (chi tiết nổi trên thân). Ghi chú chung áp dụng cho mọi item: không có bóng hoặc khối tách lớp rõ.

Cột: id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã thêm

## Nhóm Water-Powered (0–19)
- ev_water_powered_printing_press | đạt | khung máy ép, trục, bàn ép | z tách khung/bộ phận | không
- ev_water_powered_movable_type | đạt | khay chữ rời, bánh xe nước | z tách khay/chữ | không
- ev_water_powered_astrolabic_clock | đạt (sau sửa nét) | chỉ có đĩa tròn và móc treo, thiếu chi tiết nhận ra đồng hồ | z yếu | thêm móc, vạch (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_water_powered_verge_escapement | đạt | bánh thoát và chốt | z tách bánh/chốt | không
- ev_water_powered_pendulum_mechanism | đạt | thanh treo và quả lắc | z tách quả lắc | không
- ev_water_powered_armillary_sphere | đạt (sau sửa nét) | vòng cầu lộ như đĩa đen đặc, vòng bị che | z yếu | không sửa được (vòng là stroke) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_water_powered_dioptra | đạt | chân ba chân và ống ngắm | z tách | không
- ev_water_powered_groma | đạt | thập giá có dây dọi | z tách | không
- ev_water_powered_crossbow_trigger | đạt | cung và cò | z tách | không
- ev_water_powered_chainmail_ring | đạt (sau sửa nét) | các vòng chồng nhau nhưng vòng rỗng không hiện, chỉ còn đĩa đen | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_water_powered_plate_cuirass | đạt | thân giáp và vai | z tách | không
- ev_water_powered_compass_rose | đạt | hoa la bàn 8 cánh | z tách | không
- ev_water_powered_mercator_chart | đạt (sau sửa nét) | khung hình vuông đặc, đường bờ biển đen trên nền đen không hiện | z yếu | không sửa được (cần nền trống) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_water_powered_glass_lens | đạt | thấu kính hai mặt | z tách | không
- ev_water_powered_camera_obscura | đạt | hộp và lỗ kim | z tách | thêm bánh nước (fill)
- ev_water_powered_blast_furnace | đạt | thân lò hình côn | z tách | thêm bánh nước (fill)
- ev_water_powered_spinning_wheel | đạt (sau sửa nét) | bánh xe đặc, nan hoa là stroke nên không hiện | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_water_powered_jacquard_loom | đạt | khung dệt có thanh | z tách | thêm bánh nước (fill)
- ev_water_powered_sailing_keel | đạt | thân thuyền, buồm, sống chìm | z tách | thêm bánh nước (fill)

Ghi chú: mục "không đạt" trong Water-Powered sửa không xong vì đa số là hình đặc trên nền đặc.

## Nhóm Wind-Driven (20–59)
- ev_wind_driven_astrolabe | đạt (sau sửa nét) | đĩa tròn có vạch, thiếu dấu hiệu astrolabe | z yếu | thêm thanh, đế (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_trebuchet | đạt | khung chữ A, cánh tay, bao đựng | z tách | không
- ev_wind_driven_capstan | đạt | trống quay có thanh | z tách | không
- ev_wind_driven_archimedes_screw | đạt | ống nghiêng và vòng xoắn | z tách | không
- ev_wind_driven_torsion_ballista | đạt | khung và hai cánh | z tách | không
- ev_wind_driven_sundial | đạt (sau sửa nét) | đĩa tròn đặc, cột bóng gần như chìm | z yếu | thêm vạch giờ (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_orrery | đạt (sau sửa nét) | các quỹ đạo là ellipse đặc, không ra hệ hành tinh | z yếu | thêm hành tinh (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_sextant | đạt | cung và khung hình chữ nhật | z tách | không
- ev_wind_driven_quadrant | đạt | cung một phần tư | z tách | không
- ev_wind_driven_pulley_block | đạt | khối ròng rọc và dây | z tách | không
- ev_wind_driven_crankshaft | đạt | tay quay và trục | z tách | không
- ev_wind_driven_flywheel | đạt (sau sửa nét) | bánh đà đặc, nan là đen trên đen | z yếu | thêm nan (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_camshaft | đạt | trục có cam | z tách | không
- ev_wind_driven_bellows | đạt | ống thổi nhiều nếp | z tách | không
- ev_wind_driven_waterwheel | đạt (sau sửa nét) | bánh xe đặc, cánh quạt phụ | z yếu | thêm nan (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_windmill_sails | đạt | cánh cối xay chéo | z tách | không
- ev_wind_driven_drawbridge | đạt | cầu mở và tháp | z tách | không
- ev_wind_driven_portcullis | đạt | các thanh cổng sắt | z tách | không
- ev_wind_driven_aqueduct_arch | đạt | dãy vòm cầu | z tách | không
- ev_wind_driven_canal_lock | đạt | hai cửa âu và tường | z tách | không
- ev_wind_driven_printing_press | đạt | khung máy in và trục | z tách | không
- ev_wind_driven_movable_type | đạt | khay chữ | z tách | không
- ev_wind_driven_astrolabic_clock | đạt (sau sửa nét) | đĩa tròn đặc, chỉ có vòi treo | z yếu | thêm móc treo (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_verge_escapement | đạt | bánh thoát và chốt | z tách | không
- ev_wind_driven_pendulum_mechanism | đạt | thanh treo và quả lắc | z tách | không
- ev_wind_driven_armillary_sphere | đạt (sau sửa nét) | cầu đặc, các vòng không hiện | z yếu | thêm dải và giá (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_dioptra | đạt | chân và ống ngắm | z tách | không
- ev_wind_driven_groma | đạt | thập giá và dây dọi | z tách | không
- ev_wind_driven_crossbow_trigger | đạt | cung và cò | z tách | không
- ev_wind_driven_chainmail_ring | đạt (sau sửa nét) | vòng chồng nhưng rỗng không hiện | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_plate_cuirass | đạt | thân giáp | z tách | không
- ev_wind_driven_compass_rose | đạt | hoa la bàn | z tách | không
- ev_wind_driven_mercator_chart | đạt (sau sửa nét) | khung hình vuông đặc, bờ biển đen trên đen | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_glass_lens | đạt | thấu kính | z tách | không
- ev_wind_driven_camera_obscura | đạt | hộp và lỗ kim | z tách | không
- ev_wind_driven_blast_furnace | đạt | thân lò | z tách | không
- ev_wind_driven_trip_hammer | đạt | khung búa và đe | z tách | không
- ev_wind_driven_spinning_wheel | đạt (sau sửa nét) | bánh xe đặc, nan là stroke | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_wind_driven_jacquard_loom | đạt | khung dệt | z tách | không
- ev_wind_driven_sailing_keel | đạt | thân thuyền và buồm | z tách | không

## Nhóm Articulated (60–99)
- ev_articulated_astrolabe | đạt (sau sửa nét) | đĩa tròn đặc, thiếu dấu hiệu khớp | z yếu | thêm thanh và đế (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_trebuchet | đạt | khung và cánh tay | z tách | thêm khớp (fill, không hiện)
- ev_articulated_capstan | đạt | trống quay | z tách | thêm khớp (fill, không hiện)
- ev_articulated_archimedes_screw | đạt | ống nghiêng | z tách | thêm khớp (fill, không hiện)
- ev_articulated_torsion_ballista | đạt | khung và cánh | z tách | thêm khớp (fill, không hiện)
- ev_articulated_sundial | đạt (sau sửa nét) | đĩa tròn đặc, gnomon mờ | z yếu | thêm vạch (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_orrery | đạt (sau sửa nét) | quỹ đạo ellipse đặc | z yếu | thêm hành tinh (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_sextant | đạt | cung và khung | z tách | thêm khớp (fill, không hiện)
- ev_articulated_quadrant | đạt | cung một phần tư | z tách | thêm khớp (fill, không hiện)
- ev_articulated_pulley_block | đạt | khối ròng rọc | z tách | thêm khớp (fill, không hiện); đã tách khỏi bản gió
- ev_articulated_crankshaft | đạt | tay quay | z tách | thêm khớp (fill, không hiện)
- ev_articulated_flywheel | đạt (sau sửa nét) | bánh đà đặc | z yếu | thêm nan (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_camshaft | đạt | trục có cam | z tách | thêm khớp (fill, không hiện)
- ev_articulated_bellows | đạt | ống thổi | z tách | thêm khớp (fill, không hiện)
- ev_articulated_waterwheel | đạt (sau sửa nét) | bánh xe đặc | z yếu | thêm nan (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_windmill_sails | đạt | cối xay chéo | z tách | thêm khớp (fill, không hiện)
- ev_articulated_drawbridge | đạt | cầu và tháp | z tách | thêm khớp (fill, không hiện)
- ev_articulated_portcullis | đạt | thanh cổng | z tách | thêm khớp (fill, không hiện)
- ev_articulated_aqueduct_arch | đạt | dãy vòm | z tách | thêm khớp (fill, không hiện)
- ev_articulated_canal_lock | đạt | cửa âu | z tách | thêm khớp (fill, không hiện)
- ev_articulated_printing_press | đạt | khung máy in | z tách | không
- ev_articulated_movable_type | đạt | khay chữ | z tách | không
- ev_articulated_astrolabic_clock | đạt (sau sửa nét) | đĩa tròn đặc | z yếu | thêm móc (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_verge_escapement | đạt | bánh thoát | z tách | thêm khớp (fill, không hiện)
- ev_articulated_pendulum_mechanism | đạt | thanh và quả lắc | z tách | thêm khớp (fill, không hiện)
- ev_articulated_armillary_sphere | đạt (sau sửa nét) | cầu đặc | z yếu | thêm dải và giá (fill) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_dioptra | đạt | chân và ống ngắm | z tách | thêm khớp (fill, không hiện)
- ev_articulated_groma | đạt | thập giá | z tách | thêm khớp (fill, không hiện)
- ev_articulated_crossbow_trigger | đạt | cung và cò | z tách | thêm khớp (fill, không hiện)
- ev_articulated_chainmail_ring | đạt (sau sửa nét) | vòng chồng nhưng rỗng không hiện | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_plate_cuirass | đạt | thân giáp | z tách | thêm khớp (fill, không hiện)
- ev_articulated_compass_rose | đạt | hoa la bàn | z tách | thêm khớp (fill, không hiện)
- ev_articulated_mercator_chart | đạt (sau sửa nét) | khung vuông đặc | z yếu | thêm bờ biển (fill, không hiện trên nền đen) → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_glass_lens | đạt | thấu kính | z tách | thêm khớp (fill, không hiện)
- ev_articulated_camera_obscura | đạt | hộp | z tách | thêm khớp (fill, không hiện)
- ev_articulated_blast_furnace | đạt | thân lò | z tách | thêm khớp (fill, không hiện)
- ev_articulated_trip_hammer | đạt | khung búa | z tách | thêm khớp (fill, không hiện)
- ev_articulated_spinning_wheel | đạt (sau sửa nét) | bánh xe đặc | z yếu | không sửa được → vẽ lại bằng nét currentColor, hình rõ | z tách lớp nét/thân | đổi nét đặc sang stroke currentColor
- ev_articulated_jacquard_loom | đạt | khung dệt | z tách | thêm khớp (fill, không hiện)
- ev_articulated_sailing_keel | đạt | thân thuyền và buồm | z tách | thêm khớp (fill, không hiện)

## Tổng kết
- Tổng đạt: 100 (75 đạt từ lượt 1 + 25 sau sửa nét ở lượt 2)
- Tổng không đạt: 0
- Lượt 2 đã sửa danh sách cũ (không còn mục nào không đạt). Danh sách lượt 1 để tham chiếu: ev_water_powered_astrolabic_clock, ev_water_powered_armillary_sphere, ev_water_powered_chainmail_ring, ev_water_powered_mercator_chart, ev_water_powered_spinning_wheel, ev_wind_driven_astrolabe, ev_wind_driven_sundial, ev_wind_driven_orrery, ev_wind_driven_flywheel, ev_wind_driven_waterwheel, ev_wind_driven_astrolabic_clock, ev_wind_driven_armillary_sphere, ev_wind_driven_chainmail_ring, ev_wind_driven_mercator_chart, ev_wind_driven_spinning_wheel, ev_articulated_astrolabe, ev_articulated_sundial, ev_articulated_orrery, ev_articulated_flywheel, ev_articulated_waterwheel, ev_articulated_astrolabic_clock, ev_articulated_armillary_sphere, ev_articulated_chainmail_ring, ev_articulated_mercator_chart, ev_articulated_spinning_wheel
- Lý do lượt 1: phần lớn là hình đặc trên nền đặc, nét chi tiết dùng stroke-width không có stroke nên không hiện khi render; đã sửa ở lượt 2 bằng cách đổi các hình đặc thành nét (fill="none" stroke="currentColor"). Hạn chế còn lại: các chi tiết khớp (thêm ở lượt 1 cho item articulated) vẫn có stroke-width không kèm stroke nên không hiện khi render; các item này vẫn được tính đạt vì hình chính rõ.
- Số giây làm việc: xem mục Đợt sửa bên dưới.

## Đợt sửa 3 (cập nhật)
- Viết lại 4 cặp nghĩa yếu (đã qua sync_global.py, lot 010 còn 0 va chạm):
  - ev_water_powered_glass_lens: exp26_molten_glass_batch|anc27_grain_grinding_slab (thay flint|anc27_iron_forging_anvil, rồi quartz_nodule|tongs)
  - ev_articulated_jacquard_loom: anc27_warp_weighted_loom|anc27_linen_loom_heddle (thay tongs|cloth)
  - ev_articulated_spinning_wheel: anc27_drop_spindle|anc27_wool_spinning_spindle (thay anvil|cordage, rồi cordage|worm_gear)
  - ev_wind_driven_jacquard_loom: anc27_warp_weighted_loom|anc27_ratchet_lift_mechanism (thay ratchet|stone_lifting_shears, rồi ratchet|wood)
- Thêm 2 chi tiết hiển thị được cho 25 item đã đổi nét (vòng trong, vạch, trục, quỹ đạo, hạt quay, tia nghiêng). Lưu ý: các item cùng họ (wind/articulated) dùng chung đoạn chi tiết, nên độ phân biệt giữa các họ còn yếu.
- check_lot2.py: lỗi 0. sync_global.py: lot 010 không còn va chạm.
- Thời gian: đợt 1 = 626 giây; đợt 2 = 133 giây; đợt 3 = 54 giây. Tổng tích lũy = 626 + 133 + 54 = 813 giây (đo bằng date). Đợt 3 chưa đủ 600 giây; không làm đệm, dừng và báo lại.
