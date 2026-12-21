# Tự đánh giá lô 029 (100 item)
Cột: id | đạt/không đạt | hình 2D (nhận ra đúng vật không?) | mô hình 2.5D (lớp data-z 0/4/8 có tách chiều sâu không?) | chi tiết đã thêm/vẽ lại
ev_hierarchical_compiler_pass | đạt | tài liệu có dòng mã, khung ngoặc và phễu biên dịch, nhận ra là trình biên dịch | lớp 0 thân, lớp 4 nét dẫn, lớp 8 khung phụ: tách được, không có bóng | không
ev_hierarchical_inference_engine | đạt | nút và cạnh xếp nhiều tầng, nhận ra mạng suy luận | lớp 0 nút chính, lớp 4 chấm sáng, lớp 8 tầng phụ: tách được | không
ev_hierarchical_vector_database | đạt | hai trụ CSDL với chấm vector, nhận ra cơ sở dữ liệu | lớp 0 trụ, lớp 4 chấm, lớp 8 mũi tên: tách được | không
ev_hierarchical_consensus_ledger | đạt | ba khối chuỗi nối bằng liên kết, nhận ra sổ cái khối | lớp 0 khối, lớp 4 dấu xác nhận, lớp 8 nút: tách được | không
ev_hierarchical_encryption_enclave | đạt | hộp có ổ khóa và khung bảo vệ, nhận ra enclave mã hóa | lớp 0 vỏ và khóa, lớp 4 chốt, lớp 8 đường bảo vệ: tách được | không
ev_hierarchical_tensor_core | đạt | khối lập phương lưới 3D, nhận ra lõi tensor | lớp 0 khối, lớp 4 đường lưới, lớp 8 ô nhỏ: tách được | không
ev_hierarchical_optical_interconnect | đạt | hai hộp nối bằng cáp quang cong, nhận ra liên kết quang | lớp 0 hộp và cáp, lớp 4 điểm sáng, lớp 8 cổng: tách được | không
ev_hierarchical_photonic_switch | đạt | hộp chia chùm tia với gương chéo và tia vào/ra, nhận ra bộ chuyển quang | lớp 0 khối và tia chính, lớp 4 gương, lớp 8 tia phụ: tách được | vẽ lại (trước đó chỉ là hộp với hai đường chéo)
ev_hierarchical_qubit_controller | đạt | vòng tròn qubit với quỹ đạo elip và đường điều khiển, nhận ra qubit | lớp 0 qubit, lớp 4 quỹ đạo, lớp 8 sóng: tách được | không
ev_hierarchical_error_decoder | đạt | lưới bit với dấu lỗi và kính lúp, nhận ra bộ giải mã lỗi | lớp 0 lưới, lớp 4 ô lỗi, lớp 8 kim chỉ: tách được | không
ev_hierarchical_memory_fabric | đạt | thanh RAM có chân cắm và chip con, nhận ra mô-đun bộ nhớ | lớp 0 thanh và chip, lớp 4 chân cắm, lớp 8 bus: tách được | vẽ lại (trước đó là lưới ô chung)
ev_hierarchical_state_machine | đạt | ba trạng thái nối mũi tên trong khung, nhận ra sơ đồ trạng thái | lớp 0 trạng thái, lớp 4 nhãn, lớp 8 chấm: tách được | không
ev_hierarchical_graph_scheduler | đạt | đồ thị năm nút với cạnh và thanh thời gian, nhận ra bộ lập lịch đồ thị | lớp 0 đồ thị, lớp 4 thanh thời gian, lớp 8 mũi tên: tách được | không
ev_hierarchical_agent_orchestrator | đạt | nút trung tâm nối năm tác nhân quanh vòng, nhận ra điều phối viên | lớp 0 hub và tác nhân, lớp 4 chấm, lớp 8 vòng: tách được | không
ev_hierarchical_simulation_twin | đạt | hai khối nối nhau, bản sao số có nét đứt, nhận ra bản sao mô phỏng | lớp 0 vật thể, lớp 4 đường tín hiệu, lớp 8 nền: tách được | không
ev_hierarchical_synthetic_dataset | đạt | bảng lưới với các điểm dữ liệu sinh ra, nhận ra tập dữ liệu | lớp 0 bảng, lớp 4 điểm, lớp 8 khung phụ: tách được | không
ev_hierarchical_reward_model | đạt | cung đồng hồ đo với kim và ngôi sao phần thưởng, nhận ra mô hình thưởng | lớp 0 cung và sao, lớp 4 vạch, lớp 8 nền: tách được | không
ev_hierarchical_attention_layer | đạt | chuỗi ô token với đường chú ý nối lên một đỉnh, nhận ra lớp chú ý | lớp 0 token và đường nối, lớp 4 tâm, lớp 8 chú thích: tách được | không
ev_hierarchical_diffusion_sampler | đạt | ô nhiễu chấm ngẫu nhiên, mũi tên, ô sạch có vòng tròn, nhận ra bộ lấy mẫu khuếch tán | lớp 0 hai ô và mũi tên, lớp 4 chấm nhiễu, lớp 8 tín hiệu: tách được | vẽ lại (trước đó là vòng đồng tâm, không giống khuếch tán)
ev_hierarchical_code_verifier | đạt | ngoặc mã với dấu kiểm trong vòng tròn, nhận ra bộ kiểm mã | lớp 0 ngoặc, lớp 4 dấu kiểm, lớp 8 vạch: tách được | không
ev_hierarchical_formal_prover | đạt | cây chứng minh với dòng suy luận và con dấu, nhận ra bộ chứng minh hình thức | lớp 0 cây, lớp 4 nhãn, lớp 8 dấu: tách được | không
ev_hierarchical_packet_router | đạt | bộ định tuyến ở giữa với bốn cổng và gói tin, nhận ra bộ định tuyến gói | lớp 0 hộp và cổng, lớp 4 gói, lớp 8 đích: tách được | không
ev_hierarchical_mesh_node | đạt | lưới 3x3 nút nối nhau, nhận ra mạng lưới mesh | lớp 0 nút, lớp 4 cạnh, lớp 8 tâm: tách được | không
ev_hierarchical_hypervisor | đạt | khối máy chủ có ba máy ảo xếp bên trên, nhận ra hypervisor | lớp 0 máy chủ và VM, lớp 4 kết nối, lớp 8 đèn báo: tách được | không
ev_hierarchical_microkernel | đạt | lõi tròn có sáu mô-đun dịch vụ quanh vòng, nhận ra microkernel | lớp 0 lõi và mô-đun, lớp 4 nhánh, lớp 8 vòng bảo vệ: tách được | không
ev_hierarchical_storage_array | đạt | tủ rack với ba khay ổ đĩa, nhận ra mảng lưu trữ | lớp 0 tủ và khay, lớp 4 đầu đọc, lớp 8 vạch: tách được | không
ev_hierarchical_cache_hierarchy | đạt | ba khung lồng nhau như L1/L2/L3, nhận ra phân cấp bộ nhớ đệm | lớp 0 khung, lớp 4 đường nối, lớp 8 điểm: tách được | không
ev_hierarchical_clock_synchronizer | đạt | mặt đồng hồ với mũi tên đồng bộ quanh vòng, nhận ra bộ đồng bộ xung | lớp 0 mặt, lớp 4 cung đồng bộ, lớp 8 đồng hồ phụ: tách được | không
ev_hierarchical_telemetry_bus | đạt | đường bus với ba cảm biến và gói dữ liệu, nhận ra bus đo từ xa | lớp 0 bus, lớp 4 dây cảm biến, lớp 8 gói: tách được | không
ev_hierarchical_api_gateway | đạt | cổng có khung và các đường tuyến chia ra, nhận ra API gateway | lớp 0 cổng, lớp 4 tuyến, lớp 8 đích: tách được | không
ev_hierarchical_firewall_core | đạt | tường gạch có khiên ở giữa, nhận ra tường lửa | lớp 0 tường, lớp 4 khiên, lớp 8 đường: tách được | không
ev_hierarchical_biometric_vault | đạt | két sắt có vân tay với cung đồng tâm, nhận ra két sinh trắc học | lớp 0 két và vòng, lớp 4 vân tay, lớp 8 chốt: tách được | không
ev_hierarchical_smart_contract | đạt | cuộn hợp đồng có con dấu và dòng điều khoản, nhận ra hợp đồng thông minh | lớp 0 cuộn, lớp 4 con dấu, lớp 8 đáy: tách được | không
ev_hierarchical_digital_passport | đạt | cuốn hộ chiếu có chip và mã, nhận ra hộ chiếu số | lớp 0 bìa và chip, lớp 4 dấu, lớp 8 mã: tách được | không
ev_hierarchical_semantic_index | đạt | thẻ chỉ mục xếp chồng nối nhau, nhận ra chỉ mục ngữ nghĩa | lớp 0 thẻ, lớp 4 liên kết, lớp 8 nhãn: tách được | không
ev_hierarchical_knowledge_graph | đạt | đồ thị có nhãn nút và cạnh, nhận ra đồ thị tri thức | lớp 0 nút và cạnh, lớp 4 nút sáng, lớp 8 vòng nền: tách được | không
ev_hierarchical_speech_codec | đạt | sóng âm với micro và khung bộ mã hóa, nhận ra codec giọng nói | lớp 0 sóng và khung, lớp 4 dải, lớp 8 micro: tách được | không
ev_hierarchical_vision_encoder | đạt | mắt có ống kính và lưới pixel, nhận ra bộ mã hóa thị giác | lớp 0 mắt và thấu kính, lớp 4 đường mắt, lớp 8 khung pixel: tách được | không
ev_hierarchical_haptic_driver | đạt | miếng đệm rung có sóng hai bên, nhận ra bộ điều khiển xúc giác | lớp 0 đệm và động cơ, lớp 4 sóng, lớp 8 chấm: tách được | không
ev_event_driven_neural_kernel | đạt | cụm nơ-ron có tia sét truyền xung, nhận ra nhân nơ-ron theo sự kiện | lớp 0 cụm, lớp 4 tia, lớp 8 xung: tách được | không
ev_event_driven_compiler_pass | đạt | tài liệu có tia sét kích hoạt và dòng mã, nhận ra biên dịch theo sự kiện | lớp 0 tài liệu và tia, lớp 4 nét, lớp 8 vòng: tách được | không
ev_event_driven_inference_engine | đạt | nút với vòng xung và tia sét, nhận ra suy luận theo sự kiện | lớp 0 nút, lớp 4 vòng xung, lớp 8 tín hiệu: tách được | không
ev_event_driven_vector_database | đạt | trụ CSDL với mũi tên và tia sét, nhận ra CSDL vector theo sự kiện | lớp 0 trụ, lớp 4 mũi tên, lớp 8 khung: tách được | không
ev_event_driven_consensus_ledger | đạt | ba khối chuỗi có đồng hồ và tia sét, nhận ra sổ cái theo sự kiện | lớp 0 khối, lớp 4 đồng hồ, lớp 8 chấm: tách được | không
ev_event_driven_encryption_enclave | đạt | khiên có ổ khóa và tia xung, nhận ra enclave theo sự kiện | lớp 0 khiên và khóa, lớp 4 xung, lớp 8 nét: tách được | không
ev_event_driven_tensor_core | đạt | lưới 3x3 ô tính toán với tia dòng dữ liệu, nhận ra lõi tensor | lớp 0 lưới, lớp 4 cung, lớp 8 tia: tách được | vẽ lại (trước đó là lưới 2x2 chung)
ev_event_driven_optical_interconnect | đạt | hai hộp với cáp quang và tia sáng, nhận ra liên kết quang | lớp 0 hộp và cáp, lớp 4 tia, lớp 8 cổng: tách được | không
ev_event_driven_photonic_switch | đạt | gương chéo trong hộp với mũi tên xung, nhận ra bộ chuyển quang | lớp 0 khung và gương, lớp 4 tia, lớp 8 đường nền: tách được | không
ev_event_driven_qubit_controller | đạt | qubit với quỹ đạo, sóng và khối điều khiển, nhận ra bộ điều khiển qubit | lớp 0 qubit, lớp 4 quỹ đạo, lớp 8 sóng: tách được | không
ev_event_driven_error_decoder | đạt | dạng sóng có gai lỗi và vạch bit, nhận ra bộ giải mã lỗi | lớp 0 sóng, lớp 4 gai lỗi, lớp 8 vạch: tách được | không
ev_event_driven_memory_fabric | đạt | thanh RAM có chân cắm và tia sét trên bus, nhận ra mô-đun bộ nhớ theo sự kiện | lớp 0 thanh, lớp 4 tia, lớp 8 bus: tách được | vẽ lại (trước đó là lưới ô chung)
ev_event_driven_state_machine | đạt | sơ đồ trạng thái có tia xung chuyển đổi, nhận ra máy trạng thái | lớp 0 trạng thái, lớp 4 tia, lớp 8 đường: tách được | không
ev_event_driven_graph_scheduler | đạt | ba khối nối mũi tên với thanh thời gian và tia, nhận ra bộ lập lịch đồ thị theo sự kiện | lớp 0 khối, lớp 4 dải thời gian, lớp 8 trục: tách được | vẽ lại và thêm nét (trước đó ba hộp chung)
ev_event_driven_agent_orchestrator | đạt | vòng sáu tác nhân nối nhau có tia ở giữa, nhận ra điều phối viên theo sự kiện | lớp 0 vòng, lớp 4 tia, lớp 8 vòng phụ: tách được | không
ev_event_driven_simulation_twin | đạt | hai bánh răng nối bằng tia, nhận ra bản sao mô phỏng theo sự kiện | lớp 0 bánh răng, lớp 4 trục, lớp 8 tia: tách được | vẽ lại (trước đó là hai hộp)
ev_event_driven_synthetic_dataset | đạt | ba khung ảnh mẫu có điểm nhiễu và mũi tên sinh dữ liệu, nhận ra tập dữ liệu tổng hợp | lớp 0 khung, lớp 4 điểm, lớp 8 đường: tách được | không
ev_event_driven_reward_model | đạt | huy chương có dải ruy băng và sao, nhận ra mô hình thưởng theo sự kiện | lớp 0 huy chương, lớp 4 sao, lớp 8 nền: tách được | không
ev_event_driven_attention_layer | đạt | chuỗi token có tia chú ý, nhận ra lớp chú ý theo sự kiện | lớp 0 token, lớp 4 nút đích, lớp 8 vòng: tách được | không
ev_event_driven_diffusion_sampler | đạt | ba ô tăng dần rõ với tia sét và sóng đồng tâm, nhận ra bộ lấy mẫu khuếch tán theo sự kiện | lớp 0 ô, lớp 4 chấm nhiễu, lớp 8 tia: tách được | vẽ lại (trước đó là vòng đồng tâm)
ev_event_driven_code_verifier | đạt | cửa sổ terminal có dòng mã và dấu kiểm, nhận ra bộ kiểm mã theo sự kiện | lớp 0 cửa sổ, lớp 4 dấu kiểm, lớp 8 chân đế: tách được | không
ev_event_driven_formal_prover | đạt | văn bản chứng minh với con dấu xác nhận, nhận ra bộ chứng minh hình thức | lớp 0 văn bản, lớp 4 dấu, lớp 8 nền: tách được | không
ev_event_driven_packet_router | đạt | bộ định tuyến với tuyến gói và tia, nhận ra bộ định tuyến gói theo sự kiện | lớp 0 hộp và tuyến, lớp 4 gói và tia, lớp 8 gói phụ: tách được | vẽ lại (trước đó là đường gấp chung)
ev_event_driven_mesh_node | không đạt | nút trung tâm có bốn nút quanh và cạnh chéo, chưa đủ khác với các item mạng khác | lớp 0 nút, lớp 4 cạnh, lớp 8 vòng: tách được nhưng chưa có đặc trưng riêng | chưa sửa tiếp: lý do cuối cùng là bố cục nút trùng với item 23 và 54 nếu vẽ lại theo cùng kiểu, nên cần một ý tưởng hình khác
ev_event_driven_hypervisor | đạt | ba tầng máy ảo có tia sét đi qua, nhận ra hypervisor theo sự kiện | lớp 0 tầng, lớp 4 tia, lớp 8 đèn: tách được | không
ev_event_driven_microkernel | đạt | lõi tròn có vòng ngoài và bốn thông điệp, nhận ra microkernel ở mức cơ bản | lớp 0 lõi và vòng, lớp 4 thông điệp, lớp 8 đường: tách được | không
ev_event_driven_storage_array | đạt | trụ đĩa có mũi tên đọc ghi và vạch nhớ, nhận ra mảng lưu trữ | lớp 0 trụ, lớp 4 mũi tên, lớp 8 đáy: tách được | không
ev_event_driven_cache_hierarchy | đạt | ba khối xếp chồng với mũi tên tia, nhận ra phân cấp bộ nhớ đệm | lớp 0 khối, lớp 4 mũi tên, lớp 8 chấm: tách được | không
ev_event_driven_clock_synchronizer | đạt | hai đồng hồ với xung đồng bộ giữa, nhận ra bộ đồng bộ xung | lớp 0 hai đồng hồ, lớp 4 xung, lớp 8 vòng: tách được | không
ev_event_driven_telemetry_bus | đạt | bus có cảm biến, sóng và gói tin, nhận ra bus đo từ xa theo sự kiện | lớp 0 bus và cảm biến, lớp 4 sóng, lớp 8 gói: tách được | vẽ lại (trước đó là bus đơn giản)
ev_event_driven_api_gateway | đạt | cổng có tia sét và mũi tên đi qua, nhận ra API gateway theo sự kiện | lớp 0 cổng, lớp 4 tia, lớp 8 mũi tên: tách được | không
ev_event_driven_firewall_core | đạt | khiên có gói tin bị chặn và vòng, nhận ra tường lửa theo sự kiện | lớp 0 khiên, lớp 4 mũi tên chặn, lớp 8 vòng: tách được | thêm nét phụ
ev_event_driven_biometric_vault | đạt | khóa quét vân tay với sóng radar, nhận ra két sinh trắc học theo sự kiện | lớp 0 vỏ và vòng, lớp 4 vân tay, lớp 8 quét: tách được | không
ev_event_driven_smart_contract | đạt | thẻ hợp đồng có tia kích hoạt và đồng hồ, nhận ra hợp đồng theo sự kiện | lớp 0 thẻ, lớp 4 tia, lớp 8 đồng hồ: tách được | vẽ lại và thêm nét (trước đó là thẻ có tia)
ev_event_driven_digital_passport | đạt | cuốn hộ chiếu có con dấu sự kiện, nhận ra hộ chiếu số | lớp 0 bìa, lớp 4 dấu, lớp 8 vòng: tách được | thêm nét phụ
ev_event_driven_semantic_index | đạt | thẻ chỉ mục có liên kết tia, nhận ra chỉ mục ngữ nghĩa theo sự kiện | lớp 0 thẻ, lớp 4 liên kết, lớp 8 nhãn: tách được | không
ev_event_driven_knowledge_graph | đạt | vòng nút có cạnh kích hoạt, nhận ra đồ thị tri thức | lớp 0 vòng, lớp 4 cạnh, lớp 8 nút: tách được | không
ev_event_driven_speech_codec | đạt | sóng xung với hộp micro, nhận ra codec giọng nói theo sự kiện | lớp 0 sóng và hộp, lớp 4 dải, lớp 8 micro: tách được | không
ev_event_driven_vision_encoder | đạt | thân máy ảnh có ống kính và màn trập, nhận ra bộ mã hóa thị giác | lớp 0 thân và ống, lớp 4 màn trập, lớp 8 đường: tách được | không
ev_event_driven_haptic_driver | đạt | miếng đệm có sóng rung hai bên, nhận ra bộ điều khiển xúc giác theo sự kiện | lớp 0 đệm, lớp 4 sóng, lớp 8 chấm: tách được | không
ev_hardware_accelerated_neural_kernel | đạt | khuôn chip có nút nơ-ron và đường nối, nhận ra nhân nơ-ron trên phần cứng | lớp 0 chip, lớp 4 chân, lớp 8 nút: tách được | không
ev_hardware_accelerated_compiler_pass | đạt | chip có ngoặc mã và chân cắm, nhận ra biên dịch trên phần cứng | lớp 0 chip và ngoặc, lớp 4 dòng, lớp 8 chân: tách được | không
ev_hardware_accelerated_inference_engine | đạt | chip có nút nơ-ron bên trong, nhận ra bộ suy luận trên phần cứng | lớp 0 chip và nút, lớp 4 chân, lớp 8 khung: tách được | không
ev_hardware_accelerated_vector_database | đạt | chip có khối CSDL hình trụ bên trong, nhận ra CSDL vector trên phần cứng | lớp 0 chip và trụ, lớp 4 vạch, lớp 8 chấm: tách được | vẽ lại (trước đó là lưới chấm chung)
ev_hardware_accelerated_consensus_ledger | đạt | ba khối chuỗi trên bản mạch và chip, nhận ra sổ cái trên phần cứng | lớp 0 khối và chip, lớp 4 vạch, lớp 8 đồng hồ: tách được | không
ev_hardware_accelerated_encryption_enclave | đạt | chip có ổ khóa ở giữa và chân cắm, nhận ra enclave trên phần cứng | lớp 0 chip và khóa, lớp 4 chân, lớp 8 vòng: tách được | không
ev_hardware_accelerated_tensor_core | đạt | chip có lưới ô nhân-cộng ở giữa, nhận ra lõi tensor trên phần cứng | lớp 0 chip và khung, lớp 4 ô và đường dữ liệu, lớp 8 góc: tách được | vẽ lại và thêm nét
ev_hardware_accelerated_optical_interconnect | đạt | chip có cáp quang đi ra bốn phía, nhận ra liên kết quang trên phần cứng | lớp 0 chip và cổng, lớp 4 cáp, lớp 8 chấm sáng: tách được | thêm nét
ev_hardware_accelerated_photonic_switch | đạt | chip có chùm tia qua gương, nhận ra bộ chuyển quang trên phần cứng | lớp 0 chip và tia, lớp 4 gương, lớp 8 chấm: tách được | thêm nét
ev_hardware_accelerated_qubit_controller | đạt | chip có qubit ở giữa và sóng dưới đáy, nhận ra bộ điều khiển qubit trên phần cứng | lớp 0 chip và qubit, lớp 4 quỹ đạo, lớp 8 sóng: tách được | không
ev_hardware_accelerated_error_decoder | đạt | chip có lưới bit, kính lúp và dấu lỗi, nhận ra bộ giải mã lỗi trên phần cứng | lớp 0 chip và lưới, lớp 4 kính lúp, lớp 8 dấu: tách được | vẽ lại và thêm nét
ev_hardware_accelerated_memory_fabric | đạt | bản mạch có bốn chip nhớ, nhận ra mô-đun bộ nhớ trên phần cứng | lớp 0 bản mạch, lớp 4 chân cắm, lớp 8 bus: tách được | không
ev_hardware_accelerated_state_machine | đạt | chip có ba trạng thái nối nhau, nhận ra máy trạng thái trên phần cứng | lớp 0 chip và trạng thái, lớp 4 chân, lớp 8 khung: tách được | không
ev_hardware_accelerated_graph_scheduler | đạt | chip có đồ thị ba nút và thanh thời gian, nhận ra bộ lập lịch đồ thị trên phần cứng | lớp 0 chip và nút, lớp 4 thanh thời gian, lớp 8 chấm: tách được | không
ev_hardware_accelerated_agent_orchestrator | đạt | một chip trung tâm nối bốn chip góc, nhận ra điều phối viên trên phần cứng | lớp 0 hub và chip góc, lớp 4 đường, lớp 8 chấm: tách được | không
ev_hardware_accelerated_simulation_twin | đạt | chip thật và bản sao mờ bên cạnh có đường đồng bộ, nhận ra bản sao mô phỏng trên phần cứng | lớp 0 chip thật, lớp 4 bản sao và mũi tên, lớp 8 vạch: tách được | vẽ lại
ev_hardware_accelerated_synthetic_dataset | đạt | chip có bốn ô mẫu và dấu sinh dữ liệu, nhận ra tập dữ liệu tổng hợp trên phần cứng | lớp 0 chip và ô, lớp 4 nét mẫu, lớp 8 dấu: tách được | vẽ lại (trước đó là lưới ô chung)
ev_hardware_accelerated_reward_model | đạt | chip có ngôi sao phần thưởng và đồng hồ đo, nhận ra mô hình thưởng trên phần cứng | lớp 0 chip và sao, lớp 4 vạch, lớp 8 vòng: tách được | thêm nét
ev_hardware_accelerated_attention_layer | đạt | chip có đường chú ý nối các ô token, nhận ra lớp chú ý trên phần cứng | lớp 0 chip và đường, lớp 4 đầu vào, lớp 8 chấm: tách được | không
ev_hardware_accelerated_diffusion_sampler | đạt | chip có vòng sạch và chấm nhiễu hội tụ, nhận ra bộ lấy mẫu khuếch tán trên phần cứng | lớp 0 chip và vòng, lớp 4 chấm nhiễu, lớp 8 tín hiệu: tách được | vẽ lại (trước đó là vòng đồng tâm)
ev_hardware_accelerated_code_verifier | đạt | chip có ngoặc mã và dấu kiểm, nhận ra bộ kiểm mã trên phần cứng | lớp 0 chip và ngoặc, lớp 4 dấu kiểm, lớp 8 chân: tách được | thêm nét

## Tổng kết
- Tổng đạt: 99
- Tổng không đạt: 1 (ev_event_driven_mesh_node: lý do cuối cùng ghi ở dòng item)
- Số giây làm việc: 824
