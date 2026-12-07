# Crew vật lý + Craft phản ứng — Thiết kế

Ngày: 07/12/2026 · Người yêu cầu: Anh Tuấn · Trạng thái: **đã duyệt (07/12/2026)** — làm thẳng trên `main`, bỏ prototype M0

## 1. Ý định và lý do

Hiện nay 3 sinh vật (Kip, Vex, Orra) chỉ *diễn theo sự kiện*: game phát event → director chọn clip. Chúng chưa chạm vào thế giới. Anh Tuấn muốn chúng **sống thật trên màn hình**: bay lơ lửng, va vào item, đẩy/xoa/ôm item tùy vật liệu, tự bấm nút, dính lửa thì chạy. Mỗi lần một khác, không máy móc.

Song song, craft quá "chết": ước tính từ `data/nodes` — cặp 2 nguyên liệu có kết quả chỉ ~17% (50 item đầu), ~5% (150 item), ~1,6% (400 item), ~0,5% (900 item). Mục tiêu: **≥ 50% cặp có kết quả** (đo bằng script), và có thêm nhiều craft/lối mới.

## 2. Mục tiêu / Không mục tiêu / Phản mục tiêu

**Mục tiêu**
- G1. Lớp "crew tương tác thế giới": item trên bench, nút, chữ/panel, background (lửa, nước, lạnh, điện, bụi…).
- G2. ≥ **1.000 interaction khác nhau** (bản ghi duy nhất = vật thể × hành vi × nhân vật × kết cục × bối cảnh), sinh có cấu trúc từ dữ liệu, đếm được bằng test. Không viết tay từng cái.
- G3. Phản ứng theo vật liệu (mềm → hất văng; cứng → xoa đầu, gõ, ôm…), có xác suất, có cooldown, ~không lặp liên tiếp.
- G4. Random bấm nút an toàn; tương tác với background (dính lửa → bỏ chạy, ướt → rũ nước…).
- G5. Craft: tỷ lệ cặp có kết quả **≥ 50%** (đích thiết kế ~55–60% để có đệm), cộng thêm công thức/lối mới thật.
- G6. Áp dụng cho 8 chế độ: main-evolution, survival, archaeology, escape-room, decipher, alien-archaeology, reverse-evolution, minimum-path.

**Không mục tiêu**
- N1. **Civilization**: không sửa `lib/civilization*`, `components/civilization*`, `civworld*`; crew-physics và reaction **tắt** khi mode = civilization.
- N2. Crew không được xóa/reset save hay làm mất tiến trình (chọn đáp án thì được, theo ý anh: lúc giúp lúc phá).
- N3. Không thêm thư viện vật lý nặng (không matter.js).

**Phản mục tiêu (thất bại dù chạy được)**: crew che nút/chặn thao tác của người chơi; giật lag máy yếu; một clip lặp đi lặp lại; bấm nhầm nút phá save; phá cân bằng 918 discovery chính.

## 3. Ràng buộc đã đọc từ repo

- Crew: `lib/characters/*` (director, 130 event, ~300+ clip, `clipdsl.ts`), `components/characters/CharacterStage.tsx` (gắn 1 lần ở `AppRoot`, di chuyển trên viền màn hình, đã có `contentBoxes()` quét DOM, có `free` position giữa màn hình).
- Mọi hành động thật qua **allowlist** `ACTION_ALLOWLIST` (`lib/characters/types.ts`) + `actionRegistry` — giữ nguyên nguyên tắc này.
- Bench vật lý: `lib/craft/world.ts` (Body, lửa/nước/warm/scorch), `lib/craft/materials.ts` (stone, wood, bone, fibre, metal, earth, glass, liquid, fire, tool…).
- Craft: `engine.pairIndex` từ `rec` trong `data/nodes/*.json`; `lib/processing/*` (tags, physics, states, transforms, `recipes.add/retire`, `assess`).
- Dữ liệu node chuẩn nằm ở repo anh `evolution-sandbox` (`npm run data:sync`, `data:check`). Repo này có overlay riêng (`data/majors.json`, `data/processing.json`, `data/expansion*`).
- Civilization **dùng chung bench** với main game → mọi thay đổi craft phải có cờ theo mode.
- Next.js bản mới có breaking changes (AGENTS.md): đọc `node_modules/next/dist/docs/` trước khi đụng route/config. Em chỉ đụng lib/component thuần, không đụng routing.

