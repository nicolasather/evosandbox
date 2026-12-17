# AI generation — kế hoạch triển khai

Mục tiêu: người chơi ghép hai item; nếu tổ hợp chưa có thì hệ thống tạo item mới (tên, họ hình, hình học dạng đường không màu, 2.5D dựng từ chính hình học đó), kiểm tra, lưu vào Supabase, và mọi người chơi sau đó đều nhận được item đó.

**Hiệu chỉnh 17/12/2026 (D18–D21, chờ duyệt schema):** Gemini không sinh ảnh. Gemini trả JSON hình học dạng đường (`evo.linegeom/1`: đường, đường cong, lớp độ sâu, vị trí hạt; không màu). Server kiểm tra rồi biên dịch sang markup SVG nét `currentColor` có `data-z` giống `data/art.json`; renderer hiện có (Glyph, Plate3D) dựng hình và 2.5D. Chi tiết và ví dụ: ARCHITECTURE mục 8. Repo không có file "masterplan" riêng; file này giữ vai trò đó.

## Mốc (milestone)
| M | Nội dung | Phụ thuộc Gemini? |
|---|---|---|
| M0 | Audit + tài liệu (file này và 3 file khác) | Không — xong |
| M1 | Schema Supabase + migrations SQL + RLS + index; test với PGlite/Postgres cục bộ | Không — xong (2cc03a7), chưa chạy trên Postgres server |
| M2 | Pipeline server: kiểm tra tổ hợp đã có, gọi provider, validate đầu ra, chống trùng, lock | Không (mock) — xong (a86ad27) |
| M3 | Sinh họ hình + SVG 2D procedural theo 40 họ. Đã xong theo bản cũ (SVG có màu). **M3′ (đề xuất, chờ duyệt):** `evo.linegeom/1` + validator + biên dịch sang markup nét không màu; 40 kernel xuất JSON thay vì SVG có màu | Không |
| M4 | Sinh 2.5D. Đã xong theo bản cũ (mesh archetype + tint màu). **M4′ (đề xuất, chờ duyệt):** 2.5D = Plate3D dựng từ markup `data-z` của item; `motes` thành đầu vào hạt của Plate3D; bỏ tint | Không |
| M5 | Tích hợp frontend: tổ hợp mới, loading, lỗi, chống gửi trùng | Không |
| M6 | Gemini adapter thật (sau khi có billing). Gemini trả JSON `evo.linegeom/1` (tên, họ gợi ý, hình học); không trả SVG, không trả ảnh | Có |
| M6 | Gemini adapter thật (sau khi có billing) | Có. Đã viết và test với mạng giả, TẮT (17/12/2026); chưa gọi Google lần nào. Bật: docs/GEMINI_ACTIVATION.md |
| M7 | Kiểm thử đầy đủ, tài liệu triển khai, chuẩn bị Vercel | Không |

Trạng thái mỗi mốc: xem AI_GENERATION_STATUS.md. Điểm vào cho chat mới: CLAUDE.md.

## Nguyên tắc
- Không xóa hay thay hệ thống đang chạy. Mở rộng `lib/server/creative/` và `lib/families/` nếu phù hợp.
- Mọi bước phải có test. Không báo "đã chạy" khi chưa chạy.
