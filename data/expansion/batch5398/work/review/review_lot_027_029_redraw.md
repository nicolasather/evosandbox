# Vẽ lại SVG: lô 027 và lô 029

Cột: id | đạt/không đạt | hình 2D (nhận ra đúng khái niệm không?) | mô hình 2.5D (data-z 0/4/8 có tách chiều sâu không?) | chi tiết đã vẽ

| id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã vẽ |
|---|---|---|---|---|
| ev_zero_knowledge_simulation_twin (lô 027) | đạt | Ổ khóa kín (nội dung không lộ) + bản sao mờ phía sau + dấu kiểm: gợi ý "chứng minh mà không lộ dữ liệu" | z0 thân ổ khóa, z4 lỗ khóa, z8 bản sao mờ + dấu kiểm + nền | Hình khác hẳn item 15 và 55 cũ (không còn hai khối + mũi tên) |
| ev_sparse_simulation_twin (lô 027) | đạt | Khung khối lập phương dây thiếu cạnh, nút thưa, nền chấm rải rác: gợi ý "bản sao mô phỏng thưa" | z0 khung dây có khuyết cạnh, z4 nút, z8 chấm nền + vạch đáy | Hình khác item 55 và 59; có khuyết cạnh để thể hiện tính thưa |
| ev_sparse_diffusion_sampler (lô 027) | đạt | Bốn khung nối mũi tên: nhiễu hạt → ít hạt → đường cong thô → hình tròn sạch. Đây là quá trình khử nhiễu từng bước | z0 bốn khung, z4 hạt nhiễu và nét đường cong, z8 mũi tên và trục thời gian | Hình khác item 59 (một khung + chấm); bố cục theo chuỗi bước |
| ev_event_driven_mesh_node (lô 029) | đạt | Nút trung tâm có biểu tượng tia sét (sự kiện), năm liên kết lệch đến các nút ngoài, vòng lan và chấm sự kiện | z0 nút và liên kết, z4 tia sét trong nút trung tâm, z8 cung lan và chấm sự kiện | Hình khác item 23 (lưới 3×3) và 54 (vòng sáu nút); thêm tia sét làm đặc trưng riêng |

Ghi chú: nhóm của item 029 dùng `fill="none" stroke="currentColor"` như lô 027 và SPEC. Các item lân cận trong lô 029 không ghi thuộc tính này, nên kiểu nét có thể khác nhẹ khi xem cạnh nhau.

Tổng đạt: 4. Tổng không đạt: 0.
Kiểm tra: `check_lot2.py out/out_lot_027.json lots/lot_027.json` → lỗi: 0; `check_lot2.py out/out_lot_029.json lots/lot_029.json` → lỗi: 0.
Xác minh: chỉ trường `svg` của 4 item đổi; `rec` và 96 item còn lại không đổi (so với `l027/redraw/backup_out_lot_027.json`, `l029/redraw/backup_out_lot_029.json`).
Ảnh xem trước: `l027/redraw/*.png` (render rsvg-convert).
