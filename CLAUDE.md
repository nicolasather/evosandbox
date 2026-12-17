@AGENTS.md

# Evolution Sandbox: điểm vào cho Claude (đọc đầu tiên)

Đọc theo thứ tự này trước khi làm gì. Không cần lịch sử chat.
1. `AI_GENERATION_STATUS.md`: đang ở đâu, đã kiểm chứng gì, còn thiếu gì.
2. `AI_GENERATION_DECISIONS.md`: D1–D11, ai đã chốt, cái nào còn chờ.
3. `AI_GENERATION_ARCHITECTURE.md`: kiến trúc, thứ tự tra cứu, chống trùng, các phát hiện.
4. `AI_GENERATION_PLAN.md`: các mốc M0–M7.
5. Khi làm code: `lib/ai-gen/` (M2–M5), `supabase/migrations/20261216000001_ai_items.sql` (M1), `lib/families/` và `data/visual-families.json` (M3).

Cảnh báo từ AGENTS.md: đây là Next.js 16, có thể khác kiến thức cũ. Đọc `node_modules/next/dist/docs/` trước khi viết code Next.

## Trạng thái (16/12/2026)
- Nhánh nền: `claude/project-thread-e4l5dt` (M3 tại d8b4e2b). Nhánh M4–M5: `claude/project-thread-yj4ga9`. Chưa merge vào main.
- M0 tài liệu: xong. M1 schema `ai_gen` (commit 2cc03a7): xong, test trên PGlite. M2 resolver + Mock provider (commit a86ad27): xong, test trên PGlite.
- Xong: M3 (SVG procedural), M4 (2.5D), M5 (runtime). Chưa làm: M6 (Gemini), M7 (deploy). Chưa có Supabase project thật. Chưa có khóa Gemini.
- Hiệu chỉnh 17/12/2026: hình AI = hình học dạng đường không màu (D18), Gemini trả JSON `evo.linegeom/1` (D19 đề xuất, chờ duyệt). M3/M4 hiện tại sẽ phải làm lại. Xem ARCHITECTURE mục 8. Nhánh: `claude/project-thread-ipr700`.
- D11 đã chốt (17/12/2026): kiểm trùng theo `playDb`, không chỉ `data/db.json`.

## Sprint chuẩn bị Gemini (17/12/2026)
- Nhánh `claude/project-thread-4fdp5d` (từ main 4144746), chưa merge. Thêm: `lib/classification/` (4 lớp item), `lib/civprog/` (tiến trình + Civilization Index), `lib/news/` (News/Event), `lib/earth/` + trang `/earth`, Gemini provider TẮT (`lib/ai-gen/gemini.ts`, `providerFactory.ts`, `rateLimit.ts`).
- Đọc: `docs/CIVILIZATION_PROGRESSION.md`, `docs/EARTH_FRAMEWORK.md`, `docs/GEMINI_ACTIVATION.md`, D12–D17 trong `AI_GENERATION_DECISIONS.md`.
- Model C là quyết định ĐÃ XÁC NHẬN của anh Tuấn (17/12/2026), 5 điểm trong `docs/CIVILIZATION_PROGRESSION.md` §2. Không thay bằng mô hình khác. Ticker tin tức đã gắn vào màn Merging (`components/news/NewsTicker.tsx`); một engine duy nhất `lib/news/sync.ts`. D12–D17: đối chiếu trong `AI_GENERATION_DECISIONS.md`, các số/phạm vi còn chờ duyệt. Earth: khung xoay/zoom/bay đã có (`lib/earth/view.ts`), manifest rỗng (đợi asset). Không bao giờ sinh ảnh/video cho Earth.

## Lệnh kiểm tra
- `npm ci` (cài dependencies)
- `npx tsc --noEmit`
- `npx eslint .`
- `npx jest` (cấu hình mặc định, không chạy file `*.db.test.ts`)
- `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/ai-gen` (test DB của ai-gen, PGlite)
- Lưu ý: `lib/server/creative/**/*.db.test.ts` đang lỗi (113 test) vì thiếu thư mục `db/migrations/`. Lỗi có sẵn trong repo, không phải do ai-gen.

## Không được tự ý thay đổi
- Dữ liệu gốc: `data/db.json` (2.998 nút), `data/art.json`, `data/nodes/`, `data/expansion/`. Không xóa, không đổi id, không đổi recipe.
- Description của item cũ: không xóa, không sửa. Item mới: description luôn NULL (D3).
- Gameplay, UI, các chế độ chơi (Civilization, Crew, Survival, Museum...) và các test hiện có. Không đổi hành vi.
- Hệ thống `creative` (`lib/server/creative/`, `app/api/creative/`). Tích hợp phải đề xuất riêng (D9).
- Không merge vào main. Không xóa hệ thống đang chạy. Quyết định kiến trúc lớn: hỏi anh trước (D7).
- Service-role key và mọi khóa API: chỉ ở server, không đưa vào frontend, không ghi vào repo.

## Quy tắc làm việc (từ anh Tuấn)
- Trả lời tiếng Việt có dấu. Giữ tiếng Anh cho code và thuật ngữ kỹ thuật.
- Phân biệt [Sự thật] (đã kiểm chứng bằng lệnh hoặc đọc code), [Giả định], [Ước tính], [Đề xuất], [Chưa kiểm tra].
- Không nói "đã test" khi chưa chạy test. Ghi rõ lệnh và kết quả.
- Không sửa file gốc khi chưa được phép. Hỏi trước khi sửa file hiện có ngoài phạm vi đã duyệt.
- Không tạo tài liệu trùng lặp. Cập nhật file đã có.
