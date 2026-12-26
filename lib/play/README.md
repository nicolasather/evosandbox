# Dữ liệu tính sẵn cho trình duyệt

- `tools/play-data/build.ts` (chạy trong `npm run build` và `npm run dev`) ghép toàn bộ dữ liệu game một lần và ghi vào `public/play-data/<phiên bản>/` (không commit).
- Trình duyệt tải `db.json` + `art-first.json` (hình 4 thời đại đầu) rồi mới mở game; `art-later.json` chỉ tải khi save đã có món thời sau, khi chơi tới thời đại thứ 4, hoặc khi sắp hiện một món thời sau.
- Server, Jest và các tool vẫn tự ghép từ file dữ liệu (`lib/processing/assemble.ts`). `next.config.ts` đổi sang bản tính sẵn chỉ trong trình duyệt.
- Kiểm: `npx jest lib/play` (bản giải nén phải giống hệt bản ghép).
- Đổi dữ liệu khi đang chạy `npm run dev`: chạy lại `npm run data:play`.
- Code chạy trong trình duyệt cần món đã import `@/lib/processing` phải nằm sau `components/PlayGate.tsx`.
