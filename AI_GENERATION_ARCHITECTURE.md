# AI generation — kiến trúc (bản audit 16/12/2026)

## 1. Hiện trạng đã kiểm chứng [Sự thật]
- Dữ liệu tĩnh: `data/db.json` có 2.998 nút, mỗi nút có `id, n, era, cat, ds, rar, vis, l1-l3, rec, tags, depth, uses...`. Tất cả 2.998 nút có `rec` và `vis`.
- Artwork: `data/art.json` có 2.998 khóa. Mỗi khóa chứa chuỗi SVG nội tuyến (đã đọc mẫu). [Chưa kiểm tra] từng chuỗi có hợp lệ về cú pháp hay không; việc này thuộc M3.
- Tệp SVG rời: 431 tệp `.svg` trong repo (187 trong `public/`). Ảnh tham chiếu: 60 PNG trong `public/assets/visual-reference`.
- Họ hình: `data/visual-families.json` có đúng 40 họ, kèm palette và luật hình.
- Bản nháp chưa lên game: `data/expansion/art_exp26.json` (999 mục), `art_anc27.json` (841 mục). Chưa được duyệt, không dùng làm dữ liệu gốc.
- Đã có sẵn: `lib/families/` (phân loại, luật), `lib/visuals/` (manifest, resolver), `lib/server/creative/` (catalog, recipeKey, guard, policy, rate limit, budget, kill switch, lớp DB), `app/api/creative/try-recipe/route.ts`, `lib/server/aiRecipeProvider.ts` (adapter Anthropic/OpenAI, mặc định không gọi AI).
- Supabase: gói `@supabase/ssr` và `@supabase/supabase-js` đã cài; `.env.example` có biến Supabase và các cờ `CREATIVE_*` (đều tắt). Repo KHÔNG có thư mục `supabase/` hay `db/migrations`.
- Chưa có: tích hợp Gemini, sinh SVG procedural cho item mới, sinh 2.5D cho item mới, bảng item do AI tạo, API tạo tổ hợp mới trên game.

## 2. Đề xuất (chưa triển khai)
- Lưu item mới trong Supabase (bảng `ai_items`, `ai_recipes`, `ai_generation_jobs`), không ghi đè `data/db.json`.
- Khi tổ hợp đã có trong `db.json` hoặc trong bảng AI: trả về ngay.
- Khi chưa có: tạo job có khóa theo cặp tổ hợp đã sắp xếp; provider (hiện chỉ Mock) trả JSON có schema; server validate; sinh SVG/2.5D theo họ; lưu; trả item.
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

## 6. Lớp truy xuất hợp nhất (đã triển khai ở M2, xem mục 7)
- `getRecipe(a, b, action)`: tra bảng tĩnh → bảng `ai_gen.recipes` (qua cache) → báo "chưa có".
- Cache trong bộ nhớ có TTL; Supabase lỗi thì trả về "chưa có" và game vẫn chạy với 2.998 item gốc (D10).
- Chống trùng: `INSERT ... ON CONFLICT` vào `ai_gen.jobs`; người thắng tạo job, người khác chờ kết quả.

## 7. Thực thi M2 (16/12/2026)
- Thứ tự tra cứu trong `lib/ai-gen/resolver.ts`: tĩnh → cache → `ai_gen.recipes` → (generation tắt: not_found) → claim job → kiểm tra lại recipe → provider (có timeout) → validate → commit trong transaction → finish job.
- Phân biệt rõ kết quả: `found` (static/ai), `generated`, `pending` (job khác đang chạy), `not_found` (không có recipe và tắt AI), `unavailable` (store_error, provider_error, timeout, invalid_output, name_taken). Lỗi store không bao giờ được coi là not_found.
- Chống trùng 3 lớp: (a) cùng tiến trình dùng chung promise theo khóa cặp; (b) index một phần `ai_gen.jobs` (chỉ một job queued/running cho mỗi cặp); (c) `ON CONFLICT` trên recipe trong transaction, nếu thua thì giữ recipe đã có và rollback item mới.
- Lease: job có `locked_until`. Job hết hạn được đánh dấu `lease_expired` trước khi claim lại.
- Khóa cặp: `item_a <= item_b` theo thứ tự code unit, khớp COLLATE "C" của Postgres.
- Item id AI = `ai-` + 16 ký tự đầu của SHA-256 khóa cặp. Cùng cặp luôn ra cùng id.
- Server wiring: `lib/ai-gen/server.ts` (server-only), đọc env `AI_GEN_ENABLED`, `AI_GEN_PROVIDER` (chỉ 'mock'), `AI_GEN_DATABASE_URL`, `AI_GEN_PROVIDER_TIMEOUT_MS`. Không đọc service-role key. Không có `AI_GEN_DATABASE_URL` thì chỉ dùng dữ liệu tĩnh.
- Route: `app/api/ai-gen/combine/route.ts`, POST, body tối đa 1 KB. Trả 200 (found/generated), 202 (pending), 503 (unavailable), 400 (invalid).
- Frontend chưa tích hợp (M5).

