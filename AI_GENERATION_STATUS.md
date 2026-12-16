# AI generation — trạng thái

Cập nhật: 16/12/2026 (phiên đầu).

| Mốc | Trạng thái | Ghi chú |
|---|---|---|
| M0 Audit + tài liệu | Hoàn thành (tài liệu) | Kiểm tra: 2.998 nút, 2.998 SVG nội tuyến, 40 họ |
| M1 Schema Supabase | Xong (PGlite) | Migration + 12 test pass trên PGlite. Chưa chạy trên Postgres server hay Supabase thật |
| M2–M7 | Chưa bắt đầu | |

## Đã làm
- Tạo: AI_GENERATION_PLAN.md, AI_GENERATION_ARCHITECTURE.md, AI_GENERATION_DECISIONS.md, AI_GENERATION_STATUS.md.
- M1: `supabase/migrations/20261216000001_ai_items.sql` (schema `ai_gen`: items, recipes, jobs, RLS).
- Test: `lib/ai-gen/__tests__/schema.db.test.ts` (12 test, PASS trên PGlite, lệnh trong ARCHITECTURE mục 5).
- Cài dependencies bằng `npm ci` (thành công, exit 0).

## Đã kiểm tra (chỉ đọc)
- Số nút, số SVG nội tuyến, số họ, số tệp SVG (xem ARCHITECTURE mục 1).

## Chưa kiểm tra
- Gemini: không có khóa, chưa gọi.
- Build và test toàn bộ: chưa chạy trong phiên này.

## Chưa kiểm tra trong vòng này
- `npm run typecheck`, `npm run lint`, toàn bộ `jest`: chưa chạy.
- Migration chưa chạy trên Postgres server thật.

## Bước tiếp theo
1. Anh xác nhận D9 (vị trí migration, schema `ai_gen`).
2. M2: lớp truy xuất hợp nhất + Mock provider + API tạo tổ hợp, có test đồng thời và test khi Supabase lỗi.
