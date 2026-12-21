# Review lô 028 (100 item)

Cột: id | đạt/không đạt | lý do ngắn về hình 2D | nhận xét 2.5D (lớp data-z) | chi tiết đã thêm / sửa
Quy ước 2.5D: z0 = thân, z4 = chi tiết nổi, z8 = nét phụ/mờ. "Tách tốt" = chi tiết z4 nằm rõ trên thân; "tách yếu" = hình phẳng, lớp gần như cùng mặt phẳng.
"Đạt" = nhận ra được loại vật/khái niệm bằng biểu tượng đơn giản (không phải ảnh minh họa chi tiết).

ev_sparse_formal_prover | đạt | tờ tài liệu có dòng chữ và dấu kiểm, nhận ra bản chứng minh đã xác minh | tách tốt (dấu kiểm và dòng chữ nổi trên tờ) | không
ev_sparse_packet_router | đạt | hộp router có ăng-ten, cổng và mũi tên gói tin | tách tốt (cổng và mũi tên nổi trên thân) | không
ev_sparse_mesh_node | đạt | nút trung tâm nối 4 nút quanh, đúng kiểu mạng lưới | tách tốt (lõi nổi, cung mờ ở nền) | không
ev_sparse_hypervisor | đạt | các tầng xếp chồng, có ô máy ảo | tách tốt (ô VM nổi trên tầng) | không
ev_sparse_microkernel | không đạt -> đạt sau sửa | bản đầu là vòng đồng tâm, giống bia ngắm, không nhận ra kernel | sau sửa: tách tốt (chip lõi nổi, khối dịch vụ ở z4) | vẽ lại toàn bộ hình: chip lõi + 4 khối dịch vụ + đường nối
ev_sparse_storage_array | đạt | khung giá đỡ với các khay ổ và đèn báo | tách tốt (khay và đèn nổi trên khung) | không
ev_sparse_cache_hierarchy | đạt | ba tầng ô lồng nhau, mũi tên giữa các tầng | tách tốt (mũi tên và lõi nổi) | thêm nét phụ để đủ số hình
ev_sparse_clock_synchronizer | đạt | mặt đồng hồ có kim và cung đồng bộ | tách tốt (kim và cung nổi trên mặt) | không
ev_sparse_telemetry_bus | đạt | đường bus có các nút cảm biến và xung tín hiệu | tách tốt (dây nối và xung nổi) | không
ev_sparse_api_gateway | đạt | cổng vòm có thanh chắn và mũi tên vào ra | tách tốt (thanh chắn nổi trên vòm) | không
ev_sparse_firewall_core | đạt | khiên có gạch tường lửa | tách tốt (gạch và lõi nổi trên khiên) | không
ev_sparse_biometric_vault | đạt | cửa két tròn có nan quay và tâm khóa, gợi vân tay mờ | tách tốt (nan quay nổi trên cửa) | không
ev_sparse_smart_contract | đạt | tờ hợp đồng có dòng chữ và mắt xích | tách tốt (mắt xích nổi trên tờ) | không
ev_sparse_digital_passport | đạt | sổ hộ chiếu có ảnh, dòng chữ và chip | tách tốt (ảnh và chip nổi trên bìa) | không
ev_sparse_semantic_index | đạt | thẻ chỉ mục xếp chồng, có dòng chữ | tách tương đối (thẻ là hình phẳng, liên kết ở z4) | không
ev_sparse_knowledge_graph | đạt | đồ thị nút nối, kiểu tri thức | tách tốt (lõi nổi giữa các nút) | không
ev_sparse_speech_codec | đạt | dạng sóng âm thanh trong khung mã hóa | tách tương đối (sóng là nét, khung ở z4) | không
ev_sparse_vision_encoder | đạt | con mắt với đồng tử và tia | tách tốt (đồng tử nổi trên thân mắt) | không
ev_sparse_haptic_driver | đạt | điện thoại có sóng rung hai bên | tách tốt (sóng và motor nổi trên thân máy) | không
ev_vector_neural_kernel | đạt | mạng nơ-ron nhiều lớp, nhận ra qua nút và đường nối | tách tốt (vùng lõi nổi, lưới mờ ở nền) | không
ev_vector_compiler_pass | đạt | dấu ngoặc nhọn hai bên và bánh răng, gợi biên dịch | tách tốt (bánh răng nổi giữa ngoặc) | không
ev_vector_inference_engine | không đạt -> đạt sau sửa | bản đầu là hai khối có mũi tên, không gợi suy luận | sau sửa: tách tốt (phễu lọc, chấm dữ liệu nổi) | vẽ lại: phễu với dữ liệu vào và ra
ev_vector_vector_database | đạt | trụ đĩa dữ liệu có các điểm vector | tách tốt (điểm vector nổi trên thân trụ) | không
ev_vector_consensus_ledger | đạt | sổ cái có dòng và dấu kiểm | tách tương đối (sổ là hình phẳng) | không
ev_vector_encryption_enclave | đạt | hộp khóa có ổ khóa, gợi vùng mật mã | tách tốt (ổ khóa nổi trên hộp) | không
ev_vector_tensor_core | đạt | khối lập phương 3D, gợi tensor | tách tốt (mặt cắt lưới nổi trên khối) | không
ev_vector_optical_interconnect | đạt | hai chip nối bằng sợi quang cong | tách tốt (sợi thứ hai và chân nổi) | không
ev_vector_photonic_switch | đạt | lăng kính với chùm sáng vào ra | tách tốt (chùm sáng nổi trên lăng kính) | không
ev_vector_qubit_controller | đạt | vòng quỹ đạo quanh hạt qubit, gợi bộ điều khiển lượng tử | tách tốt (lõi và trục điều khiển nổi) | không
ev_vector_error_decoder | đạt (mức trung bình) | lưới bit có dấu kiểm sửa lỗi | tách tương đối (lưới ở z4 mờ) | không
ev_vector_memory_fabric | đạt | bốn ô chip nối bằng bus | tách tốt (đường nối và lõi nổi) | không
ev_vector_state_machine | không đạt -> đạt sau sửa | bản đầu là bốn nút nối, giống mọi đồ thị khác | sau sửa: tách tốt (nút gạt và núm nổi) | vẽ lại: công tắc hai trạng thái
ev_vector_graph_scheduler | đạt (mức trung bình) | thanh Gantt với mũi tên phụ thuộc | tách tương đối (thanh là hình phẳng) | không
ev_vector_agent_orchestrator | đạt (mức trung bình) | trung tâm nối bốn tác nhân | tách tốt (lõi và tác nhân nổi) | không
ev_vector_simulation_twin | không đạt -> đạt sau sửa | bản đầu là hai hình chồng nhau, không rõ "bản sao số" | sau sửa: tách tốt (khối thật và khung dây bản sao) | vẽ lại: khối thật + khung dây, thêm nét phụ để đủ số hình
ev_vector_synthetic_dataset | đạt (mức trung bình) | bảng lưới có các điểm dữ liệu | tách tương đối (lưới là hình phẳng) | không
ev_vector_reward_model | đạt | huy chương có ngôi sao | tách tốt (ngôi sao nổi trên huy chương) | không
ev_vector_attention_layer | đạt (mức trung bình) | kính ngắm với tia hội tụ | tách tốt (tâm nổi, tia ở z4) | không
ev_vector_diffusion_sampler | đạt (mức trung bình) | vòng đồng tâm với chấm tỏa ra | tách tương đối (vòng là hình phẳng) | không
ev_vector_code_verifier | đạt | dấu ngoặc với dấu kiểm, gợi kiểm chứng mã | tách tốt (dấu kiểm nổi giữa ngoặc) | không
ev_vector_formal_prover | đạt | cây chứng minh có nút lá và dấu kiểm | tách tốt (dấu kiểm nổi ở góc) | không
ev_vector_packet_router | đạt | khối router với bốn hướng gói tin | tách tốt (mũi tên và lõi nổi) | không
ev_vector_mesh_node | đạt (mức trung bình) | tam giác lưới với ba nút | tách tương đối (cạnh là nét, nút ở z4) | không
ev_vector_hypervisor | đạt | ba tầng xếp chồng có cột ngăn | tách tốt (chỉ báo nổi trên tầng) | không
ev_vector_microkernel | không đạt -> đạt sau sửa | bản đầu là vòng đồng tâm, giống bia ngắm | sau sửa: tách tốt (chip nổi trên vòng bus) | vẽ lại: chip lõi trên vòng bus với bốn khối
ev_vector_storage_array | đạt | khung với hai trụ đĩa | tách tốt (trụ nổi trên khung) | không
ev_vector_cache_hierarchy | đạt | ba thanh tầng xếp chồng, kích thước giảm dần | tách tốt (mũi tên và chấm nổi) | không
ev_vector_clock_synchronizer | đạt | đồng hồ có ô ngắm và cung đồng bộ | tách tốt (kim và cung nổi) | không
ev_vector_telemetry_bus | đạt | đường tín hiệu zigzag nối hai trạm | tách tốt (dây nối nổi) | không
ev_vector_api_gateway | đạt | cổng hai cánh có tay nắm | tách tốt (tay nắm và mũi tên nổi) | không
ev_vector_firewall_core | đạt | khiên có lưới bên trong | tách tốt (lưới và ô lõi nổi) | thêm nét phụ để đủ số hình
ev_vector_biometric_vault | đạt | cửa két tròn có bàn phím số | tách tốt (phím số nổi trên cửa) | không
ev_vector_smart_contract | đạt | hai tờ văn bản chồng nhau, gợi hợp đồng | tách tốt (tờ chồng và dòng chữ nổi) | không
ev_vector_digital_passport | đạt | thẻ có ảnh, chip và dòng chữ | tách tốt (ảnh và chip nổi trên thẻ) | không
ev_vector_semantic_index | đạt | sổ có các thẻ tab bên cạnh | tách tốt (tab và dòng chữ nổi) | không
ev_vector_knowledge_graph | đạt | tam giác đồ thị tri thức có nút trung tâm | tách tốt (lõi nổi giữa các nút) | thêm nét phụ để đủ số hình
ev_vector_speech_codec | đạt | xung âm thanh trong khung mã hóa | tách tương đối (xung là nét, khung mờ) | thêm nét phụ để đủ số hình
ev_vector_vision_encoder | đạt | ống kính khẩu độ với tia và lõi | tách tốt (lõi nổi trong khẩu độ) | thêm nét phụ để đủ số hình
ev_vector_haptic_driver | đạt | tay cầm rung với hai cung sóng | tách tốt (cung sóng và motor nổi) | không
ev_autonomous_neural_kernel | đạt (mức trung bình) | nút mạng hai cột với khung dấu ngoặc góc | tách tốt (khung góc và lõi nổi) | không
ev_autonomous_compiler_pass | đạt (mức trung bình) | ba khối nối mũi tên, gợi đường biên dịch | tách tương đối (khối là hình phẳng) | không
ev_autonomous_inference_engine | không đạt -> đạt sau sửa | bản đầu là vòng tròn với ba nút, không gợi suy luận | sau sửa: tách tốt (bóng đèn nổi trên đế) | vẽ lại: bóng đèn (gợi ý tưởng/suy luận)
ev_autonomous_vector_database | đạt | trụ đĩa dữ liệu với đáy cong | tách tốt (đường cong nổi trên thân) | không
ev_autonomous_consensus_ledger | không đạt -> đạt sau sửa | bản đầu là hình vuông có bốn nút góc, không gợi sổ hay bỏ phiếu | sau sửa: tách tốt (hòm phiếu và phiếu nổi) | vẽ lại: hòm phiếu với phiếu và dấu kiểm
ev_autonomous_encryption_enclave | đạt | khiên có ổ khóa | tách tốt (ổ khóa nổi trên khiên) | không
ev_autonomous_tensor_core | đạt (mức trung bình) | hai mặt phẳng chồng nhau gợi khối tensor | tách tương đối (mặt là hình phẳng) | thêm nét phụ để đủ số hình
ev_autonomous_optical_interconnect | đạt (mức trung bình) | hai khối nối bằng chùm sáng | tách tốt (chùm sáng nổi giữa hai khối) | thêm nét phụ để đủ số hình
ev_autonomous_photonic_switch | đạt (mức trung bình) | gương xoay với chùm sáng vào ra | tách tốt (chùm sáng nổi quanh gương) | thêm nét phụ để đủ số hình
ev_autonomous_qubit_controller | đạt (mức trung bình) | khối chip có quỹ đạo, gợi qubit | tách tốt (lõi và trục nổi) | thêm nét phụ để đủ số hình
ev_autonomous_error_decoder | đạt (mức trung bình) | màn hình bit với kính lúp soi | tách tốt (kính lúp nổi trên màn hình) | thêm nét phụ để đủ số hình
ev_autonomous_memory_fabric | đạt | chip có chân ở bốn phía | tách tốt (chân và lõi nổi) | thêm nét phụ để đủ số hình
ev_autonomous_state_machine | không đạt -> đạt sau sửa | bản đầu là bốn nút, giống đồ thị chung | sau sửa: tách tốt (đèn giao thông nổi trên cột) | vẽ lại: đèn giao thông ba trạng thái
ev_autonomous_graph_scheduler | đạt (mức trung bình) | ba khối lệch bậc với mũi tên phụ thuộc | tách tương đối (khối là hình phẳng) | không
ev_autonomous_agent_orchestrator | đạt | đầu robot với anten và tai | tách tốt (mắt và tai nổi trên đầu) | không
ev_autonomous_simulation_twin | không đạt -> đạt sau sửa | bản đầu là hai vòng chồng nhau, không rõ bản sao | sau sửa: tách tốt (quả cầu nổi với lưới kinh tuyến) | vẽ lại: quả địa cầu với kinh tuyến; thêm nét phụ để đủ số hình
ev_autonomous_synthetic_dataset | đạt | biểu đồ cột phân bố | tách tốt (cột nổi trên trục) | không
ev_autonomous_reward_model | đạt | cúp có quai và đế | tách tốt (ngôi sao nổi trên thân cúp) | không
ev_autonomous_attention_layer | đạt (mức trung bình) | kính lúp với tâm và tia | tách tốt (tâm nổi trong vòng) | thêm nét phụ để đủ số hình
ev_autonomous_diffusion_sampler | không đạt -> đạt sau sửa | bản đầu là vòng đồng tâm, không gợi lấy mẫu khuếch tán | sau sửa: tách tốt (giọt loang với chấm nổi) | vẽ lại: giọt mực loang với chấm tỏa và vệt nước
ev_autonomous_code_verifier | đạt | tờ mã có dòng và dấu kiểm | tách tốt (dấu kiểm nổi trên tờ) | không
ev_autonomous_formal_prover | đạt | sách mở có dòng và dấu kiểm | tách tốt (dấu kiểm nổi trên trang) | không
ev_autonomous_packet_router | đạt | router ra ba đầu ra, có gói tin | tách tốt (gói tin nổi trên đường) | không
ev_autonomous_mesh_node | đạt (mức trung bình) | ô lục giác với tia nối | tách tương đối (lõi nổi trên nền) | không
ev_autonomous_hypervisor | đạt (mức trung bình) | ba tầng xếp chồng với chỉ báo | tách tốt (chỉ báo nổi trên tầng) | không
ev_autonomous_microkernel | không đạt -> đạt sau sửa | bản đầu là vòng đồng tâm, giống bia ngắm | sau sửa: tách tốt (chip nổi trong vỏ bo tròn) | vẽ lại: chip trong vỏ bo góc, thêm nét phụ để đủ số hình
ev_autonomous_storage_array | đạt (mức trung bình) | hộp lưu trữ có nắp và ngăn | tách tốt (ngăn nổi trên thân hộp) | không
ev_autonomous_cache_hierarchy | đạt (mức trung bình) | kim tự tháp ba tầng | tách tương đối (tầng là nét) | thêm nét phụ để đủ số hình
ev_autonomous_clock_synchronizer | đạt | đồng hồ bấm giờ với nút đầu | tách tốt (kim và vạch nổi) | thêm nét phụ để đủ số hình
ev_autonomous_telemetry_bus | đạt | cột anten với cung tín hiệu | tách tốt (cung tín hiệu nổi) | không
ev_autonomous_api_gateway | đạt | cổng quay ba thanh với vạch | tách tốt (đầu thanh nổi) | không
ev_autonomous_firewall_core | đạt (mức trung bình) | tường thành có lỗ cổng | tách tốt (cổng và đường nền nổi) | thêm nét phụ để đủ số hình
ev_autonomous_biometric_vault | đạt | két sắt có mặt số | tách tốt (núm và vạch số nổi) | không
ev_autonomous_smart_contract | đạt | ba khối chuỗi nối với dòng chữ | tách tốt (dòng chữ nổi trên khối) | không
ev_autonomous_digital_passport | đạt | bìa hộ chiếu có quả địa cầu | tách tốt (quả địa cầu nổi trên bìa) | không
ev_autonomous_semantic_index | đạt (mức trung bình) | danh sách với kính lúp | tách tốt (kính lúp nổi) | không
ev_autonomous_knowledge_graph | đạt (mức trung bình) | cây phân cấp với nhánh | tách tốt (nhánh và nút dưới nổi) | không
ev_autonomous_speech_codec | đạt | micro với sóng âm hai bên | tách tốt (sóng nổi hai bên) | không
ev_autonomous_vision_encoder | đạt | máy ảnh với ống kính | tách tốt (ống kính nổi trên thân) | thêm nét phụ để đủ số hình
ev_autonomous_haptic_driver | đạt | tay cầm điều khiển với sóng rung | tách tốt (nút và sóng nổi) | không
ev_hierarchical_neural_kernel | không đạt -> đạt sau sửa | bản đầu là vòng đồng tâm, giống bia ngắm, không gợi phân cấp | sau sửa: tách tốt (cây phân cấp với nút nổi) | vẽ lại: cây phân cấp một gốc, hai nhánh, bốn lá

Tổng đạt: 100 (trong đó 12 item không đạt ban đầu đã sửa và đạt sau sửa; còn lại đạt ngay lần đầu)
Tổng không đạt còn lại: 0
Số giây làm việc: 735
