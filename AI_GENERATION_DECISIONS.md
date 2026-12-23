# AI generation — quyết định

Ngày: 16/12/2026. Người quyết định: Anh Tuấn (qua thread Evosandbox).

| # | Quyết định | Trạng thái |
|---|---|---|
| D1 | Supabase: tạo project MỚI riêng cho hệ thống AI. Chưa có project ref; code làm trước, chưa có khóa thật. | Đã chốt |
| D2 | Gemini: dùng Mock provider trước. Chuyển sang Gemini chỉ cần thay adapter, không đổi kiến trúc. | Đã chốt |
| D3 | Item mới được có description (đổi 22/12/2026 theo yêu cầu anh Tuấn). Nguồn: tra tay hoặc lấy từ website khi có, Claude chép từ file item. Ghi nguồn cho từng description. Không xóa hay sửa description của 2.998 item cũ. | Đã chốt (đổi 22/12/2026) |
| D4 | Làm việc trên nhánh `claude/project-thread-e4l5dt`. Được commit và push lên nhánh này. Không merge vào main, không xóa hệ thống đang chạy. | Đã chốt |
| D5 | Số gốc: 2.998 nút trong `data/db.json` (2.982 lõi + 16 ẩn), không dùng 2.959. | Đã chốt. Đã kiểm 16/12/2026 (`counts.total`=2998) |
| D6 | Mọi item mới phải có: tên duy nhất, SVG 2D procedural, mô hình 2.5D, họ hình (1 trong 40), màu thực tế. Không dùng AI sinh ảnh. | Đã chốt (yêu cầu). Phần "SVG procedural do server vẽ", "mô hình 2.5D archetype" và "màu thực tế" bị D18 điều chỉnh (chờ duyệt). "Không dùng AI sinh ảnh" giữ nguyên |
| D7 | Hỏi anh trước khi làm quyết định kỹ thuật lớn (thay đổi kiến trúc, xóa hệ thống, đổi schema dữ liệu gốc). | Quy tắc làm việc |

## Cần anh duyệt sau này
- Chọn nơi lưu item mới khi game đang đọc file tĩnh `data/db.json` (xem AI_GENERATION_ARCHITECTURE.md, mục 3).

## Quyết định ngày 16/12/2026 (vòng 2)
(D9 ở vòng này được anh xác nhận ở vòng 3; xem bảng dưới.)
| # | Quyết định | Trạng thái |
|---|---|---|
| D8 | Lưu runtime: đọc item AI từ Supabase lúc chạy (không xuất ra file tĩnh). 2.998 item gốc giữ nguyên trong `data/`. Thứ tự tra cứu: tĩnh → Supabase → AI. | Đã chốt |
| D10 | Game phải chạy bình thường khi Supabase lỗi: chỉ dùng 2.998 item gốc. Lỗi store không được coi là not_found và không tạo item. | Đã chốt; đã có test (resolver.db.test.ts) |

## Quyết định ngày 16/12/2026 (vòng 3)
| # | Quyết định | Trạng thái |
|---|---|---|
| D9 | Migration ở `supabase/migrations/`, schema riêng `ai_gen` trong cùng database Supabase. Không sửa hay phá hệ thống `creative` (thiếu `db/migrations/`, xem ARCHITECTURE mục 4). Tích hợp sau này phải đề xuất riêng. | Đã chốt (anh xác nhận 16/12/2026, vòng 3) |
| D11 | Công thức 2–5 nguyên liệu. Anh xác nhận 17/12/2026 (thread M4-M5): game có dùng công thức nhiều nguyên liệu. Cách xử lý: máy chủ AI kiểm tra trùng theo `playDb` (game thật, gồm cả công thức 4–5 nguyên liệu từ overlay), không chỉ `data/db.json`. Công thức tĩnh luôn thắng: không tạo item AI cho bộ nguyên liệu đã có công thức. Không đổi cơ chế công thức của game. | Đã chốt (anh xác nhận 17/12/2026) |

