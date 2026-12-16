# AI generation: trạng thái

Cập nhật: 16/12/2026, sau M2 và đợt rà soát tài liệu. Nhánh: `claude/project-thread-e4l5dt`. Chưa merge vào main.
Điểm vào cho chat mới: `CLAUDE.md`.

## Mốc
| Mốc | Trạng thái | Commit | Ghi chú |
|---|---|---|---|
| M0 Audit + tài liệu | Xong | 38c5ac9 | Tài liệu |
| M1 Schema `ai_gen` | Xong, test PGlite | 2cc03a7 | Chưa chạy trên Postgres server hay Supabase thật |
| M2 Resolver + Mock provider | Xong, test PGlite | a86ad27 | Route HTTP chưa có test. Chưa chạy trên Postgres server |
| M3 SVG procedural 40 họ | Chưa bắt đầu | | Thay SVG placeholder của mock |
| M4 2.5D | Chưa bắt đầu | | |
| M5 Frontend | Chưa bắt đầu | | |
| M6 Gemini | Chưa bắt đầu | | Chờ billing |
| M7 Deploy | Chưa bắt đầu | | |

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
- Game chỉ tạo item từ tổ hợp 2 nguyên liệu. Chưa xác nhận. Xem D11.

## Rủi ro còn lại
- D11: có thể tạo item AI trùng với 401 công thức 3 nguyên liệu nếu game dùng chúng.
- MockProvider tạo tên và SVG placeholder. Không có giới hạn tần suất cho route. Khi provider lỗi, lần sau sẽ gọi lại provider. Chưa có backoff.
- Item AI id = hash cặp, không gộp item trùng tên về mặt nội dung. Chỉ có ràng buộc tên duy nhất trong bảng ready.

## Lệnh kiểm tra
Xem `CLAUDE.md`, mục "Lệnh kiểm tra".

## Bước tiếp theo
1. Anh quyết định D11.
2. M3: sinh SVG procedural theo 40 họ, có tiêu chí nghiệm thu trước khi code (mock HTML trước theo sở thích của anh). Điểm bắt đầu: `lib/families/`, `data/visual-families.json`.
