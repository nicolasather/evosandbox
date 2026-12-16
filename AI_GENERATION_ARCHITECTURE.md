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
