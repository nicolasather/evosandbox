# Dữ liệu tính sẵn cho trình duyệt

- `tools/play-data/build.ts` (chạy trong `npm run build` và `npm run dev`) ghép toàn bộ dữ liệu game một lần và ghi vào `public/play-data/<phiên bản>/` (không commit). Mỗi file có hai bản: `.bin.gz` (trình duyệt tải bản này) và `.bin` (cho trình duyệt cũ không tự giải nén được).
- Trình duyệt tải `core` (món, cách ghép, bảng Kardashev), `text` (lời, nguồn) và `art-first` (hình 4 thời đại đầu) rồi mới mở game; `art-later` chỉ tải khi save đã có món thời sau, khi chơi tới thời đại thứ 4, hoặc khi sắp hiện một món thời sau.
- `pack.ts`: hộp nhị phân, các mảng số được đọc tại chỗ. `codec.ts`: món là một con số, các trường (`n`, `rec`, `l1`…) tra trong gói khi có ai hỏi. Vì vậy `{ ...món }` trong trình duyệt sẽ MẤT các trường: muốn chép có sửa thì dùng `changed(món, {...})`.
- `lib/recipe-index.ts`: mọi cách ghép dưới dạng số, dùng chung. Muốn hỏi "ghép ra gì", "dùng vào đâu" thì hỏi chỉ mục này hoặc `engine`, đừng duyệt cả 315.000 món.
- `tables.ts`: lớp của món, điểm Kardashev, tổng số cho tin tức, tính sẵn lúc build bằng đúng code cũ.
- Server, Jest và các tool vẫn tự ghép từ file dữ liệu (`lib/processing/assemble.ts`). `next.config.ts` đổi sang bản tính sẵn chỉ trong trình duyệt.
- Kiểm: `npx jest lib/play lib/__tests__/recipeIndex` (bản mở ra phải giống hệt bản ghép).
- Đổi dữ liệu khi đang chạy `npm run dev`: chạy lại `npm run data:play`.
- Code chạy trong trình duyệt cần món đã import `@/lib/processing` phải nằm sau `components/PlayGate.tsx`.
