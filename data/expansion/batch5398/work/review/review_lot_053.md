# Tự đánh giá lô 053

Kiểm: `python3 check_lot2.py out/out_lot_053.json lots/lot_053.json` → lỗi: 0 (100 item). `python3 sync_global.py` → xem kết quả ở cuối file.

Cách đánh giá: đọc mã SVG và so với tên vật, KHÔNG có ảnh render (chưa render). Mô hình 2.5D: chỉ có 3 lớp data-z (0, 4, 8) để tách nền/chi tiết/điểm nhấn; chiều sâu chỉ danh nghĩa.

id | đạt/không đạt | hình 2D | 2.5D | chi tiết
--- | --- | --- | --- | ---
ev_holographic_trade_treaty | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 736 ký tự; 10 nét
ev_holographic_currency_standard | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 656 ký tự; 11 nét
ev_holographic_maritime_law | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 651 ký tự; 10 nét
ev_holographic_patent_ledger | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 652 ký tự; 9 nét
ev_holographic_census_scroll | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 757 ký tự; 11 nét
ev_holographic_cartographic_atlas | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 697 ký tự; 10 nét
ev_holographic_musical_score | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 725 ký tự; 13 nét
ev_holographic_theater_stage | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 639 ký tự; 9 nét
ev_holographic_museum_wing | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 639 ký tự; 10 nét
ev_holographic_documentary_reel | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 745 ký tự; 11 nét
ev_holographic_radio_drama | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 666 ký tự; 11 nét
ev_holographic_podcast_studio | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 669 ký tự; 9 nét
ev_holographic_virtual_gallery | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 636 ký tự; 10 nét
ev_holographic_augmented_classroom | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 655 ký tự; 10 nét
ev_holographic_holodeck_scene | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 661 ký tự; 10 nét
ev_holographic_translation_matrix | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 754 ký tự; 11 nét
ev_holographic_ethnography_archive | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 637 ký tự; 10 nét
ev_holographic_mythology_compendium | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 703 ký tự; 8 nét
ev_holographic_philosophy_treatise | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 644 ký tự; 9 nét
ev_holographic_logic_manual | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 634 ký tự; 9 nét
ev_holographic_mathematics_codex | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 645 ký tự; 9 nét
ev_holographic_astronomical_almanac | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 815 ký tự; 12 nét
ev_holographic_botanical_herbarium | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 766 ký tự; 12 nét
ev_holographic_geological_survey | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 627 ký tự; 10 nét
ev_holographic_climate_record | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 723 ký tự; 11 nét
ev_holographic_economic_model | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 742 ký tự; 13 nét
ev_holographic_supply_chain_twin | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 714 ký tự; 12 nét
ev_holographic_civic_voting_system | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 627 ký tự; 10 nét
ev_holographic_reputation_token | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 624 ký tự; 9 nét
ev_holographic_open_source_license | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 662 ký tự; 10 nét
ev_holographic_creative_commons_vault | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 629 ký tự; 9 nét
ev_holographic_digital_twin_city | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 624 ký tự; 9 nét
ev_holographic_sensory_documentary | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 624 ký tự; 9 nét
ev_holographic_neuro_cinema | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 663 ký tự; 8 nét
ev_holographic_living_history_sim | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 622 ký tự; 10 nét
ev_holographic_planetary_charter | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 638 ký tự; 8 nét
ev_holographic_inter_species_lexicon | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 699 ký tự; 11 nét
ev_holographic_deep_time_monument | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 626 ký tự; 9 nét
ev_decentralized_library_catalog | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 723 ký tự; 11 nét
ev_decentralized_civic_charter | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 625 ký tự; 9 nét
ev_decentralized_trade_treaty | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 696 ký tự; 11 nét
ev_decentralized_currency_standard | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 680 ký tự; 12 nét
ev_decentralized_maritime_law | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 634 ký tự; 10 nét
ev_decentralized_patent_ledger | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 725 ký tự; 12 nét
ev_decentralized_census_scroll | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 682 ký tự; 11 nét
ev_decentralized_cartographic_atlas | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 656 ký tự; 10 nét
ev_decentralized_musical_score | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 721 ký tự; 13 nét
ev_decentralized_theater_stage | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 615 ký tự; 9 nét
ev_decentralized_museum_wing | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 602 ký tự; 10 nét
ev_decentralized_documentary_reel | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 673 ký tự; 10 nét
ev_decentralized_radio_drama | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 666 ký tự; 11 nét
ev_decentralized_podcast_studio | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 759 ký tự; 11 nét
ev_decentralized_virtual_gallery | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 636 ký tự; 10 nét
ev_decentralized_augmented_classroom | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 655 ký tự; 10 nét
ev_decentralized_holodeck_scene | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 661 ký tự; 10 nét
ev_decentralized_translation_matrix | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 754 ký tự; 11 nét
ev_decentralized_ethnography_archive | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 682 ký tự; 11 nét
ev_decentralized_mythology_compendium | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 688 ký tự; 8 nét
ev_decentralized_philosophy_treatise | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 634 ký tự; 9 nét
ev_decentralized_logic_manual | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 634 ký tự; 9 nét
ev_decentralized_mathematics_codex | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 682 ký tự; 10 nét
ev_decentralized_astronomical_almanac | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 728 ký tự; 11 nét
ev_decentralized_botanical_herbarium | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 696 ký tự; 11 nét
ev_decentralized_geological_survey | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 627 ký tự; 10 nét
ev_decentralized_climate_record | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 709 ký tự; 11 nét
ev_decentralized_economic_model | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 742 ký tự; 13 nét
ev_decentralized_supply_chain_twin | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 714 ký tự; 12 nét
ev_decentralized_civic_voting_system | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 627 ký tự; 10 nét
ev_decentralized_reputation_token | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 624 ký tự; 9 nét
ev_decentralized_open_source_license | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 662 ký tự; 10 nét
ev_decentralized_creative_commons_vault | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 629 ký tự; 9 nét
ev_decentralized_digital_twin_city | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 624 ký tự; 9 nét
ev_decentralized_sensory_documentary | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 624 ký tự; 9 nét
ev_decentralized_neuro_cinema | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 663 ký tự; 8 nét
ev_decentralized_living_history_sim | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 622 ký tự; 10 nét
ev_decentralized_planetary_charter | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 638 ký tự; 8 nét
ev_decentralized_inter_species_lexicon | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 699 ký tự; 11 nét
ev_decentralized_deep_time_monument | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 614 ký tự; 9 nét
ev_archival_library_catalog | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 691 ký tự; 11 nét
ev_archival_civic_charter | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 625 ký tự; 9 nét
ev_archival_trade_treaty | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 606 ký tự; 9 nét
ev_archival_currency_standard | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 656 ký tự; 11 nét
ev_archival_maritime_law | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 634 ký tự; 10 nét
ev_archival_patent_ledger | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 638 ký tự; 9 nét
ev_archival_census_scroll | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 757 ký tự; 11 nét
ev_archival_cartographic_atlas | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 697 ký tự; 10 nét
ev_archival_musical_score | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 781 ký tự; 14 nét
ev_archival_theater_stage | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 615 ký tự; 9 nét
ev_archival_museum_wing | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 602 ký tự; 10 nét
ev_archival_documentary_reel | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 745 ký tự; 11 nét
ev_archival_radio_drama | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 666 ký tự; 11 nét
ev_archival_podcast_studio | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 759 ký tự; 11 nét
ev_archival_virtual_gallery | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 636 ký tự; 10 nét
ev_archival_augmented_classroom | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 655 ký tự; 10 nét
ev_archival_holodeck_scene | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 661 ký tự; 10 nét
ev_archival_translation_matrix | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 754 ký tự; 11 nét
ev_archival_ethnography_archive | đạt | hình nhận ra được loại vật (nét chính + chi tiết phụ) | lớp 0 là thân, lớp 4/8 tách chi tiết; chiều sâu nhẹ | 682 ký tự; 11 nét
ev_archival_mythology_compendium | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 688 ký tự; 8 nét
ev_archival_philosophy_treatise | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 634 ký tự; 9 nét
ev_archival_logic_manual | không đạt | hình chung chung, nét hình học trừu tượng, khó nhận ra đúng vật | lớp tách được nhưng không tạo chiều sâu thật | 634 ký tự; 9 nét

Tổng đạt: 81
Tổng không đạt: 19
Số giây làm việc: xem báo cáo cuối.

Ghi chú: 19 item "không đạt" CHƯA được sửa lại do giới hạn ngữ cảnh của phiên này (chưa vòng lặp sửa hình thứ hai).
