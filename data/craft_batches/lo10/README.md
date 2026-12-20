# Lô 10 — item 451–500 (Item Catalogue, dòng dữ liệu 451–500): cây công nghiệp, thảo dược, quả, rau củ, đồ dùng bàn ăn

- `batch10.py`: 50 item × 2 cách chế + hình DSL; dùng `plants.py` (bản sao từ lô 9). `build_any.py batch10 svg batch01,...,batch09`; `render.py batch10 sheet_lo10.png`.
- Kết quả: 0 lỗi, 0 item không mở được. Xem ảnh, làm lại Okra; đổi 4 cặp trùng và 1 hình ngoài khung.
- [Giả định] Giống lô 9: cách chế A từ sheet Craft Database (nơi trồng + hạt giống), cách chế B do Claude thêm; logic thảo dược/rau củ chủ yếu là "nơi trồng + hạt + khí hậu". Hình thảo dược (Basil/Mint/Oregano/Parsley) còn gần nhau. Đồ dùng (Fork, Plate, Bowl, Teapot, Kettle, Frying Pan) dùng nguyên liệu có trong game.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.
