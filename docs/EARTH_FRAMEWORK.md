# Earth visualization framework

> 23/12/2026: tab Earth trong game và màn khám phá lớn dùng mô hình 3D mới ở `components/kardashev` + `lib/kardashev` (theo yêu cầu của anh Tuấn). Tài liệu này chỉ nói về trang ẩn `/earth`, không đổi.

Separate from the existing globe (`lib/world`, `components/world`): this one only **shows pictures and videos that someone supplied**. Page: `/earth` (hidden from search engines until assets exist). Code: `lib/earth/`, `components/earth/`, `app/earth/`.

## Hard rule
Nothing in this project generates images or videos for Earth. The manifest refuses `provenance: "generated"` (and any spelling of ai/generated) by name, refuses remote URLs, `..`, and files outside the allowed folders. Tests: `lib/earth/__tests__/earth.test.ts`.

## What the owner must supply  [đợi bổ sung]
**Nothing was supplied, so `data/earth/assets.manifest.json` is empty and the page says "No Earth picture or video has been supplied yet".** To add content:
1. Put the files in `public/earth/` (png, jpg, jpeg, webp, avif, mp4, webm). Or reuse a file already under `public/assets/`, `public/world/` or `public/themes/`.
2. Add one entry per file to `data/earth/assets.manifest.json`:
```json
{ "id": "blue-marble", "kind": "image", "src": "/earth/blue-marble.webp", "title": "Earth from space",
  "alt": "The Earth seen from space", "provenance": "owner_supplied", "credit": "…", "license": "…",
  "projection": "equirectangular",
  "anchor": { "eraId": "metallurgy", "fromYear": -1200, "toYear": -500, "lat": 40, "lon": 35, "itemId": "…" } }
```
3. `npx jest lib/earth` must pass (it also checks every listed file exists).
Fields: `anchor` is optional; with none, the picture is a general Earth and is used anywhere. The most specific match wins (item 100, era 20, year range 10, place up to 5). `projection: equirectangular` is set only for a flat world map; then news places appear as dots on it. Videos are muted, with controls, no autoplay.
Suggested set: one general Earth image or loop; one flat equirectangular map; optional pictures per era or region. Number and sizes are the owner's call.

## Motion framework (vòng 2, 17/12/2026)
Khung chuyển động đã sẵn sàng nhưng KHÔNG kèm asset nào và KHÔNG chọn phong cách hình ảnh mới: nó chỉ chạy trên ảnh do anh cung cấp hoặc file có sẵn trong dự án. Khi manifest rỗng, trang vẫn báo "chưa có asset".
- Toán thuần: `lib/earth/view.ts` (`EarthView {lon, lat, zoom}`, `rotateBy`, `zoomBy`, `autoRotate` 3°/giây, `focusOn`, `lerpView` đi đường ngắn qua kinh tuyến 180°, `layerLayout`, `TRANSITION_MS` 1200). Test: `lib/earth/__tests__/view.test.ts`.
- Giao diện: `components/earth/EarthStage.tsx`. Chỉ ảnh `projection: "equirectangular"` được dựng thành panorama (3 lớp ngang liền nhau để cuộn vô tận): tự xoay, kéo chuột, lăn chuột để zoom, bàn phím (mũi tên, +/-, 0), thanh nút Zoom in/out, Pause/Rotate, Reset. Bay tới điểm của tin mới nhất có tọa độ (zoom ×3), chuyển ảnh bằng cross-fade 600ms. Reduced motion: không tự xoay, nhảy thẳng không bay. Video giữ nguyên (muted, có controls, không autoplay); ảnh không phải equirectangular giữ dạng `<img>` tĩnh.
- Kiểm tra: test `components/earth/__tests__/EarthStage.motion.test.tsx` (8). Đã chạy trình duyệt thật (Chromium, `next dev`) với manifest TẠM trỏ tới `/world/land-sdf.png` (asset có sẵn của dự án): tự xoay, bay tới điểm, zoom, ghim bám bản đồ đều chạy, không lỗi trang. Manifest đã khôi phục về rỗng, không commit.
- Asset nên cung cấp để dùng đủ khung: 1 bản đồ equirectangular tỉ lệ 2:1 (vd 4096×2048); tùy chọn ảnh theo era/vùng; video nếu muốn. Số lượng và phong cách do anh quyết [đợi bổ sung].
