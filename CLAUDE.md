@AGENTS.md

# Evolution Sandbox: điểm vào cho Claude (đọc đầu tiên)

> **ĐÓNG BĂNG (23/12/2026, anh Tuấn quyết định): Gemini và Supabase cho item mới.** Đọc mục "ĐÓNG BĂNG" ở đầu `README.md` trước. Không bật, không cấu hình, không làm tiếp M6/M7, trừ khi anh Tuấn yêu cầu trực tiếp. Mục này thay cho mọi dòng "Chưa làm: M6 (Gemini)" bên dưới.

Đọc theo thứ tự này trước khi làm gì. Không cần lịch sử chat.
1. `AI_GENERATION_STATUS.md`: đang ở đâu, đã kiểm chứng gì, còn thiếu gì.
2. `AI_GENERATION_DECISIONS.md`: D1–D11, ai đã chốt, cái nào còn chờ.
3. `AI_GENERATION_ARCHITECTURE.md`: kiến trúc, thứ tự tra cứu, chống trùng, các phát hiện.
4. `AI_GENERATION_PLAN.md`: các mốc M0–M7.
5. Khi làm code: `lib/ai-gen/` (M2–M5), `supabase/migrations/20261216000001_ai_items.sql` (M1), `lib/families/` và `data/visual-families.json` (M3).

Cảnh báo từ AGENTS.md: đây là Next.js 16, có thể khác kiến thức cũ. Đọc `node_modules/next/dist/docs/` trước khi viết code Next.

## Kiến trúc hai repo (17/12/2026) — đọc trước khi làm code
- Evolution Sandbox là **game Merging-only**. Trang chủ `/` → `/sandbox` → `components/AppRoot.tsx` → `Sandbox` (Merging). Không có màn chọn chế độ, không có Mode Hub.
- Repo chính (đang chạy): https://github.com/nicolasather/evosandbox. Giữ: Merging, 2.998 nút (`data/db.json`), recipe, 2D/2.5D, visual families, ai-gen, Supabase, save/progress, Museum, World, Trade, Retention, Crew (Characters), Minpath challenge (`lib/minpath`), `lib/civprog`, `lib/news`, `lib/earth`.
- Repo lưu trữ: https://github.com/nicolasather/other9modes. Chứa mã nguồn các chế độ đã gỡ: Civilization (và Lifelines), Survival, Archaeologist, Decipher, Historical Escape Room, Alien Archaeology, Reverse Evolution, Minimum Path (chế độ, khác `lib/minpath`), Tech Sudoku, Mega Challenge (weekly), Mode Hub cũ, WorkspaceShell, hệ thống mode-packets của `creative` (`lib/server/creative/modes`, route `mode-packets`).
- Cấu trúc other9modes: giữ đúng đường dẫn gốc (`components/`, `lib/`, `app/_*.css`, `data/`, `public/`, `docs/`). `README.md` mô tả; `MANIFEST.sha256` (lô 1, 291 file), `MANIFEST.batch2.sha256` (19 file), `MANIFEST.batch3.sha256` (1 file), `MANIFEST.chore.sha256` + thư mục `chore-branch-0776439/` (70 file của nhánh chore cũ, chỉ để tham khảo). Nguồn: commit `9ba3200` của evosandbox (nhánh backup `backup/main-pre-merge-only-20261217`).
- Kho lưu trữ KHÔNG chứa file dùng chung (engine, profile, save, museum, ...). Muốn chạy lại một chế độ: checkout commit `9ba3200` của evosandbox, hoặc chép thư mục chế độ vào đó.
- Cách truy cập/bảo trì: `git clone https://github.com/nicolasather/other9modes`; kiểm tra toàn vẹn bằng `sha256sum -c MANIFEST.sha256` (và các MANIFEST khác). Không đưa mã chế độ ngược lại main nếu chưa hỏi anh Tuấn.
- Phụ thuộc dùng chung còn ở main: `lib/modes/types.ts` (`ModeId` vẫn liệt kê đủ id để save/packet không đổi cách viết), `lib/modes/registry.ts` (chỉ còn `main-evolution`), `lib/modeAdapters` (Minpath dùng; adapter các chế độ khác trả `none`), `lib/unlocks` (đã bỏ khóa `hub`, `puzzles`, `mode:*`), `lib/museum/archive` (rỗng, sảnh Records của Museum không còn nội dung), `lib/characters` (Crew vẫn có id chế độ trong catalogue; chưa dọn).
- Việc còn dở [Chưa làm]: gỡ sảnh Records rỗng khỏi Museum; dọn id chế độ trong Crew; `lib/dev/bridge` còn trường `civChapterId` không dùng; README/tài liệu cũ vẫn nhắc các chế độ.

