# 15.000 món của danh sách "Spree" (48.302 TCN đến 4495)

Danh sách số 87130-102129; không có tên nào trùng món đã có trong game.

| File | Nội dung |
|---|---|
| `items.json` | mỗi món một dòng số, cùng dạng với `../mega/items.json` |
| `words.json` | tên và một câu cho mỗi phong cách, mỗi loại vật |
| `shapes.json` | chỗ của hình từng loại vật/phong cách trong danh sách nét chung, và các nét mới (nối sau `../mega/shapes.json`) |

- Năm và mô tả lấy từ danh sách, chưa đối chiếu nguồn. Sau 2026 là phỏng đoán.
- Cách ghép soạn theo công thức, đúng luật không nhảy cóc (`lib/era-rule`): vật cùng loại hoặc cùng họ, ghép với một món cùng phong cách.
- Đọc dữ liệu: `lib/expansion/spree`. Kiểm: `npx jest lib/expansion lib/era-rule`.
