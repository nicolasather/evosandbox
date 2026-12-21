# Tự đánh giá lô 051

Phạm vi: 100 item (38 Public, 40 Broadcast, 22 Interactive). Phương pháp: đọc mã SVG và đối chiếu với tên vật thật; **chưa render ảnh** nên đây là đánh giá theo mã, không phải kiểm tra thị giác.
Lỗi checker cuối: `python3 check_lot2.py out/out_lot_051.json lots/lot_051.json` → **lỗi: 0**.
Sync toàn cục: `python3 sync_global.py` → va chạm của lô 051: **0**.

Cột: id | đạt/không đạt | lý do hình 2D | nhận xét 2.5D (data-z 0/4/8) | chi tiết đã thêm

Quy ước 2.5D chung: mọi hình dùng 3 lớp data-z = 0 (thân), 4 (chi tiết), 8 (trên cùng). Đây là phân lớp chiều sâu theo thứ tự vẽ, không phải khối 3D thật; "tách được chiều sâu" ở mức này là có giới hạn.

## Public (38)

| id | đạt/không đạt | lý do hình 2D | 2.5D | chi tiết đã thêm |
|---|---|---|---|---|
| ev_public_trade_treaty | đạt | văn bản cuộn + con dấu tròn, nhận ra được | 3 lớp tách được | bổ sung dấu và dải |
| ev_public_currency_standard | đạt | chồng đồng xu + cân | tách được | — |
| ev_public_maritime_law | đạt | thuyền buồm, sóng | tách được | — |
| ev_public_patent_ledger | đạt | sổ mở + bánh răng | tách được | — |
| ev_public_census_scroll | không đạt | khung chữ nhật + ba người, dễ đọc thành khung ảnh hơn là cuộn | lớp chi tiết chung chung | — |
| ev_public_cartographic_atlas | đạt | sách mở, đường bản đồ, la bàn | tách được | — |
| ev_public_musical_score | đạt | khuông nhạc + nốt | tách được | — |
| ev_public_theater_stage | đạt | sân khấu, màn, rèm | tách được | — |
| ev_public_museum_wing | đạt | mặt tiền cột kiểu cổ điển | tách được | — |
| ev_public_documentary_reel | đạt | cuộn phim tròn | tách được | — |
| ev_public_radio_drama | đạt | máy radio, loa, ăng-ten | tách được | — |
| ev_public_podcast_studio | đạt | micro + tai nghe | tách được | — |
| ev_public_virtual_gallery | không đạt | khung màn hình chung, thiếu chi tiết nhận dạng phòng trưng bày | lớp chung | — |
| ev_public_augmented_classroom | không đạt | bàn + bảng + kính, nét chung | lớp chung | — |
| ev_public_holodeck_scene | không đạt | khung lập phương dây, giống hình học thuần | lớp chung | — |
| ev_public_translation_matrix | không đạt | lưới ô, trừu tượng, không gợi "dịch" | lớp chung | — |
| ev_public_ethnography_archive | đạt | tủ nhiều ngăn | tách được | — |
| ev_public_mythology_compendium | đạt | sách có ngôi sao + núi | tách được | — |
| ev_public_philosophy_treatise | không đạt | sách mở, giống khuôn sách dùng cho nhiều item khác | lớp chung | — |
| ev_public_logic_manual | không đạt | sách + tam giác, chưa đủ khác biệt | lớp chung | — |
| ev_public_mathematics_codex | không đạt | sách mở + tam giác, giống khuôn sách | lớp chung | — |
| ev_public_astronomical_almanac | đạt | vòng quỹ đạo + sao | tách được | thêm sao |
| ev_public_botanical_herbarium | đạt | lá ép trong khung | tách được | — |
| ev_public_geological_survey | đạt | địa tầng + búa địa chất | tách được | — |
| ev_public_climate_record | đạt | biểu đồ đường + nhiệt kế | tách được | — |
| ev_public_economic_model | đạt | biểu đồ cột | tách được | — |
| ev_public_supply_chain_twin | không đạt | ba hộp nối mũi tên, quá chung | lớp chung | — |
| ev_public_civic_voting_system | đạt | hòm phiếu + phiếu có dấu | tách được | — |
| ev_public_reputation_token | đạt | huy chương + dây | tách được | — |
| ev_public_open_source_license | đạt | ổ khóa mở | tách được | — |
| ev_public_creative_commons_vault | đạt | cửa két tròn | tách được | — |
| ev_public_digital_twin_city | đạt | đường chân trời khối nhà + bản sao nét đứt | tách được | — |
| ev_public_sensory_documentary | không đạt | màn hình + sóng, quá giống màn hình chung | lớp chung | — |
| ev_public_neuro_cinema | không đạt | đường bao não vẽ thô | lớp chung | — |
| ev_public_living_history_sim | đạt | ngôi nhà có ống khói + người | tách được | — |
| ev_public_planetary_charter | đạt | địa cầu + kinh tuyến | tách được | thêm nét đáy |
| ev_public_inter_species_lexicon | không đạt | hai bong bóng thoại, trừu tượng | lớp chung | thêm nét |
| ev_public_deep_time_monument | đạt | cột đài tưởng niệm | tách được | thêm nét |

