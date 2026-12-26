# Nguồn của từ đứng đầu tên món (lib/source-rule)

Món đặt tên theo công thức "<từ> <thứ>" (ví dụ "Clipper roast") được ghép từ: một món cùng loại ra trước + món thật sự là nguồn của từ đó (ví dụ "Clipper ship").

- `sources.json`: mỗi dòng là một từ và tên các món nguồn đang có trong game.
- Từ chưa có dòng: chưa có món nguồn, giữ cách ghép cũ. Muốn sửa: thêm món nguồn vào game rồi thêm tên vào đây.
- Món nguồn phải đúng thời (lib/era-rule): nguồn quá xa về năm thì không được dùng.
- Tắt luật để so sánh: `NEXT_PUBLIC_SOURCE_RULE=off`.
