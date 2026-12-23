# Lời giới thiệu của item

Sinh `data/expansion/item_text.json`: `{id: {k: 'desc' | 'pred', a: dòng 1, b: dòng 2}}`. `lib/expansion/index.ts` phủ lời này lên item khi bật expansion; không sửa file dữ liệu gốc.

- `desc`: vật đã có → nó là gì. `pred`: vật chưa có → dòng 2 bắt đầu bằng `Prediction: `.
- Nguồn [Giả định]: viết tay (Claude) và định nghĩa WordNet 3.1; chưa đối chiếu tài liệu chính thức.

| File | Việc |
|---|---|
| `names.txt` | `Tên\|lời[\|dự đoán]` viết riêng cho từng item |
| `overrides.txt` | sửa các nghĩa từ điển bị sai |
| `nouns.txt`, `prefixes.txt` | ghép lời cho nhóm batch 5398 (tính từ + danh từ) |
| `heads.txt` | lời cho item gốc đang dùng câu mẫu |

Chạy: `python3 build.py <thư mục dict của npm wordnet-db>` rồi `python3 base.py <items.json>` (`items.json` do `tools/item-recipes/dump.ts` ghi).
Sửa một lời: thêm dòng `Tên|lời` vào `overrides.txt`, chạy lại hai lệnh trên.
