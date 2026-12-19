# AI generation: trạng thái

Cập nhật: 17/12/2026, sau M4–M5 (thread "M4-M5: 2.5D Rendering & Runtime AI Integration"). Nền: `d8b4e2b` (M3, nhánh `claude/project-thread-e4l5dt`). Nhánh làm việc M4–M5: `claude/project-thread-yj4ga9`. Chưa merge vào main. M6, M7 chưa làm.
Điểm vào cho chat mới: `CLAUDE.md`.

## Hiệu chỉnh 17/12/2026: hình học dạng đường (nhánh `claude/project-thread-ipr700`, chỉ tài liệu) [Sự thật]
- Anh Tuấn yêu cầu (17/12): hình học dạng đường không màu, không ảnh raster; renderer hiện có dựng hình và 2.5D. Chốt thêm (19/12, D22): Gemini không tham gia phần hình, chỉ đóng góp khi game đã có người dùng; code vào file web là 100% Claude. Chi tiết: ARCHITECTURE mục 8.9, D18–D22 (D19–D21 ĐỀ XUẤT, chờ duyệt).
- M3/M4 trên main (4144746) lệch yêu cầu mới: M3 vẽ SVG có màu (fill hex, viền #271F2C), M4 dùng mesh archetype + tint. Hai phần này cần làm lại (M3′, M4′) SAU khi anh duyệt schema. Chưa viết mã nào cho hiệu chỉnh này.
- Đã kiểm tra: ví dụ `evo.linegeom/1` biên dịch ra markup qua `validateArtMarkup` và ngữ pháp `art.test.ts` (1 test tạm, không commit). [Chưa kiểm tra] Plate3D trong trình duyệt với markup đó.
- Chưa chạy lại bộ test đầy đủ trong thread này (chỉ sửa tài liệu).

## Mốc
| Mốc | Trạng thái | Commit | Ghi chú |
|---|---|---|---|
| M0 Audit + tài liệu | Xong | 38c5ac9 | Tài liệu |
| M1 Schema `ai_gen` | Xong, test PGlite | 2cc03a7 | Chưa chạy trên Postgres server hay Supabase thật |
| M2 Resolver + Mock provider | Xong, test PGlite | a86ad27 | Route HTTP chưa có test. Chưa chạy trên Postgres server |
| M3 SVG procedural 40 họ | Xong theo bản cũ; **cần làm lại (M3′) theo D18, chờ duyệt** | d8b4e2b | 40 kernel vẽ SVG có màu, server vẽ, provider chỉ trả metadata |
| M4 2.5D | Xong theo bản cũ; **cần làm lại (M4′) theo D18/D20, chờ duyệt** | 4144746 | 40 họ → 16 archetype của `lib/visual3d`, `parseSpec`+`buildMesh`, tint màu thực tế |
| M5 Runtime | Xong, test đạt | (xem commit M4–M5) | `Engine.addRuntimeItem`, catalog API, mirror localStorage, chưa có UI riêng ngoài bench |
| M6 Gemini | Chưa bắt đầu; chỉ khi game đã có người dùng (D22) | | Chỉ siêu dữ liệu, không hình |
| M7 Deploy | Chưa bắt đầu | | |

## M4–M5 (17/12/2026) [Sự thật]
- D11 đã xác nhận. Máy chủ AI nay kiểm tra trùng theo `playDb` (game thật: 61.965 công thức, gồm 61.526 cặp, 426 bộ 3, 12 bộ 4, 1 bộ 5), không còn chỉ `data/db.json` (5.575 cặp + 401 bộ 3).
- Nguyên liệu phải là item tĩnh (kể cả trạng thái) hoặc AI `READY`. Nếu không: `PairError` (HTTP 400), không gọi provider.
- Route `POST /api/ai-gen/combine` trả thêm `item` (đã kiểm tra) cho kết quả AI. Route mới `GET /api/ai-gen/catalog?ids=` để khôi phục.
- Bật bằng `NEXT_PUBLIC_AI_GEN_ENABLED=true`. Mặc định tắt: game chạy y như trước.
- Test: `npx jest` 241 suite / 2.193 test đạt. `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/ai-gen` 41 test đạt. `npx tsc --noEmit` 0 lỗi. `npx eslint .` exit 0. `npx next build` exit 0.
- Chưa kiểm tra: chạy trên Postgres server/Supabase thật; chơi thử trên trình duyệt (chưa có ảnh chụp); test HTTP cho route; hiệu năng khi có nhiều item AI.

## Đã kiểm chứng [Sự thật]
- `data/db.json`: 2.998 nút (`counts.total`), 2.982 lõi và 16 ẩn. Mọi nút có `rec` và `vis`.
- `data/art.json`: 2.998 khóa. Đã đọc mẫu, chứa chuỗi SVG. Chưa kiểm tra từng chuỗi (việc của M3).
- `data/visual-families.json`: 40 họ.
- Công thức trong `data/db.json`: 5.575 công thức 2 nguyên liệu, 401 công thức 3 nguyên liệu (ở 203 nút), không có công thức 4–5.
- `npx tsc --noEmit`: 0 lỗi.
- `npx eslint .`: exit 0.
- `npx jest` (mặc định): 237 suite, 2.068 test, đạt. Đo ngày 16/12/2026 sau M2.
- Test DB ai-gen (PGlite): 12 test schema + 16 test resolver = 28 test, đạt.
- Test đơn vị ai-gen: 23 test (gồm 10 ca của `validateDraft`), đạt.

## Lỗi có sẵn, không do ai-gen [Sự thật]
- `lib/server/creative/**/*.db.test.ts`: 113 test lỗi, `ENOENT ... db/migrations`. Thư mục `db/migrations/` không có trong repo. Không sửa, không đụng hệ thống `creative` (D9).
- `package.json` không có script `test:db`, mặc dù tài liệu cũ nhắc tới.

## Chưa kiểm tra [Chưa kiểm tra]
- Migration chạy trên Postgres server thật và trên Supabase thật.
- Route `POST /api/ai-gen/combine`: chưa có test HTTP. Chưa chạy `next build`.
- Không chạy giao diện game với dữ liệu AI.
- SVG trong `data/art.json` chưa kiểm tra cú pháp từng chuỗi.

## Giả định [Giả định]
- Mock provider đủ để kiểm thử luồng; chất lượng hình và tên chưa phải bản cuối.

## Rủi ro còn lại
- Ràng buộc trùng dựa trên `playDb` tại thời điểm build. Nếu sau này đổi dữ liệu processing, phải build lại server.
- MockProvider tạo tên và SVG placeholder. Không có giới hạn tần suất cho route. Khi provider lỗi, lần sau sẽ gọi lại provider. Chưa có backoff.
- Item AI id = hash cặp, không gộp item trùng tên về mặt nội dung. Chỉ có ràng buộc tên duy nhất trong bảng ready.

## Lệnh kiểm tra
Xem `CLAUDE.md`, mục "Lệnh kiểm tra".

## Bước tiếp theo
0. Anh duyệt (hoặc sửa) schema `evo.linegeom/1`, D19–D21. Sau đó mới làm M3′/M4′.
1. M6 (Gemini, chỉ siêu dữ liệu) và M7 (triển khai): sau khi game có người dùng và anh quyết. Không làm trước.
2. Anh xem bản M4–M5 và quyết định merge (không tự merge).
