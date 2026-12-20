# Lô 10 — item 451–500 (Item Catalogue, dòng dữ liệu 451–500): cây công nghiệp, thảo dược, quả, rau củ, đồ dùng bàn ăn

- `batch10.py`: 50 item × 2 cách chế + hình DSL; dùng `plants.py` (bản sao từ lô 9). `build_any.py batch10 svg batch01,...,batch09`; `render.py batch10 sheet_lo10.png`.
- Kết quả: 0 lỗi, 0 item không mở được. Xem ảnh, làm lại Okra; đổi 4 cặp trùng và 1 hình ngoài khung.
- [Giả định] Giống lô 9: cách chế A từ sheet Craft Database (nơi trồng + hạt giống), cách chế B do Claude thêm; logic thảo dược/rau củ chủ yếu là "nơi trồng + hạt + khí hậu". Hình thảo dược (Basil/Mint/Oregano/Parsley) còn gần nhau. Đồ dùng (Fork, Plate, Bowl, Teapot, Kettle, Frying Pan) dùng nguyên liệu có trong game.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.

## Làm lại 20/12/2026: công thức sâu hơn
- Công thức 2 của mỗi cây đổi từ "nơi trồng + từ khí hậu (Sun/Rain/Wind...)" sang "sản phẩm hoặc công cụ chế biến cụ thể của cây" (vd Barley = Beer + Raised Field Agriculture; Turmeric Root = Ginger Root + Plant Yellow Dye; Tea Plant = Tea Leaf + Tea infuser). Không thêm item mới vào catalogue.
- Công thức 1 cũng đã đổi: "món/cây họ hàng có sẵn + bối cảnh canh tác" (vd Garlic = Kimchi + Raked Seed Bed, Strawberry = Ice Cream + Mixed Intercropping Plot), không còn dùng "giống" chung chung. [Giả định] logic là kiến thức của Claude, chưa tra nguồn.
- Kiểm bằng script: build_any 0 lỗi, 0 cặp trùng toàn lô 1–10 (500 item, 1000 công thức), Plate3D 350/350 dựng được.
- Lentil, Chickpea, Mung Bean vẽ lại khác hẳn (thấu kính dẹt / hạt có mỏ / mầm nảy).
- **Còn CHƯA (liệt kê để Anh quyết):** không còn cặp nào thiếu nguyên liệu. Chỉ còn tính xấp xỉ: nhiều cặp "món + bối cảnh" thể hiện sự liên quan, chưa phải chuỗi sản xuất đầy đủ, vì game chưa có item nền Seed, Spade, Millstone, Compost, Vinegar, Oven. Thêm các item đó cần Anh duyệt.
