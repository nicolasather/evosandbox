# Hình vẽ tay cho nhóm craft (đợt 20/12)

1.944 vật phẩm trong `data/expansion/craft_art.json` được vẽ lại từ thân hình riêng cho từng món. 242 món còn lại giữ nguyên.

| File | Việc |
|---|---|
| `dsl_craft.py`, `food.py`, `parts.py`, `symbols.py`, `people.py` | Bộ nét vẽ dùng chung |
| `lib_*.py` | Mỗi hàm là một vật phẩm, tên hàm đăng ký đúng tên trong game |
| `build_craft.py` | Gom mọi `lib_*.py` thành `craft_bodies.json` |
| `craft_depth.ts` | Thêm chiều sâu: nét dày mỏng, cạnh tối, vân chất liệu, che nét khuất |
| `apply_craft.ts` | Ghi hình vào `craft_art.json`, cất hình cũ vào `old_craft_art.json` |
| `targets_craft.json` | 1.944 id được vẽ lại |

## Sửa một hình

1. Sửa hàm của món đó trong `lib_*.py`.
2. `python3 tools/art-system/craft/build_craft.py`
3. `npx tsx tools/art-system/craft/apply_craft.ts --write`

## Trả lại hình cũ

`npx tsx tools/art-system/craft/apply_craft.ts --restore`

Nhật ký ghi ở `nhat-ky.txt`. Giới hạn: hình chỉ dùng nét một màu; mỗi hình tối đa 20.000 ký tự.
