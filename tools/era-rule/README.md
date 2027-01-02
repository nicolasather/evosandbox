# Luật không nhảy cóc thời đại (`lib/era-rule`)

Cách ghép chỉ được dùng nguyên liệu gần thời với món tạo ra. Luật nằm ở `lib/era-rule/index.ts` và áp lên
toàn bộ database khi game nạp, nên cách ghép từ bất kỳ file nào cũng phải theo. Dữ liệu gốc không bị sửa.

| Năm của món tạo ra (âm = TCN) | Nguyên liệu cũ hơn tối đa |
|---|---|
| trước 500.000 TCN | mọi thứ từ thời tiền sử |
| đến 10.000 TCN | 500.000 năm |
| đến 3.000 TCN | 10.000 năm |
| đến 1 TCN | 3.000 năm |
| 1 đến 499 | 1.000 năm |
| 500 đến 1499 | 700 năm |
| 1500 đến 1799 | 300 năm |
| 1800 đến 1899 | 100 năm |
| 1900 đến 1949 | 60 năm |
| 1950 đến 2100 | 40 năm |
| 2101 đến 2500 | 150 năm |
| sau 2500 | 400 năm |

4 món khởi đầu (stone, wood, bone, fiber) không có niên đại: dùng được cho món trước 10.000 TCN.

## File
- `data/era/recipes.json`: cách ghép thay thế (`add`) và cách cũ buộc phải giữ (`keep`).
- `data/era/dates.json`: năm ước tính cho món mang năm giữ chỗ (`years`), giai đoạn chơi của món bị xếp lệch (`eras`), và 52 món đồ đá được trả về đúng thời đại sau khi đã ghép xong (`back`; `eras` vẫn giữ tên chúng để cách ghép và đường ngắn nhất của Online không đổi).
- Tắt luật: đặt `NEXT_PUBLIC_ERA_RULE=off` rồi build lại.

## Soạn lại cách ghép (sau khi thêm món mới)
Chạy ở thư mục gốc của repo, cần Node 22.18+ và Python 3:

```
node --import ./tools/era-rule/reg.mjs tools/era-rule/dump.mjs
PYTHONHASHSEED=0 python3 tools/era-rule/build.py
PYTHONHASHSEED=0 python3 tools/era-rule/export.py
npx jest lib/era-rule
```

`syn.txt` là bảng từ cùng nghĩa (ví dụ wood = timber, plank), sửa được để cách ghép hợp lý hơn.
`build.py` soạn lại toàn bộ cách thay thế từ đầu, không chỉ cho món mới.

## Lỗi thường gặp
- `ERR_UNKNOWN_FILE_EXTENSION ".ts"`: Node cũ hơn 22.18. Cách sửa: nâng Node.
- `FileNotFoundError: work/play.json`: chưa chạy bước `dump.mjs`.
