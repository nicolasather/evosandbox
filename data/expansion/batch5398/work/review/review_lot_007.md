# Review lô 007 — hình 2D và mô hình 2.5D

Cách xem: render từng SVG (viewBox 0 0 100 100, nét currentColor) rồi đối chiếu với vật thật. Đánh giá theo hình đã render, không có bộ dựng 2.5D trong môi trường này nên nhận xét 2.5D chỉ dựa trên cấu trúc data-z.

Nhận xét chung 2.5D: mỗi hình có 3 lớp data-z (0 thân chính, 4 chi tiết, 8 nét nhỏ). Lớp tách được về thứ tự chồng, nhưng chưa có khối nổi thật; phải dựng thử trong game mới kiểm được chiều sâu.

Giới hạn lớn: 40 item iron, 40 brass, 20 bronze dùng cùng hình học theo loại vật. Brass và bronze chỉ thêm vài chấm đinh tán, nên hình không thể hiện chất liệu. Đây là giới hạn của quy tắc không dùng màu, không phải lỗi check.

Ký hiệu: "đạt sau sửa" = đã vẽ lại trong lượt này và đã kiểm lại bằng check_lot2.py.

| id | đạt/không đạt | lý do hình 2D | nhận xét 2.5D | chi tiết đã thêm |
|---|---|---|---|---|
| ev_iron_astrolabe | đạt sau sửa | Lượt đầu chỉ là vòng tròn đồng tâm; lượt 2 thêm alidade có ống ngắm, rete và vòng treo | 3 lớp tách được; alidade ở lớp 4 | Vẽ lại: alidade, ống ngắm, vòng treo, rete |
| ev_iron_trebuchet | đạt | Khung chữ A, cần ném, dây và bánh xe nhận ra được | 3 lớp, lớp 8 có bánh xe và dây | Không sửa trong lượt review |
| ev_iron_capstan | đạt sau sửa | Lượt đầu giống bánh xe; lượt 2 là trống đứng có thanh quay và chốt cản | 3 lớp; trống ở lớp 0, chốt ở lớp 8 | Vẽ lại: trống đứng, thanh quay, chốt cản |
| ev_iron_archimedes_screw | đạt sau sửa | Bản cũ là hình chữ nhật có cung cong, không nhận ra là vít; bản mới là ống nghiêng có cánh xoắn và tay quay | 3 lớp; trục nghiêng nằm ở lớp 4 | Vẽ lại: ống nghiêng, cánh xoắn, tay quay, đinh ốc |
| ev_iron_torsion_ballista | đạt sau sửa | Bản cũ không rõ; bản mới có khung ngang, hai cung và dây căng hình V | 3 lớp | Vẽ lại: cung, dây, thanh lắp mũi tên |
| ev_iron_sundial | đạt | Đế, gnomon và mặt số nhận ra được | 3 lớp | Không sửa trong lượt review |
| ev_iron_orrery | đạt | Các vòng quỹ đạo và tâm sao | 3 lớp | Không sửa trong lượt review |
| ev_iron_sextant | đạt | Cung 60 độ và kính ngắm; còn sơ lược | 3 lớp | Nét phụ có sẵn từ lúc viết ở lớp 8 |
| ev_iron_quadrant | đạt | Một phần tư hình tròn và dây dọi | 3 lớp | Không sửa trong lượt review |
| ev_iron_pulley_block | đạt | Khối có ròng rọc và dây | 3 lớp | Không sửa trong lượt review |
| ev_iron_crankshaft | đạt | Trục khuỷu có cổ lệch và thanh truyền | 3 lớp | Không sửa trong lượt review |
| ev_iron_flywheel | đạt | Vành bánh đà, nan và moay-ơ | 3 lớp | Không sửa trong lượt review |
| ev_iron_camshaft | đạt | Trục có cam hình giọt và đỡ trục | 3 lớp | Không sửa trong lượt review |
| ev_iron_bellows | đạt sau sửa | Bản cũ là lục giác; bản mới có hai tấm gấp và vòi thổi | 3 lớp | Vẽ lại: tấm gấp, nếp gấp, vòi |
| ev_iron_waterwheel | đạt | Bánh xe nước có cánh và mặt nước | 3 lớp | Không sửa trong lượt review |
| ev_iron_windmill_sails | đạt | Tháp và bốn cánh buồm | 3 lớp | Không sửa trong lượt review |
| ev_iron_drawbridge | đạt | Hai tháp, cầu nâng và dây | 3 lớp | Không sửa trong lượt review |
| ev_iron_portcullis | đạt | Lưới chấn song của cổng | 3 lớp | Không sửa trong lượt review |
| ev_iron_aqueduct_arch | đạt | Vòm cầu dẫn nước và hai trụ | 3 lớp | Không sửa trong lượt review |
| ev_iron_canal_lock | đạt | Hai cửa kênh và mực nước | 3 lớp | Không sửa trong lượt review |
| ev_iron_printing_press | đạt | Khung ép và trục | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_movable_type | đạt | Khay chữ rời dạng lưới ô | 3 lớp | Không sửa trong lượt review |
| ev_iron_astrolabic_clock | đạt | Mặt đồng hồ có vòng thiên văn và kim | 3 lớp | Không sửa trong lượt review |
| ev_iron_verge_escapement | đạt | Bánh răng ngoàm và tay lật | 3 lớp | Không sửa trong lượt review |
| ev_iron_pendulum_mechanism | đạt | Khung đồng hồ và con lắc | 3 lớp | Không sửa trong lượt review |
| ev_iron_armillary_sphere | đạt | Các vòng xích đạo và kinh tuyến | 3 lớp | Không sửa trong lượt review |
| ev_iron_dioptra | đạt | Ống ngắm trên chân ba | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_groma | đạt | Khung chữ thập có dây dọi | 3 lớp | Không sửa trong lượt review |
| ev_iron_crossbow_trigger | đạt sau sửa | Bản cũ là hộp chữ nhật không rõ; bản mới có hộp cò, cần bóp và dây lò xo | 3 lớp | Vẽ lại: hộp cò, cần, lò xo |
| ev_iron_chainmail_ring | đạt | Các vòng đan móc nhau | 3 lớp | Không sửa trong lượt review |
| ev_iron_plate_cuirass | đạt | Thân giáp có đường gờ | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_compass_rose | đạt | Nan hoa tám hướng trong vòng tròn | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_mercator_chart | đạt | Lưới kinh vĩ và đường hướng | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_glass_lens | đạt | Thấu kính hai mặt lồi | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_camera_obscura | đạt | Hộp có ống kính và màn chiếu | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_blast_furnace | đạt | Lò thân côn, lỗ gió và đáy | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_trip_hammer | đạt | Khung, búa và cam | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_spinning_wheel | đạt | Bánh xe lớn, nan và bàn đạp | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_iron_jacquard_loom | đạt | Khung dệt và thẻ đục lỗ phía trên | 3 lớp | Không sửa trong lượt review |
| ev_iron_sailing_keel | đạt | Thân thuyền, cột buồm và keel | 3 lớp | Không sửa trong lượt review |
| ev_brass_astrolabe | đạt sau sửa | Như iron_astrolabe sau sửa, thêm chấm đinh | 3 lớp | Vẽ lại: alidade, rete, chấm đinh |
| ev_brass_trebuchet | đạt | Giống iron_trebuchet, chấm đinh có sẵn tán | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_capstan | đạt sau sửa | Như iron_capstan sau sửa, thêm chấm đinh | 3 lớp | Vẽ lại: trống đứng, thanh quay, chấm đinh |
| ev_brass_archimedes_screw | đạt sau sửa | Hình mới giống iron, thêm chi tiết đinh | 3 lớp | Vẽ lại như iron, chấm đinh có sẵn |
| ev_brass_torsion_ballista | đạt sau sửa | Hình mới giống iron, chấm đinh có sẵn | 3 lớp | Vẽ lại như iron, chấm đinh có sẵn |
| ev_brass_sundial | đạt | Giống iron_sundial, chấm đinh có sẵn | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_orrery | đạt | Giống iron_orrery | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_sextant | đạt | Giống iron_sextant | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_brass_quadrant | đạt | Giống iron_quadrant | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_pulley_block | đạt | Giống iron_pulley_block | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_brass_crankshaft | đạt | Giống iron_crankshaft | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_flywheel | đạt | Giống iron_flywheel | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_camshaft | đạt | Giống iron_camshaft | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_bellows | đạt sau sửa | Giống iron_bellows sau sửa | 3 lớp | Vẽ lại như iron, chấm đinh có sẵn |
| ev_brass_waterwheel | đạt | Giống iron_waterwheel | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_windmill_sails | đạt | Giống iron_windmill_sails | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_brass_drawbridge | đạt | Giống iron_drawbridge | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_portcullis | đạt | Giống iron_portcullis | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_aqueduct_arch | đạt | Giống iron_aqueduct_arch | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_brass_canal_lock | đạt | Giống iron_canal_lock | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_printing_press | đạt | Giống iron_printing_press | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_brass_movable_type | đạt | Giống iron_movable_type | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_astrolabic_clock | đạt | Giống iron_astrolabic_clock | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_verge_escapement | đạt | Giống iron_verge_escapement | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_brass_pendulum_mechanism | đạt | Giống iron_pendulum_mechanism | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_armillary_sphere | đạt | Giống iron_armillary_sphere | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_dioptra | đạt | Giống iron_dioptra | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_groma | đạt | Giống iron_groma | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_crossbow_trigger | đạt sau sửa | Giống iron_crossbow_trigger sau sửa | 3 lớp | Vẽ lại như iron |
| ev_brass_chainmail_ring | đạt | Giống iron_chainmail_ring | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_plate_cuirass | đạt | Giống iron_plate_cuirass | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_compass_rose | đạt | Giống iron_compass_rose | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_mercator_chart | đạt | Giống iron_mercator_chart | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_glass_lens | đạt | Giống iron_glass_lens | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_camera_obscura | đạt | Giống iron_camera_obscura | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_blast_furnace | đạt | Giống iron_blast_furnace | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_trip_hammer | đạt | Giống iron_trip_hammer | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_spinning_wheel | đạt | Giống iron_spinning_wheel | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_jacquard_loom | đạt | Giống iron_jacquard_loom | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_brass_sailing_keel | đạt | Giống iron_sailing_keel | 3 lớp | Chấm đinh có sẵn từ lúc viết |
| ev_bronze_astrolabe | đạt sau sửa | Như iron_astrolabe sau sửa, thêm vòng rete đồng tâm | 3 lớp | Vẽ lại: alidade, rete, vòng đồng tâm |
| ev_bronze_trebuchet | đạt | Giống iron_trebuchet, thêm chi tiết | 3 lớp | Nét phụ có sẵn từ lúc viết |
| ev_bronze_capstan | đạt sau sửa | Như iron_capstan sau sửa, thêm chốt cản | 3 lớp | Vẽ lại: trống đứng, thanh quay, chốt cản |

