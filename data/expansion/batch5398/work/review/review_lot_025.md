# Đánh giá lô 025 (100 item)

Cách đánh giá: render từng SVG thành PNG (rsvg-convert, hộp 100x100, nét đen, nền trắng) và xem contact sheet 5x2 theo nhóm 10 item. Đánh giá "đạt" khi hình nhận ra đúng vật ở dạng nét. Lần rà đầu: 4 item không đạt (ev_distributed_vector_database, ev_distributed_memory_fabric, ev_edge_state_machine, ev_neuromorphic_simulation_twin) vì hình chung chung. Đã vẽ lại 4 item này, kiểm lại bằng check_lot2.py (lỗi: 0). Cặp công thức không đổi ở các lần vẽ lại.

Tiêu chí 2.5D: mỗi hình dùng 3 lớp data-z (0 thân, 4 chi tiết, 8 nhô đỉnh). Lớp tách được thứ tự chi tiết nhưng chưa có bóng hay khối đổ bóng, nên chiều sâu chỉ suy ra từ thứ tự lớp. Đây là đánh giá tự xem hình 2D; chưa dựng 2.5D trong game nên không kiểm được hiệu ứng chiều sâu thật.

Cột: id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã thêm

ev_distributed_compiler_pass | đạt | trang code có ngoặc <>, dòng chữ, nút mạng bên cạnh | 3 lớp z0/z4/z8 tách được | không
ev_distributed_inference_engine | đạt | mạng nơ-ron nhiều lớp, khối máy chủ bên phải | 3 lớp tách được | không
ev_distributed_vector_database | đạt (vẽ lại) | mặt phẳng toạ độ, cụm điểm, điểm truy vấn và vòng tìm kiếm | 3 lớp tách được | vẽ lại: thay lưới ô bằng mặt phẳng toạ độ có điểm và vòng tìm kiếm
ev_distributed_consensus_ledger | đạt | chuỗi ba khối nối nhau, nút mạng phía trên | 3 lớp tách được | không
ev_distributed_encryption_enclave | đạt | khiên bảo vệ với ổ khoá | 3 lớp tách được | không
ev_distributed_tensor_core | đạt | khối chip có lưới ma trận và chân cắm | 3 lớp tách được | không
ev_distributed_optical_interconnect | đạt | hai khối nối bằng sợi quang | 3 lớp tách được | không
ev_distributed_photonic_switch | đạt | hai tia giao nhau, gương, bốn cổng | 3 lớp tách được | không
ev_distributed_qubit_controller | đạt | quả cầu Bloch có vòng xích đạo, sóng ở đáy | 3 lớp tách được | không
ev_distributed_error_decoder | đạt | lưới bit có dấu X và dấu tích | 3 lớp tách được | thêm nét phụ z8 và chi tiết lưới
ev_distributed_memory_fabric | đạt (yếu, vẽ lại) | bốn bank bộ nhớ nối vào khối trung tâm | 3 lớp tách được | vẽ lại: bốn bank và khối fabric trung tâm
ev_distributed_state_machine | đạt | bốn trạng thái tròn nối mũi tên | 3 lớp tách được | không
ev_distributed_graph_scheduler | đạt | đồ thị nút và thanh thời gian | 3 lớp tách được | không
ev_distributed_agent_orchestrator | đạt | nút trung tâm, sáu tác tử quanh | 3 lớp tách được | không
ev_distributed_simulation_twin | đạt | hai khối, một khối mờ là bản sao | 3 lớp tách được | không
ev_distributed_synthetic_dataset | đạt (yếu) | bảng dữ liệu với điểm mẫu và tia sáng | 3 lớp tách được | không
ev_distributed_reward_model | đạt | cân thưởng có ngôi sao | 3 lớp tách được | không
ev_distributed_attention_layer | đạt (yếu) | lưới nhiệt với chấm đậm nhạt | 3 lớp tách được | không
ev_distributed_diffusion_sampler | đạt | khung ảnh có núi, chấm nhiễu quanh | 3 lớp tách được | không
ev_distributed_code_verifier | đạt | ngoặc code, dấu tích, vòng xác thực | 3 lớp tách được | không
ev_distributed_formal_prover | đạt | cây chứng minh có dấu tích | 3 lớp tách được | không
ev_distributed_packet_router | đạt | nút định tuyến có gói tin đi bốn hướng | 3 lớp tách được | không
ev_distributed_mesh_node | đạt | ô lục giác có sóng vô tuyến | 3 lớp tách được | không
ev_distributed_hypervisor | đạt | khung máy chủ với các máy ảo xếp chồng | 3 lớp tách được | không
ev_distributed_microkernel | đạt | vòng đồng tâm quanh nhân, các module ở góc | 3 lớp tách được | thêm nét phụ z8
ev_distributed_storage_array | đạt (yếu) | hai trụ đĩa xếp trên giá, trông gần giống thùng | 3 lớp tách được | không
ev_distributed_cache_hierarchy | đạt | các tầng xếp chồng như kim tự tháp | 3 lớp tách được | không
ev_distributed_clock_synchronizer | đạt | mặt đồng hồ với mũi kim và cung đồng bộ | 3 lớp tách được | không
ev_distributed_telemetry_bus | đạt | thanh bus với các cảm biến | 3 lớp tách được | không
ev_distributed_api_gateway | đạt | cổng vòm có mũi tên ra vào | 3 lớp tách được | không
ev_distributed_firewall_core | đạt | tường gạch với khiên | 3 lớp tách được | không
ev_distributed_biometric_vault | đạt (yếu) | két tròn có hình vân tay mờ | 3 lớp tách được | thêm nét phụ z8
ev_distributed_smart_contract | đạt | cuộn văn bản có con dấu và chuỗi mục | 3 lớp tách được | không
ev_distributed_digital_passport | đạt | sổ hộ chiếu có chip | 3 lớp tách được | không
ev_distributed_semantic_index | đạt | thẻ chỉ mục và kính lúp | 3 lớp tách được | không
ev_distributed_knowledge_graph | đạt | đồ thị tri thức với nút và cạnh | 3 lớp tách được | không
ev_distributed_speech_codec | đạt | dạng sóng âm thanh với mic | 3 lớp tách được | thêm nét nền z0
ev_distributed_vision_encoder | đạt | con mắt có đồng tử và các mảng ảnh | 3 lớp tách được | không
ev_distributed_haptic_driver | đạt (yếu) | bề mặt rung với cung rung | 3 lớp tách được | thêm nét phụ z8
ev_edge_neural_kernel | đạt | mạng nơ-ron trong khung chip | 3 lớp tách được | không
ev_edge_compiler_pass | đạt | trang code có chip nhỏ | 3 lớp tách được | không
ev_edge_inference_engine | đạt | mạng nơ-ron và hộp thiết bị | 3 lớp tách được | không
ev_edge_vector_database | đạt (yếu) | lưới điểm và hộp thiết bị | 3 lớp tách được | không
ev_edge_consensus_ledger | đạt | chuỗi khối và thiết bị | 3 lớp tách được | không
ev_edge_encryption_enclave | đạt | khiên có ổ khoá và chip | 3 lớp tách được | thêm nét phụ z8
ev_edge_tensor_core | đạt | chip lưới có chân | 3 lớp tách được | thêm nét phụ z8
ev_edge_optical_interconnect | đạt | hai chip nối sợi quang | 3 lớp tách được | không
ev_edge_photonic_switch | đạt | hai tia, gương, hộp cảm biến | 3 lớp tách được | thêm nét phụ z8
ev_edge_qubit_controller | đạt | quả cầu qubit và chip | 3 lớp tách được | không
ev_edge_error_decoder | đạt | lưới bit, dấu X, dấu tích, chip | 3 lớp tách được | không
ev_edge_memory_fabric | đạt (yếu) | lưới ô nhớ có đầu nối | 3 lớp tách được | không
ev_edge_state_machine | đạt (vẽ lại) | ba trạng thái, vòng lặp, sóng xung đồng hồ | 3 lớp tách được | vẽ lại: ba trạng thái, mũi tên quay vòng, sóng xung
ev_edge_graph_scheduler | đạt | đồ thị nút và khối lịch | 3 lớp tách được | không
ev_edge_agent_orchestrator | đạt | nút trung tâm và bốn tác tử ở góc | 3 lớp tách được | không
ev_edge_simulation_twin | đạt | khối và bóng bản sao | 3 lớp tách được | không
ev_edge_synthetic_dataset | đạt | bảng dữ liệu với ống kính | 3 lớp tách được | thêm nét phụ z8
ev_edge_reward_model | đạt | cân thưởng và chip | 3 lớp tách được | không
ev_edge_attention_layer | đạt (yếu) | lưới nhiệt và chip | 3 lớp tách được | không
ev_edge_diffusion_sampler | đạt | khung ảnh, chấm nhiễu, máy ảnh | 3 lớp tách được | không
ev_edge_code_verifier | đạt | ngoặc code, dấu tích, ô góc | 3 lớp tách được | không
ev_edge_formal_prover | đạt | cây chứng minh có khung | 3 lớp tách được | không
ev_edge_packet_router | đạt | hộp router có ăng-ten và mũi tên | 3 lớp tách được | không
ev_edge_mesh_node | đạt | lục giác có sóng | 3 lớp tách được | không
ev_edge_hypervisor | đạt | máy chủ có máy ảo | 3 lớp tách được | không
ev_edge_microkernel | đạt | vòng đồng tâm và các module | 3 lớp tách được | thêm nét phụ z8
ev_edge_storage_array | đạt (yếu) | hai trụ đĩa trên giá | 3 lớp tách được | không
ev_edge_cache_hierarchy | đạt | tầng cache xếp chồng | 3 lớp tách được | không
ev_edge_clock_synchronizer | đạt | mặt đồng hồ và chip | 3 lớp tách được | không
ev_edge_telemetry_bus | đạt | bus với cảm biến | 3 lớp tách được | thêm nét phụ z8
ev_edge_api_gateway | đạt | cổng vòm | 3 lớp tách được | không
ev_edge_firewall_core | đạt | tường gạch và khiên | 3 lớp tách được | không
ev_edge_biometric_vault | đạt (yếu) | két và vân tay | 3 lớp tách được | không
ev_edge_smart_contract | đạt | cuộn văn bản, con dấu, chip | 3 lớp tách được | không
ev_edge_digital_passport | đạt | sổ hộ chiếu có chip | 3 lớp tách được | không
ev_edge_semantic_index | đạt | thẻ và kính lúp | 3 lớp tách được | không
ev_edge_knowledge_graph | đạt | đồ thị tri thức có chip | 3 lớp tách được | không
ev_edge_speech_codec | đạt (yếu) | sóng âm và hộp chip | 3 lớp tách được | thêm nét phụ z8
ev_edge_vision_encoder | đạt | con mắt | 3 lớp tách được | thêm nét phụ z8
ev_edge_haptic_driver | đạt | bề mặt rung và chip | 3 lớp tách được | thêm nét phụ z8
ev_neuromorphic_neural_kernel | đạt | nơ-ron có nhánh và nút kết nối | 3 lớp tách được | không
ev_neuromorphic_compiler_pass | đạt | ngoặc code và nơ-ron | 3 lớp tách được | không
ev_neuromorphic_inference_engine | đạt | mạng nơ-ron có tín hiệu ra | 3 lớp tách được | không
ev_neuromorphic_vector_database | đạt | lưới nơ-ron | 3 lớp tách được | không
ev_neuromorphic_consensus_ledger | đạt | khối chuỗi có nơ-ron | 3 lớp tách được | không
ev_neuromorphic_encryption_enclave | đạt | khiên có nơ-ron | 3 lớp tách được | không
ev_neuromorphic_tensor_core | đạt | chip lưới có nơ-ron | 3 lớp tách được | thêm nét phụ z8
ev_neuromorphic_optical_interconnect | đạt | nơ-ron nối bằng cung sợi quang | 3 lớp tách được | không
ev_neuromorphic_photonic_switch | đạt | tia và gương | 3 lớp tách được | không
ev_neuromorphic_qubit_controller | đạt (yếu) | qubit với nhánh nơ-ron | 3 lớp tách được | không
ev_neuromorphic_error_decoder | đạt (yếu) | chuỗi xung có dấu X | 3 lớp tách được | không
ev_neuromorphic_memory_fabric | đạt | lưới khớp thần kinh | 3 lớp tách được | thêm nét phụ z8
ev_neuromorphic_state_machine | đạt | vòng trạng thái | 3 lớp tách được | thêm nét phụ z8
ev_neuromorphic_graph_scheduler | đạt (yếu) | nơ-ron có nhánh và thanh thời gian | 3 lớp tách được | không
ev_neuromorphic_agent_orchestrator | đạt (yếu) | lục giác trung tâm, sáu nút | 3 lớp tách được | không
ev_neuromorphic_simulation_twin | đạt (vẽ lại) | hai nơ-ron đối xứng quanh trục, một bản mờ | 3 lớp tách được | vẽ lại: hai nơ-ron đối xứng quanh trục
ev_neuromorphic_synthetic_dataset | đạt (yếu) | bảng với xung mẫu | 3 lớp tách được | không
ev_neuromorphic_reward_model | đạt | cân thưởng | 3 lớp tách được | không
ev_neuromorphic_attention_layer | đạt | lưới nhiệt và nơ-ron | 3 lớp tách được | không
ev_neuromorphic_diffusion_sampler | đạt (yếu) | khung có nhiễu hội tụ vào nơ-ron | 3 lớp tách được | không
ev_neuromorphic_code_verifier | đạt | ngoặc, nơ-ron, dấu tích | 3 lớp tách được | không

- Tổng đạt: 100 (trong đó 18 ghi "đạt (yếu)": hình nhận ra được nhưng nét chung, chưa thật rõ loại vật)
- Tổng không đạt còn lại: 0
- Item đã vẽ lại sau lần rà đầu: 4 (ev_distributed_vector_database, ev_distributed_memory_fabric, ev_edge_state_machine, ev_neuromorphic_simulation_twin)
- Số giây làm việc: 758 giây (đo bằng date từ l025/start_lot_025.txt đến lúc viết review)
