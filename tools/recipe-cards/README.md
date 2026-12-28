# Thẻ công thức (lib/recipe-cards)

Món có thẻ chỉ được ghép bằng các cách ghi trên thẻ. Mỗi cách phải có lý do ngoài đời.

- `data/recipe-cards/cards.txt`: thẻ, viết tay. Một dòng: `Món = A + B : lý do ; C + D : lý do`.
- `data/recipe-cards/everlasting.txt`: thứ cũ vẫn còn dùng. `Tên ..1900` nghĩa là hết dùng từ khoảng năm 1900. Thêm món cũ được phép dùng thì thêm tên ở đây.
- `tools/recipe-cards/rule.py`: luật đồ cũ có chừng mực. `build.py` và công thức dùng chung; `lib/recipe-cards/index.ts` giữ cùng luật cho game.

## Luật đồ cũ có chừng mực (27/12/2026)

1. Thứ rất cũ được dùng cho món đời sau nếu còn dùng ở thời đó.
2. Mỗi cách phải có ít nhất một thứ đúng thời của món: lửa + đồ hiện đại được, lửa + búa ra món hiện đại thì không.
3. Một thứ cũ góp mặt trong tối đa 2 cách của cùng một món.

Luật 2 và 3 tính từ 3.000 TCN. Đồ tự nhiên không tính tuổi. Chỉ áp dụng cho món có thẻ và món do công thức tạo; cách ghép cũ khác vẫn theo luật thời gian cũ.
- `data/recipe-cards/cards.json`: bản đã kiểm, game đọc file này. Không sửa tay.

Chạy ở thư mục gốc (Node 22.18+, Python 3):

```
NEXT_PUBLIC_ERA_RULE=on NEXT_PUBLIC_RECIPE_CARDS=off node --max-old-space-size=6000 --import ./tools/era-rule/reg.mjs tools/era-rule/dump.mjs
python3 tools/recipe-cards/build.py tools/era-rule/work/play.json
NEXT_PUBLIC_ERA_RULE=on node --max-old-space-size=6000 --import ./tools/era-rule/reg.mjs tools/recipe-cards/sim.mjs   # chơi thử bằng engine
NEXT_PUBLIC_EXPANSION_3255=on npx jest lib/recipe-cards
```

| Mã lỗi | Nghĩa | Cách sửa |
|---|---|---|
| CARD-01, 02 | Không có món hoặc nguyên liệu đó | Sửa tên, hoặc thêm món |
| CARD-03 | Thiếu lý do | Viết lý do; không có lý do thì bỏ cách đó |
| CARD-04 | Món tự ghép ra chính nó | Đổi nguyên liệu |
| CARD-05 | Dưới 4 cách | Thêm cách, hoặc thêm nguyên liệu vào game |
| CARD-06 | Một cặp ra hai món | Đổi một bên |
| CARD-07 | Lấy mất cách của món khác, món đó còn dưới 4 | Đổi cặp, hoặc viết thẻ cho món kia |
| CARD-08 | Nguyên liệu người chơi không lấy được | Dùng thứ khác |
| CARD-09 | Nguyên liệu quá cũ, không có trong `everlasting.txt` hoặc đã hết dùng | Dùng thứ khác, hoặc thêm vào danh sách nếu thật sự còn dùng |
| CARD-10 | Cả cách không có thứ nào đúng thời của món | Đổi một bên sang đồ cùng thời |
| CARD-11 | Một thứ cũ lặp trong quá 2 cách của món | Đổi bớt |

Tắt để so sánh hoặc quay về cách cũ: `NEXT_PUBLIC_RECIPE_CARDS=off` rồi build lại.

## Lượt 28/12/2026: thêm nguyên liệu (`formula/v2`)

- `names.txt`, `d.txt`: tên, năm, mô tả của nguyên liệu đề xuất. `excl.json`: nguyên liệu bị loại vì chỉ có cách ghép gượng.
- `t.txt`: thẻ loại cho nguyên liệu mới (`loại = nguồn | vật đi kèm`).
- `run8.py`: công thức. Ngoài luật cũ còn: chỉ nhận đúng từ (không lấy cừu thay bò), và phần riêng trong tên phải gần nghĩa với món làm ra (Holy Water không phải nước thường).
- Khi bỏ một món tên vô nghĩa, công thức tìm món cùng dòng thay chỗ. Không có món thay, hoặc bỏ đi làm món khác bị kẹt, thì giữ lại.
- Chạy với `PYTHONHASHSEED=1`. Đường dẫn trong script đang trỏ vào thư mục làm việc của Claude, phải sửa trước khi chạy ở máy khác.
