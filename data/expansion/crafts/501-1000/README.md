# Crafts item 501–1000 (nhánh claude/project-thread-craft-501-1000)

| Lô | Item | Công thức | Trạng thái |
|---|---|---|---|
| 1 (501–550) | 50 | 109 | 2D xem bằng mắt; 2.5D đã render (Plate3D); validateArtMarkup đạt (19/12/2026) |
| 2 (551–600) | 50 | 106 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Vài hình 2D yếu: Bratwurst, Tagine, Kebab, Pierogi, Croque monsieur, Shower, Faucet |
| 3 (601–650) | 50 | 107 | 13 hình món dạng tô đã vẽ lại; 2.5D đã render; validateArtMarkup đạt. Đã vẽ lại Pad thai (sợi mì và đũa), Tempura (tôm trên đĩa), Wonton (sủi cảo trong tô). Đã vẽ lại Bulgogi, Arepa, Guacamole, Fufu, Éclair (đã xem 2.5D; đơn giản nhưng nhận ra được) |
| 4 (651–700) | 50 | 105 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Đã vẽ lại Chili con carne (đậu và ớt trong tô, có hơi bốc); Đã vẽ lại Clam chowder (vỏ nghêu trong tô, còn đơn giản) và Caesar salad (lá rau trong tô) |
| 5 (701–750) | 50 | 102 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Đã vẽ lại 8 thú bốn chân (thân nhỏ, đầu riêng). Đã xem: Cow, Donkey, Wolf, Cat, Dog, Deer phân biệt được. Đã vẽ lại Goat (sừng, râu) và Tiger (sọc). Gorilla: CHƯA đạt sau vòng 8 (vòng 7 và 8: tay dày bằng nhiều nét song song, ngực rộng, mặt thấp; xem 2.5D vẫn giống con thú thân lớn, chưa giống khỉ đột). Anh Tuấn chọn GIỮ item (20/12/2026); hình vẫn CHƯA đạt, không tiếp tục vẽ lại. Oxen team: vòng 5 có hai con rõ ràng, ách không che đầu; đạt một phần (dáng còn hộp); Bullet, Silkworm |
| 6 (751–800) | 50 | 101 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Yếu: 20 hình người dùng chung dáng, chỉ khác đạo cụ |
| 7 (801–850) | 50 | 101 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Đã vẽ lại Napoleon (mũ hai cạnh, áo quân phục), Caesar (vòng nguyệt quế dạng tia, áo toga; còn giống hào quang hơn vòng lá), Genghis (mũ tròn, râu, bím tóc). Đã vẽ lại Washington (mũ tam giác) và Lincoln (mũ cao); đã xem 2.5D, đạt tương đối. Còn yếu: Dam/Canal/Harbor gần nhau |
| 8 (851–900) | 50 | 105 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Helicopter pad, Crane, Bulldozer còn đơn giản. Đã vẽ lại Bioprinter và Lab-grown organ (thuộc lô 8, không phải lô 9). Đã bỏ một công thức không phù hợp |
| 9 (901–950) | 50 | 102 | 2D xem bằng mắt; 2.5D đã render; validateArtMarkup đạt. Đã vẽ lại Brain upload (não hai bán cầu, có cuống; đã xem 2.5D). Đã vẽ lại robot chef (mũ toque), farmer (nón lá và cuốc), nurse (mũ y tá và chữ thập), teacher (mũ tốt nghiệp và sách); đã xem 2.5D, nhận ra được. Còn yếu: Werewolf, Vampire là ước lượng |
| 10 (951–1000) | 50 | 104 | 2D và 2.5D đã render, xem bằng mắt; validateArtMarkup đạt. Yếu: Electric bus / Hybrid bus và Electric truck / Hydrogen truck gần giống nhau; Electric aircraft; Steel mill chỉ có 3 công thức; Bulk carrier, Tugboat, Shipyard công thức còn yếu về logic |

Cập nhật 19/12/2026: 500/500 item có ≥2 công thức khác nhau (1.042 dòng); 0 cặp nguyên liệu dùng chung giữa các item; 0 cặp lặp trong cùng item. Lô 7, 8, 9, 3–6 đã render 2.5D; đã xem bằng mắt: lô 1–2, 3–10 (một phần), đã vẽ lại Napoleon, Caesar, Genghis (lô 7), Brain upload (lô 9), Bioprinter và Lab-grown organ (lô 8); validateArtMarkup đạt các hình này qua tsx. Chưa xem lại 2.5D sau khi sửa. Công thức lô 10 chưa kiểm trong game.
Nguyên liệu không có trong sheet (Wood, Fire, Glass, Plastic, Stone, Rice, Chicken...) cần đối chiếu playDb. Mọi công thức là [Giả định].
Các file: `lot_0N_items_*.csv` (công thức), `lot_0N_svg.ts` (markup nét không màu, 100×100, data-z), `lot_0N_preview_*.png`, `lot_0N_preview_2_5d.png`.
