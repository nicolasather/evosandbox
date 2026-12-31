# Bảng đường ngắn nhất (minimum path)

Bảng nói mỗi món cần ít nhất bao nhiêu lần ghép từ 4 món đầu, và ghép theo cách nào. Món dùng chung cho nhiều nhánh chỉ tính một lần. Kết quả: `data/online/paths.bin.gz`; tab Online dùng nó để giao món, chia hạng, đếm lùi và gợi ý.

- **Khi nào chạy lại:** sau khi thêm nhiều món hoặc đổi cách ghép. Không chạy lại thì game vẫn chạy: món mới chưa có số nên không được giao; món mất cách ghép tự bị loại (lúc build có dòng `online: … items lost their way`).
- **Cần:** Node, g++, khoảng 6 GB RAM, 8 GB đĩa, 4 nhân. Chạy hết khoảng nửa giờ.

```bash
W=/tmp/paths; mkdir -p $W
npx tsx tools/online/paths/dump.ts $W                                     # danh sách món và cách ghép dạng số
for f in sweep exact final; do g++ -O2 -march=native -pthread -o $W/$f tools/online/paths/$f.cpp; done
cd $W
./sweep 22 - a.bin 0,2,4 200 1        # món gần: ghép kế hoạch của từng phần, bỏ món thừa, thử dựng lại nhiều kiểu
./sweep 9000 a.bin b.bin 0,1 1500 7   # mọi món
./final b.bin c.bin 16 110 420 3      # rút ngắn thêm các món dưới 110 lần ghép
./exact c.bin 1500000 40 260 d.bin    # chứng minh không còn đường nào ngắn hơn (exact.txt: món, số, 1 = đã chứng minh)
./final d.bin e.bin 8 110 120 5       # mỗi món một cách ghép tốt nhất (way.txt, plans.bin)
cd - && npx tsx tools/online/paths/keep.ts $W   # thử lại bằng đúng code của người chơi, tính đồ phát sẵn cho món xa, ghi data/online/paths.bin.gz
```

- **Đúng tới đâu:** tới khoảng 20 lần ghép thì gần như mọi món đã được chứng minh là ngắn nhất. Dài hơn thì số là đường ngắn nhất tìm được, có thể còn đường ngắn hơn. Trong trận, nếu trình duyệt tìm ra đường ngắn hơn thì số giảm theo, không bao giờ tăng.
- **Món từ 15 lần ghép:** cả hai người được phát cùng một bộ đồ (tối đa 14 món), chỉ còn những lần ghép cuối (`leftTries` trong `lib/online/ladder.ts`). `keep.ts` thử từng món: bộ đồ phải vừa kho 20 món theo thứ tự ghép nào cũng được, và đánh dấu món nào quá mạnh để bỏ vào thùng đồ. Bước này chạy khoảng 15 phút.
