# AI generation — kiến trúc (bản audit 16/12/2026)

## 1. Hiện trạng đã kiểm chứng [Sự thật]
- Dữ liệu tĩnh: `data/db.json` có 2.998 nút, mỗi nút có `id, n, era, cat, ds, rar, vis, l1-l3, rec, tags, depth, uses...`. Tất cả 2.998 nút có `rec` và `vis`.
- Artwork: `data/art.json` có 2.998 khóa. Mỗi khóa chứa chuỗi SVG nội tuyến (đã đọc mẫu). [Chưa kiểm tra] từng chuỗi có hợp lệ về cú pháp hay không; việc này thuộc M3.
- Tệp SVG rời: 431 tệp `.svg` trong repo (187 trong `public/`). Ảnh tham chiếu: 60 PNG trong `public/assets/visual-reference`.
- Họ hình: `data/visual-families.json` có đúng 40 họ, kèm palette và luật hình.
- Bản nháp chưa lên game: `data/expansion/art_exp26.json` (999 mục), `art_anc27.json` (841 mục). Chưa được duyệt, không dùng làm dữ liệu gốc.
- Đã có sẵn: `lib/families/` (phân loại, luật), `lib/visuals/` (manifest, resolver), `lib/server/creative/` (catalog, recipeKey, guard, policy, rate limit, budget, kill switch, lớp DB), `app/api/creative/try-recipe/route.ts`, `lib/server/aiRecipeProvider.ts` (adapter Anthropic/OpenAI, mặc định không gọi AI).
- Supabase: gói `@supabase/ssr` và `@supabase/supabase-js` đã cài; `.env.example` có biến Supabase và các cờ `CREATIVE_*` (đều tắt). Repo KHÔNG có thư mục `supabase/` hay `db/migrations`.
- Chưa có: tích hợp Gemini, sinh SVG procedural cho item mới, sinh 2.5D cho item mới, bảng item do AI tạo, API tạo tổ hợp mới trên game.

## 2. Đề xuất (chưa triển khai)
- Lưu item mới trong Supabase (bảng `ai_items`, `ai_recipes`, `ai_generation_jobs`), không ghi đè `data/db.json`.
- Khi tổ hợp đã có trong `db.json` hoặc trong bảng AI: trả về ngay.
- Khi chưa có: tạo job có khóa theo cặp tổ hợp đã sắp xếp; provider (Mock hoặc Gemini) trả JSON có schema; server validate; sinh SVG/2.5D theo họ; lưu; trả item.
- Frontend chỉ gọi một API server; khóa API nằm phía server.

## 3. Rủi ro và điểm cần duyệt
- Game đọc dữ liệu tĩnh khi build; item mới phải được hợp nhất vào luồng hiện có. Cách hợp nhất cần anh duyệt (xem Quyết định mới).
- Tài liệu cũ (README, plans/) nhắc các thư mục không tồn tại trong repo; cần ghi chú khi triển khai.

## 4. Phát hiện mới: lớp `creative` đã có sẵn nhưng thiếu migration [Sự thật]
- `lib/server/creative/db/migrate.ts` đọc `db/migrations/NNN_*.sql` và tạo schema Postgres `creative`. Tệp `db/migrations/` KHÔNG có trong repo, nên lớp này không chạy được từ repo này.
- `lib/server/creative/` là hệ thống đề xuất "tuyến thay thế" (alternative route) qua mô hình AI, có ngân sách, kill switch và duyệt bằng người. Các cờ `CREATIVE_*` đều tắt.
- Hệ quả: M1 KHÔNG ghi đè hay trùng với `creative`. Schema mới là `ai_gen`, migration nằm trong `supabase/migrations/`.
- Rủi ro: nếu sau này hai hệ thống cùng dùng bảng item/recipe thì phải thống nhất. Cần anh quyết định (xem D9).

