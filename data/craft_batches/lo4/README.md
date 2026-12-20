# Lô 4 — item 151–200 (Item Catalogue, dòng dữ liệu 151–200)

- `batch04.py`: 50 item × 2 cách chế (nguyên liệu viết bằng tên, tự resolve sang id) + hình DSL 100×100 nét currentColor.
- `build04.py batch04 svg batch01,batch02,batch03`: kiểm trùng tên/cặp với game và lô 1–3, vòng lặp, tham chiếu, grammar; sinh `svg/*_2d.svg`, `svg/*_25d.svg` (data-z). `render.py`: sinh `sheet_lo4.png` (vàng = 2D, xanh = 2.5D giả lập dịch lớp theo z).
- Kết quả: 0 lỗi, 0 item không mở được. Đã xem sheet, làm lại 4 hình yếu (Rat Flea, Filovirus, Tulip Bulb, Late Blight) và 3 công thức yếu/trùng cặp.
- [Giả định] Chân dung tác giả dùng chung khung đầu-vai, khác nhau bằng đạo cụ; nghĩa công thức là kiến thức Claude, chưa tra nguồn. Tsetse Fly + Pig yếu.
- [Sự thật] 2.5D đã chạy `lib/plate3d.ts` thật (plate_check.js): dựng được model, 0 lỗi, tối đa 663 đỉnh (ngân sách 5200). Chưa xem trên màn hình game. Không merge main.

## Chân dung (20/12/2026)
- `person()` nay đổi hình đầu (6 kiểu), mắt (5), mũi (5), lông mày (7) theo thứ tự item, nên các chân dung khác nhau về đầu và khuôn mặt, không chỉ đạo cụ. Lô 5 dùng chung hàm. Build lại 0 lỗi.
