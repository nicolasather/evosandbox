# AI generation — trạng thái

Cập nhật: 16/12/2026 (phiên đầu).

| Mốc | Trạng thái | Ghi chú |
|---|---|---|
| M0 Audit + tài liệu | Hoàn thành (tài liệu) | Kiểm tra: 2.998 nút, 2.998 SVG nội tuyến, 40 họ |
| M1 Schema Supabase | Chưa bắt đầu | Chờ project ref để chạy thật; sẽ test với Postgres cục bộ |
| M2–M7 | Chưa bắt đầu | |

## Đã làm
- Tạo: AI_GENERATION_PLAN.md, AI_GENERATION_ARCHITECTURE.md, AI_GENERATION_DECISIONS.md, AI_GENERATION_STATUS.md.

## Đã kiểm tra (chỉ đọc)
- Số nút, số SVG nội tuyến, số họ, số tệp SVG (xem ARCHITECTURE mục 1).

## Chưa kiểm tra
- Gemini: không có khóa, chưa gọi.
- Build và test toàn bộ: chưa chạy trong phiên này.

## Bước tiếp theo
1. M1: viết migration SQL cho Supabase và test bằng Postgres/PGlite.
