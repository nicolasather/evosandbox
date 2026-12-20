# ĐẶC TẢ CHO AGENT VIẾT LÔ (bắt buộc đọc đủ)

## Đầu vào
- `lots/lot_NNN.json`: mỗi item có id, n (tên), era, cat, ds (năm), desc (mô tả ngắn), props.
- `pool.tsv`: id nguyên liệu hợp lệ (cột id, name, ds). Tra bằng grep, KHÔNG đọc cả file.
- `taken_pairs.json`: cặp đã có công thức trong game. Không dùng.
- Mẫu hình chuẩn: xem `/home/claude/evo_src/repo/data/art.json` (vài khóa như "stone", "wood", "fire"). Đọc 1–2 mẫu, không sao chép nguyên văn.

## Đầu ra: `out/out_lot_NNN.json`
{"items": {"<id>": {"rec": [["<idA>","<idB>"], x4], "svg": "<g data-z=\"0\">...</g>..."}}}
Mỗi item đúng 4 cặp và một hình SVG.

## Quy tắc CÔNG THỨC (viết TAY, không dùng script sinh tự động)
1. 4 cặp khác nhau, A ≠ B, không tự tham chiếu.
2. Cặp không nằm trong taken_pairs.json và không lặp trong item.
3. Nguyên liệu có ds ≤ ds của item.
4. Cặp phải có nghĩa: nguyên liệu thật sự tạo ra item đó (vật liệu, công cụ, quy trình). Ưu tiên nguyên liệu gắn với tên/mô tả item.
5. Cặp không được giống công thức khuôn của item khác trong lô.

## Quy tắc HÌNH (D18 + chuẩn repo)
1. Chỉ nét: `currentColor` cho fill/stroke. Không màu hex, không rgb, không ảnh, không chữ, không style.
2. Gốc là nhóm `<g data-z="0">` cho thân chính, các lớp chi tiết dùng data-z khác (ví dụ 4, 8).
3. Hộp 100x100. Toạ độ trong khoảng 0–100.
4. Có khoảng 8–15 hình (path/circle/...). Nét phụ dùng `opacity="0.5"` và `stroke-width="1.2"`.
5. Hình phải nhận ra được đúng loại item (vẽ hình của item, không vẽ hình trừu tượng chung).
6. Với 2.5D: không cần file riêng, hệ thống dựng từ cùng SVG này.

## Tự kiểm và bổ sung chi tiết
Chạy: `cd <work> && python3 check_lot2.py out/out_lot_NNN.json lots/lot_NNN.json`
- Lỗi "hình quá ngắn" hoặc "chỉ N hình": thêm chi tiết (nét phụ, hoa văn, bóng, chi tiết cơ khí), không thêm màu.
- Lỗi công thức: thay cặp, không đổi mục khác.
- Lặp đến khi báo "lỗi: 0". Không sửa check_lot2.py, không sửa file khác.

## Kết thúc
Không commit, không push, không git. Trả lời ngắn: số lỗi cuối, số item đã chạy, 3 ghi chú tối đa.

## THỜI GIAN LÀM VIỆC (bắt buộc)
- Mỗi lô phải làm TỐI THIỂU 10 phút thật. Ở đầu việc chạy: `date +%s > start_<lô>.txt`.
- Trước khi báo xong, chạy: `echo $(( $(date +%s) - $(cat start_<lô>.txt) ))`. Nếu chưa đủ 600 giây thì tiếp tục rà soát: xem lại từng item, thêm chi tiết hình hoặc đổi cặp chưa thật sự hợp nghĩa. Không được trả kết quả sớm.
- Không gộp nhiều item trong một lần sinh. Làm từng nhóm item (ví dụ 10 item một lần), kiểm từng nhóm rồi mới sang nhóm sau.
- Trả lời cuối phải ghi số giây đã làm.

## TỰ ĐÁNH GIÁ HÌNH 2D VÀ MÔ HÌNH 2.5D (bắt buộc)
- Sau khi check_lot2.py báo "lỗi: 0", tạo `review/review_lot_NNN.md`.
- Với MỖI item: một dòng gồm id | đạt/không đạt | lý do ngắn về hình 2D (nhận ra đúng vật không?) | nhận xét mô hình 2.5D (các lớp data-z có tách được chiều sâu không?) | chi tiết đã thêm (nếu có).
- Đánh giá trung thực. Nếu một item có hình chung chung, nét thưa, hoặc không giống vật thật, ghi "không đạt".
- Nếu có item "không đạt": quay lại sửa hình item đó (thêm chi tiết, không thêm màu), kiểm lại bằng check_lot2.py, rồi cập nhật review. Lặp đến khi không còn item nào "không đạt" hoặc đã sửa hết mức có thể; mức nào chưa đạt thì ghi rõ lý do cuối cùng.
- Cuối review ghi: tổng đạt, tổng không đạt, số giây làm việc.

## QUY TẮC THƯ MỤC (bắt buộc, sửa sau khi phát hiện ghi đè)
- Mỗi lô làm trong thư mục riêng: `work/l{NNN}/` (ví dụ work/l011/). Mọi file trung gian, file nhóm, review, start_*.txt đều nằm trong đó.
- File đầu ra cuối: `out/out_lot_{NNN}.json`. Không ghi vào `work/parts/`, `work/tmp/` hay thư mục của lô khác.
- Script trung gian dùng `/tmp/l{NNN}/` riêng. Không dùng `/tmp/lot006`, `/tmp/g`, hay thư mục chung.
- Không dùng send_later, không tạo lịch nhắc.
- Không chạy lệnh git, kể cả chỉ đọc.
- Không dùng script sinh cặp tự động. Cặp và hình phải viết tay.
