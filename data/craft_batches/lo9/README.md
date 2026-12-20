# Lô 9 — item 401–450 (Item Catalogue, dòng dữ liệu 401–450): cây ăn quả, rau củ, đậu, ngũ cốc, cây công nghiệp

- `batch09.py`: 50 item × 2 cách chế + hình DSL. `plants.py`: mẫu hình thực vật dùng chung (lá, bông, quả đậu, củ...). `build_any.py batch09 svg batch01,...,batch08`; `render.py batch09 sheet_lo9.png`.
- Kết quả: 0 lỗi. Xem ảnh, làm lại hàm củ (Onion, Garlic, Beetroot trước đó thành hình nón); đổi 2 cặp trùng (Olive, Lemon).
- [Giả định] Cách chế A lấy từ sheet Craft Database (ruộng/luống + hạt giống), cách chế B do Claude thêm (thêm Sun/Rain/Water/Soil hoặc sản phẩm của cây). Logic nông nghiệp mỏng, chủ yếu "nơi trồng + hạt giống"; hình khác nhau chủ yếu bằng dáng cây, vài hình (Lentil/Chickpea/Mung Bean, Sorghum/Millet) còn gần nhau.
- [Chưa kiểm tra] 2.5D chưa chạy Plate3D thật. Không merge main.