## 5. M1 đã triển khai (16/12/2026)
- Tệp: `supabase/migrations/20261216000001_ai_items.sql`.
- Bảng: `ai_gen.items` (item AI, có ràng buộc id, họ 01–40, màu hex, SVG ≤ 200 KB, trạng thái pending/ready/rejected, description luôn NULL), `ai_gen.recipes` (cặp đã sắp xếp + action, khóa chính chống trùng), `ai_gen.jobs` (tối đa 1 job đang chạy cho mỗi recipe: chống trùng khi nhiều người chơi cùng lúc).
- Tên item duy nhất (không phân biệt hoa thường) chỉ giữa các item `ready`.
- RLS bật cho cả 3 bảng. `anon` chỉ đọc item `ready` và recipe trỏ tới chúng. `jobs` không có quyền cho client.
- Test: `lib/ai-gen/__tests__/schema.db.test.ts`, 12 test, chạy trên PGlite (Postgres thật trong WASM).
- Lệnh chạy: `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/ai-gen`. Không có script `test:db` trong package.json, mặc dù tài liệu cũ nhắc tới.
- Chưa làm: chạy trên Postgres server thật, chạy trên Supabase thật (chưa có project).

## 6. Lớp truy xuất hợp nhất (đã triển khai ở M2, xem mục 7)
- `getRecipe(a, b, action)`: tra bảng tĩnh → bảng `ai_gen.recipes` (qua cache) → báo "chưa có".
- Cache trong bộ nhớ có TTL; Supabase lỗi thì trả về "chưa có" và game vẫn chạy với 2.998 item gốc (D10).
- Chống trùng: `INSERT ... ON CONFLICT` vào `ai_gen.jobs`; người thắng tạo job, người khác chờ kết quả.

## 7. Thực thi M2 (16/12/2026)
- Thứ tự tra cứu trong `lib/ai-gen/resolver.ts`: tĩnh → cache → `ai_gen.recipes` → (generation tắt: not_found) → claim job → kiểm tra lại recipe → provider (có timeout) → validate → commit trong transaction → finish job.
- Phân biệt rõ kết quả: `found` (static/ai), `generated`, `pending` (job khác đang chạy), `not_found` (không có recipe và tắt AI), `unavailable` (store_error, provider_error, timeout, invalid_output, name_taken). Lỗi store không bao giờ được coi là not_found.
- Chống trùng 3 lớp: (a) cùng tiến trình dùng chung promise theo khóa cặp; (b) index một phần `ai_gen.jobs` (chỉ một job queued/running cho mỗi cặp); (c) `ON CONFLICT` trên recipe trong transaction, nếu thua thì giữ recipe đã có và rollback item mới.
- Lease: job có `locked_until`. Job hết hạn được đánh dấu `lease_expired` trước khi claim lại.
- Khóa cặp: `item_a <= item_b` theo thứ tự code unit, khớp COLLATE "C" của Postgres.
- Item id AI = `ai-` + 16 ký tự đầu của SHA-256 khóa cặp. Cùng cặp luôn ra cùng id.
- Server wiring: `lib/ai-gen/server.ts` (server-only), đọc env `AI_GEN_ENABLED`, `AI_GEN_PROVIDER` (chỉ 'mock'), `AI_GEN_DATABASE_URL`, `AI_GEN_PROVIDER_TIMEOUT_MS`. Không đọc service-role key. Không có `AI_GEN_DATABASE_URL` thì chỉ dùng dữ liệu tĩnh.
- Route: `app/api/ai-gen/combine/route.ts`, POST, body tối đa 1 KB. Trả 200 (found/generated), 202 (pending), 503 (unavailable), 400 (invalid).
- Frontend chưa tích hợp (M5).

