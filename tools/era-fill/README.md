# Món bù cho các thời kỳ (data/expansion/erafill)

138 món làm "nguyên liệu đúng thời" để cách ghép không phải nhảy cóc qua thời gian.

- `items.txt`: tên, năm, loại, chất liệu, hai dòng mô tả.
- `recipes.txt`: cách ghép chọn tay (lấy 4 cách hợp lệ đầu tiên mỗi món).
- `art_a.py`, `art_b.py`, `art_c.py`: hình vẽ (dùng `tools/art-system/dsl.py`).
- `refs.py`: trang nguồn tìm thấy khi soạn (31 món). Mới xem qua kết quả tìm kiếm, chưa đối chiếu từng trang; các món còn lại là ước tính.

Chạy lại, từ thư mục gốc của repo:

```
node --import ./tools/era-rule/reg.mjs tools/era-rule/dump.mjs
node --import ./tools/era-rule/reg.mjs tools/era-fill/dump.mjs
NEXT_PUBLIC_EXPANSION_3255=off node --import ./tools/era-rule/reg.mjs tools/era-fill/dump.mjs
python3 tools/era-fill/build.py
npx jest lib/expansion lib/era-rule
```

Nếu `check.py` báo thiếu cách ghép: thêm dòng vào cuối `recipes.txt` rồi chạy lại.
