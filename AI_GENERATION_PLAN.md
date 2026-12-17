# AI generation — kế hoạch triển khai

Mục tiêu: người chơi ghép hai item; nếu tổ hợp chưa có thì hệ thống tạo item mới (tên, họ hình, màu, SVG 2D, 2.5D), kiểm tra, lưu vào Supabase, và mọi người chơi sau đó đều nhận được item đó.

## Mốc (milestone)
| M | Nội dung | Phụ thuộc Gemini? |
|---|---|---|
| M0 | Audit + tài liệu (file này và 3 file khác) | Không — xong |
| M1 | Schema Supabase + migrations SQL + RLS + index; test với PGlite/Postgres cục bộ | Không — xong (2cc03a7), chưa chạy trên Postgres server |
| M2 | Pipeline server: kiểm tra tổ hợp đã có, gọi provider, validate đầu ra, chống trùng, lock | Không (mock) — xong (a86ad27) |
| M3 | Sinh họ hình + SVG 2D procedural theo 40 họ | Không |
| M4 | Sinh 2.5D (theo renderer 3D/diorama hiện có) | Không |
| M5 | Tích hợp frontend: tổ hợp mới, loading, lỗi, chống gửi trùng | Không |
| M6 | Gemini adapter thật (sau khi có billing) | Có. Đã viết và test với mạng giả, TẮT (17/12/2026); chưa gọi Google lần nào. Bật: docs/GEMINI_ACTIVATION.md |
| M7 | Kiểm thử đầy đủ, tài liệu triển khai, chuẩn bị Vercel | Không |

Trạng thái mỗi mốc: xem AI_GENERATION_STATUS.md. Điểm vào cho chat mới: CLAUDE.md.

## Nguyên tắc
- Không xóa hay thay hệ thống đang chạy. Mở rộng `lib/server/creative/` và `lib/families/` nếu phù hợp.
- Mọi bước phải có test. Không báo "đã chạy" khi chưa chạy.