## Bàn làm việc và nền 3D (24/12/2026)
- Museum, Trade, Scenarios, Visitors đang TẮT theo yêu cầu của anh Tuấn (và Minimum Path vì không còn nút nào mở nó): `SWITCHED_OFF` trong `lib/unlocks/registry.ts`. Mã nguồn và save giữ nguyên. Bật lại: bỏ tên khỏi danh sách; mục tiêu liên quan tự hiện lại (`lib/retention/offered.ts`).
- Màn đầu trống, tính năng mở dần: `lib/sandbox/stages.ts`. Gợi ý tự hiện khi kẹt: `lib/sandbox/nextStep.ts`. Không thêm lại nút gợi ý hay thẻ giới thiệu khi chuyển tab.
- Nền 3D: `components/scene3d/` (xem README mục Architecture). Mỗi mô hình phải trả lại WebGL context (`WEBGL_lose_context`), nếu không trình duyệt sẽ xóa nền.
- Hai tầng đồ đá mở sau 10 và 30 món (`TIER_NEED_AT_MOST` trong `lib/engine.ts`), không còn theo 25%.

## Trạng thái (16/12/2026)
- Nhánh nền: `claude/project-thread-e4l5dt` (M3 tại d8b4e2b). Nhánh M4–M5: `claude/project-thread-yj4ga9`. Chưa merge vào main.
- M0 tài liệu: xong. M1 schema `ai_gen` (commit 2cc03a7): xong, test trên PGlite. M2 resolver + Mock provider (commit a86ad27): xong, test trên PGlite.
- Xong: M3 (SVG procedural), M4 (2.5D), M5 (runtime). Chưa làm: M6 (Gemini), M7 (deploy). Chưa có Supabase project thật. Chưa có khóa Gemini.
- Hiệu chỉnh 17/12/2026: hình AI = hình học dạng đường không màu (D18), Gemini trả JSON `evo.linegeom/1` (D19 đề xuất, chờ duyệt). M3/M4 hiện tại sẽ phải làm lại. Xem ARCHITECTURE mục 8. Nhánh: `claude/project-thread-ipr700`.
- D11 đã chốt (17/12/2026): kiểm trùng theo `playDb`, không chỉ `data/db.json`.

## Sprint chuẩn bị Gemini (17/12/2026)
- Nhánh `claude/project-thread-4fdp5d` (từ main 4144746), chưa merge. Thêm: `lib/classification/` (4 lớp item), `lib/civprog/` (tiến trình + Civilization Index), `lib/news/` (News/Event), `lib/earth/` + trang `/earth`, Gemini provider TẮT (`lib/ai-gen/gemini.ts`, `providerFactory.ts`, `rateLimit.ts`).
- Đọc: `docs/CIVILIZATION_PROGRESSION.md`, `docs/EARTH_FRAMEWORK.md`, `docs/GEMINI_ACTIVATION.md`, D12–D17 trong `AI_GENERATION_DECISIONS.md`.
- Model C là quyết định ĐÃ XÁC NHẬN của anh Tuấn (17/12/2026), 5 điểm trong `docs/CIVILIZATION_PROGRESSION.md` §2. Không thay bằng mô hình khác. Ticker tin tức đã gắn vào màn Merging (`components/news/NewsTicker.tsx`); một engine duy nhất `lib/news/sync.ts`. D12–D17: đối chiếu trong `AI_GENERATION_DECISIONS.md`, các số/phạm vi còn chờ duyệt. Earth: khung xoay/zoom/bay đã có (`lib/earth/view.ts`), manifest rỗng (đợi asset). Không bao giờ sinh ảnh/video cho Earth.