## 8. M3–M5 đã triển khai (17/12/2026)
- M3: `lib/ai-gen/art/` vẽ 40 họ (kernels), server chọn họ bằng `lib/families/classify`. Provider chỉ trả metadata (`validate.ts`, strict).
- M4: `lib/ai-gen/model25d.ts` ánh xạ 40 họ → 16 archetype (`lib/visual3d`). Mô hình lưu ở `ai_gen.items.model_2_5d` (jsonb), kiểm tra lại bằng `parseModel25d` khi đọc. Renderer nhận `tint` (màu thực tế; không có thì dùng màu vật liệu).
- M5: `Engine.addRuntimeItem` (lib/engine.ts) thêm item và công thức vào `byId`, `pairIndex`, `rows`, `usesIndex`. Không vào `db.nodes`. Trùng và công thức tĩnh bị từ chối. `lib/glyphs.ts registerRuntimeArt` đăng ký hình vẽ.
- Thứ tự tra cứu (server): nguyên liệu phải tồn tại → static (playDb, mọi kích thước) → cache → Supabase → provider (mock) → commit. Lỗi store là `unavailable`, không bao giờ là `not_found`.
- Trình duyệt: `lib/ai-gen/client/runtime.ts` gom yêu cầu trùng, thử lại `pending` có hạn, ghi mirror `evo.aigen.v1` để khôi phục trước khi load save.
- Route: `POST /api/ai-gen/combine` (đính kèm `item`), `GET /api/ai-gen/catalog`.
- Giới hạn: chưa test trên Supabase thật; chưa test HTTP; UI chỉ có trạng thái `ai` trong hook, chưa có giao diện loading riêng.

## 9. Sprint chuẩn bị Gemini (17/12/2026)
- Phân loại item: `lib/classification/` (xem docs/CIVILIZATION_PROGRESSION.md). Cột mới `ai_gen.items.item_class` (migration `20261217000001_ai_item_class.sql`, chỉ thêm cột). Luồng: provider → `validateDraft` (strict) → resolver → store → `toAiItemPayload` → mirror trình duyệt.
- Provider: chỉ `MockProvider`. `providerFactory.ts` chọn provider theo env (tắt hoặc mock; giá trị khác báo lỗi tiếng Việt kèm cách sửa), `rateLimit.ts` giới hạn theo khách cho route. Gemini đã gỡ khỏi code ngày 19/12/2026 theo quyết định của anh Tuấn (Gemini chỉ góp phần khi game đã có người dùng).
- Tiến trình, Index, News, Earth: `lib/civprog/`, `lib/news/`, `lib/earth/`, trang `/earth` (đọc save, không ghi vào save game). Xem docs/CIVILIZATION_PROGRESSION.md và docs/EARTH_FRAMEWORK.md.
- Phát hiện khi audit M3–M5: (1) SVG validator bỏ lọt `<path/onclick=…>` và `<path d="x"onmouseover=…>` (không có khoảng trắng trước `on…`); đã vá ở `validateSvg.ts` và `lib/families/art.ts`. Rủi ro thực tế thấp vì SVG do server vẽ. (2) Route chưa có giới hạn tần suất, mỗi cặp mới là một lần gọi provider: đã thêm. (3) Route chưa có test HTTP: đã thêm 13 test.
