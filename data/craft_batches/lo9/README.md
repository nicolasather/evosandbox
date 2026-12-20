# Lô 9 — item 401–450 (Item Catalogue, dòng dữ liệu 401–450): cây ăn quả, rau củ, đậu, ngũ cốc, cây công nghiệp

- `batch09.py`: 50 item × 2 cách chế + hình DSL. `plants.py`: mẫu hình thực vật dùng chung (lá, bông, quả đậu, củ...). `build_any.py batch09 svg batch01,...,batch08`; `render.py batch09 sheet_lo9.png`.
- Kết quả: 0 lỗi. Xem ảnh, làm lại hàm củ (Onion, Garlic, Beetroot trước đó thành hình nón); đổi 2 cặp trùng (Olive, Lemon).
- [Giả định] Cách chế A lấy từ sheet Craft Database (ruộng/luống + hạt giống), cách chế B do Claude thêm (thêm Sun/Rain/Water/Soil hoặc sản phẩm của cây). Logic nông nghiệp mỏng, chủ yếu "nơi trồng + hạt giống"; hình khác nhau chủ yếu bằng dáng cây, vài hình (Lentil/Chickpea/Mung Bean, Sorghum/Millet) còn gần nhau.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.

## Làm lại 20/12/2026: công thức sâu hơn
- Công thức 2 của mỗi cây đổi từ "nơi trồng + từ khí hậu (Sun/Rain/Wind...)" sang "sản phẩm hoặc công cụ chế biến cụ thể của cây" (vd Barley = Beer + Raised Field Agriculture; Turmeric Root = Ginger Root + Plant Yellow Dye; Tea Plant = Tea Leaf + Tea infuser). Không thêm item mới vào catalogue.
- Công thức 1 cũng đã đổi: "món/cây họ hàng có sẵn + bối cảnh canh tác" (vd Garlic = Kimchi + Raked Seed Bed, Strawberry = Ice Cream + Mixed Intercropping Plot), không còn dùng "giống" chung chung. [Giả định] logic là kiến thức của Claude, chưa tra nguồn.
- Kiểm bằng script: build_any 0 lỗi, 0 cặp trùng toàn lô 1–10 (500 item, 1000 công thức), Plate3D 350/350 dựng được.
- Lentil, Chickpea, Mung Bean vẽ lại khác hẳn (thấu kính dẹt / hạt có mỏ / mầm nảy).
- **Còn CHƯA (liệt kê để Anh quyết):** không còn cặp nào thiếu nguyên liệu. Chỉ còn tính xấp xỉ: nhiều cặp "món + bối cảnh" thể hiện sự liên quan, chưa phải chuỗi sản xuất đầy đủ, vì game chưa có item nền Seed, Spade, Millstone, Compost, Vinegar, Oven. Thêm các item đó cần Anh duyệt.
