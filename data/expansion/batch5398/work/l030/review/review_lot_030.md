# Đánh giá lô 030: hình 2D và mô hình 2.5D

Cột: id | đạt/không đạt | lý do ngắn (2D: nhận ra đúng vật không?) | 2.5D (các lớp data-z có tách chiều sâu không?) | chi tiết đã thêm

Phạm vi: đánh giá dựa trên mã SVG của từng item, chưa xem ảnh render. Các mục ghi "yếu" là mục tôi đánh giá dè dặt nhất.

Quy ước 2.5D chung: z0 là khung nền, z4 là thân hình chính, z8 và z12 là lớp chi tiết và điểm nhấn. Các lớp tách được theo thứ tự, nhưng chưa có bóng hay che khuất thật.

ev_hardware_accelerated_formal_prover | đạt | chip có chân và cây chứng minh có nút cùng dấu tick, nhận ra được ở mức ký hiệu | tách được nền chip (z0) và cây (z4) | nét phụ z8
ev_hardware_accelerated_packet_router | đạt | khung chip với hai hàng mũi tên gói tin và các hộp gói, đọc được là bộ định tuyến | tách được lớp chip và lớp mũi tên | nét phụ z8
ev_hardware_accelerated_mesh_node | đạt | ba nút nối thành tam giác trong khung chip, đúng kiểu nút lưới | tách được lớp khung và lớp nút | nét phụ z8
ev_hardware_accelerated_hypervisor | đạt sau sửa | lần đầu chỉ là các thanh xếp chồng, chung chung; đã vẽ lại thành ba máy ảo trên lớp hypervisor và nền phần cứng | lớp máy ảo (z4) đặt trên lớp nền, tách được | vẽ lại z4, thêm nét z12
ev_hardware_accelerated_microkernel | đạt sau sửa | lần đầu là vòng tròn đồng tâm, chung chung; đã vẽ lại thành lõi nhỏ bao quanh sáu dịch vụ nối bằng nan | tách được lõi (z4) và các dịch vụ | vẽ lại z4
ev_hardware_accelerated_storage_array | đạt | ba đĩa hình trụ xếp chồng với vạch đĩa, nhận ra được mảng lưu trữ | lớp trụ và vạch đĩa tách được | nét phụ z8
ev_hardware_accelerated_cache_hierarchy | đạt sau sửa | lần đầu là ô vuông lồng nhau, chung chung; đã vẽ lại thành kim tự tháp thanh giảm dần (L1 đến bộ nhớ) | các thanh tách được theo cấp | vẽ lại z4
ev_hardware_accelerated_clock_synchronizer | đạt | mặt đồng hồ có kim và các vạch giờ | lớp mặt và kim tách được | nét phụ z8
ev_hardware_accelerated_telemetry_bus | đạt | sóng đặt trên đường bus có ba điểm dữ liệu | lớp sóng và đường bus tách được | nét phụ z8
ev_hardware_accelerated_api_gateway | đạt | cổng vòm hai trụ, đọc được là cổng vào API | lớp cổng và chi tiết tách được | nét phụ z8
ev_hardware_accelerated_firewall_core | đạt | tường gạch đặt trong khung chip, đúng ý tường lửa | lớp tường (z4) và khung (z0) tách được | nét phụ z8, z8 bổ sung
ev_hardware_accelerated_biometric_vault | đạt | vòng tròn với các cung vân tay, nhận ra được là két sinh trắc | lớp vân và lớp vòng tách được | nét phụ z8
ev_hardware_accelerated_smart_contract | đạt | tờ văn bản có dòng chữ giả và con dấu tròn, đúng kiểu hợp đồng | lớp tờ giấy và con dấu tách được | nét phụ z8
ev_hardware_accelerated_digital_passport | đạt | cuốn hộ chiếu có ô ảnh và các dòng thông tin | lớp bìa và trang tách được | nét phụ z8
ev_hardware_accelerated_semantic_index | đạt | cuốn sách có dòng mục lục và kính lúp, đọc được là chỉ mục ngữ nghĩa | lớp sách và kính lúp tách được | nét phụ z8
ev_hardware_accelerated_knowledge_graph | đạt | bốn nút nối cạnh, đúng kiểu đồ thị tri thức | lớp nút và cạnh tách được | nét phụ z8
ev_hardware_accelerated_speech_codec | đạt | dạng sóng âm thanh với các vạch biên độ, nhận ra được là codec giọng nói | lớp sóng và thanh nền tách được | nét phụ z8
ev_hardware_accelerated_vision_encoder | đạt | hình con mắt có đồng tử, nhận ra được là bộ mã hóa thị giác | lớp mắt và đồng tử tách được | nét phụ z8
ev_hardware_accelerated_haptic_driver | đạt | vòng cung rung quanh động cơ tròn, nhận ra được là bộ điều khiển xúc giác (yếu) | lớp động cơ và cung rung tách được | nét phụ z8
ev_self_healing_neural_kernel | đạt | vòng tròn tự sửa bao quanh mạng nơ-ron bảy nút, nhận ra được | lớp vòng và mạng tách được | nét phụ z8
ev_self_healing_compiler_pass | đạt | ngoặc nhọn kiểu mã nguồn và mũi tên, nhận ra được là bước biên dịch | lớp ngoặc và mũi tên tách được | nét phụ z8, z12
ev_self_healing_inference_engine | đạt | phễu lọc có hai chấm, đọc được là đường ống suy luận (ở mức gợi ý) | lớp phễu và chấm tách được | nét phụ z8, z12
ev_self_healing_vector_database | đạt sau sửa (mức ký hiệu) | lần đầu là lưới bảng chung chung; đã vẽ lại thành trục tọa độ với vector mũi tên và ba điểm | trục (z4) và vector tách được | vẽ lại z4, nét phụ z8, z12
ev_self_healing_consensus_ledger | đạt | chuỗi khối xếp nối, nhận ra được là sổ cái đồng thuận | lớp khối và liên kết tách được | nét phụ z8, z12
ev_self_healing_encryption_enclave | đạt | ổ khóa có thân và vòng cung, nhận ra được là vùng mã hóa | lớp thân khóa và vòng tách được | nét phụ z8, z12
ev_self_healing_tensor_core | đạt | khối lập phương có lưới bên trong, nhận ra được là lõi tensor | lớp khối và lưới tách được | nét phụ z8, z12
ev_self_healing_optical_interconnect | đạt | hai sợi quang cong đối xứng với điểm sáng, đọc được là kết nối quang | lớp sợi và điểm sáng tách được | nét phụ z8, z12
ev_self_healing_photonic_switch | đạt | hai tia chéo qua gương nghiêng, nhận ra được là công tắc quang | lớp tia và gương tách được | nét phụ z8, z12
ev_self_healing_qubit_controller | đạt | khối cầu Bloch có vòng xích đạo và chấm trạng thái, nhận ra được qubit | lớp cầu và vòng tách được | nét phụ z8, z12
ev_self_healing_error_decoder | đạt sau sửa | lần đầu là lưới chung chung; đã vẽ lại thành dãy bit có một bit bị sai và dấu kiểm tra | các bit (z4) tách khỏi dấu kiểm (z4 nét đậm) | vẽ lại z4, nét phụ z12
ev_self_healing_memory_fabric | đạt sau sửa | lần đầu là lưới ô, chung chung; đã vẽ lại thành ba thanh RAM cắm trên thanh bus | các thanh RAM và bus tách được | vẽ lại z4, nét phụ z12
ev_self_healing_state_machine | đạt | ba trạng thái tròn nối mũi tên, đọc được là máy trạng thái | lớp trạng thái và mũi tên tách được | nét phụ z8, z12
ev_self_healing_graph_scheduler | đạt sau sửa | lần đầu là các thanh xếp so le chung chung; đã vẽ lại thành biểu đồ Gantt có trục thời gian và mũi tên phụ thuộc | trục (z4) và các thanh tách được | vẽ lại z4, nét phụ z12
ev_self_healing_agent_orchestrator | đạt | nút trung tâm nối bốn nút quanh, đọc được là bộ điều phối tác tử | lớp trung tâm và các nút tách được | nét phụ z8, z12
ev_self_healing_simulation_twin | đạt sau sửa (mức ký hiệu) | lần đầu là hai hình vuông chồng; đã vẽ lại thành bánh răng (vật thể thật) cạnh bản sao khung dây | bánh răng (z4) và bản sao tách được | vẽ lại z4, nét phụ z12
ev_self_healing_synthetic_dataset | đạt | trục tọa độ có năm chấm rải rác, nhận ra được là tập dữ liệu tổng hợp | lớp trục và chấm tách được | nét phụ z8, z12
ev_self_healing_reward_model | đạt | ngôi sao thưởng có dải ruy băng, nhận ra được là mô hình phần thưởng | lớp sao và ruy băng tách được | nét phụ z8, z12
ev_self_healing_attention_layer | đạt sau sửa | lần đầu là lưới ô với vòng tròn, chung chung; đã vẽ lại thành bốn token nối bằng cung chú ý | các token (z4) và cung (z4 nét nhạt) tách được | vẽ lại z4, nét phụ z12
ev_self_healing_diffusion_sampler | đạt sau sửa | lần đầu là vòng tròn có mũi tên, chung chung; đã vẽ lại thành nửa bên trái nhiễu hạt, nửa bên phải hình sạch | hạt nhiễu và hình sạch tách được theo vùng | vẽ lại z4, nét phụ z12
ev_self_healing_code_verifier | đạt | ngoặc nhọn kiểu mã với dấu kiểm, nhận ra được là bộ kiểm chứng mã | lớp ngoặc và dấu kiểm tách được | nét phụ z8, z12
ev_self_healing_formal_prover | đạt | cây chứng minh có nút và dấu tick, đọc được ở mức ký hiệu | lớp cây và tick tách được | nét phụ z8, z12
ev_self_healing_packet_router | đạt | hai hàng mũi tên gói tin với các hộp | lớp mũi tên và hộp tách được | nét phụ z8, z12
ev_self_healing_mesh_node | đạt | ba nút nối thành tam giác, đọc được là nút lưới | lớp nút và cạnh tách được | nét phụ z8, z12
ev_self_healing_hypervisor | đạt sau sửa | lần đầu là thanh xếp chồng chung chung; đã vẽ lại thành máy ảo trên hypervisor và phần cứng | lớp máy ảo tách được khỏi nền | vẽ lại z4, nét phụ z12
ev_self_healing_microkernel | đạt sau sửa | lần đầu là vòng tròn đồng tâm chung chung; đã vẽ lại thành lõi và sáu dịch vụ nối nan | lõi và dịch vụ tách được | vẽ lại z4, nét phụ z12
ev_self_healing_storage_array | đạt | ba đĩa trụ xếp chồng, nhận ra được mảng lưu trữ | lớp trụ và vạch tách được | nét phụ z8, z12
ev_self_healing_cache_hierarchy | đạt sau sửa | lần đầu là ô vuông lồng nhau; đã vẽ lại thành kim tự tháp thanh cache | các thanh tách theo cấp | vẽ lại z4, nét phụ z12
ev_self_healing_clock_synchronizer | đạt | mặt đồng hồ có kim và vạch giờ | lớp mặt và kim tách được | nét phụ z8, z12
ev_self_healing_telemetry_bus | đạt | sóng trên đường bus với ba điểm dữ liệu | lớp sóng và bus tách được | nét phụ z8, z12
ev_self_healing_api_gateway | đạt | cổng vòm hai trụ | lớp cổng tách được | nét phụ z8, z12
ev_self_healing_firewall_core | đạt | tường gạch trong vòng tròn tự sửa | lớp tường và vòng tách được | nét phụ z8, z12
ev_self_healing_biometric_vault | đạt | cung vân tay trong vòng tròn | lớp vân và vòng tách được | nét phụ z8, z12
ev_self_healing_smart_contract | đạt | tờ văn bản có dòng và con dấu | lớp tờ và dấu tách được | nét phụ z8, z12
ev_self_healing_digital_passport | đạt | cuốn hộ chiếu có ô ảnh | lớp bìa và trang tách được | nét phụ z8, z12
ev_self_healing_semantic_index | đạt | cuốn sách có kính lúp | lớp sách và kính tách được | nét phụ z8, z12
ev_self_healing_knowledge_graph | đạt | bốn nút nối cạnh | lớp nút và cạnh tách được | nét phụ z8, z12
ev_self_healing_speech_codec | đạt | dạng sóng âm thanh | lớp sóng tách được | nét phụ z8, z12
ev_self_healing_vision_encoder | đạt | con mắt có đồng tử | lớp mắt tách được | nét phụ z8, z12
ev_self_healing_haptic_driver | đạt | cung rung quanh động cơ (yếu) | lớp động cơ và cung tách được | nét phụ z8, z12
ev_multi_agent_neural_kernel | đạt | bảy nút mạng nơ-ron trong khung ba nút, nhận ra được | lớp nút và khung tách được | nét phụ z8, z12
ev_multi_agent_compiler_pass | đạt | ngoặc nhọn kiểu mã với mũi tên | lớp ngoặc tách được | nét phụ z8, z12
ev_multi_agent_inference_engine | đạt | phễu lọc có hai chấm, đọc được là đường ống suy luận (yếu, ở mức gợi ý) | lớp phễu và chấm tách được | nét phụ z8, z12
ev_multi_agent_vector_database | đạt sau sửa (mức ký hiệu) | lần đầu là lưới bảng; đã vẽ lại thành trục tọa độ với vector mũi tên và ba điểm | trục và vector tách được | vẽ lại z4, nét phụ z8, z12
ev_multi_agent_consensus_ledger | đạt | khối xếp nối, đọc được là sổ đồng thuận | lớp khối tách được | nét phụ z8, z12
ev_multi_agent_encryption_enclave | đạt | ổ khóa | lớp khóa tách được | nét phụ z8, z12
ev_multi_agent_tensor_core | đạt | khối lập phương có lưới | lớp khối tách được | nét phụ z8, z12
ev_multi_agent_optical_interconnect | đạt | hai sợi quang cong với điểm sáng | lớp sợi tách được | nét phụ z8, z12
ev_multi_agent_photonic_switch | đạt | hai tia chéo và gương | lớp tia tách được | nét phụ z8, z12
ev_multi_agent_qubit_controller | đạt | khối cầu Bloch | lớp cầu tách được | nét phụ z8, z12
ev_multi_agent_error_decoder | đạt | dãy ô với dấu X và dấu kiểm (yếu) | lớp ô và dấu tách được | nét phụ z8, z12
ev_multi_agent_formal_prover | đạt | cây chứng minh với dấu tick | lớp cây tách được | nét phụ z8, z12
ev_multi_agent_packet_router | đạt | mũi tên gói tin với các hộp | lớp mũi tên tách được | nét phụ z8, z12
ev_multi_agent_mesh_node | đạt | ba nút nối thành tam giác | lớp nút tách được | nét phụ z8, z12
ev_multi_agent_hypervisor | đạt sau sửa | lần đầu là thanh xếp chồng chung chung; đã vẽ lại thành máy ảo trên hypervisor và phần cứng | lớp máy ảo tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_microkernel | đạt sau sửa | lần đầu là vòng tròn đồng tâm; đã vẽ lại thành lõi và sáu dịch vụ | lõi và dịch vụ tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_storage_array | đạt | ba đĩa trụ xếp chồng | lớp trụ tách được | nét phụ z8, z12
ev_multi_agent_cache_hierarchy | đạt sau sửa | lần đầu là ô vuông lồng nhau; đã vẽ lại thành kim tự tháp thanh cache | các thanh tách theo cấp | vẽ lại z4, nét phụ z12
ev_multi_agent_clock_synchronizer | đạt | mặt đồng hồ có kim | lớp mặt tách được | nét phụ z8, z12
ev_multi_agent_telemetry_bus | đạt | sóng trên bus | lớp sóng tách được | nét phụ z8, z12
ev_multi_agent_api_gateway | đạt | cổng vòm hai trụ | lớp cổng tách được | nét phụ z8, z12
ev_multi_agent_firewall_core | đạt | tường gạch | lớp tường tách được | nét phụ z8, z12
ev_multi_agent_biometric_vault | đạt | cung vân tay trong vòng tròn | lớp vân tách được | nét phụ z8, z12
ev_multi_agent_smart_contract | đạt | tờ văn bản có dấu | lớp tờ tách được | nét phụ z8, z12
ev_multi_agent_digital_passport | đạt | cuốn hộ chiếu | lớp bìa tách được | nét phụ z8, z12
ev_multi_agent_semantic_index | đạt | cuốn sách có kính lúp | lớp sách tách được | nét phụ z8, z12
ev_multi_agent_knowledge_graph | đạt | bốn nút nối cạnh | lớp nút tách được | nét phụ z8, z12
ev_multi_agent_speech_codec | đạt | dạng sóng âm thanh | lớp sóng tách được | nét phụ z8, z12
ev_multi_agent_vision_encoder | đạt | con mắt có đồng tử | lớp mắt tách được | nét phụ z8, z12
ev_multi_agent_haptic_driver | đạt | cung rung quanh động cơ (yếu) | lớp động cơ tách được | nét phụ z8, z12
ev_multi_agent_reward_model | đạt | ngôi sao thưởng với ruy băng | lớp sao tách được | nét phụ z8, z12
ev_multi_agent_attention_layer | đạt sau sửa | lần đầu là lưới ô với vòng tròn; đã vẽ lại thành bốn token nối cung chú ý | các token và cung tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_diffusion_sampler | đạt sau sửa | lần đầu là vòng tròn có mũi tên; đã vẽ lại thành nhiễu hạt chuyển sang hình sạch | vùng nhiễu và hình sạch tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_code_verifier | đạt | ngoặc nhọn với dấu kiểm | lớp ngoặc và dấu tách được | nét phụ z8, z12
ev_multi_agent_memory_fabric | đạt sau sửa | lần đầu là lưới ô chung chung; đã vẽ lại thành ba thanh RAM trên bus | các thanh và bus tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_state_machine | đạt | ba trạng thái với mũi tên | lớp trạng thái tách được | nét phụ z8, z12
ev_multi_agent_graph_scheduler | đạt sau sửa | lần đầu là các thanh chung chung; đã vẽ lại thành Gantt | trục và thanh tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_agent_orchestrator | đạt | nút trung tâm nối bốn nút | lớp trung tâm tách được | nét phụ z8, z12
ev_multi_agent_simulation_twin | đạt sau sửa (mức ký hiệu) | lần đầu là hai hình vuông chồng; đã vẽ lại thành bánh răng cạnh bản sao khung dây | bánh răng và bản sao tách được | vẽ lại z4, nét phụ z12
ev_multi_agent_synthetic_dataset | đạt | trục tọa độ có chấm rải rác | lớp trục và chấm tách được | nét phụ z8, z12
ev_tokamak_divertor_plate | đạt | vành xuyến tokamak có tấm chắn đáy, nhận ra được | lớp vành (z0), tấm (z0), chi tiết (z4) tách được | nét phụ z8, z12

---
Tổng đạt: 100 (trong đó 21 item đạt sau khi vẽ lại hình, 4 item đạt sau sửa mức ký hiệu)
Tổng không đạt: 0
Số giây làm việc (tính đến lúc ghi review): 614