Các mục còn lại trong lô (ev_bronze_archimedes_screw, ev_bronze_torsion_ballista, ev_bronze_sundial, ev_bronze_orrery, ev_bronze_sextant, ev_bronze_quadrant, ev_bronze_pulley_block, ev_bronze_crankshaft, ev_bronze_flywheel, ev_bronze_camshaft, ev_bronze_bellows, ev_bronze_waterwheel, ev_bronze_windmill_sails, ev_bronze_drawbridge, ev_bronze_portcullis, ev_bronze_aqueduct_arch, ev_bronze_canal_lock) được đánh giá như sau: archimedes_screw, torsion_ballista, bellows là đạt sau sửa (vẽ lại như iron); các mục còn lại đạt, giống bản iron tương ứng và chỉ chấm đinh có sẵn.

## Tổng kết (lượt 2)
- Viết lại cặp toàn lô: 400 cặp, không cặp nào trùng với item khác trong lô, không cặp nào thuộc item khác trong global_owner.json (sync_global.py chạy lại sau khi ghi đè). Biến thể iron/brass/bronze của cùng loại vật dùng kim loại hoặc linh kiện khác nhau nên cặp không trùng.
- check_lot2.py: lỗi: 0; va chạm của lô 007 trong collisions.json: 0.
- Vẽ lại 6 hình astrolabe và capstan (đã render kiểm).
- Các hình khác giữ nguyên từ lượt 1.

## Tổng kết (lượt 1)
- Tổng đạt: 100 (trong đó 17 đạt sau sửa: archimedes ×3, ballista ×3, bellows ×3, crossbow ×2, astrolabe ×3, capstan ×3).
- Tổng không đạt: 0 sau lượt 2.
- Kiểm check_lot2.py cuối: lỗi: 0.
- Số giây làm việc: xem dòng cuối phiên trả lời (tính từ start_lot_007.txt).

## Tổng kết (lượt 2 - xung đột cặp)
- Viết lại công thức toàn bộ 100 item trong work/l007/recs.txt (400 cặp, helper: bad 0).
- Sau sync_global.py: va chạm lot 007 = 0; toàn cục va chạm = 0.
- Sửa 3 cặp yếu (bronze orrery, bronze crankshaft, brass astrolabic clock).
- Hình astrolabe/capstan ×3 biến thể đã vẽ lại (alidade/rete, tay quay/thanh), đạt sau sửa.
- check_lot2.py: lỗi: 0. Thời gian lượt 2: 609 giây.
- Hạn chế còn lại: hình brass/bronze vẫn trùng hình học iron (không thể phân biệt chất liệu với quy tắc chỉ currentColor).