## 8. M3–M5 đã triển khai (17/12/2026)
- M3: `lib/ai-gen/art/` vẽ 40 họ (kernels), server chọn họ bằng `lib/families/classify`. Provider chỉ trả metadata (`validate.ts`, strict).
- M4: `lib/ai-gen/model25d.ts` ánh xạ 40 họ → 16 archetype (`lib/visual3d`). Mô hình lưu ở `ai_gen.items.model_2_5d` (jsonb), kiểm tra lại bằng `parseModel25d` khi đọc. Renderer nhận `tint` (màu thực tế; không có thì dùng màu vật liệu).
- M5: `Engine.addRuntimeItem` (lib/engine.ts) thêm item và công thức vào `byId`, `pairIndex`, `rows`, `usesIndex`. Không vào `db.nodes`. Trùng và công thức tĩnh bị từ chối. `lib/glyphs.ts registerRuntimeArt` đăng ký hình vẽ.
- Thứ tự tra cứu (server): nguyên liệu phải tồn tại → static (playDb, mọi kích thước) → cache → Supabase → provider (mock) → commit. Lỗi store là `unavailable`, không bao giờ là `not_found`.
- Trình duyệt: `lib/ai-gen/client/runtime.ts` gom yêu cầu trùng, thử lại `pending` có hạn, ghi mirror `evo.aigen.v1` để khôi phục trước khi load save.
- Route: `POST /api/ai-gen/combine` (đính kèm `item`), `GET /api/ai-gen/catalog`.
- Giới hạn: chưa test trên Supabase thật; chưa test HTTP; UI chỉ có trạng thái `ai` trong hook, chưa có giao diện loading riêng.

## 8. Hiệu chỉnh 17/12/2026: hình học dạng đường (ĐỀ XUẤT, chờ Anh Tuấn duyệt)

**Cập nhật 19/12/2026 (anh Tuấn chốt):** Gemini KHÔNG tham gia phần hình. Gemini chỉ đóng góp khi game đã có người dùng; code đưa thẳng vào file web là 100% Claude. Hình học dạng đường do mã Claude viết (kernel xác định theo họ + seed) tạo ra; Gemini, khi tới lúc, chỉ có thể đề xuất siêu dữ liệu của item (tên, gợi ý họ), đúng như hợp đồng provider đang có trên main. Các chỗ dưới đây nói "Gemini trả JSON" là bản 17/12 đã bị thay thế bằng mục 8.9.

Yêu cầu gốc 17/12/2026: không sinh ảnh hoàn chỉnh (PNG/JPG/icon minh họa); hình học dạng đường (đường, đường cong, cấu trúc, vị trí hạt), không màu. Renderer hiện có dựng hình và 2.5D từ dữ liệu đó. Mô tả của item mới vẫn để trống (D3). Mục này thay đặc tả M3/M4 cũ cho tới khi anh duyệt; phần M1/M2/M5 (schema, resolver, runtime) giữ nguyên.

### 8.1 Quy ước thật của game, đã đọc trong repo [Sự thật]
- `data/art.json`: 2.998 khóa, mỗi khóa là markup SVG nội tuyến, hộp 100x100, chỉ nét (stroke-only), màu do CSS (`currentColor`). Phần tử dùng: `path, line, circle, rect, ellipse, polygon, polyline, g`.
- Chiều sâu: `<g data-z="N">`. Giá trị gặp: -18..14, tập trung ở -4, 0, 3, 6, 8, 11. Mỗi item 0–11 lớp (trung vị 4). Trung vị 12 hình, p95 = 32, tối đa 88. Chuỗi dài trung vị 1.182 ký tự, tối đa 6.498.
- Nét: `stroke-width` 0.6–7.0, phần lớn 0.8–1.7. Độ đậm bằng `opacity` (0.28–1; hay dùng 0.4, 0.5, 0.6). Điểm nhấn: `circle` nhỏ `fill="currentColor"`. 1.689 item dùng `transform`.
- `lib/__tests__/art.test.ts` ép ngữ pháp: không `text/image/script/style/foreignObject/use/defs`, `fill` chỉ `none` hoặc `currentColor`, mỗi item một hình riêng.
- 2.5D hiện có = `components/Plate3D.tsx` + `lib/plate3d.ts`: lấy mẫu từng nét bằng `getPointAtLength`, đùn thành đường viền trước/sau (độ dày 6) nối bằng thanh chống, `data-z` đẩy bộ phận ra trước/ra sau; có đám hạt trôi quanh vật (hiện sinh từ hash của id, 78 hạt ở exhibit, 18 ở card); màu lấy từ biến theme `--plate-line`, `--plate-spark`. Không WebGL.
- `tools/exp28/svg.py` và `tools/art_fix/*`: bộ vẽ nét (làm tròn 1 chữ số thập phân, `layer(z, ...)`) mà Claude dùng để tạo art. Đây là nguồn quy ước cần bám.
- Chuyển động/hạt khi chế tạo: `lib/craft/motionPlan.ts` (tối đa 48 hạt; `dust` ∈ bone, ochre, ink, spark, water).