## 4. Các phương án đã cân nhắc

**Crew**
- A. **Lớp overlay trên director/stage hiện có** (chọn). Thêm `lib/characters/world/*`: registry mục tiêu (DOM + body bench), bảng phản ứng theo vật liệu, trạng thái (cháy/ướt/lạnh), bộ sinh interaction. Dùng lại clip có sẵn, thêm clip bằng `clipdsl`. Ưu: ít rủi ro, giữ allowlist, đo đếm được. Nhược: "va chạm" là mô phỏng nhẹ, không vật lý thật.
- B. Engine vật lý đầy đủ (mọi DOM element thành body). Nặng, dễ giật, khó giữ layout game → loại.
- C. Kịch bản riêng từng mode. Không ra được hàng nghìn, lặp code → loại.

**Craft**
- X. **Luật phản ứng theo vật liệu/tag** (`lib/processing/reactions.ts` + `data/reactions.json`) cho mọi cặp chưa có công thức, tạo *item trung gian / sản phẩm phụ / hiệu ứng* (không tính vào 918 discovery, tái dùng được làm nguyên liệu) (chọn, theo lựa chọn của anh).
- Y. Thêm **công thức discovery thật** + **lối mới** (route thêm cho item sẵn có qua `recipes.add`) (chọn bổ sung, theo yêu cầu "như phương án 3").
- Z. Chỉ hiệu ứng, không item → loại.

## 5. Thiết kế đã chốt (phần anh đã quyết) và phần em quyết

**Anh quyết:** craft = phản ứng vật liệu + item trung gian, thêm công thức/lối thật; không đụng Civilization; crew tương tác với mọi thứ, cả nút và background; ra hàng trăm–nghìn interaction.

**Em quyết (anh sửa được):**
1. Kiến trúc `lib/characters/world/`: `targets.ts` (quét DOM có `data-crew-*` + body bench), `materials.ts` (map vật liệu → lớp: soft/hard/brittle/liquid/hot/…), `reactions.ts` (bảng phản ứng, trọng số, xác suất thực hiện ≈ 35–60% để "không phải lúc nào cũng vậy"), `status.ts` (burning/wet/cold/shocked/dusty), `hazards.ts` (nguồn nguy hiểm do mode đăng ký + `data-crew-hazard`), `generator.ts` (nhân tổ hợp → danh mục ≥ 1.000), `press.ts` (bấm nút an toàn).
2. Va chạm item: ở main-evolution, tác động xung lực lên Body của `lib/craft/world.ts` (hất văng thật). Ở mode khác, item là DOM → dịch chuyển bằng transform tạm thời rồi tự về chỗ (không đổi state game).
3. Nút bấm ngẫu nhiên (anh chọn): nút gắn `data-crew-pressable` gồm điều hướng/tab/hint/âm thanh **và cả nút đáp án**. Vẫn **không** bấm reset/xóa/mua/đổi save. Crew sinh ra để lúc giúp lúc phá cho vui; bấm nhầm/phá thì CÓ THỂ có dialogue xin lỗi. Thêm action `ui.pressSafeButton` vào allowlist; có công tắc tắt trong `CharacterSettings` và lần đầu có thông báo (giống disclosure đã có cho random merge).
4. Background: lửa (campfire, đuốc), nước, lạnh/tuyết, điện/năng lượng alien, bụi đào. Mỗi mode đăng ký nguồn qua `registerHazards(mode, …)`; creature đến gần → trạng thái → hành vi (chạy khỏi/tìm nước/lăn tắt lửa/rũ nước/run) → hồi phục. Có `prefers-reduced-motion` và `perf.ts` tier để giảm.
5. Craft reactions: ma trận lớp vật liệu × lớp vật liệu (+ tag, shape, props từ `physics.ts`) → kiểu phản ứng (buộc, bó, tán, trộn, nung, mài, nhúng, gãy, cọ lửa…) → sinh state item/sản phẩm phụ + say-line. Trung gian được khai báo là *state* (không đếm archive), nhưng tham gia được công thức khác ⇒ mở thêm lối. Bật theo mode: **tắt ở Civilization**.
6. Công thức/lối mới thật: thêm qua `data/processing.json` (`recipes.add` cho route mới của item hiện có) và overlay mới trong repo này cho craft mới; **không sửa `data/nodes/*`** (nguồn chuẩn ở `evolution-sandbox`, `data:check` sẽ báo lệch). Nếu cần node discovery hoàn toàn mới → xuất kèm hướng dẫn đồng bộ về repo kia (xem Câu hỏi mở).
7. Đo lường: script `tools/measure-craft-coverage.mjs` in tỷ lệ cặp có kết quả ở các mốc 50/150/400/900 item (trước/sau) và `tools/measure-crew-catalogue.mjs` đếm interaction duy nhất. Hai số này là tiêu chí nghiệm thu, in ra nguyên văn.
8. Hiệu năng: 1 vòng tick duy nhất (đã có trong director); quét DOM tối đa ~4 lần/giây, cache theo rect; không `getBoundingClientRect` hàng loạt mỗi frame.