## Nhân vật, tin tức, Trái Đất (24/12/2026, vòng 2)
- Nền: nét line-art không gian, 3D. Không khối, không pixel, không tô mảng (anh Tuấn yêu cầu 24/12/2026).
- Nhân vật: đứng trên mặt đất của cảnh, chân không trượt, mỗi 9 đến 18 giây một trò của MỘT nhân vật, xen giữa là động tác nhỏ (đổi 24/12/2026 vòng 6). Tắt nhân vật = đi vào góc nằm ngủ, không biến mất. Trò mới phải bám vào mặt đất hoặc vật thật (`lib/characters/scenes.ts`; đất đào được: `soil.ts`; bay lơ lửng, hiếm: `float.ts` + `air.ts`, không bao giờ đẩy vật này vào vật kia). Hành vi cũ tắt bằng `LIVELY`, không xóa.
- Tính cách và cách đi (29/12/2026, anh Tuấn yêu cầu): Kip (cua) bình thường, đi bộ và leo tường; Vex (đỏ) vui nhộn, nhiều năng lượng, di chuyển bằng cách nhảy, kể cả từ món này sang món kia; Orra (xanh) mọt sách, luôn lơ lửng. Ở `lib/characters/gait.ts`. Hai con chỉ thỉnh thoảng gặp nhau (2,5 đến 5 phút một lần): `lib/characters/meetings.ts`. Vị trí màn hình chỉ được ghi qua `put()` trong `CharacterStage`; độ cao của Orra là `hover`.
- Graph: khi trình duyệt không cho 3D thì vẽ tay bằng canvas 2D (`components/graph3d/flat.ts`) và tự thử lại 3D (`again.ts`). Không quay lại kiểu báo lỗi rồi dừng.
- Tin tức: 50-60% trở lên là chuyện loài người (kèm Kardashev lúc đó) hoặc con người làm được gì với món vừa chế. Nội dung ở `data/news/*.json`; chỉ ghi sự kiện đã được công nhận, phần đoán ghi rõ "A guess".
- Tab Earth: bảng số liệu bên phải ở `data/earth/story.json`; số cũ là ước tính, có ghi nguồn. Phần còn lại ở `data/earth/world.json`, dựng bằng `python3 tools/earth/build.py` từ các file text trong `tools/earth/` (sửa ở đó, không sửa json).
- Tab Earth (vòng 6): xuống mặt đất `components/kardashev/Descent.tsx` + `ground2d.ts` (vẽ bằng code, không sinh ảnh); trước loài người `paleo.ts`, `oldEarth.ts`; sự kiện thiên nhiên `nature.ts`. Ảnh động vật tải từ Wikimedia Commons lúc chạy (`lib/earth/pictures.ts`), luôn hiện tác giả và giấy phép.
- Con vật 3D (25/12/2026, anh Tuấn duyệt): nơi riêng ở tab Earth, mỗi lúc một con, một câu trả lời. Lời và điểm chú thích ở `lib/life/animals.ts`. Chỉ nhận model có giấy phép CC0, CC BY hoặc tự làm, và đẹp ngang các con đã có; ghi rõ người làm. Không nới CSP để nạp model.
- Tin lịch sử: mỗi lúc một tin, không gom nhiều cột. Từ 30/12/2026 (anh Tuấn yêu cầu) thanh tin CHẠY NGANG, xen chuyện vui; sự kiện trên Trái Đất thì nháy đỏ và chỉ hiện tin đó (`components/news/Alarm.tsx`). Không đùa về thảm họa có người chết.
- Bản đồ nhiệt dân cư (30/12/2026): sửa ở `tools/earth/build_crowd.py`. Số liệu thêm cho 4 thẻ: sửa ở `tools/earth/more.txt`. Không sửa json.
- Graph (30/12/2026): kho đầy đủ hơn 300.000 món; mỗi khung hình chỉ vẽ phần ở gần (`components/graph3d/near.ts`). Đường ghép tối đa 220 món gần nhất và một sợi về đầu.
- Không để chữ ở hai góc dưới màn mở đầu; ở dải Ngân Hà chỉ có ô tìm kiếm (anh Tuấn yêu cầu 30/12/2026).
- Tin lịch sử (25/12/2026): sửa ở `tools/news/chronicle.txt`, `states.txt` rồi chạy `python3 tools/news/build.py`; cây sự sống ở `tools/earth/life.txt` (`build_life.py`); dòng thời gian hành tinh ở `tools/earth/planets.txt` (`build_planets.py`). Không sửa file json. Mỗi mục phải ghi mức chắc chắn: known, debated, forecast, guess; sau 2025 chỉ được forecast hoặc guess.
- Đã bỏ hẳn theo yêu cầu anh Tuấn: thanh Hands (kỹ thuật tay), Toolmaker/narrator. Không thêm lại. Game chạy engine với `hands: false`.
- Con vật đứng cạnh người: ảnh tách được nền thì dùng ảnh, còn lại vẽ dáng ở `components/kardashev/silhouettes.ts` (con vật mới phải có dáng). Con vật và robot tương lai: `tools/earth/future.txt`, luôn ghi là phỏng đoán.
- Thang Kardashev: tất cả món cộng lại = 2 (`ceiling` trong `data/kardashev/config.json`). Tốc độ (27/12/2026): 100 món khoảng 0,02, 1.000 món khoảng 0,10 (`spread`, `keyShare`).
- Dải Ngân Hà (27/12/2026, anh Tuấn duyệt; gộp vào tab Earth 28/12/2026 theo yêu cầu): cuộn ra khỏi hệ Mặt Trời là vào dải Ngân Hà, một thanh 0 đến 3 (`lib/galaxy/bar.ts`), không tách lại thành trang riêng. `components/galaxy`, dữ liệu sao `public/galaxy`. Đúng tỷ lệ thật, mọi sao có khoảng cách đều có tên. Đoạn 2 đến 3 chỉ là một tương lai có thể, không đổi điểm của người chơi. Không nới CSP, không dùng iframe.
- Tin nhỏ (27/12/2026): sự kiện thật ở `tools/news/minor.txt`; chuyện đời thường do mình đặt ở `tools/news/make_daily.py`, luôn ghi "A guess".
- Gợi ý, lời hướng dẫn: tự đóng sau 3 giây, chuột phải đóng ngay. Thanh trên: giữ chuột 0,5 giây mới mở (đổi 25/12/2026).

