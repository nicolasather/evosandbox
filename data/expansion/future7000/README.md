# 7.000 món đợt hai (2020 đến 3399)

| File | Nội dung |
|---|---|
| `items.json` | 7.000 món: id, số thứ tự, tên, năm, nhóm, 4 cách ghép, hình |
| `words.json` | Phần mô tả của từng từ trong tên; game ghép thành hai dòng người chơi đọc |
| `shapes.json` | 79 nét vẽ mới, nối tiếp `../master11000/shapes.json` |
| `majors.json` | 10 phát minh có hoạt cảnh trên quả địa cầu, đều ghi là phỏng đoán |

- Năm và mô tả lấy từ danh sách của anh, chưa đối chiếu nguồn. Mọi thứ sau hôm nay là phỏng đoán.
- Cách ghép: mỗi món 4 cách, soạn theo bảng nghĩa của 180 từ chỉ đặc tính và 229 từ chỉ đồ vật, không trùng cách ghép cũ.
- Mốc trên con đường: `data/timeline/vital.json`. Thang Kardashev: `data/kardashev/rules.json` (`horizon`, `milestones`).
- Kiểm: `npx jest lib/expansion lib/kardashev lib/world`.
