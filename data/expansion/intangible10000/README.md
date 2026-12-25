# 9.986 món văn hóa phi vật thể (40.000 TCN đến 2026)

Từ danh sách 10.000 món (số 28001-38000); 14 tên đã có sẵn trong game nên không thêm lại.

| File | Nội dung |
|---|---|
| `items.json` | id, số thứ tự, tên, năm, nhóm, giai đoạn, 4 cách ghép, hình |
| `words.json` | Hai dòng người chơi đọc, ghép từ phong cách + loại |
| `shapes.json` | 94 nét vẽ mới, nối tiếp `../future10000/shapes.json` |

- Năm và mô tả lấy từ danh sách, chưa đối chiếu nguồn.
- Cách ghép theo luật không nhảy cóc (`lib/era-rule`): nguyên liệu gần thời, không mới hơn món tạo ra, không thuộc giai đoạn sau. Phần lớn là "cùng loại trước đó + cùng phong cách".
- Kiểm: `npx jest lib/expansion lib/era-rule`.