## 6. Tiêu chí nghiệm thu (đặt trước khi code)

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| A1 | ≥ 1.000 interaction duy nhất trong catalogue | test + script đếm |
| A2 | Không interaction nào dùng clip không tồn tại, không action ngoài allowlist | test có sẵn mở rộng |
| A3 | Với item mềm/cứng, phản ứng chính khác nhau theo bảng; mỗi cặp (vật liệu, nhân vật) có ≥ 3 biến thể | test |
| A4 | Cùng một interaction không lặp liên tiếp; xác suất thực hiện nằm trong dải đặt | test mô phỏng seed |
| A5 | `ui.pressSafeButton` chỉ bấm được phần tử `data-crew-pressable`; từ chối nút khác | test |
| A6 | Tỷ lệ cặp có kết quả ≥ 50% ở cả 4 mốc 50/150/400/900 | script đo, in số |
| A7 | Civilization: không có thay đổi hành vi (crew-physics off, reaction off); git diff không chạm file civ | test + diff |
| A8 | `npm run typecheck`, `lint`, `data:validate`, jest đều qua | chạy thật |
| A9 | Chạy thực tế trên Chrome: crew chạm item, dính lửa chạy, bấm nút an toàn; không che UI | kiểm bằng Chrome + ảnh chụp |
| A10 | Reduced-motion: crew tương tác giảm/tắt, không lỗi | test + Chrome |

## 7. Lộ trình (mỗi mốc chạy được riêng)

- M0. Prototype HTML 1 trang (1 creature + vài item mềm/cứng + lửa + nút) để anh duyệt cảm giác trước khi viết vào game.
- M1. Nền: targets, vật liệu→lớp, status, reaction table, generator + catalogue + test.
- M2. Gắn vào `CharacterStage`: bay/va chạm item, mode DOM-proxy, nút an toàn.
- M3. Hazards theo từng mode (survival, archaeology, escape-room, decipher, alien, reverse, min-path, main).
- M4. Craft reactions + trung gian + đo coverage.
- M5. Công thức/lối thật mới + cân đối đến ≥ 50% cả 4 mốc.
- M6. Kiểm Chrome, reduced-motion, perf, CHANGELOG/README.

## 8. Câu hỏi mở (cần anh trả lời) và việc để người xây quyết

- Q1 (đã trả lời): nút đáp án được bấm; không reset/xóa.
- Q2 (đã trả lời): được tạo node discovery mới ở overlay riêng, **làm merge/route trước, node mới sau**; giữ nguyên phần lớn logic merge; thêm 1 merge chỉ vài dòng dữ liệu nên cần bộ sinh theo luật.
- Q3 (đã trả lời): bỏ prototype, làm thẳng; không tạo branch mới.
- Để người xây quyết: tên clip mới, thông số xác suất cụ thể, âm thanh phản ứng.
