# AI generation — quyết định

Ngày: 16/12/2026. Người quyết định: Anh Tuấn (qua thread Evosandbox).

| # | Quyết định | Trạng thái |
|---|---|---|
| D1 | Supabase: tạo project MỚI riêng cho hệ thống AI. Chưa có project ref; code làm trước, chưa có khóa thật. | Đã chốt |
| D2 | Gemini: dùng Mock provider trước. Chuyển sang Gemini chỉ cần thay adapter, không đổi kiến trúc. | Đã chốt. Bị D22 thu hẹp: Gemini chỉ siêu dữ liệu, chỉ khi đã có người dùng |
| D3 | Không tạo description cho item mới. Không xóa hay sửa description của 2.998 item cũ. Trường description là optional/null với item mới. | Đã chốt |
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
Anh Tuấn nêu hiệu chỉnh (17/12): hình học dạng đường, không màu, không ảnh. Anh chốt thêm (19/12): Gemini không tham gia phần hình; Gemini chỉ đóng góp khi game đã có người dùng; code vào file web là 100% Claude. Số D18+ để tránh trùng D12–D17 của nhánh sprint chuẩn bị Gemini (chưa merge).
| # | Quyết định | Trạng thái |
|---|---|---|
| D18 | Hình của item AI là hình học dạng đường theo đúng ngữ pháp game (nét `currentColor`, hộp 100x100, lớp `data-z`, độ đậm bằng `opacity`), KHÔNG màu, KHÔNG ảnh raster, KHÔNG thay renderer bằng API sinh ảnh. Renderer hiện có (Glyph, Plate3D) dựng hình và 2.5D. Họ hình và item cũ giữ nguyên. Description để trống (D3). | Yêu cầu của anh 17/12/2026. Việc áp dụng vào M3/M4 chờ anh duyệt schema |
| D19 | (Viết lại 19/12) Hình học dạng đường do mã Claude tạo (kernel xác định theo họ + seed) → `LineGeometry` nội bộ `evo.linegeom/1` (ARCHITECTURE 8.4) → biên dịch xác định sang markup SVG nét `currentColor`. Provider (Mock; Gemini về sau) chỉ trả siêu dữ liệu: tên, gợi ý họ. Không nhận SVG/hình học/màu từ provider. | ĐỀ XUẤT, chờ anh duyệt |
| D20 | Item AI dùng Plate3D dựng từ markup làm 2.5D; bỏ mesh archetype `lib/visual3d` + `tint` cho item AI. Plate3D nhận thêm `motes` (sửa file hiện có). | ĐỀ XUẤT, chờ anh duyệt |
| D21 | Migration cộng thêm cột `line_geometry jsonb`; `color_hex` giữ (không dùng để vẽ) hoặc nới lỏng. | ĐỀ XUẤT, chờ anh duyệt |
| D22 | Vai trò Gemini: chỉ đóng góp khi game đã có người dùng, và trong phạm vi này chỉ siêu dữ liệu item (tên, gợi ý họ), mặc định tắt. Mọi mã đưa vào file web do Claude viết. Gemini không sinh hình. | Anh chốt 19/12/2026 |
