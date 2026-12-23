# Hệ thống hình item

Tên + mô tả → danh từ chọn **thân hình** → bổ ngữ chọn **chất liệu** và **cảnh nền mờ** → **chiều sâu** (nét dày/mỏng, đậm/nhạt, cạnh khuất sáng, vân chất liệu, che nét khuất).

| Việc | Lệnh (chạy ở thư mục gốc dự án) |
|---|---|
| Dựng lại thư viện sau khi sửa `lib_*.py` | `python tools/art-system/build_library.py` |
| Dựng lại từ điển họ hàng của danh từ | xem đầu file `build_thesaurus.py` |
| Chạy thử, chỉ in số | `npx tsx tools/art-system/apply.ts` |
| Vẽ lại 3.223 item | `npx tsx tools/art-system/apply.ts --write` |
| Trả lại hình cũ | `npx tsx tools/art-system/apply.ts --restore` |
| Kiểm tra | `npx jest lib/ai-gen lib/__tests__/art.test.ts` |

- `targets.json`: danh sách item được phép vẽ lại, theo nhóm. Item vẽ riêng không có trong đây nên không bị đụng tới.
- `old_3223.json`: hình cũ, dùng để trả lại. `restored_153.json`: hình vẽ riêng lấy lại từ commit `2b26e3a`.
- Thêm vật mới: viết một hàm `@lib('khóa', 'danh từ', ...)` trong `lib_*.py`. `lib_base.py` là từ thông dụng, chỉ dùng cho item sinh lúc chơi.
- Nhật ký: `nhat-ky.txt`. Mã lỗi: ART-01 thiếu hình cũ, ART-02 còn item chưa vẽ được, ART-03 bí danh trỏ sai.

## Item sinh lúc chơi (chỉ dùng công thức, không cần AI)
`paint.ts`: danh từ cuối của tên → thân hình (thư viện, từ thông dụng, hình của game, từ điển họ hàng); chất liệu trong tên → họa tiết (`motif.ts`); vật khác trong tên → hình nhỏ mờ phía sau; tên lạ → loại vật nêu ở đầu mô tả; cuối cùng mới tới nguyên liệu và họ hình.
Từ điển lấy từ WordNet 3.1, Copyright 2011 Princeton University, giấy phép tự do kèm ghi nguồn.

## Giới hạn
- Vật không có danh từ gần nghĩa (bột, keo, nghi lễ...) sẽ mượn hình nguyên liệu, có thể không đúng.
- Item cùng danh từ dùng chung thân hình, khác nhau ở bố cục, chất liệu, cảnh nền.
- Vật thuộc phim/trò chơi có bản quyền dùng vật chung (tủ trưng bày...), không vẽ thiết kế gốc. Nhà khoa học là bóng người không mặt + vật biểu trưng.
- Họa sĩ AI đang TẮT và chưa chạy với Gemini thật.
- Không chạy `tools/art_fix`, `tools/expansion5398/regrammar.ts` hoặc script gộp art cũ sau bước này: chúng ghi đè hình mới.
