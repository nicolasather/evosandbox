# AI generation — trạng thái

Cập nhật: 16/12/2026 (phiên đầu).

| Mốc | Trạng thái | Ghi chú |
|---|---|---|
| M0 Audit + tài liệu | Hoàn thành (tài liệu) | Kiểm tra: 2.998 nút, 2.998 SVG nội tuyến, 40 họ |
| M1 Schema Supabase | Xong (PGlite) | Migration + 12 test pass trên PGlite. Chưa chạy trên Postgres server hay Supabase thật |
| M2–M7 | Chưa bắt đầu | |

## Đã làm
- Tài liệu: PLAN, ARCHITECTURE, DECISIONS, STATUS (cập nhật 16/12/2026, vòng 3).
- M1: `supabase/migrations/20261216000001_ai_items.sql` (schema `ai_gen`: items, recipes, jobs, RLS; ràng buộc sắp xếp dùng COLLATE "C").
- M2 (code trong `lib/ai-gen/`):
  - `pair.ts` khóa cặp chuẩn hóa (A,B,action), sắp xếp theo thứ tự code unit.
  - `staticIndex.ts` chỉ mục 2-slot từ data/db.json, chỉ đọc.
  - `cache.ts` cache TTL chỉ lưu kết quả thành công.
  - `validate.ts` kiểm tra đầu ra provider (họ 01–40, màu hex, SVG cấm script/on*/href ngoài).
  - `provider.ts` MockProvider xác định, không cần khóa API.
  - `store.ts` truy cập Postgres: claim job có lease, commit item + recipe trong transaction, xử lý race.
  - `resolver.ts` thứ tự: tĩnh → cache → Supabase → (tắt: not_found) → claim → provider → commit. Lỗi store/provider trả `unavailable`, không bao giờ tạo item.
  - `server.ts` + `app/api/ai-gen/combine/route.ts`: POST {a,b,action}. Mặc định tắt (AI_GEN_ENABLED).
- Test:
  - `lib/ai-gen/__tests__/unit.test.ts`: 23 test (pair, index trên data thật, cache, validate, mock).
  - `lib/ai-gen/__tests__/schema.db.test.ts`: 12 test.
  - `lib/ai-gen/__tests__/resolver.db.test.ts`: 16 test, PGlite (cache, fallback, trùng trong 1 và 2 tiến trình, Supabase lỗi, provider lỗi/timeout/output sai, name trùng, lease hết hạn, job đang chạy, action).

## Kết quả kiểm tra (16/12/2026)
- `npx tsc --noEmit`: 0 lỗi.
- `npx eslint .`: exit 0.
- `npx jest` (cấu hình mặc định): 237 suite, 2.068 test, tất cả PASS.
- `jest.db.config.js` (cần `NODE_OPTIONS=--experimental-vm-modules`): suite ai-gen PASS (28 test). Suite `lib/server/creative/*.db.test.ts` FAIL: 113 test, do thiếu thư mục `db/migrations/` (ENOENT). Lỗi có sẵn trong repo, không do thay đổi này.
- Chưa chạy: `next build`, gọi HTTP thật tới route, Postgres server thật, Supabase thật.

## Chưa kiểm tra
- Route `/api/ai-gen/combine` chưa có test HTTP.
- Chưa chạy trên Postgres server thật.

## Rủi ro còn lại
- Cặp tĩnh chỉ lấy 2-slot. 203 node có công thức 3–5 nguyên liệu (401 dòng không phải cặp). Nếu game dùng công thức nhiều nguyên liệu để trả về item thì AI có thể tạo item trùng với công thức đó. Cần anh quyết định (xem DECISIONS D11).
- MockProvider tạo tên và SVG placeholder. M3 sẽ thay SVG.
- Chưa có giới hạn tần suất cho route; mỗi cặp mới có thể gọi provider một lần (khi provider lỗi, lần sau thử lại).
- Lần thất bại của provider không có backoff.

## Bước tiếp theo
1. Anh xác nhận D11 (công thức nhiều nguyên liệu).
2. M3: sinh SVG procedural theo 40 họ, thay placeholder.
