# AI generation — quyết định

Ngày: 16/12/2026. Người quyết định: Anh Tuấn (qua thread Evosandbox).

| # | Quyết định | Trạng thái |
|---|---|---|
| D1 | Supabase: tạo project MỚI riêng cho hệ thống AI. Chưa có project ref; code làm trước, chưa có khóa thật. | Đã chốt |
| D2 | Gemini: dùng Mock provider trước. Chuyển sang Gemini chỉ cần thay adapter, không đổi kiến trúc. | Đã chốt |
| D3 | Không tạo description cho item mới. Không xóa hay sửa description của 2.998 item cũ. Trường description là optional/null với item mới. | Đã chốt |
| D4 | Làm việc trên nhánh `claude/project-thread-e4l5dt`. Được commit và push lên nhánh này. Không merge vào main, không xóa hệ thống đang chạy. | Đã chốt |
| D5 | Số gốc: 2.998 nút trong `data/db.json` (2.982 lõi + 16 ẩn), không dùng 2.959. | Đã chốt, cần kiểm lại khi đổi dữ liệu |
| D6 | Mọi item mới phải có: tên duy nhất, SVG 2D procedural, mô hình 2.5D, họ hình (1 trong 40), màu thực tế. Không dùng AI sinh ảnh. | Đã chốt (yêu cầu) |
| D7 | Hỏi anh trước khi làm quyết định kỹ thuật lớn (thay đổi kiến trúc, xóa hệ thống, đổi schema dữ liệu gốc). | Quy tắc làm việc |

## Cần anh duyệt sau này
- Chọn nơi lưu item mới khi game đang đọc file tĩnh `data/db.json` (xem AI_GENERATION_ARCHITECTURE.md, mục 3).

## Quyết định ngày 16/12/2026 (vòng 2)
| # | Quyết định | Trạng thái |
|---|---|---|
| D8 | Lưu runtime: đọc item AI từ Supabase lúc chạy (không xuất ra file tĩnh). 2.998 item gốc giữ nguyên trong `data/`. Thứ tự tra cứu: tĩnh → Supabase → AI. | Đã chốt |
| D9 | Migration mới đặt ở `supabase/migrations/`, dùng schema riêng `ai_gen`. Không dùng schema `creative` hay thư mục `db/migrations/` (xem ARCHITECTURE mục 4). | Đề xuất của Claude, chờ anh xác nhận |
| D10 | Game phải chạy bình thường khi Supabase lỗi: chỉ dùng 2.998 item gốc. | Đã chốt |

## Quyết định ngày 16/12/2026 (vòng 3)
| # | Quyết định | Trạng thái |
|---|---|---|
| D9 | Anh xác nhận: schema `ai_gen` riêng trong cùng database Supabase. Không sửa hay phá hệ thống `creative`. Tích hợp sau này phải đề xuất riêng. | Đã chốt |
| D11 | Cần quyết: 203 node có công thức 3–5 nguyên liệu. Hiện M2 chỉ dùng cặp 2 nguyên liệu. Đề xuất: giữ nguyên, nhưng trước khi bật AI cần kiểm tra cặp nào vừa là phần của công thức nhiều nguyên liệu. | Chờ anh quyết định |