### 8.2 M3/M4/M5 hiện tại lệch yêu cầu mới ở đâu [Sự thật]
| Phần | Hiện trạng (main, 4144746) | Lệch |
|---|---|---|
| M3 `lib/ai-gen/art/*` | Server tự vẽ SVG có màu: `fill` hex, viền `#271F2C`, palette theo họ; provider chỉ trả tên/họ/màu | Không phải ngữ pháp nét `currentColor` của `art.json`; nếu đưa qua `art.test.ts` sẽ vi phạm quy tắc fill. Gemini không đóng góp hình |
| M4 `lib/ai-gen/model25d.ts` | 40 họ → 16 archetype `lib/visual3d`, mesh OGL có `tint` màu thực tế | Ngôn ngữ hình khác Plate3D (khối đặc, không phải dây nét). Màu thực tế trái yêu cầu "không màu" |
| M5 runtime | Đăng ký item + mirror localStorage | Giữ nguyên; chỉ đổi dữ liệu hình trong payload |
| DB | `color_hex NOT NULL`, `svg_2d`, `model_2_5d jsonb` | Cần cột chứa hình học (xem 8.5) |

### 8.3 (bản 17/12, ĐÃ THAY bởi 8.9) Hợp đồng: JSON hình học hay chuỗi SVG?
Đề xuất: Gemini trả JSON có schema (`evo.linegeom/1`). Server kiểm tra, kẹp số, rồi BIÊN DỊCH xác định thành markup SVG đúng ngữ pháp `art.json`. Renderer hiện có (glyph phẳng, Plate3D 2.5D) đọc markup đó, không đổi.

| Tiêu chí | Gemini trả chuỗi SVG | Gemini trả JSON hình học (đề xuất) |
|---|---|---|
| Bám ngữ pháp game | Phải lọc/sửa chuỗi, dễ lọt thuộc tính lạ | Biên dịch viên là mã của mình, luôn ra đúng ngữ pháp |
| An toàn | Chuỗi tự do là bề mặt tấn công (D6, đã cấm markup từ provider) | Chỉ số và enum; không có chỗ cho markup/URL/màu |
| Kiểm tra | Regex trên markup | Schema + giới hạn số, số lớp, số điểm, vùng 0..100 |
| Hạt (particles) | SVG không có chỗ | Trường `motes` riêng |
| Chống trùng, chấm điểm, sửa | Khó | So sánh/đo độ giống trên dữ liệu có cấu trúc |
| Rủi ro | Ít bước | Thêm một biên dịch viên (nhỏ, ~100 dòng, test được); Gemini có thể vẽ xấu → cần kiểm tra chất lượng hình học |
Gemini hỗ trợ đầu ra JSON theo schema: [Giả định], kiểm chứng ở M6 trước khi dựa vào.

