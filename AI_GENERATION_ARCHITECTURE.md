# AI generation — kiến trúc (bản audit 16/12/2026)

## 1. Hiện trạng đã kiểm chứng [Sự thật]
- Dữ liệu tĩnh: `data/db.json` có 2.998 nút, mỗi nút có `id, n, era, cat, ds, rar, vis, l1-l3, rec, tags, depth, uses...`. Tất cả 2.998 nút có `rec` và `vis`.
- Artwork: `data/art.json` có 2.998 khóa, mỗi khóa là chuỗi SVG nội tuyến. Đây là nguồn artwork chính, không phải 187 tệp trong `public/`.
- Tệp SVG rời: 431 tệp `.svg` trong repo (187 trong `public/`). Ảnh tham chiếu: 60 PNG trong `public/assets/visual-reference`.
- Họ hình: `data/visual-families.json` có đúng 40 họ, kèm palette và luật hình.
- Bản nháp chưa lên game: `data/expansion/art_exp26.json` (999 mục), `art_anc27.json` (841 mục). Chưa được duyệt, không dùng làm dữ liệu gốc.
- Đã có sẵn: `lib/families/` (phân loại, luật), `lib/visuals/` (manifest, resolver), `lib/server/creative/` (catalog, recipeKey, guard, policy, rate limit, budget, kill switch, lớp DB), `app/api/creative/try-recipe/route.ts`, `lib/server/aiRecipeProvider.ts` (adapter Anthropic/OpenAI, mặc định không gọi AI).
- Supabase: gói `@supabase/ssr` và `@supabase/supabase-js` đã cài; `.env.example` có biến Supabase và các cờ `CREATIVE_*` (đều tắt). Repo KHÔNG có thư mục `supabase/` hay `db/migrations`.
- Chưa có: tích hợp Gemini, sinh SVG procedural cho item mới, sinh 2.5D cho item mới, bảng item do AI tạo, API tạo tổ hợp mới trên game.

## 2. Đề xuất (chưa triển khai)
- Lưu item mới trong Supabase (bảng `ai_items`, `ai_recipes`, `ai_generation_jobs`), không ghi đè `data/db.json`.
- Khi tổ hợp đã có trong `db.json` hoặc trong bảng AI: trả về ngay.
- Khi chưa có: tạo job có khóa theo cặp tổ hợp đã sắp xếp; provider (Mock hoặc Gemini) trả JSON có schema; server validate; sinh SVG/2.5D theo họ; lưu; trả item.
- Frontend chỉ gọi một API server; khóa API nằm phía server.

## 3. Rủi ro và điểm cần duyệt
- Game đọc dữ liệu tĩnh khi build; item mới phải được hợp nhất vào luồng hiện có. Cách hợp nhất cần anh duyệt (xem Quyết định mới).
- Tài liệu cũ (README, plans/) nhắc các thư mục không tồn tại trong repo; cần ghi chú khi triển khai.

## 4. Phát hiện mới: lớp `creative` đã có sẵn nhưng thiếu migration [Sự thật]
- `lib/server/creative/db/migrate.ts` đọc `db/migrations/NNN_*.sql` và tạo schema Postgres `creative`. Tệp `db/migrations/` KHÔNG có trong repo, nên lớp này không chạy được từ repo này.
- `lib/server/creative/` là hệ thống đề xuất "tuyến thay thế" (alternative route) qua mô hình AI, có ngân sách, kill switch và duyệt bằng người. Các cờ `CREATIVE_*` đều tắt.
- Hệ quả: M1 KHÔNG ghi đè hay trùng với `creative`. Schema mới là `ai_gen`, migration nằm trong `supabase/migrations/`.
- Rủi ro: nếu sau này hai hệ thống cùng dùng bảng item/recipe thì phải thống nhất. Cần anh quyết định (xem D9).

## 5. M1 đã triển khai (16/12/2026)
- Tệp: `supabase/migrations/20261216000001_ai_items.sql`.
- Bảng: `ai_gen.items` (item AI, có ràng buộc id, họ 01–40, màu hex, SVG ≤ 200 KB, trạng thái pending/ready/rejected, description luôn NULL), `ai_gen.recipes` (cặp đã sắp xếp + action, khóa chính chống trùng), `ai_gen.jobs` (tối đa 1 job đang chạy cho mỗi recipe: chống trùng khi nhiều người chơi cùng lúc).
- Tên item duy nhất (không phân biệt hoa thường) chỉ giữa các item `ready`.
- RLS bật cho cả 3 bảng. `anon` chỉ đọc item `ready` và recipe trỏ tới chúng. `jobs` không có quyền cho client.
- Test: `lib/ai-gen/__tests__/schema.db.test.ts`, 12 test, chạy trên PGlite (Postgres thật trong WASM).
- Lệnh chạy: `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/ai-gen`. Không có script `test:db` trong package.json, mặc dù tài liệu cũ nhắc tới.
- Chưa làm: chạy trên Postgres server thật, chạy trên Supabase thật (chưa có project).

## 6. Lớp truy xuất hợp nhất (dự kiến M2)
- `getRecipe(a, b, action)`: tra bảng tĩnh → bảng `ai_gen.recipes` (qua cache) → báo "chưa có".
- Cache trong bộ nhớ có TTL; Supabase lỗi thì trả về "chưa có" và game vẫn chạy với 2.998 item gốc (D10).
- Chống trùng: `INSERT ... ON CONFLICT` vào `ai_gen.jobs`; người thắng tạo job, người khác chờ kết quả.
