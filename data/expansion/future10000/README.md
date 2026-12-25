# 10.000 món đợt ba (2020 đến 3132)

| File | Nội dung |
|---|---|
| `items.json` | 10.000 món: id, số thứ tự, tên, năm, nhóm, 4 cách ghép, hình |
| `words.json` | Phần mô tả của từng từ trong tên; game ghép thành hai dòng người chơi đọc |
| `shapes.json` | Nét vẽ mới, nối tiếp `../future7000/shapes.json` |

- Năm và mô tả lấy từ danh sách của anh, chưa đối chiếu nguồn. Mọi thứ sau hôm nay là phỏng đoán.
- Cách ghép: mỗi món 4 cách, soạn theo bảng nghĩa của từng từ trong tên, không trùng cách ghép cũ.
- Con đường và thang Kardashev của đợt 7.000 đã tới năm 3399 nên không đổi.
- Kiểm: `npx jest lib/expansion lib/kardashev lib/world`.