## Quyết định ngày 17/12/2026 (thread M4-M5)
Anh Tuấn duyệt yêu cầu M4–M5 trong thread. Phần làm theo yêu cầu, không tự thêm quyết định kiến trúc mới:
- M4: 40 họ ánh xạ sang 16 archetype có sẵn (`lib/ai-gen/model25d.ts`). Dùng `planFor`, `parseSpec`, `buildMesh` của `lib/visual3d`. Renderer chỉ thêm `tint` (màu thực tế; không có thì dùng màu vật liệu mặc định).
- M5: `Engine.addRuntimeItem` thêm item vào `byId` và chỉ mục công thức lúc chạy. Không đổi `db.nodes`, không đổi công thức tĩnh.
- Các điều này là thay đổi trong engine và renderer. Được làm theo yêu cầu "M5 tích hợp vào game" của anh. Nếu anh không đồng ý, cần báo lại để rút.

## Quyết định ngày 17/12/2026 (thread "Revise AI item visuals to line-based geometry")
Anh Tuấn nêu hiệu chỉnh: Gemini không sinh ảnh hoàn chỉnh; sinh hình học dạng đường, không màu. Số D18+ để tránh trùng D12–D17 của nhánh sprint chuẩn bị Gemini (chưa merge).
| # | Quyết định | Trạng thái |
|---|---|---|
| D18 | Hình của item AI là hình học dạng đường theo đúng ngữ pháp game (nét `currentColor`, hộp 100x100, lớp `data-z`, độ đậm bằng `opacity`), KHÔNG màu, KHÔNG ảnh raster, KHÔNG thay renderer bằng API sinh ảnh. Renderer hiện có (Glyph, Plate3D) dựng hình và 2.5D. Họ hình và item cũ giữ nguyên. Description theo D3 (đã đổi 22/12/2026). | Yêu cầu của anh 17/12/2026. Việc áp dụng vào M3/M4 chờ anh duyệt schema |
| D19 | Hợp đồng dữ liệu: Gemini trả JSON hình học có schema `evo.linegeom/1` (ARCHITECTURE mục 8.4), server kiểm tra rồi biên dịch xác định sang markup SVG. Không nhận chuỗi SVG từ Gemini. | ĐỀ XUẤT, chờ anh duyệt |
| D20 | Item AI dùng Plate3D dựng từ markup làm 2.5D; bỏ mesh archetype `lib/visual3d` + `tint` cho item AI. Plate3D nhận thêm `motes` (sửa file hiện có). | ĐỀ XUẤT, chờ anh duyệt |
| D21 | Migration cộng thêm cột `line_geometry jsonb`; `color_hex` giữ (không dùng để vẽ) hoặc nới lỏng. | ĐỀ XUẤT, chờ anh duyệt |
## Sprint chuẩn bị Gemini: D12–D17 (cập nhật 17/12/2026 sau quyết định của anh Tuấn)
Cột "Nguyên văn" là chữ em đã ghi trong bản đầu (commit 991fec3), giữ nguyên để anh đối chiếu. Anh **chưa duyệt** D12–D17 như một khối; cột "Đối chiếu" chỉ ghi phần anh đã chốt bằng lời của anh (tin 17/12/2026 05:04 và 05:44) và phần còn chờ.

