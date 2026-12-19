# Civilization progression, Index, News and item classes

Pre-Gemini sprint, 17/12/2026 (Gemini đã gỡ khỏi code ngày 19/12/2026). Everything here is **read-only on the game**: no recipe, save, engine rule or screen of the existing game was changed. Code: `lib/classification/`, `lib/civprog/`, `lib/news/`. Tests: `npx jest lib/classification lib/civprog lib/news components/earth`.

## 1. Item classes
| Class | Meaning | Who gets it |
|---|---|---|
| `real_world` | exists or existed in human history | default for static items |
| `future` | plausible technology that does not exist yet (dated after 2026, or tag `future`) | none in the static data today |
| `speculative` | fiction, never built, unproven | static: items of type "unbuilt computing design"; AI items by default |
| `non_civilization` | nature nobody made: primitives, category `biology` | static: raw materials and animal parts |

- Rules: `lib/classification/index.ts` (`classifyNode`). Owner overrides win: `data/classification/overrides.json` (id → class). Empty today.
- Static result (playDb, 3.192 items incl. worked states) [Sự thật, đo bằng test]: real_world 3.094, future 0, speculative 1, non_civilization 97.
- AI items: the provider may return `itemClass`; missing means `speculative` (D12). An invalid class is rejected (`invalid_output`), nothing stored. Stored in `ai_gen.items.item_class` (migration `20261217000001_ai_item_class.sql`, additive, default `speculative`). Carried in the API payload, the browser mirror and the Earth page.
- Effect: only `real_world` items move the historical era. `future` and `speculative` items are collectable and shown as "frontier", never scored. `non_civilization` items are excluded from the Index.

## 2. Civilization progression, "Model C"  [Sự thật: anh Tuấn đã xác nhận 17/12/2026]
Model C là quyết định chính thức của chủ dự án, không còn là giả định. Năm điểm:
1. Khám phá item đóng góp vào Civilization Index.
2. Bước tiến lớn cần công nghệ tiên quyết và chuỗi hợp lý.
3. Không lên cấp chỉ nhờ gom nhiều item tùy ý.
4. Công nghệ then chốt có trọng số và ảnh hưởng lớn hơn item thường.
5. Sự kiện tương lai phụ thuộc công nghệ đã thật sự mở khóa, không chỉ dựa vào Index.

Cài đặt (`lib/civprog/`), mỗi điểm có test riêng trong `lib/civprog/__tests__/civprog.test.ts`:
- **Tiên quyết** (`graph.ts`): một item cần BẤT KỲ một công thức, công thức cần ĐỦ nguyên liệu (lấy từ `playDb`, không bịa). Trạng thái: `unlocked`, `researchable`, `near`, `locked`.
- **Hợp lệ** (`validUnlocked`): item đang giữ chỉ tính khi có công thức mà mọi nguyên liệu công nghệ cũng hợp lệ (fixpoint). Item giữ mà thiếu chuỗi vào `heldWithoutChain`, không được tính điểm hay mở era (điểm 2, 3).
- **Công nghệ then chốt** = 111 "major" trong `data/majors.json`: 83 tier A bắt buộc (trọng số 10), 16 tier A tùy chọn (6), 12 tier B (4); item thường = 1 (`MAJOR_WEIGHT`, điểm 4).
- **Era mở tuần tự** (`modelC.ts`): era i chỉ mở khi era i-1 đã mở VÀ độ phủ có trọng số của công nghệ then chốt hợp lệ ở era i-1 đạt `OPEN_THRESHOLD` = 0,6 [Giả định, chỉnh được]. Không có lối tắt bằng cách giữ item của era sau. Game hiện tại vẫn dùng cổng era cũ: Model C chưa nối vào engine, chỉ tính chỉ số và tin tức.
- **Sự kiện thế giới** (`data/news/templates.json`, trường `requires`): chỉ xảy ra khi mọi id trong `requires` hợp lệ (điểm 5).
- API: `progressionState`, `techView`, `researchable`, `prerequisiteChain`, `validUnlocked`, `staticProgressionData()`.

## 3. Civilization Index (0–100)
`civilizationIndex(data, unlocked, extra?)`; era đạt được tự tính bên trong. Trọng số `INDEX_WEIGHTS` [Giả định, chỉnh được]:
| Phần | Trọng số | Ý nghĩa |
|---|---|---|
| progress | 40% | tiến độ có trọng số của item hợp lệ: `KEY_SHARE` 0,7 từ công nghệ then chốt, 0,3 từ item thường (phần era = A·(0,7+0,3·O)) |
| depth | 20% | độ sâu chuỗi, chỉ tính công nghệ then chốt |
| era | 20% | era đã mở tuần tự / era cuối |
| balance | 20% | khu vực yếu nhất ÷ mạnh nhất trên 6 khu vực |
Item future, speculative, AI chỉ vào `byClass`/`frontier`, không đổi điểm. Test: giữ hàng trăm item thường của era đầu không mở được era mới; mở hết thì trên 85 và không quá 100.

## 4. World News / Event engine (MỘT engine duy nhất)
- `diffNews` (thuần, xác định, mẫu câu `data/news/templates.json`): era mở/hoàn thành, khám phá theo lớp, mốc công nghệ then chốt (`milestone`, kèm `detail` lấy từ trường `fact` của `data/majors.json`), item frontier đầu tiên, item AI, mốc Index mỗi 10 điểm, sự kiện thế giới (`requires`).
- `syncNews` (`lib/news/sync.ts`) là nơi DUY NHẤT ghi tin: khóa lưu `evo.news.v1` (feed, tối đa 200, khử trùng) và `evo.news.seen.v1`. Lần đầu vào không có tin; giữ ít item hơn lần trước nghĩa là chơi lại, feed bị xóa.
- **Ticker trong game** (`components/news/NewsTicker.tsx`, gắn vào `components/Sandbox.tsx` bằng một dòng): thanh 30px ở đáy, xoay 5 tiêu đề mới nhất mỗi 7 giây, tạm dừng khi hover/focus, có liên kết "History →" tới `/earth`, tôn trọng reduced motion. Hiện CHỈ có ở màn Merging; chưa có ở thế giới Civilization và các chế độ khác [chưa làm, chờ anh duyệt phạm vi].
- `/earth` dùng cùng engine (`useCivilization` gọi `syncNews`) để hiện lịch sử và vị trí, không thay ticker.
- Không có hiệu ứng gameplay, không gọi model; `source` luôn là `template`.
