# Đánh giá lô 004 — hình 2D và mô hình 2.5D

Quy ước: `data-z` 0 = thân, 4 = chi tiết, 8 = điểm sáng/nhãn phụ, 12 = lớp trên cùng. Mô hình 2.5D dựng từ cùng SVG, nên chiều sâu chỉ đến từ thứ tự lớp; mọi item có đủ 4 lớp, nhưng độ tách chiều sâu thật sự phụ thuộc vào hệ thống dựng 2.5D (chưa kiểm tại game).
Ghi chú chung: 40 item composite và 40 item flaked dùng lại khung hình của cùng vật với burnished (ví dụ "Copper Awl" ở ba biến thể); biến thể chỉ khác bằng vài chi tiết (dây quấn, mép gãy), nên cùng một vật có hình gần giống nhau.

| id | đạt/không đạt | lý do hình 2D | nhận xét 2.5D | chi tiết đã thêm |
|---|---|---|---|---|
| ev_burnished_copper_awl | đạt | cán và mũi nhọn nhận ra được | 4 lớp, tách thân/chi tiết | vết mài, bóng sáng |
| ev_burnished_flax_fiber | đạt | thân lanh với quả nang | 4 lớp | vẽ lại: 4 thân, 5 quả nang, dải buộc (sau sửa) |
| ev_burnished_rawhide_strap | đạt | dải da với khóa | 4 lớp | đường khâu, lỗ |
| ev_burnished_slate_tile | đạt | phiến phẳng có vân | 4 lớp | vân đá |
| ev_burnished_sandstone_quern | đạt | đĩa cối có lỗ tâm | 4 lớp | rãnh mài |
| ev_burnished_granite_mortar | đạt | lòng cối lõm | 4 lớp | vành, vết đục |
| ev_burnished_tallow_candle | đạt | cây nến có ngọn lửa | 4 lớp | sợi khói, gờ nến |
| ev_burnished_beeswax_seal | đạt | con dấu tròn có ký hiệu | 4 lớp | ký hiệu, giọt sáp (sau sửa) |
| ev_burnished_pitch_torch | đạt | đuốc có ngọn lửa | 4 lớp | vệt nhựa, tia lửa |
| ev_burnished_wicker_shield | đạt | khiên đan có khung | 4 lớp | đường đan, tay cầm |
| ev_burnished_leather_sling | không đạt | sau 2 lần vẽ vẫn giống túi/bao hơn dây ném (loop đã vẽ, dây còn yếu) | 4 lớp | loop, dây, túi, viên đá (chưa đủ) |
| ev_burnished_obsidian_mirror | đạt | gương tròn có cán | 4 lớp | phản chiếu |
| ev_burnished_jade_chisel | đạt | đục có cán và lưỡi | 4 lớp | vân lưỡi |
| ev_burnished_amber_pendant | đạt | mặt dây giọt có vòng treo | 4 lớp | vân hổ phách |
| ev_burnished_quartz_drill | đạt | mũi khoan xoắn nhọn | 4 lớp | rãnh xoắn, mặt tinh thể |
| ev_burnished_pumice_scraper | đạt | khối đá xốp có lỗ | 4 lớp | lỗ xốp, mép cạo |
| ev_burnished_horn_spoon | đạt | thìa có cán (sau sửa) | 4 lớp | vân sừng |
| ev_burnished_bamboo_tube | đạt | ống có đốt | 4 lớp | đốt, vòng |
| ev_burnished_soapstone_bowl | đạt | bát có chân đế | 4 lớp | khắc hoa văn |
| ev_burnished_terracotta_pipe | đạt | tẩu có nồi | 4 lớp | vân đất nung |
| ev_composite_flint_blade | đạt | lưỡi tam giác có cán quấn | 4 lớp | vết đập |
| ev_composite_obsidian_spearhead | đạt | đầu mũi giáo có ống tra | 4 lớp | dây quấn |
| ev_composite_basalt_adze | đạt | rìu có cán cong | 4 lớp | dây buộc |
| ev_composite_antler_harpoon | đạt | lao có ngạnh | 4 lớp | ngạnh, dây |
| ev_composite_sinew_cord | đạt | hai sợi uốn song song, đọc là dây gân (vòng 2 lần vẽ lại) | 4 lớp | vẽ lại: 2 sợi, nút đầu dây (vòng 2) |
| ev_composite_birch_pitch | đạt | mảnh vỏ và cục nhựa | 4 lớp | giọt nhựa |
| ev_composite_bone_needle | đạt | kim có lỗ xỏ | 4 lớp | vết xương |
| ev_composite_ochre_pigment | đạt | chậu đựng bột màu (sau sửa) | 4 lớp | đống bột, đĩa |
| ev_composite_reeds_basket | đạt | giỏ đan có quai | 4 lớp | đường đan |
| ev_composite_clay_vessel | đạt | bình đất có miệng | 4 lớp | hoa văn |
| ev_composite_bronze_ingot | đạt | thỏi trapezoid có vân | 4 lớp | vân đúc |
| ev_composite_tin_ore | đạt (yếu) | cục đá đa giác có đốm, đọc là quặng; chưa đặc trưng thiếc | 4 lớp | vẽ lại: đá đa giác, vân, đốm (vòng 2) |
| ev_composite_arsenic_bronze | đạt | hai thỏi chồng nhau | 4 lớp | đốm |
| ev_composite_charcoal_kiln | đạt | lò vòm có cửa | 4 lớp | khói |
| ev_composite_limestone_block | đạt | khối đá ba mặt | 4 lớp | vân đá |
| ev_composite_cedar_plank | đạt | ván dài có vân gỗ | 4 lớp | mắt gỗ |
| ev_composite_hemp_rope | đạt | cuộn dây thừng (vòng elip đồng tâm) | 4 lớp | đuôi dây (sau sửa) |
| ev_composite_linen_cloth | đạt | tấm vải có nếp gấp | 4 lớp | sợi dọc, sợi ngang |
| ev_composite_ivory_comb | đạt | lược có răng | 4 lớp | răng lược |
| ev_composite_shell_bead | đạt | vỏ sò với hạt | 4 lớp | lỗ xuyên |
| ev_composite_copper_awl | đạt | awl với cán | 4 lớp | dây quấn |
| ev_composite_flax_fiber | đạt | thân lanh với quả nang (sau sửa) | 4 lớp | quả nang |
| ev_composite_rawhide_strap | đạt | dải da khóa | 4 lớp | lỗ |
| ev_composite_slate_tile | đạt | phiến đá | 4 lớp | vân |
| ev_composite_sandstone_quern | đạt | cối đĩa | 4 lớp | rãnh |
| ev_composite_granite_mortar | đạt | cối đá lõm | 4 lớp | vành |
| ev_composite_tallow_candle | đạt | nến có ngọn | 4 lớp | khói |
| ev_composite_beeswax_seal | đạt | dấu sáp có dải ruy băng (sau sửa) | 4 lớp | huy hiệu, ruy băng |
| ev_composite_pitch_torch | đạt | đuốc | 4 lớp | ngọn |
| ev_composite_wicker_shield | đạt | khiên đan | 4 lớp | đường đan |
| ev_composite_leather_sling | không đạt | như biến thể burnished, vẫn giống túi | 4 lớp | chưa đủ |
| ev_composite_obsidian_mirror | đạt | gương | 4 lớp | phản chiếu |
| ev_composite_jade_chisel | đạt | đục | 4 lớp | vân |
| ev_composite_amber_pendant | đạt | mặt dây | 4 lớp | vân |
| ev_composite_quartz_drill | đạt | mũi khoan | 4 lớp | rãnh |
| ev_composite_pumice_scraper | đạt | khối đá xốp | 4 lớp | lỗ |
| ev_composite_horn_spoon | đạt | thìa (sau sửa) | 4 lớp | vân |
| ev_composite_bamboo_tube | đạt | ống đốt | 4 lớp | đốt |
| ev_composite_soapstone_bowl | đạt | bát | 4 lớp | khắc |
| ev_composite_terracotta_pipe | đạt | tẩu | 4 lớp | vân |
| ev_flaked_flint_blade | đạt | lưỡi có mép gãy | 4 lớp | vết tách |
| ev_flaked_obsidian_spearhead | đạt | mũi giáo mép gãy | 4 lớp | ống tra |
| ev_flaked_basalt_adze | đạt | rìu mép gãy | 4 lớp | dây |
| ev_flaked_antler_harpoon | đạt | lao có ngạnh | 4 lớp | ngạnh |
| ev_flaked_sinew_cord | đạt (yếu) | nét zigzag đôi, đọc là dây xoắn; vẫn gần hàng răng cưa | 4 lớp | vẽ lại: 2 sợi xoắn, nút (vòng 2) |
| ev_flaked_birch_pitch | đạt | vỏ và nhựa | 4 lớp | giọt |
| ev_flaked_bone_needle | đạt | kim mép gãy | 4 lớp | lỗ |
| ev_flaked_ochre_pigment | đạt | bột màu có đĩa | 4 lớp | đống bột |
| ev_flaked_reeds_basket | đạt | giỏ đan | 4 lớp | đan |
| ev_flaked_clay_vessel | đạt | bình đất mép gãy | 4 lớp | hoa văn |
| ev_flaked_bronze_ingot | đạt | thỏi mép gãy | 4 lớp | vân |
| ev_flaked_tin_ore | đạt (yếu) | cục đá có mép tách, đọc là quặng | 4 lớp | vẽ lại: mép tách, vân, đốm (vòng 2) |
| ev_flaked_arsenic_bronze | đạt | hai thỏi | 4 lớp | đốm |
| ev_flaked_charcoal_kiln | đạt | lò vòm | 4 lớp | khói |
| ev_flaked_limestone_block | đạt | khối đá | 4 lớp | vân |
| ev_flaked_cedar_plank | đạt | ván | 4 lớp | mắt gỗ |
| ev_flaked_hemp_rope | đạt | cuộn dây thừng ba vòng, đuôi dây (vòng 2) | 4 lớp | vẽ lại: thân ống, vòng, đuôi (vòng 2) |
| ev_flaked_linen_cloth | đạt | tấm vải mép gãy | 4 lớp | sợi |
| ev_flaked_ivory_comb | đạt | lược | 4 lớp | răng |
| ev_flaked_shell_bead | đạt | vỏ sò mép gãy | 4 lớp | lỗ |
| ev_flaked_copper_awl | đạt | awl | 4 lớp | cán |
| ev_flaked_flax_fiber | đạt | thân lanh | 4 lớp | quả nang |
| ev_flaked_rawhide_strap | đạt | dải da | 4 lớp | khóa |
| ev_flaked_slate_tile | đạt | phiến đá mép gãy | 4 lớp | vân |
| ev_flaked_sandstone_quern | đạt | cối | 4 lớp | rãnh |
| ev_flaked_granite_mortar | đạt | cối đá | 4 lớp | vành |
| ev_flaked_tallow_candle | đạt | nến | 4 lớp | khói |
| ev_flaked_beeswax_seal | đạt | dấu sáp mép gãy (sau sửa) | 4 lớp | ký hiệu, giọt |
| ev_flaked_pitch_torch | đạt | đuốc | 4 lớp | ngọn |
| ev_flaked_wicker_shield | đạt | khiên đan | 4 lớp | đan |
| ev_flaked_leather_sling | không đạt | vẫn giống túi | 4 lớp | chưa đủ |
| ev_flaked_obsidian_mirror | đạt | gương | 4 lớp | phản chiếu |
| ev_flaked_jade_chisel | đạt | đục | 4 lớp | vân |
| ev_flaked_amber_pendant | đạt | mặt dây | 4 lớp | vân |
| ev_flaked_quartz_drill | đạt | mũi khoan | 4 lớp | rãnh |
| ev_flaked_pumice_scraper | đạt | khối đá xốp | 4 lớp | lỗ |
| ev_flaked_horn_spoon | đạt | thìa mép gãy (sau sửa) | 4 lớp | vân |
| ev_flaked_bamboo_tube | đạt | ống đốt | 4 lớp | đốt |
| ev_flaked_soapstone_bowl | đạt | bát | 4 lớp | khắc |
| ev_flaked_terracotta_pipe | đạt | tẩu | 4 lớp | vân |