| # | Nguyên văn (bản đầu) | Ảnh hưởng | Đối chiếu với điều anh đã chốt | Trạng thái |
|---|---|---|---|---|
| D12 | 4 lớp item: `real_world`, `future`, `speculative`, `non_civilization`. Item tĩnh phân loại theo luật từ dữ liệu có sẵn (+ file ghi đè của anh). Item AI: provider trả lớp, thiếu thì `speculative`, sai thì bị từ chối. Chỉ `real_world` làm đổi thời đại lịch sử. | Gameplay: chỉ tính mốc lịch sử bằng item real_world. Kiến trúc: cột `item_class`, provider phải trả lớp. | Anh yêu cầu hệ thống phân loại có đúng 4 nhóm này (tin 05:04): **tên và sự tồn tại đã chốt**. Chưa chốt: luật gán lớp cho item tĩnh, mặc định `speculative` cho item AI, và việc future/speculative không đổi thời đại. | Một phần đã chốt. **Cần anh duyệt** luật chi tiết |
| D13 | **"Model C" không có định nghĩa trong repo, tài liệu hay chat.** Em làm theo MASTER_DESIGN §9: tiến trình theo năng lực, tiền đề công nghệ lấy từ công thức, thời đại mở khi mỏ neo của thời đại trước đạt 60% hoặc đã có item thời đại đó. Không nối vào engine: luật mở thời đại hiện tại của game giữ nguyên. | Gameplay: định nghĩa tiến trình nền văn minh. Kiến trúc: `lib/civprog`, chưa nối vào luật mở thời đại của game. | **Đã chốt** (tin 05:44, mục 2): khám phá đóng góp vào Index; bước lớn cần tiền đề và chuỗi hợp lý; không tăng cấp bằng số lượng; công nghệ quan trọng nặng hơn; sự kiện tương lai phụ thuộc công nghệ đã mở khóa. Bản đầu của em ghi "giả định" là **sai**, đã viết lại theo định nghĩa của anh. Chưa chốt: các con số (ngưỡng mở thời đại 60%, trọng số 10/6/4/1, chia 70/30) và việc nối vào luật mở thời đại thật của game. | Định nghĩa đã chốt. **Cần anh duyệt** các con số và việc nối vào engine |
| D14 | Civilization Index 0–100 = breadth 40% + depth 20% + era 20% + balance 20%. Item future/speculative/AI hiện ở "frontier", không cộng điểm. | Hiển thị Index trên /earth; chưa có chỗ trong HUD game. | Cấu trúc đã chốt qua Model C (item đóng góp, công nghệ chính nặng hơn). Chưa chốt: bốn thành phần 40/20/20/20 (nay là progress/depth/era/balance), việc future/speculative/AI chỉ hiện "frontier" mà không cộng điểm. | **Cần anh duyệt** trọng số và vị trí hiển thị |
| D15 | News/Event: sinh từ mẫu câu trong `data/news/templates.json`, không gọi model, không ảnh hưởng gameplay. Chỉ hiển thị ở trang `/earth`; chưa gắn ticker vào game vì phải sửa `useSandbox`. | Gameplay: không ảnh hưởng. Kiến trúc: một engine tin tức dùng chung. | **Bị anh thay thế** (tin 05:44, mục 4): ticker phải có trong game, kiểu Plague Inc, trên hoặc dưới màn hình; một engine duy nhất; /earth chỉ thêm lịch sử. Đã làm: dải ở đáy màn Merging. Chưa chốt: ticker mới có ở màn Merging, chưa có ở thế giới Civilization và các chế độ khác. | Đã chốt hướng. **Cần anh duyệt** phạm vi các màn hình |
| D16 | Earth: chỉ ảnh/video anh cung cấp hoặc asset sẵn có, ghi trong `data/earth/assets.manifest.json`; manifest từ chối "generated". Hiện rỗng. | Không ảnh hưởng gameplay. Hiện trang /earth nói chưa có asset. | **Đã chốt** (tin 05:44, mục 3): không tạo ảnh/video bằng AI, chỉ asset anh cung cấp hoặc đã có trong repo, chờ nếu thiếu, không tự chọn phong cách mới; chuẩn bị animation, rotation, zoom, transition (đã làm). | Đã chốt. **Chờ asset từ anh** |
| D17 | Gemini: đã viết, TẮT. Cần 3 công tắc + khóa + tên model (không có mặc định). Giới hạn 20 yêu cầu/phút/khách và 200 lượt gọi/giờ/instance. | Kiến trúc/chi phí: Gemini không thể bật nhầm; giới hạn gọi. | D2 và yêu cầu 05:04 đã chốt: dùng Mock, Gemini chuẩn bị nhưng TẮT. Chưa chốt: giới hạn 20 yêu cầu/phút/khách, 200 lượt/giờ/instance, không có model mặc định, 3 công tắc. | Phần TẮT đã chốt. **Cần anh duyệt** các giới hạn; **chờ anh chọn model** |

## Quyết định ngày 23/12/2026 (hệ thống hình mới)
Anh Tuấn duyệt hệ thống hình theo danh từ + bổ ngữ + họa sĩ AI, thêm chiều sâu (nét dày/mỏng, đậm/nhạt), đưa vào thuật toán và sửa mọi hình không vẽ tay. Hệ quả:
- D19 áp dụng cho phần hình: AI trả JSON `evo.linegeom/1` (dạng rút gọn `d`, `z`, `role`), server kiểm rồi biên dịch. Không nhận SVG.
- Mặc định TẮT: cần thêm `AI_GEN_ARTIST_ENABLED=true` ngoài các công tắc Gemini. [Chưa kiểm tra] với Gemini thật.
- `family_id` của item mới là 01..40; không cần migration. D20, D21 vẫn chờ duyệt.
