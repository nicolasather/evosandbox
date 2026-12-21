import json, subprocess, sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
lot=[x['id'] for x in json.load(open(W+'/lots/lot_025.json'))]
# (trạng thái, hình 2D, nhận xét 2.5D, chi tiết đã thêm) theo thứ tự lô
R=[
('đạt','trang code có ngoặc <>, dòng chữ, nút mạng bên cạnh','3 lớp z0/z4/z8 tách được','không'),
('đạt','mạng nơ-ron nhiều lớp, khối máy chủ bên phải','3 lớp tách được','không'),
('đạt (vẽ lại)','mặt phẳng toạ độ, cụm điểm, điểm truy vấn và vòng tìm kiếm','3 lớp tách được','vẽ lại: thay lưới ô bằng mặt phẳng toạ độ có điểm và vòng tìm kiếm'),
('đạt','chuỗi ba khối nối nhau, nút mạng phía trên','3 lớp tách được','không'),
('đạt','khiên bảo vệ với ổ khoá','3 lớp tách được','không'),
('đạt','khối chip có lưới ma trận và chân cắm','3 lớp tách được','không'),
('đạt','hai khối nối bằng sợi quang','3 lớp tách được','không'),
('đạt','hai tia giao nhau, gương, bốn cổng','3 lớp tách được','không'),
('đạt','quả cầu Bloch có vòng xích đạo, sóng ở đáy','3 lớp tách được','không'),
('đạt','lưới bit có dấu X và dấu tích','3 lớp tách được','thêm nét phụ z8 và chi tiết lưới'),
('đạt (yếu, vẽ lại)','bốn bank bộ nhớ nối vào khối trung tâm','3 lớp tách được','vẽ lại: bốn bank và khối fabric trung tâm'),
('đạt','bốn trạng thái tròn nối mũi tên','3 lớp tách được','không'),
('đạt','đồ thị nút và thanh thời gian','3 lớp tách được','không'),
('đạt','nút trung tâm, sáu tác tử quanh','3 lớp tách được','không'),
('đạt','hai khối, một khối mờ là bản sao','3 lớp tách được','không'),
('đạt (yếu)','bảng dữ liệu với điểm mẫu và tia sáng','3 lớp tách được','không'),
('đạt','cân thưởng có ngôi sao','3 lớp tách được','không'),
('đạt (yếu)','lưới nhiệt với chấm đậm nhạt','3 lớp tách được','không'),
('đạt','khung ảnh có núi, chấm nhiễu quanh','3 lớp tách được','không'),
('đạt','ngoặc code, dấu tích, vòng xác thực','3 lớp tách được','không'),
('đạt','cây chứng minh có dấu tích','3 lớp tách được','không'),
('đạt','nút định tuyến có gói tin đi bốn hướng','3 lớp tách được','không'),
('đạt','ô lục giác có sóng vô tuyến','3 lớp tách được','không'),
('đạt','khung máy chủ với các máy ảo xếp chồng','3 lớp tách được','không'),
('đạt','vòng đồng tâm quanh nhân, các module ở góc','3 lớp tách được','thêm nét phụ z8'),
('đạt (yếu)','hai trụ đĩa xếp trên giá, trông gần giống thùng','3 lớp tách được','không'),
('đạt','các tầng xếp chồng như kim tự tháp','3 lớp tách được','không'),
('đạt','mặt đồng hồ với mũi kim và cung đồng bộ','3 lớp tách được','không'),
('đạt','thanh bus với các cảm biến','3 lớp tách được','không'),
('đạt','cổng vòm có mũi tên ra vào','3 lớp tách được','không'),
('đạt','tường gạch với khiên','3 lớp tách được','không'),
('đạt (yếu)','két tròn có hình vân tay mờ','3 lớp tách được','thêm nét phụ z8'),
('đạt','cuộn văn bản có con dấu và chuỗi mục','3 lớp tách được','không'),
('đạt','sổ hộ chiếu có chip','3 lớp tách được','không'),
('đạt','thẻ chỉ mục và kính lúp','3 lớp tách được','không'),
('đạt','đồ thị tri thức với nút và cạnh','3 lớp tách được','không'),
('đạt','dạng sóng âm thanh với mic','3 lớp tách được','thêm nét nền z0'),
('đạt','con mắt có đồng tử và các mảng ảnh','3 lớp tách được','không'),
('đạt (yếu)','bề mặt rung với cung rung','3 lớp tách được','thêm nét phụ z8'),
('đạt','mạng nơ-ron trong khung chip','3 lớp tách được','không'),
('đạt','trang code có chip nhỏ','3 lớp tách được','không'),
('đạt','mạng nơ-ron và hộp thiết bị','3 lớp tách được','không'),
('đạt (yếu)','lưới điểm và hộp thiết bị','3 lớp tách được','không'),
('đạt','chuỗi khối và thiết bị','3 lớp tách được','không'),
('đạt','khiên có ổ khoá và chip','3 lớp tách được','thêm nét phụ z8'),
('đạt','chip lưới có chân','3 lớp tách được','thêm nét phụ z8'),
('đạt','hai chip nối sợi quang','3 lớp tách được','không'),
('đạt','hai tia, gương, hộp cảm biến','3 lớp tách được','thêm nét phụ z8'),
('đạt','quả cầu qubit và chip','3 lớp tách được','không'),
('đạt','lưới bit, dấu X, dấu tích, chip','3 lớp tách được','không'),
('đạt (yếu)','lưới ô nhớ có đầu nối','3 lớp tách được','không'),
('đạt (vẽ lại)','ba trạng thái, vòng lặp, sóng xung đồng hồ','3 lớp tách được','vẽ lại: ba trạng thái, mũi tên quay vòng, sóng xung'),
('đạt','đồ thị nút và khối lịch','3 lớp tách được','không'),
('đạt','nút trung tâm và bốn tác tử ở góc','3 lớp tách được','không'),
('đạt','khối và bóng bản sao','3 lớp tách được','không'),
('đạt','bảng dữ liệu với ống kính','3 lớp tách được','thêm nét phụ z8'),
('đạt','cân thưởng và chip','3 lớp tách được','không'),
('đạt (yếu)','lưới nhiệt và chip','3 lớp tách được','không'),
('đạt','khung ảnh, chấm nhiễu, máy ảnh','3 lớp tách được','không'),
('đạt','ngoặc code, dấu tích, ô góc','3 lớp tách được','không'),
('đạt','cây chứng minh có khung','3 lớp tách được','không'),
('đạt','hộp router có ăng-ten và mũi tên','3 lớp tách được','không'),
('đạt','lục giác có sóng','3 lớp tách được','không'),
('đạt','máy chủ có máy ảo','3 lớp tách được','không'),
('đạt','vòng đồng tâm và các module','3 lớp tách được','thêm nét phụ z8'),
('đạt (yếu)','hai trụ đĩa trên giá','3 lớp tách được','không'),
('đạt','tầng cache xếp chồng','3 lớp tách được','không'),
('đạt','mặt đồng hồ và chip','3 lớp tách được','không'),
('đạt','bus với cảm biến','3 lớp tách được','thêm nét phụ z8'),
('đạt','cổng vòm','3 lớp tách được','không'),
('đạt','tường gạch và khiên','3 lớp tách được','không'),
('đạt (yếu)','két và vân tay','3 lớp tách được','không'),
('đạt','cuộn văn bản, con dấu, chip','3 lớp tách được','không'),
('đạt','sổ hộ chiếu có chip','3 lớp tách được','không'),
('đạt','thẻ và kính lúp','3 lớp tách được','không'),
('đạt','đồ thị tri thức có chip','3 lớp tách được','không'),
('đạt (yếu)','sóng âm và hộp chip','3 lớp tách được','thêm nét phụ z8'),
('đạt','con mắt','3 lớp tách được','thêm nét phụ z8'),
('đạt','bề mặt rung và chip','3 lớp tách được','thêm nét phụ z8'),
('đạt','nơ-ron có nhánh và nút kết nối','3 lớp tách được','không'),
('đạt','ngoặc code và nơ-ron','3 lớp tách được','không'),
('đạt','mạng nơ-ron có tín hiệu ra','3 lớp tách được','không'),
('đạt','lưới nơ-ron','3 lớp tách được','không'),
('đạt','khối chuỗi có nơ-ron','3 lớp tách được','không'),
('đạt','khiên có nơ-ron','3 lớp tách được','không'),
('đạt','chip lưới có nơ-ron','3 lớp tách được','thêm nét phụ z8'),
('đạt','nơ-ron nối bằng cung sợi quang','3 lớp tách được','không'),
('đạt','tia và gương','3 lớp tách được','không'),
('đạt (yếu)','qubit với nhánh nơ-ron','3 lớp tách được','không'),
('đạt (yếu)','chuỗi xung có dấu X','3 lớp tách được','không'),
('đạt','lưới khớp thần kinh','3 lớp tách được','thêm nét phụ z8'),
('đạt','vòng trạng thái','3 lớp tách được','thêm nét phụ z8'),
('đạt (yếu)','nơ-ron có nhánh và thanh thời gian','3 lớp tách được','không'),
('đạt (yếu)','lục giác trung tâm, sáu nút','3 lớp tách được','không'),
('đạt (vẽ lại)','hai nơ-ron đối xứng quanh trục, một bản mờ','3 lớp tách được','vẽ lại: hai nơ-ron đối xứng quanh trục'),
('đạt (yếu)','bảng với xung mẫu','3 lớp tách được','không'),
('đạt','cân thưởng','3 lớp tách được','không'),
('đạt','lưới nhiệt và nơ-ron','3 lớp tách được','không'),
('đạt (yếu)','khung có nhiễu hội tụ vào nơ-ron','3 lớp tách được','không'),
('đạt','ngoặc, nơ-ron, dấu tích','3 lớp tách được','không'),
]
assert len(R)==100, len(R)
secs = int(subprocess.check_output(['date','+%s']).decode()) - int(open(W+'/l025/start_lot_025.txt').read().strip())
dat = sum(1 for r in R if r[0].startswith('đạt'))
khong = sum(1 for r in R if r[0].startswith('không'))
yeu = sum(1 for r in R if '(yếu' in r[0])
ve = sum(1 for r in R if 'vẽ lại' in r[3] or 'vẽ lại' in r[0])
L=[]
L.append('# Đánh giá lô 025 (100 item)')
L.append('')
L.append('Cách đánh giá: render từng SVG thành PNG (rsvg-convert, hộp 100x100, nét đen, nền trắng) và xem contact sheet 5x2 theo nhóm 10 item. Đánh giá "đạt" khi hình nhận ra đúng vật ở dạng nét. Lần rà đầu: 4 item không đạt (ev_distributed_vector_database, ev_distributed_memory_fabric, ev_edge_state_machine, ev_neuromorphic_simulation_twin) vì hình chung chung. Đã vẽ lại 4 item này, kiểm lại bằng check_lot2.py (lỗi: 0). Cặp công thức không đổi ở các lần vẽ lại.')
L.append('')
L.append('Tiêu chí 2.5D: mỗi hình dùng 3 lớp data-z (0 thân, 4 chi tiết, 8 nhô đỉnh). Lớp tách được thứ tự chi tiết nhưng chưa có bóng hay khối đổ bóng, nên chiều sâu chỉ suy ra từ thứ tự lớp. Đây là đánh giá tự xem hình 2D; chưa dựng 2.5D trong game nên không kiểm được hiệu ứng chiều sâu thật.')
L.append('')
L.append('Cột: id | đạt/không đạt | hình 2D | 2.5D | chi tiết đã thêm')
L.append('')
for iid,r in zip(lot,R):
    L.append(f'{iid} | {r[0]} | {r[1]} | {r[2]} | {r[3]}')
L.append('')
L.append(f'- Tổng đạt: {dat} (trong đó {yeu} ghi "đạt (yếu)": hình nhận ra được nhưng nét chung, chưa thật rõ loại vật)')
L.append(f'- Tổng không đạt còn lại: {khong}')
L.append(f'- Item đã vẽ lại sau lần rà đầu: 4 (ev_distributed_vector_database, ev_distributed_memory_fabric, ev_edge_state_machine, ev_neuromorphic_simulation_twin)')
L.append(f'- Số giây làm việc: {secs} giây (đo bằng date từ l025/start_lot_025.txt đến lúc viết review)')
open(W+'/review/review_lot_025.md','w',encoding='utf-8').write('\n'.join(L)+'\n')
print('secs',secs,'dat',dat,'khong',khong,'yeu',yeu,'lines',len(L))