### 8.4 Schema đề xuất `evo.linegeom/1`
```
LineGeometry {
  schema: "evo.linegeom/1"
  familyId: "01".."40"            // gợi ý; server vẫn tự suy ra (chooseFamily)
  layers: Layer[]                  // 2..8 lớp (Plate3D cần >= 2 lớp z để có chiều sâu)
  motes?: Mote[]                   // 0..12 hạt
}
Layer  { z: int -18..14, strokes: Stroke[] }   // 1..30 nét mỗi lớp; tổng <= 80 nét
Stroke =                                        // mọi tọa độ trong 0..100, tối đa 1 chữ số thập phân
  { t:"poly",    pts:[[x,y],...], closed?:bool, w?, o? }       // 2..40 điểm; 2 điểm = line; closed = polygon
  { t:"curve",   cmd:[["M",x,y]|["L",x,y]|["Q",cx,cy,x,y]|["C",x1,y1,x2,y2,x,y]|["Z"], ...], w?, o? }  // 2..40 lệnh, bắt đầu bằng M
  { t:"circle",  c:[x,y], r, w?, o? }                           // r 0.5..50
  { t:"ellipse", c:[x,y], rx, ry, rot?, w?, o? }               // rot -180..180 độ
  { t:"dot",     c:[x,y], r, o? }                              // điểm nhấn đặc (fill currentColor), r 0.4..2
  w: 0.6..2.4 (mặc định 1.2)   o: 0.25..1 (mặc định 1)
Mote   { x:0..100, y:0..100, z:-18..14, kind:"dust"|"spark"|"water"|"ink"|"bone"|"ochre" }
```
- Cấm: màu, `fill`/`stroke`, id, class, text, url, ảnh, transform tự do. Khóa lạ bị từ chối (strict), không sửa.
- Ngân sách: tổng điểm <= 600, tổng nét <= 80 (art.json tối đa 88), phải có ít nhất 1 nét đóng hoặc 1 đường cong ở lớp `z` nhỏ nhất (silhouette), không hai nét trùng nhau, hình không được nằm gọn trong vùng < 20x20 (tránh hình rỗng).
- Biên dịch xác định (cùng JSON ⇒ cùng markup): lớp → `<g data-z>`; `poly` → `line|polyline|polygon`; `curve` → `path`; `dot` → `circle fill="currentColor" stroke="none"`; làm tròn 1 chữ số thập phân; `opacity` chỉ ghi khi < 1. Markup phải qua `validateArtMarkup` và ngữ pháp của `art.test.ts`.
- `motes` không vào SVG. Chúng là dữ liệu cho Plate3D (thay đám hạt sinh từ hash) và cho hiệu ứng ra đời item (tối đa 12, thấp hơn trần 48 của `motionPlan`). Reduced-motion: bỏ hết.

