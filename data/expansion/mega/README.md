# 49.126 món của bộ Mega (3 tập, 49.962 TCN đến 4500)

Từ 3 danh sách (số 38001-87129, 49.129 món); 3 tên đã có sẵn trong game nên không thêm lại.

| File | Nội dung |
|---|---|
| `items.json` | mỗi món một dòng số: loại vật, phong cách, năm (cộng dồn), nhóm, giai đoạn, 4 cách ghép; kèm các hình ngoại lệ |
| `words.json` | tên và một câu cho mỗi phong cách, mỗi loại vật |
| `shapes.json` | nét vẽ của từng loại vật/phong cách và các nét mới, nối tiếp `../intangible10000/shapes.json` |

- Năm và mô tả lấy từ danh sách, chưa đối chiếu nguồn. Sau 2026 là phỏng đoán.
- Cách ghép soạn theo công thức, đúng luật không nhảy cóc (`lib/era-rule`): phần lớn là "cùng loại trước đó + cùng phong cách".
- Đọc dữ liệu: `lib/expansion/mega`. Kiểm: `npx jest lib/expansion lib/era-rule`.