## Tổng kết
- Tổng đạt (vòng 1): 92
- Tổng không đạt (vòng 1): 8 (ev_burnished_leather_sling, ev_composite_sinew_cord, ev_composite_tin_ore, ev_composite_leather_sling, ev_flaked_sinew_cord, ev_flaked_tin_ore, ev_flaked_hemp_rope, ev_flaked_leather_sling).
- Vòng 2 (sau sửa): 5 item đổi sang đạt (ev_composite_sinew_cord, ev_composite_tin_ore đạt yếu, ev_flaked_sinew_cord đạt yếu, ev_flaked_tin_ore đạt yếu, ev_flaked_hemp_rope). 3 item vẫn không đạt: ev_burnished_leather_sling, ev_composite_leather_sling, ev_flaked_leather_sling (vẫn giống túi/bao, chưa thành dây ném).
- Tổng sau vòng 2: đạt 97, không đạt 3. Đã sửa 2 lần cho dây ném và 1 lần cho các item khác; các item này chưa đạt do khung hình chưa thể hiện đúng vật.
- Đã sửa trong lượt này: flax (burnished, composite), horn spoon (3 biến thể), hemp rope (composite, flaked), beeswax seal (3 biến thể), ochre pigment (composite), sinew (flaked, đã thay nhưng vẫn yếu), leather sling (3 biến thể, sửa loop/túi).
- Cách đánh giá: xem hình đã dựng PNG bằng rsvg-convert, không kiểm trong game. Nhận xét 2.5D chỉ dựa trên lớp data-z.
- Số giây làm việc: vòng 1 = 638; vòng 2 = 610 (đo bằng date, đạt tối thiểu 600)