### 8.5 Ví dụ (họ 02, đá đẽo; kiểm tra xem 8.7)
```json
{
  "schema": "evo.linegeom/1",
  "familyId": "02",
  "layers": [
    { "z": -4, "strokes": [ { "t": "poly", "pts": [[10,90],[90,90]], "w": 1.2, "o": 0.4 } ] },
    { "z": 0,  "strokes": [ { "t": "poly", "closed": true, "w": 1.9, "o": 1,
        "pts": [[22,78],[18,56],[30,34],[48,18],[66,30],[72,52],[62,76],[42,84]] } ] },
    { "z": 3,  "strokes": [
        { "t": "poly",  "pts": [[30,34],[40,48],[34,66],[22,78]], "w": 1.2, "o": 0.5 },
        { "t": "poly",  "pts": [[48,18],[50,44],[46,66],[42,84]], "w": 1.2, "o": 0.5 },
        { "t": "curve", "cmd": [["M",66,30],["Q",58,50,62,76]], "w": 1.2, "o": 0.5 },
        { "t": "poly",  "pts": [[40,48],[58,52],[72,52]], "w": 1, "o": 0.4 } ] },
    { "z": 8,  "strokes": [
        { "t": "circle", "c": [48,60], "r": 4, "w": 1, "o": 0.6 },
        { "t": "dot", "c": [52,34], "r": 0.8, "o": 0.5 },
        { "t": "dot", "c": [36,58], "r": 0.8, "o": 0.5 } ] }
  ],
  "motes": [ { "x":76,"y":70,"z":6,"kind":"dust" }, { "x":80,"y":62,"z":8,"kind":"spark" }, { "x":72,"y":78,"z":4,"kind":"dust" } ]
}
```
Markup biên dịch (phần trong `<svg viewBox="0 0 100 100">`):
```
<g data-z="-4"><line x1="10" y1="90" x2="90" y2="90" stroke-width="1.2" opacity="0.4"/></g><g data-z="0"><polygon points="22 78 18 56 30 34 48 18 66 30 72 52 62 76 42 84" stroke-width="1.9"/></g><g data-z="3"><polyline points="30 34 40 48 34 66 22 78" stroke-width="1.2" opacity="0.5"/><polyline points="48 18 50 44 46 66 42 84" stroke-width="1.2" opacity="0.5"/><path d="M66 30 Q58 50 62 76" stroke-width="1.2" opacity="0.5"/><polyline points="40 48 58 52 72 52" stroke-width="1" opacity="0.4"/></g><g data-z="8"><circle cx="48" cy="60" r="4" stroke-width="1" opacity="0.6"/><circle cx="52" cy="34" r="0.8" opacity="0.5" fill="currentColor" stroke="none"/><circle cx="36" cy="58" r="0.8" opacity="0.5" fill="currentColor" stroke="none"/></g>
```

### 8.6 (bản 17/12, ĐÃ THAY bởi 8.9) Pipeline đề xuất
1. Người chơi ghép → resolver (M2, không đổi): tĩnh → cache → Supabase → provider.
2. Provider (Gemini ở M6, Mock ở các mốc trước) trả: tên, họ gợi ý, và `LineGeometry` (JSON). Mô tả: để trống.
3. Server: `validateLineGeometry` (strict, kẹp số, ngân sách) → biên dịch → `validateArtMarkup` → lưu. Lỗi ở bất kỳ bước nào: item không được tạo (như D10), không sửa im lặng.
4. Lưu: `line_geometry jsonb` (cột mới, cần migration cộng thêm: chờ duyệt), `svg_2d` giữ làm bản biên dịch không màu (cache), `model_2_5d` KHÔNG còn là mesh archetype: 2.5D là Plate3D dựng từ chính markup (data-z) lúc chạy.
5. Trình duyệt: kiểm tra lại payload bằng cùng validator, hiển thị bằng `Glyph` (phẳng) và `Plate3D` (2.5D, nhận `svg` làm prop có sẵn) cho item AI; `motes` là đầu vào mới tùy chọn của Plate3D.
6. Mock provider: sinh `LineGeometry` xác định theo họ (tái dùng 40 kernel M3 nhưng bỏ màu/fill, xuất JSON). Gemini chỉ đổi adapter (D2).

### 8.7 Đã kiểm tra / chưa kiểm tra
- [Sự thật] Ví dụ 8.5 đã biên dịch bằng một script tạm (không commit) và qua `validateArtMarkup` + 3 điều kiện ngữ pháp của `art.test.ts` (1 test Jest đạt). Đã render bằng Chromium: nét một màu, nhìn cùng ngôn ngữ với `art.json`.
- [Chưa kiểm tra] Plate3D dựng 2.5D từ ví dụ trong trình duyệt thật; Gemini có thực sự vẽ được hình học đủ đẹp theo schema; chi phí token của JSON; cột DB mới trên Postgres.
- [Chưa làm] Mọi mã nguồn của hiệu chỉnh này. Lần này chỉ cập nhật tài liệu.