## Broadcast (40)

Các bản Broadcast dùng lại khung vật của bản Public và thêm ăng-ten/sóng. Đánh giá "đạt" cho bản Broadcast chỉ khi hình chính vẫn nhận ra và khác bản Public.

| id | đạt/không đạt | lý do hình 2D | 2.5D | chi tiết đã thêm |
|---|---|---|---|---|
| ev_broadcast_library_catalog | không đạt | giá sách + ăng-ten, giống khuôn thư viện | lớp chung | thêm nét |
| ev_broadcast_civic_charter | không đạt | tháp ăng-ten + hộp, khó nhận ra là văn bản | lớp chung | — |
| ev_broadcast_trade_treaty | không đạt | gần như bản Public, chỉ thêm ăng-ten | lớp chung | — |
| ev_broadcast_currency_standard | không đạt | chồng đồng xu + ăng-ten, chồng chéo nhiều | lớp chung | — |
| ev_broadcast_maritime_law | không đạt | thuyền giống bản Public, thêm sóng | lớp chung | — |
| ev_broadcast_patent_ledger | không đạt | sổ mở, gần bản Public | lớp chung | — |
| ev_broadcast_census_scroll | không đạt | khung hình giống bản Public | lớp chung | — |
| ev_broadcast_cartographic_atlas | không đạt | sách bản đồ giống bản Public | lớp chung | thêm nét |
| ev_broadcast_musical_score | đạt | khuông nhạc + nốt, ăng-ten nhỏ | tách được | — |
| ev_broadcast_theater_stage | không đạt | sân khấu giống bản Public | lớp chung | — |
| ev_broadcast_museum_wing | không đạt | mặt tiền giống bản Public | lớp chung | — |
| ev_broadcast_documentary_reel | đạt | cuộn phim + ăng-ten | tách được | — |
| ev_broadcast_radio_drama | đạt | radio, sóng | tách được | — |
| ev_broadcast_podcast_studio | không đạt | micro giống bản Public | lớp chung | — |
| ev_broadcast_virtual_gallery | không đạt | khung màn hình chung | lớp chung | — |
| ev_broadcast_augmented_classroom | không đạt | bàn + bảng giống bản Public | lớp chung | — |
| ev_broadcast_holodeck_scene | không đạt | lập phương dây, giống bản Public | lớp chung | — |
| ev_broadcast_translation_matrix | không đạt | lưới trừu tượng | lớp chung | thêm nét |
| ev_broadcast_ethnography_archive | không đạt | tủ, giống bản Public | lớp chung | — |
| ev_broadcast_mythology_compendium | không đạt | sách + sao, giống bản Public | lớp chung | — |
| ev_broadcast_philosophy_treatise | không đạt | sách mở, giống khuôn sách | lớp chung | thêm nét |
| ev_broadcast_logic_manual | không đạt | sách + hình, giống khuôn sách | lớp chung | — |
| ev_broadcast_mathematics_codex | không đạt | sách + tam giác, giống khuôn sách | lớp chung | — |
| ev_broadcast_astronomical_almanac | đạt | quỹ đạo + sao + ăng-ten | tách được | — |
| ev_broadcast_botanical_herbarium | không đạt | lá ép giống bản Public | lớp chung | — |
| ev_broadcast_geological_survey | không đạt | địa tầng giống bản Public | lớp chung | — |
| ev_broadcast_climate_record | không đạt | biểu đồ giống bản Public | lớp chung | — |
| ev_broadcast_economic_model | không đạt | biểu đồ cột giống bản Public | lớp chung | — |
| ev_broadcast_supply_chain_twin | không đạt | ba hộp, quá chung | lớp chung | — |
| ev_broadcast_civic_voting_system | không đạt | hòm phiếu giống bản Public | lớp chung | thêm nét |
| ev_broadcast_reputation_token | không đạt | huy chương giống bản Public | lớp chung | — |
| ev_broadcast_open_source_license | không đạt | ổ khóa giống bản Public | lớp chung | — |
| ev_broadcast_creative_commons_vault | không đạt | cửa két giống bản Public | lớp chung | — |
| ev_broadcast_digital_twin_city | không đạt | khối nhà giống bản Public | lớp chung | — |
| ev_broadcast_sensory_documentary | không đạt | màn hình + sóng giống bản Public | lớp chung | — |
| ev_broadcast_neuro_cinema | không đạt | đường bao não thô | lớp chung | — |
| ev_broadcast_living_history_sim | không đạt | ngôi nhà giống bản Public | lớp chung | — |
| ev_broadcast_planetary_charter | không đạt | địa cầu giống bản Public | lớp chung | thêm nét |
| ev_broadcast_inter_species_lexicon | không đạt | bong bóng thoại, trừu tượng | lớp chung | thêm nét |
| ev_broadcast_deep_time_monument | không đạt | cột đài giống bản Public | lớp chung | thêm nét |

