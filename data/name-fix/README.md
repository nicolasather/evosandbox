# Tên món bị cụt

Một phần tên trong các danh sách gốc bị cắt cụt ("anemom") hoặc thừa một chữ cái cuối ("lease k").
`lib/name-fix` sửa tên hiển thị của các món theo công thức; id, cách ghép và save giữ nguyên.

- `words.json` → `words`: từ bị cụt và từ đầy đủ; `phrases`: cả cụm cần thay.
- Chữ cái lẻ ở cuối tên được bỏ tự động.
- Tên trùng món khác được thêm "II", "III".
- Tắt: `NEXT_PUBLIC_NAME_FIX=off`.