### 8.8 (bản 17/12, ĐÃ THAY bởi 8.9) Việc cần duyệt
1. Hợp đồng JSON `evo.linegeom/1` (8.4) thay cho chuỗi SVG từ Gemini.
2. Bỏ M4 mesh archetype + `tint` cho item AI, dùng Plate3D từ markup (sửa nhỏ Plate3D để nhận `motes`: là file hiện có, cần anh đồng ý).
3. Migration cộng thêm cột `line_geometry`; `color_hex` (NOT NULL) giữ nhưng không dùng để vẽ (hoặc nới lỏng: cần migration).
4. Item AI đã tạo bằng M3/M4 cũ (chỉ có Mock, chưa có dữ liệu thật): bỏ, không migrate.

### 8.9 Đề xuất lại 19/12/2026: Claude viết hình học trực tiếp, không có Gemini trong phần hình [Đề xuất, chờ duyệt]
Điều đã đúng sẵn trên main [Sự thật, đọc `lib/ai-gen/provider.ts`, `validate.ts`]: provider chỉ trả siêu dữ liệu (tên, họ gợi ý, màu); hình do server vẽ. Vậy nguyên tắc "Gemini không vẽ" đã nằm trong kiến trúc. Chỉ cần đổi phong cách của phần Claude vẽ.

**Ai làm gì**
| Việc | Ai | Khi nào |
|---|---|---|
| Hình học dạng đường của item mới (nét, lớp `data-z`, hạt) | Mã Claude: 40 kernel xác định theo họ + seed, xuất `LineGeometry` rồi biên dịch sang markup nét `currentColor` | Bây giờ (M3′) |
| 2.5D | `Plate3D` dựng từ markup đó (đã có); `motes` làm đầu vào hạt | Bây giờ (M4′) |
| Kiểm tra, chống trùng, lưu, runtime | Mã Claude (M1, M2, M5 giữ nguyên) | Đã xong |
| Tên item, gợi ý họ cho tổ hợp chưa có (provider) | Mock bây giờ. Gemini chỉ khi game đã có người dùng, chỉ trả siêu dữ liệu, mặc định tắt | Sau, theo quyết định của anh |
| Gemini sinh hình/SVG/hình học | Không bao giờ trong phạm vi này | (nếu anh muốn đổi, anh nói) |

**Thay đổi so với 8.3–8.8**
1. `evo.linegeom/1` (8.4) KHÔNG còn là hợp đồng với Gemini. Nó là định dạng nội bộ giữa kernel và biên dịch viên: giữ lại vì cho phép kiểm tra từng con số, có chỗ cho `motes`, test được, và cùng một validator chạy ở server và trình duyệt. Nếu anh thấy thừa, phương án gọn hơn là kernel xuất thẳng markup bằng bộ vẽ nét kiểu `tools/exp28/svg.py` (bỏ `LineGeometry`, mất validator số và `motes` có cấu trúc). Em đề xuất giữ.
2. Provider giữ nguyên hợp đồng hiện tại (tên, họ gợi ý). Trường `colorHex` của provider không dùng để vẽ nữa (không màu).
3. Ví dụ 8.5 vẫn đúng làm mẫu đầu ra của một kernel (họ 02). Mỗi kernel phải sinh biến thể khác nhau theo seed, vẫn trong ngữ pháp `art.json` (nét, `data-z`, `opacity`).
4. Khác biệt cần anh quyết (D19–D21 viết lại): xem DECISIONS.

**Việc M3′/M4′ nếu anh duyệt** (chưa làm): sửa/viết lại `lib/ai-gen/art/*` để xuất `LineGeometry`; thêm validator + biên dịch; kiểm thử bằng `validateArtMarkup` và ngữ pháp `art.test.ts` cho cả 40 họ; item AI dùng `Plate3D`; sửa nhỏ `Plate3D` nhận `motes` (file hiện có); migration cộng thêm `line_geometry`. Giữ M1, M2, M5.

