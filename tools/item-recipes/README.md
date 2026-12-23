# Bù công thức: mỗi item ≥ 4 cách ghép

[Giả định] Công thức ghép theo nghĩa của tên + mô tả, không phải dữ kiện lịch sử.

1. `keywords.txt`: từ khóa viết tay theo item; mọi cặp trong danh sách là ứng viên, hết cặp thì ghép 3.
2. Chưa đủ 4 → thuật toán chọn hai item mà nghĩa cộng lại gần item đích nhất (vector từ wink-embeddings-sg-100d, giấy phép MIT).
3. Luật: một bộ nguyên liệu chỉ ra một item; không tự ghép chính mình; không vòng lặp (nguyên liệu phải tới được mà không cần item đích); item gốc chỉ dùng item gốc và không nông hơn trước; đồ chưa có chỉ làm nguyên liệu cho đồ chưa có. Từ khóa viết tay được lệch niên đại, vì nhiều niên đại là ước tính.
4. Bốn nguyên liệu gốc (Stone, Wood, Bone, Fibre) có sẵn từ đầu nên không có công thức.

Ra: `data/crew/routes.fill.json` (item gốc) và `data/expansion/routes.fill.json`. Công thức cũ giữ nguyên.

```
NEXT_PUBLIC_EXPANSION_3255=on npx tsx --tsconfig tsconfig.json tools/item-recipes/dump.ts items.json
node --max-old-space-size=6000 tools/item-recipes/vectors.mjs <node_modules có wink-embeddings-sg-100d> items.json vec.json
python3 tools/item-recipes/gen.py items.json vec.json --write        # cần numpy, numba
```
Công thức nào nghe lạ: thêm dòng `Tên: A, B, C, D` vào `keywords.txt` rồi chạy lại.