- Yêu cầu của anh Tuấn 31/12/2026: KHÔNG đặt câu hướng dẫn ngắn lên màn hình (kiểu "Scroll to travel through time. Click a card to open it."); hướng dẫn chỉ nằm trong Help. Đường hầm mở đầu chạy từ 2026 VỀ khởi đầu. Timeline không có nút Walk. Tab Earth: mỗi lúc chỉ mở một nhóm số liệu, tối đa 5 số. Archive: bộ lọc thu gọn, mỗi lúc mở một danh sách. Tin chạy một tốc độ (`PACE`), không bao giờ nhanh hơn.
- Yêu cầu của anh Tuấn 31/12/2026 (vòng 3): KHÔNG hiện nhãn "a joke", "a guess", "a prediction" ở tin, số liệu Earth hay khi xem món. Dữ liệu vẫn ghi mức chắc chắn; `plain()` trong `lib/words/plain.ts` bỏ nhãn lúc hiện. Trang `/notice` nói một lần cho cả game: thêm loại nội dung mới thì kiểm tra trang đó còn đúng không. Dòng này thay mọi dòng cũ bảo ghi "A guess" trên màn hình.
- Món ẩn (hidden) đã mở hết (`inTheOpen` trong `lib/expansion/assemble.ts`). Không thêm lại.
- Timeline: mỗi nấc cuộn đi đúng một bảng và dừng ở chỗ đọc được. Không đổi lại kiểu cuộn trôi tự do.
- Tab Earth, mục Explore: "The smallest and the largest" (`components/scale`), "Homes in space" (`components/kardashev/homes`), "Why is it so quiet" (`quietsky`). Hình Hà Nội, Việt Nam chỉ để so kích thước; không gọi là bản đồ. Hình Việt Nam phải luôn có Hoàng Sa và Trường Sa (anh Tuấn yêu cầu 31/12/2026; `tools/scale/vietnam.mjs`).
- Yêu cầu của anh Tuấn 01/01/2027: KHÔNG dùng cảnh vẽ chung làm một nơi có thật (\"Jakarta does not look like that\"). Nơi chốn thì đứng trên địa cầu; ảnh thật ở `tools/earth/cities.txt` và `habitats.txt` (đã xem tận mắt từng ảnh, ghi tác giả và giấy phép). Chỉ vẽ khi có kích thước để so (con vật, người, vật đo được: `draws` trong `components/kardashev/visit.ts`). Nút trên tab Earth phải nhìn ra là nút (viền, khối, đổi khi rê và bấm).
- Không vẽ lại "sea cities" và "solar fields" trong `earthShader.ts` (chính là các vòng tròn đồng tâm và ô vuông anh Tuấn báo lỗi).
- Vòng 4 (31/12/2026, anh Tuấn yêu cầu): Scale 883 món, tải ngầm ngay từ đầu (`components/scale/files.ts`); người phải là thân thật ở mọi nơi (`components/people`), không vẽ que. "Who eats whom" nay tên là "Food chain", chia theo vùng khí hậu; mỗi sinh vật có thẻ và mô hình mở được. Bấm bộ phận nào của con vật cũng phải ra ô thông tin. Mục Languages. "Why is it so quiet" diễn thẳng trên dải Ngân Hà 3D (`quietsky/plays.ts`). Cách dựng dữ liệu: README mục Architecture.
- Yêu cầu của anh Tuấn 31/12/2026 (tối): mỗi trang chỉ hiện một thứ chính, phần còn lại ẩn sau một nút (`components/kardashev/Fold.tsx`) đến khi người chơi bấm. Không có menu phụ trên các trang Life on Earth, không icon trong menu Explore. Trang hành tinh chỉ hiện sự kiện của điểm đang chọn. So sánh thì chọn từng món đặt cạnh nhau, không bày hết.
- Yêu cầu của anh Tuấn 31/12/2026 (21:27): menu Explore chỉ có tên, không chữ mờ; chỗ khó hiểu tự giới thiệu MỘT lần (`components/kardashev/Once.tsx`), không hiện lại. Thanh trên chỉ có một nút Settings cho các nút nhỏ (`components/SettingsMenu.tsx`), không thêm nút nhỏ mới. Thanh thời gian có "Your world" và "2027" riêng. Bản đồ nhiệt: từ khi người sống khắp nơi thì không còn màu xám. Người trong cảnh vẽ phải vẽ cùng kiểu với cảnh (`tools/people/flat.py`), không dùng ảnh chụp 3D. Tin nóng: sửa ở `tools/news/breaking.txt`, không đùa về thảm họa có người chết.
- Tin vui: sửa ở `tools/news/funny.txt` rồi chạy `python3 tools/news/build_funny.py`; phải trải khắp mọi thời, không trùng, không đùa chuyện có người chết.
- Nguồn CC BY (BodyParts3D, Glottolog, ASJP) phải được ghi ở `/method`; thêm nguồn mới thì ghi thêm vào đó.
- Hạng "Top x%" ở trò khởi động (Online) tính từ `supabase/online/0003_pace.sql`; không có trả lời của server thì hiện dấu gạch, không bịa số.
- Online (31/12/2026, anh Tuấn yêu cầu; 2 người hoặc từ 3 người): món đích ngẫu nhiên trong mọi món cần từ 3 lần ghép; số lần ghép còn lại nằm giữa mép trên; luật, độ dài trận, điểm, kho 20 món, gợi ý ở README mục "Tab Online". Thêm hoặc đổi nhiều cách ghép thì tính lại bảng theo `tools/online/paths/README.md`. Tab vẫn chỉ hiện với `?online=1`.
- Giao diện: phải xem ảnh cỡ thật trước khi báo xong.

## Lệnh kiểm tra
- `npm ci` (cài dependencies)
- `npx tsc --noEmit`
- `npx eslint .`
- `npx jest` (cấu hình mặc định, không chạy file `*.db.test.ts`)
- `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/ai-gen` (test DB của ai-gen, PGlite)
- Lưu ý: `lib/server/creative/**/*.db.test.ts` đang lỗi (113 test) vì thiếu thư mục `db/migrations/`. Lỗi có sẵn trong repo, không phải do ai-gen.

## Không được tự ý thay đổi
- Dữ liệu gốc: `data/db.json` (2.998 nút), `data/art.json`, `data/nodes/`, `data/expansion/`. Không xóa, không đổi id, không đổi recipe.
- Description của item cũ: không xóa, không sửa. Item mới: được có description (D3, đổi 22/12/2026); ghi nguồn cho từng description.
- Gameplay Merging, UI Merging và các test hiện có. Không đổi hành vi. Các chế độ khác đã chuyển sang other9modes (anh Tuấn duyệt 17/12/2026).
- Hệ thống `creative` (`lib/server/creative/`, `app/api/creative/`): phần mode-packets đã chuyển sang other9modes (anh Tuấn duyệt); phần còn lại (item, asset, onboard) giữ, tích hợp thêm phải đề xuất riêng (D9).
- Không merge vào main khi chưa được anh Tuấn cho phép. Không xóa hệ thống đang chạy. Quyết định kiến trúc lớn: hỏi anh trước (D7).
- Service-role key và mọi khóa API: chỉ ở server, không đưa vào frontend, không ghi vào repo.

## Quy tắc làm việc (từ anh Tuấn)
- Trả lời tiếng Việt có dấu. Giữ tiếng Anh cho code và thuật ngữ kỹ thuật.
- Phân biệt [Sự thật] (đã kiểm chứng bằng lệnh hoặc đọc code), [Giả định], [Ước tính], [Đề xuất], [Chưa kiểm tra].
- Không nói "đã test" khi chưa chạy test. Ghi rõ lệnh và kết quả.
- Không sửa file gốc khi chưa được phép. Hỏi trước khi sửa file hiện có ngoài phạm vi đã duyệt.
- Không tạo tài liệu trùng lặp. Cập nhật file đã có.
