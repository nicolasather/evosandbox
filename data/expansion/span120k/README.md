# 109.806 món của 8 danh sách "Span" (số 237130-357129)

8 file có 120.000 dòng. Vào game 109.806 món; `left_out.json` ghi 10.194 dòng không vào: 1.746 trùng tên, 8.448 có trước thời của loại đồ.

- Năm và mô tả lấy từ danh sách, chưa đối chiếu nguồn. Sau 2026 là phỏng đoán.
- 43.633 món ghi quá 1.000.000 CE được rải lại trong khoảng 250.000 đến 1.000.000 CE.
- Chữ "Kardashev IV, V" trong mô tả đổi thành "Kardashev III"; câu viết cho người làm game và tên món trong câu được bỏ.
- Mỗi món 4 cách ghép, theo luật thẻ công thức (`tools/recipe-cards/rule.py`): không nhảy cóc thời gian, đồ cũ có chừng mực, một cặp một kết quả.
- Hình ghép từ nét vẽ có sẵn của các danh sách trước, chưa vẽ riêng.
- Đọc dữ liệu: `lib/expansion/span120k`. Kiểm: `npx jest lib/expansion lib/recipe-cards lib/era-rule`.
- Tắt: `NEXT_PUBLIC_RECIPE_CARDS=off` rồi build lại.
