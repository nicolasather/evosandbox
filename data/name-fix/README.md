# Tên món bị cụt

Một phần tên trong các danh sách gốc bị cắt cụt ("anemom") hoặc thừa một chữ cái cuối ("lease k").
`lib/name-fix` sửa tên hiển thị của các món theo công thức; id, cách ghép và save giữ nguyên.

- `words.json` → `words`: từ bị cụt và từ đầy đủ; `phrases`: cả cụm cần thay.
- Chữ cái lẻ ở cuối tên được bỏ tự động.
- Tên trùng món khác được thêm "II", "III".
- Tắt: `NEXT_PUBLIC_NAME_FIX=off`.

## Tên vô nghĩa (28/12/2026)

`renamed.json` sửa 1.637 món có tên là từ rời ("Medieval lob") và mô tả thuộc thời khác.

- `things`: từ cũ và mô tả mới. `items`: id, tên mới, từ cũ, id của món cho mượn hình.
- Hình mượn không muộn hơn năm của món. Không vẽ hình mới.
- Tắt: `NEXT_PUBLIC_RENAMED=off`.
