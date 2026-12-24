# 11.000 vật phẩm (master list) + 41 món nối

- `batch_01.json` … `batch_11.json`: mỗi file 1.000 món (đợt 1 thêm 41 món nối, id `b0_…`). Thứ tự cột ghi ở `fields`.
- `shapes.json`: các mẫu nét dùng chung. Cột `art` của mỗi món = [mẫu chính, [mẫu phụ], cách xếp]. Hình hoàn chỉnh được vẽ khi món hiện lần đầu (`lib/expansion/master/art.ts`).
- `fill.json`: cách ghép thứ tư cho 5 món cũ đang có 3 cách dùng được.
- `majors.json`: 30 phát minh có hoạt cảnh trên quả địa cầu. Mốc trên con đường nằm ở `data/timeline/vital.json`.
- Năm và mô tả lấy từ danh sách, chưa có nguồn đối chiếu. Thông tin trong `majors.json` viết theo kiến thức chung, chưa mở nguồn đối chiếu từng mục.
- Kiểm: `npx jest lib/expansion lib/kardashev lib/world`.
