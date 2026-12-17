# Universal Merge Engine

Cài đặt của `EVOSANDBOX_UNIVERSAL_MERGE_ENGINE_SPEC_V2` (17/12/2026). Engine quyết định **A + B ra khái niệm nào**. Nó không tạo ảnh, màu, 2.5D hay mô tả: việc đó vẫn là Item Generation (`lib/ai-gen`).

## Bật / tắt
- Mặc định **TẮT**: hành vi cũ giữ nguyên (provider đặt tên và tạo item).
- Bật: `AI_GEN_MERGE_ENGINE=true` cùng `AI_GEN_ENABLED=true` và `AI_GEN_PROVIDER=mock`.
- Với `AI_GEN_PROVIDER=gemini` mà bật engine: **từ chối khởi động** (route trả 503, thông báo tiếng Việt kèm cách sửa), vì mới chỉ có `MockMergeProvider` (đặt tên giả lập). Cần viết và kiểm một merge reasoning provider thật trước.
- Migration: `supabase/migrations/20261217000002_ai_merge_decisions.sql` (chỉ thêm bảng `ai_gen.merge_decisions`).

## Luồng (spec §15)
`resolver` → (static, cache, recipe đã lưu, negative cache) → `runMerge`: planner lens (pass 1, expansion pass 2) → provider sinh candidate → schema → dedupe → hard gate xác định → verifier mù (không nhận bridge của generator) → gate của verifier → điểm → chọn canonical → khớp item có sẵn → `existing_item | new_concept | no_valid_merge | unavailable`. Resolver lưu recipe (PK = một kết quả cho một cặp), quyết định và trace.

## File
| File | Spec |
|---|---|
| `types.ts`, `schema.ts` | §3, §8, §17, §20.3 |
| `profile.ts` | §3 (profile chung static/AI/user) |
| `keys.ts` | §4 (pair key có scope + revision, không dùng tên) |
| `lens.ts` | §6 (17 lens, 3 sweep, planner, expansion) |
| `gates.ts` | §7, §9 (bridge, hop ≤ 2, bilateral, unity, authority) |
| `score.ts` | §11 (công thức, ngưỡng 80/70 chỉ là khởi điểm) |
| `select.ts` | §12, §16.1 (dedupe, chọn xác định) |
| `match.ts` | §13 (chỉ lớp 1: tên chuẩn hoá và alias đã xác nhận) |
| `engine.ts`, `provider.ts`, `mock.ts`, `factory.ts` | §10, §15, §20 |

## Chưa làm (nói thẳng)
- Chưa có merge reasoning provider thật (Gemini chưa được viết hay kiểm). Mọi test dùng `ScriptedProvider` (đáp án viết tay): kiểm **engine**, không kiểm **chất lượng suy luận của model**.
- Chưa có benchmark 200–500 cặp có nhãn (§19); ngưỡng 80/70 chưa hiệu chỉnh.
- Dedupe chỉ ở mức tên (thứ tự từ, từ đệm). Không biết "Moonlit" = "Moonlight". Khớp lớp 2 và 3 (từ đồng nghĩa, tương đương định nghĩa) chưa làm: trường hợp mơ hồ được giữ là concept mới.
- Concept trùng **item static** → trả `not_found` (đã lưu trace). Mở khóa item static bằng recipe do engine tìm ra cần sửa `Engine.addRuntimeItem` (đang bị chặn `id_taken`).
- Scope riêng tư: key có `scopeId`, nhưng item chưa có owner, nên mọi thứ là `global`.
- Không lưu mọi thay đổi của quyết định: một negative cache hết hạn bị thay bằng quyết định mới (cùng engine version).
