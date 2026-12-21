# Lô 053 + 054: vẽ lại SVG vòng 2 (item không đạt)

Phạm vi: chỉ trường "svg" của 32 item không đạt (lô 053: 19, lô 054: 13). Không đổi "rec", không đụng lô khác, không git. check_lot2.py: lô 053 lỗi 0, lô 054 lỗi 0.

Cách vẽ: mỗi vật gốc vẽ 1 lần (9 vật), biến thể khác nhau ở phần chính (bản sao, khung, quả cầu, bong bóng, bóng chiếu). Render rsvg-convert, xem lại PNG, đạt nhận ra vật.

id | đạt/không đạt | lý do 2D | nhận xét 2.5D | chi tiết đã thêm
---|---|---|---|---
ev_holographic_holodeck_scene | đạt (sau vẽ lại) | cảnh phòng + người chiếu holo, sàn lưới phối cảnh; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_holographic_translation_matrix | đạt (sau vẽ lại) | lưới 3x3 có mũi tên dịch, bong bóng ngôn ngữ; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_holographic_mythology_compendium | đạt (sau vẽ lại) | sách mở + ngôi sao thần thoại; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_holographic_philosophy_treatise | đạt (sau vẽ lại) | tượng bán thân trên bệ; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_holographic_logic_manual | đạt (sau vẽ lại) | sách + cổng AND và NOT; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_holographic_climate_record | đạt (sau vẽ lại) | nhiệt kế + biểu đồ; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_holographic_creative_commons_vault | đạt (sau vẽ lại) | cửa két tròn có ký hiệu CC; biến thể: bóng chiếu mờ + bệ phát | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | bóng chiếu mờ + bệ phát
ev_decentralized_holodeck_scene | đạt (sau vẽ lại) | cảnh phòng + người chiếu holo, sàn lưới phối cảnh; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_decentralized_translation_matrix | đạt (sau vẽ lại) | lưới 3x3 có mũi tên dịch, bong bóng ngôn ngữ; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_decentralized_mythology_compendium | đạt (sau vẽ lại) | sách mở + ngôi sao thần thoại; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_decentralized_philosophy_treatise | đạt (sau vẽ lại) | tượng bán thân trên bệ; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_decentralized_logic_manual | đạt (sau vẽ lại) | sách + cổng AND và NOT; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_decentralized_climate_record | đạt (sau vẽ lại) | nhiệt kế + biểu đồ; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_decentralized_creative_commons_vault | đạt (sau vẽ lại) | cửa két tròn có ký hiệu CC; biến thể: 4 bản sao nối mạng | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 4 bản sao nối mạng
ev_archival_holodeck_scene | đạt (sau vẽ lại) | cảnh phòng + người chiếu holo, sàn lưới phối cảnh; biến thể: khung hộp lưu trữ + nhãn | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | khung hộp lưu trữ + nhãn
ev_archival_translation_matrix | đạt (sau vẽ lại) | lưới 3x3 có mũi tên dịch, bong bóng ngôn ngữ; biến thể: khung hộp lưu trữ + nhãn | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | khung hộp lưu trữ + nhãn
ev_archival_mythology_compendium | đạt (sau vẽ lại) | sách mở + ngôi sao thần thoại; biến thể: khung hộp lưu trữ + nhãn | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | khung hộp lưu trữ + nhãn
ev_archival_philosophy_treatise | đạt (sau vẽ lại) | tượng bán thân trên bệ; biến thể: khung hộp lưu trữ + nhãn | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | khung hộp lưu trữ + nhãn
ev_archival_logic_manual | đạt (sau vẽ lại) | sách + cổng AND và NOT; biến thể: khung hộp lưu trữ + nhãn | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | khung hộp lưu trữ + nhãn
ev_archival_supply_chain_twin | đạt (sau vẽ lại) | 3 thùng hàng nối mũi tên + bản sao mờ; biến thể: khung hộp lưu trữ + nhãn | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | khung hộp lưu trữ + nhãn
ev_multilingual_trade_treaty | đạt (sau vẽ lại) | 2 văn bản, con dấu có dải ruy băng, mũi tên trao đổi; biến thể: 2 bong bóng thoại | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 2 bong bóng thoại
ev_multilingual_holodeck_scene | đạt (sau vẽ lại) | cảnh phòng + người chiếu holo, sàn lưới phối cảnh; biến thể: 2 bong bóng thoại | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 2 bong bóng thoại
ev_multilingual_translation_matrix | đạt (sau vẽ lại) | lưới 3x3 có mũi tên dịch, bong bóng ngôn ngữ; biến thể: 2 bong bóng thoại | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 2 bong bóng thoại
ev_multilingual_mythology_compendium | đạt (sau vẽ lại) | sách mở + ngôi sao thần thoại; biến thể: 2 bong bóng thoại | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 2 bong bóng thoại
ev_multilingual_logic_manual | đạt (sau vẽ lại) | sách + cổng AND và NOT; biến thể: 2 bong bóng thoại | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 2 bong bóng thoại
ev_multilingual_supply_chain_twin | đạt (sau vẽ lại) | 3 thùng hàng nối mũi tên + bản sao mờ; biến thể: 2 bong bóng thoại | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | 2 bong bóng thoại
ev_universal_trade_treaty | đạt (sau vẽ lại) | 2 văn bản, con dấu có dải ruy băng, mũi tên trao đổi; biến thể: quả cầu có kinh tuyến | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | quả cầu có kinh tuyến
ev_universal_holodeck_scene | đạt (sau vẽ lại) | cảnh phòng + người chiếu holo, sàn lưới phối cảnh; biến thể: quả cầu có kinh tuyến | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | quả cầu có kinh tuyến
ev_universal_translation_matrix | đạt (sau vẽ lại) | lưới 3x3 có mũi tên dịch, bong bóng ngôn ngữ; biến thể: quả cầu có kinh tuyến | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | quả cầu có kinh tuyến
ev_universal_mythology_compendium | đạt (sau vẽ lại) | sách mở + ngôi sao thần thoại; biến thể: quả cầu có kinh tuyến | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | quả cầu có kinh tuyến
ev_universal_logic_manual | đạt (sau vẽ lại) | sách + cổng AND và NOT; biến thể: quả cầu có kinh tuyến | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | quả cầu có kinh tuyến
ev_universal_supply_chain_twin | đạt (sau vẽ lại) | 3 thùng hàng nối mũi tên + bản sao mờ; biến thể: quả cầu có kinh tuyến | lớp z0 khung chính, z4 chi tiết, z8 nét phụ opacity 0.5; chiều sâu vẫn chỉ mang tính nét và độ mờ | quả cầu có kinh tuyến

Tổng đạt: 32 (sau vẽ lại, đánh giá bằng mắt trên PNG render 150px). Tổng không đạt: 0.
Ghi chú: 2.5D chỉ tách lớp bằng data-z và độ mờ, không có chiều sâu thật. Một số biến thể nhiều chi tiết (bản sao 4 góc) nhỏ, nét mảnh khi phóng to.
Ngoài phạm vi: một số item không thuộc lô này (ví dụ ev_holographic_supply_chain_twin ở lô 054) có svg không đặt fill="none", render thành khối đen. Không sửa vì nằm ngoài yêu cầu.