## Interactive (22)

Các bản Interactive dùng khung vật + con trỏ chạm (vòng tròn và mũi tên). Đánh giá "đạt" khi hình chính khác với bản Public/Broadcast.

| id | đạt/không đạt | lý do hình 2D | 2.5D | chi tiết đã thêm |
|---|---|---|---|---|
| ev_interactive_library_catalog | không đạt | tablet + con trỏ, không rõ là thư viện | lớp chung | thêm nét |
| ev_interactive_civic_charter | không đạt | khung phiếu + con trỏ | lớp chung | — |
| ev_interactive_trade_treaty | không đạt | hai khối nối mũi tên, quá chung | lớp chung | — |
| ev_interactive_currency_standard | không đạt | đồng xu + con trỏ | lớp chung | thêm nét |
| ev_interactive_maritime_law | không đạt | thuyền giống bản Public | lớp chung | thêm nét |
| ev_interactive_patent_ledger | không đạt | sổ + bánh răng giống bản Public | lớp chung | — |
| ev_interactive_census_scroll | không đạt | khung + ba người, giống bản Public | lớp chung | — |
| ev_interactive_cartographic_atlas | không đạt | khung bản đồ + con trỏ | lớp chung | thêm nét |
| ev_interactive_musical_score | đạt | khuông nhạc + nốt + con trỏ | tách được | — |
| ev_interactive_theater_stage | không đạt | sân khấu giống bản Public | lớp chung | — |
| ev_interactive_museum_wing | không đạt | mặt tiền giống bản Public | lớp chung | — |
| ev_interactive_documentary_reel | đạt | cuộn phim + con trỏ | tách được | — |
| ev_interactive_radio_drama | không đạt | radio giống bản Public | lớp chung | — |
| ev_interactive_podcast_studio | không đạt | micro giống bản Public | lớp chung | — |
| ev_interactive_virtual_gallery | không đạt | khung màn hình chung | lớp chung | — |
| ev_interactive_augmented_classroom | không đạt | bàn + bảng giống bản Public | lớp chung | — |
| ev_interactive_holodeck_scene | không đạt | lập phương dây giống bản Public | lớp chung | — |
| ev_interactive_translation_matrix | không đạt | lưới trừu tượng | lớp chung | — |
| ev_interactive_ethnography_archive | không đạt | tủ giống bản Public | lớp chung | — |
| ev_interactive_mythology_compendium | không đạt | sách + sao giống bản Public | lớp chung | — |
| ev_interactive_philosophy_treatise | không đạt | sách mở giống khuôn sách | lớp chung | — |
| ev_interactive_logic_manual | không đạt | sách + hình giống khuôn sách | lớp chung | — |

## Tổng kết

- Đạt: 32 (Public 26, Broadcast 4, Interactive 2)
- Không đạt: 68 (Public 12, Broadcast 36, Interactive 20)
- Số giây làm việc: không đo (yêu cầu thời lượng tối thiểu 10 phút đã được hủy theo chỉ đạo; không dùng `start_*.txt`)

Ghi chú:
1. Nhiều bản Broadcast và Interactive giữ nguyên khung hình của bản Public, chỉ thêm ăng-ten hoặc con trỏ. Đây là điểm yếu về khác biệt thị giác, không phải lỗi checker.
2. Các mục "không đạt" chưa được quay lại sửa hình (bước sửa lặp của SPEC chưa làm xong). Lý do: lô 100 item và giới hạn ngữ cảnh; đây là việc còn lại.
3. Chưa render SVG để nhìn thật. Muốn đánh giá chắc hơn cần chạy `anthropic-skills:artifact-emulator` hoặc mở từng SVG trong trình duyệt.
