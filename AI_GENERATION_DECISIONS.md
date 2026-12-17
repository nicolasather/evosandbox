# AI generation — quyết định

Ngày: 16/12/2026. Người quyết định: Anh Tuấn (qua thread Evosandbox).

| # | Quyết định | Trạng thái |
|---|---|---|
| D1 | Supabase: tạo project MỚI riêng cho hệ thống AI. Chưa có project ref; code làm trước, chưa có khóa thật. | Đã chốt |
| D2 | Gemini: dùng Mock provider trước. Chuyển sang Gemini chỉ cần thay adapter, không đổi kiến trúc. | Đã chốt |
| D3 | Không tạo description cho item mới. Không xóa hay sửa description của 2.998 item cũ. Trường description là optional/null với item mới. | Đã chốt |
| D4 | Làm việc trên nhánh `claude/project-thread-e4l5dt`. Được commit và push lên nhánh này. Không merge vào main, không xóa hệ thống đang chạy. | Đã chốt |
| D5 | Số gốc: 2.998 nút trong `data/db.json` (2.982 lõi + 16 ẩn), không dùng 2.959. | Đã chốt. Đã kiểm 16/12/2026 (`counts.total`=2998) |
| D6 | Mọi item mới phải có: tên duy nhất, SVG 2D procedural, mô hình 2.5D, họ hình (1 trong 40), màu thực tế. Không dùng AI sinh ảnh. | Đã chốt (yêu cầu) |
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

## Quyết định cấp triển khai, sprint chuẩn bị Gemini (17/12/2026)
Anh Tuấn giao quyền quyết định cấp triển khai, không đổi tầm nhìn sản phẩm. Các điểm dưới đây là **giả định của em, chờ anh xác nhận hoặc đổi**; mỗi điểm sửa được mà không đụng phần còn lại.
| # | Quyết định | Trạng thái |
|---|---|---|
| D12 | 4 lớp item: `real_world`, `future`, `speculative`, `non_civilization`. Item tĩnh phân loại theo luật từ dữ liệu có sẵn (+ file ghi đè của anh). Item AI: provider trả lớp, thiếu thì `speculative`, sai thì bị từ chối. Chỉ `real_world` làm đổi thời đại lịch sử. | Giả định, chờ anh |
| D13 | **"Model C" không có định nghĩa trong repo, tài liệu hay chat.** Em làm theo MASTER_DESIGN §9: tiến trình theo năng lực, tiền đề công nghệ lấy từ công thức, thời đại mở khi mỏ neo của thời đại trước đạt 60% hoặc đã có item thời đại đó. Không nối vào engine: luật mở thời đại hiện tại của game giữ nguyên. | Giả định, cần anh nói model C là gì |
| D14 | Civilization Index 0–100 = breadth 40% + depth 20% + era 20% + balance 20%. Item future/speculative/AI hiện ở "frontier", không cộng điểm. | Giả định, chỉnh được ở `INDEX_WEIGHTS` |
| D15 | News/Event: sinh từ mẫu câu trong `data/news/templates.json`, không gọi model, không ảnh hưởng gameplay. Chỉ hiển thị ở trang `/earth`; chưa gắn ticker vào game vì phải sửa `useSandbox`. | Chờ anh quyết gắn vào game hay không |
| D16 | Earth: chỉ ảnh/video anh cung cấp hoặc asset sẵn có, ghi trong `data/earth/assets.manifest.json`; manifest từ chối "generated". Hiện rỗng. | Cần anh cung cấp asset |
| D17 | Gemini: đã viết, TẮT. Cần 3 công tắc + khóa + tên model (không có mặc định). Giới hạn 20 yêu cầu/phút/khách và 200 lượt gọi/giờ/instance. | Chờ billing và khóa |
