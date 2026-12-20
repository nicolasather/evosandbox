# Lô 8: item 351–400 (Item Catalogue, dòng dữ liệu 351–400): khoáng sản, kim loại, hóa chất công nghiệp, cây ăn quả.
import sys, math, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
for d in ('lo1', 'lo2', 'lo3', 'lo4', 'lo5', 'lo6', 'lo7'): sys.path.insert(0, HERE + '/../' + d)
import game
from batch04 import f, pts, spikes, spiral, slug
from batch05 import ell
from batch06 import mug, steam, glass, bottle, bowl, cubes
from batch07 import jar, cyl, atom

def ingot(x=18, y=52, w=48, h=22, d=14, rv=()):
    g = [f'G {x},{y} {x+w},{y} {x+w},{y+h} {x},{y+h} ~1.8', f'G {x},{y} {x+d},{y-d+4} {x+w+d},{y-d+4} {x+w},{y} ~1.5', f'G {x+w},{y} {x+w+d},{y-d+4} {x+w+d},{y+h-d+4} {x+w},{y+h} ~1.5']
    return g
def rock(pts_, extra=()):
    return [f'G {pts(pts_)} ~1.8'] + list(extra)
ROCK = [(16, 64), (22, 40), (44, 24), (68, 30), (84, 52), (78, 74), (50, 82), (28, 78)]
def fruit_leaf(x=50, y=22): return [f'L {x},{y} {x},{y-10} ~1.5', f'Q {x},{y-8} {x+10},{y-16} {x+18},{y-8} ~1.4', f'Q {x+18},{y-8} {x+8},{y-2} {x},{y-8} ~1.2']

SPEC = [
 ("Potash", "đời thật", [("Ash Nodule", "Water", "Ngâm lọc tro gỗ."), ("Ash Nodule", "Rain", "Nước mưa lọc tro thành bồ tạt.")],
  [(0, ["G 24,50 76,50 70,84 30,84 ~1.8", "L 20,50 80,50 ~1.8"]), (3, ["Q 30,50 50,38 70,50 ~1.4"]), (8, ["G 40,28 48,24 52,32 44,36 ~1.2", "G 54,30 62,28 64,36 56,38 ~1.2", "L 36,66 64,66 ~1 @0.5"])]),
 ("Potassium", "đời thật", [("Potash", "Electricity", "Điện phân bồ tạt."), ("Potash", "Battery Cell", "Điện phân bồ tạt bằng pin.")],
  ingot(20, 54, 44, 20, 14) and [(0, ingot(20, 54, 44, 20, 14)), (3, ["L 26,64 58,64 ~1 @0.5"]), (8, ["P 40,12 34,26 44,26 36,40 ~1.5", "P 62,16 58,26 66,26 60,34 ~1.2", "C 76,70 3 ~1.1"])]),
 ("Calcium", "đời thật", [("Lime", "Electricity", "Điện phân vôi."), ("Lime", "Battery Cell", "Điện phân vôi bằng pin.")],
  [(0, ingot(16, 56, 40, 20, 14) + ingot(46, 46, 36, 16, 12)), (3, ["L 22,66 52,66 ~1 @0.5"]), (8, ["P 70,14 64,26 74,26 66,38 ~1.5", "D 24,34 1.5"])]),
 ("Magnesium", "đời thật", [("Ocean", "Electrolysis", "Điện phân nước biển lấy magiê."), ("Ocean", "Battery Cell", "Pin điện phân nước biển.")],
  [(0, ["G 14,54 86,54 86,68 14,68 ~1.8"]), (3, ["Q 14,54 30,40 50,54 ~1.3", "Q 50,54 70,68 86,54 ~1.3"]), (8, ["L 58,34 58,24 ~1.5", "L 52,29 64,29 ~1.5", "P 24,30 30,22 38,30 ~1 @0.6"] + [f'L {x},{y} {x+10},{y-10} ~1.2' for x, y in ((20, 46), (40, 46), (60, 46))])]),
 ("Cassiterite", "đời thật", [("Bronze", "Mining", "Khai mỏ thiếc để làm đồng thanh."), ("Tin Bronze Casting", "Mining", "Khai quặng thiếc cho đúc đồng thanh.")],
  rock(ROCK, ["L 28,46 44,60 ~1 @0.6", "L 44,60 64,48 ~1 @0.6", "L 44,60 50,80 ~1 @0.6"]) and [(0, rock(ROCK)), (3, ["L 28,46 44,60 ~1 @0.6", "L 44,60 64,48 ~1 @0.6", "L 44,60 50,80 ~1 @0.6"]), (8, ["L 70,22 70,32 ~1.3", "L 65,27 75,27 ~1.3", "D 40,70 1.5"])]),
 ("Tin", "đời thật", [("Cassiterite", "Charcoal Nodule", "Nấu quặng thiếc với than."), ("Cassiterite", "Smelting", "Nấu luyện quặng thiếc.")],
  [(0, ingot(14, 56, 44, 20, 14)), (3, ingot(34, 40, 40, 16, 12)), (8, ["L 70,18 70,28 ~1.3", "L 65,23 75,23 ~1.3"])]),
 ("Sphalerite", "đời thật", [("Mining", "Lead Ore", "Quặng kẽm lẫn quặng chì."), ("Underground Mine Gallery", "Lead Ore", "Hầm mỏ chì có quặng kẽm.")],
  [(0, ["G 20,78 30,44 42,78 ~1.7", "G 40,78 52,30 64,78 ~1.7", "G 62,78 72,46 82,78 ~1.7"]), (3, ["L 30,44 30,78 ~1 @0.5", "L 52,30 52,78 ~1 @0.5", "L 72,46 72,78 ~1 @0.5", "L 14,78 90,78 ~1.5"]), (8, ["D 52,38 1.5"])]),
 ("Zinc", "đời thật", [("Sphalerite", "Charcoal Nodule", "Nấu quặng kẽm với than."), ("Sphalerite", "Smelting", "Nấu luyện quặng kẽm.")],
  [(0, ingot(16, 58, 50, 18, 14)), (3, ["L 22,67 60,67 ~1 @0.5", "L 24,58 38,46 ~1 @0.5"]), (8, ["P 70,22 66,30 74,32 70,40 ~1.2"])]),
 ("Brass", "đời thật", [("Copper", "Zinc", "Hợp kim đồng và kẽm."), ("Copper Casting Crucible", "Zinc", "Nấu chảy kẽm vào đồng.")],
  [(0, ["C 40,36 14 ~1.8", "L 40,50 40,86 ~2", "L 40,70 54,70 ~2", "L 40,80 52,80 ~2"]), (3, ["C 40,36 6 ~1.3"]), (8, ["D 40,36 2", "L 66,20 78,20 ~1.4", "L 66,30 80,30 ~1.4", "L 66,40 74,40 ~1.4"])]),
 ("Pewter", "đời thật", [("Tin", "Lead", "Hợp kim thiếc chì."), ("Tin", "Copper", "Hợp kim thiếc đồng.")],
  [(0, ["G 26,34 66,34 62,84 30,84 ~1.8", "Q 66,40 88,44 66,70 ~1.7"]), (3, ["L 28,46 65,46 ~1.2", "L 29,72 63,72 ~1.2"]), (8, ["Q 26,34 46,26 66,34 ~1.4"])]),
 ("Galena", "đời thật", [("Lead Ore", "Sulfur", "Quặng chì sunfua."), ("Lead Ore", "Sulfuric Acid", "Quặng chì và axit sulfuric.")],
  [(0, ["G 20,50 40,50 40,70 20,70 ~1.7", "G 44,40 68,40 68,64 44,64 ~1.7", "G 46,66 64,66 64,82 46,82 ~1.7", "G 70,52 84,52 84,68 70,68 ~1.7"]), (3, ["P 20,50 28,42 48,42 40,50 ~1 @0.5", "P 44,40 52,32 76,32 68,40 ~1 @0.5"]), (8, ["D 30,60 1.3", "D 56,52 1.5"])]),
 ("Silver", "đời thật", [("Galena", "Heat", "Nung quặng chì thu bạc."), ("Galena", "Fire", "Nung quặng chì trên lửa lấy bạc.")],
  [(0, ["C 50,50 28 ~1.8", "C 50,50 20 ~1.2"]), (3, ["Q 40,56 50,36 60,56 ~1.4", "L 44,56 56,56 ~1.4"]), (8, ["L 78,20 78,32 ~1.2", "L 72,26 84,26 ~1.2", "L 20,26 20,34 ~1 @0.6", "L 16,30 24,30 ~1 @0.6"])]),
 ("Cinnabar", "đời thật", [("Sulfur", "Underground Mine Gallery", "Khai hầm mỏ thủy ngân sunfua."), ("Sulfur", "Mercury", "Thủy ngân hóa hợp với lưu huỳnh.")],
  [(0, rock(ROCK)), (3, [ell(36, 50, 7, 5, 12, 0, 1.2), ell(58, 44, 8, 6, 12, 0, 1.2), ell(50, 66, 9, 5, 12, 0, 1.2)]), (8, ["D 36,50 2", "D 58,44 2.5", "D 50,66 2.5"])]),
 ("Amalgam", "đời thật", [("Mercury", "Silver", "Thủy ngân hòa tan bạc."), ("Mercury", "Gold", "Thủy ngân hòa tan vàng.")],
  [(0, [ell(50, 62, 30, 16, 24, 0, 1.8)]), (3, ["Q 30,60 40,52 50,60 ~1.2", "Q 50,60 60,68 70,60 ~1.2"]), (8, ["C 50,28 8 ~1.6", "D 50,28 2", "L 50,36 50,46 ~1.2"])]),
 ("Hematite", "đời thật", [("Iron Ore Piece", "Oxygen", "Sắt oxy hóa thành hematit."), ("Iron Ore Piece", "Water", "Sắt gỉ trong nước.")],
  [(0, rock(ROCK)), (3, ["P 20,54 40,48 60,56 82,48 ~1.2", "P 22,64 44,60 64,68 80,62 ~1.2"]), (8, ["D 40,36 1.5", "D 60,40 1.5"])]),
 ("Chalcopyrite", "đời thật", [("Mining", "Copper", "Khai quặng đồng."), ("Copper", "Sulfur", "Đồng hóa hợp với lưu huỳnh.")],
  [(0, rock(ROCK)), (3, ["G 34,44 46,38 56,46 44,54 ~1.3", "G 52,58 62,52 72,60 62,68 ~1.3"]), (8, ["L 34,44 56,46 ~1 @0.5", "D 44,46 1.5"])]),
 ("Rutile", "đời thật", [("Sand", "Magnetism", "Tách khoáng nặng khỏi cát bằng từ tính."), ("Mining", "Zircon Sand", "Cát khoáng chứa rutil.")],
  [(0, ["G 20,84 80,84 80,70 20,70 ~1.6"]), (3, ["L 30,70 34,24 ~1.5", "L 42,70 44,16 ~1.5", "L 54,70 52,22 ~1.5", "L 66,70 72,28 ~1.5"]), (8, ["D 34,24 1.5", "D 44,16 1.5", "D 52,22 1.5", "D 72,28 1.5"])]),
 ("Titanium", "đời thật", [("Rutile", "Magnesium", "Khử rutil bằng magiê."), ("Rutile", "Heat", "Nung rutil lấy titan.")],
  [(0, ["P 50,14 50,44 ~1.8", "P 50,44 26,80 74,80 50,44 ~1.8"]), (3, ["L 38,62 62,62 ~1.1", "L 44,52 56,52 ~1.1"]), (8, ["C 50,12 3 ~1.2", "L 22,84 78,84 ~1.4"])]),
 ("Cast Iron", "đời thật", [("Iron", "Charcoal Nodule", "Nấu sắt với than."), ("Iron", "Carbon", "Sắt chứa nhiều carbon.")],
  [(0, ["P 24,40 24,72 76,72 76,40 ~1.8", "L 20,40 80,40 ~1.8", "P 76,48 90,48 ~1.8", "P 24,48 10,48 ~1.8"]), (3, ["Q 26,40 50,52 74,40 ~1.1"]), (8, ["L 34,72 30,84 ~1.4", "L 66,72 70,84 ~1.4"])]),
 ("Duralumin", "đời thật", [("Aluminium", "Copper", "Hợp kim nhôm đồng."), ("Aluminium", "Magnesium", "Hợp kim nhôm magiê.")],
  [(0, ["P 10,60 40,42 90,50 90,60 40,66 10,60 ~1.8"]), (3, ["L 44,42 50,66 ~1 @0.6", "L 66,46 70,64 ~1 @0.6"]), (8, ["D 52,52 1.4", "D 60,54 1.4", "D 70,53 1.4", "D 80,54 1.4", "L 40,66 36,82 ~1.3 @0.7"])]),
 ("Ammonia", "đời thật", [("Hydrogen", "Nitrogen", "Tổng hợp hydro với nitơ."), ("Haber Process", "Nitrogen", "Quy trình Haber tổng hợp amoniac.")],
  [(0, [atom(50, 42, 14, 1.8), atom(26, 72, 8, 1.6), atom(50, 80, 8, 1.6), atom(74, 72, 8, 1.6)]), (3, ["L 42,54 30,66 ~1.3", "L 50,56 50,72 ~1.3", "L 58,54 70,66 ~1.3"]), (8, ["D 50,42 2.5", "D 26,72 1.5", "D 50,80 1.5", "D 74,72 1.5"])]),
 ("Nitric Acid", "đời thật", [("Ammonia", "Oxygen", "Ostwald: oxy hóa amoniac."), ("Ammonia", "Water", "Amoniac hòa trong nước.")],
  [(0, ["P 42,12 42,40 20,78 20,86 80,86 80,78 58,40 58,12 ~1.8", "L 38,12 62,12 ~1.8"]), (3, ["L 26,70 74,70 ~1.2"]), (8, [atom(50, 60, 6, 1.4), "L 50,66 42,76 ~1.2", "L 50,66 58,76 ~1.2", "L 50,54 50,46 ~1.2", "D 50,60 1.5"])]),
 ("Ethanol", "đời thật", [("Sugar", "Yeast", "Men lên men đường."), ("Wine", "Alembic Still", "Chưng cất rượu vang.")],
  [(0, [atom(22, 60, 9, 1.6), atom(50, 40, 9, 1.6), atom(78, 60, 9, 1.6)]), (3, ["L 29,55 43,45 ~1.5", "L 57,45 71,55 ~1.5"]), (8, ["L 22,69 22,80 ~1.2", "L 50,31 50,22 ~1.2", "D 78,60 2.5", "D 22,60 2"])]),
 ("Methanol", "đời thật", [("Wood", "Retort Stand", "Chưng khô gỗ trong bình cổ cong."), ("Wood", "Alembic Still", "Chưng cất gỗ lấy cồn.")],
  [(0, [atom(34, 50, 18, 1.8), atom(74, 50, 12, 1.7)]), (3, ["L 52,50 62,50 ~1.6"]), (8, ["D 34,50 3", "D 74,50 2.5", "L 34,32 34,22 ~1.3", "L 34,68 34,78 ~1.3", "L 16,50 8,50 ~1.3", "L 86,50 94,50 ~1.3"])]),
 ("Gasoline", "đời thật", [("Crude Oil", "Petroleum Refinery", "Lọc dầu thô ra xăng."), ("Petroleum Refinery", "Heat", "Chưng cất dầu thành xăng.")],
  [(0, ["G 22,40 66,40 66,86 22,86 ~1.8", "P 22,40 22,32 36,32 36,40 ~1.6", "L 66,48 86,48 ~1.6", "P 86,48 86,66 ~1.6"]), (3, ["L 22,56 66,56 ~1.1", "L 22,70 66,70 ~1.1"]), (8, ["Q 86,66 84,74 86,78 ~1.4", "D 86,80 2", "L 44,14 44,32 ~1.5"])]),
 ("Diesel Fuel", "đời thật", [("Crude Oil", "Diesel Engine", "Dầu thô cho động cơ diesel."), ("Petroleum Refinery", "Diesel Engine", "Nhà máy lọc dầu cấp nhiên liệu diesel.")],
  [(0, ["P 24,28 24,80 ~1.8", "P 76,28 76,80 ~1.8", ell(50, 28, 26, 8, 20, 0, 1.8), ell(50, 80, 26, 8, 20, 0, 1.8, None, 0, 180, False)]), (3, [ell(50, 54, 26, 6, 18, 0, 1.2, None, 0, 180, False), ell(50, 66, 26, 6, 18, 0, 1.2, None, 0, 180, False)]), (8, ["C 50,28 3 ~1.1", "L 62,22 76,12 ~1.5", "Q 76,12 80,22 78,28 ~1.4"])]),
 ("Kerosene", "đời thật", [("Crude Oil", "Hanging Oil Lamp", "Dầu thô thắp đèn."), ("Petroleum Refinery", "Hanging Oil Lamp", "Lọc dầu thắp đèn.")],
  [(0, ["Q 28,50 30,84 50,86 ~1.8", "Q 50,86 70,84 72,50 ~1.8", "L 28,50 72,50 ~1.8", "L 40,50 40,38 ~1.5", "L 60,50 60,38 ~1.5"]), (3, ["Q 36,38 50,16 64,38 ~1.4", "L 36,38 64,38 ~1.4"]), (8, ["Q 50,60 44,70 50,76 ~1.2", "Q 50,60 56,70 50,76 ~1.2"])]),
 ("Propane", "đời thật", [("Natural Gas", "Ice", "Làm lạnh khí tự nhiên tách propan lỏng."), ("Natural Gas", "Refrigerator", "Làm lạnh nén khí thành propan lỏng.")],
  [(0, ["P 32,32 32,80 68,80 68,32 ~1.8", ell(50, 32, 18, 8, 18, 0, 1.8), "P 44,24 44,18 56,18 56,24 ~1.5"]), (3, ["L 32,58 68,58 ~1.2"]), (8, ["Q 46,70 50,64 54,70 ~1.3", "L 40,90 60,90 ~1.4"])]),
 ("Glycerin", "đời thật", [("Soap Bar", "Water", "Tách glycerin khi nấu xà phòng."), ("Vegetable Oil", "Lye", "Thủy phân dầu thực vật bằng xút.")],
  [(0, ["P 32,22 32,72 40,84 60,84 68,72 68,22 ~1.8", "L 28,22 72,22 ~1.8"]), (3, ["L 32,46 68,46 ~1.2"]), (8, ["Q 50,56 44,64 50,70 ~1.4", "Q 50,56 56,64 50,70 ~1.4", "D 40,34 1.3", "D 58,34 1.3"])]),
 ("Nitroglycerin", "đời thật", [("Glycerin", "Nitric Acid", "Nitrat hóa glycerin."), ("Glycerin", "Sulfuric Acid", "Axit sulfuric xúc tác nitrat hóa.")],
  [(0, bottle(50, 16, 8, 8, 34, 90)), (3, ["L 34,62 66,62 ~1.2"]), (8, ["P 50,50 44,62 56,62 50,50 ~1.6", "L 50,54 50,58 ~1.4", "D 50,60 0.9", "P 30,22 24,14 ~1 @0.6", "P 70,22 76,14 ~1 @0.6"])]),
 ("Dynamite", "đời thật", [("Nitroglycerin", "Clay", "Nitroglycerin thấm vào đất sét."), ("Nitroglycerin", "Sand", "Nitroglycerin thấm vào cát.")],
  [(0, ["G 22,40 34,40 34,86 22,86 ~1.7", "G 40,40 52,40 52,86 40,86 ~1.7", "G 58,40 70,40 70,86 58,86 ~1.7", "L 20,62 72,62 ~1.4"]), (3, ["Q 46,40 46,28 62,20 ~1.3"]), (8, ["P 62,20 68,14 66,8 ~1.2", "L 64,8 72,6 ~1.2", "D 62,20 1.5"])]),
 ("Limestone", "đời thật", [("Ocean", "Time", "Trầm tích biển hóa đá vôi."), ("Ocean", "Fossil", "Vỏ sinh vật biển tạo đá vôi.")],
  [(0, ["G 16,72 84,72 84,84 16,84 ~1.7", "G 22,56 78,56 78,72 22,72 ~1.7", "G 28,40 72,40 72,56 28,56 ~1.7"]), (3, ["L 22,56 22,72 ~1 @0.4", "L 56,56 56,72 ~1 @0.4", "L 40,40 40,56 ~1 @0.4"]), (8, ["C 50,64 3 ~1", "C 36,78 2 ~1", "C 66,48 2.5 ~1"])]),
 ("Quicklime", "đời thật", [("Limestone", "Heat", "Nung đá vôi."), ("Limestone", "Fire", "Nung đá vôi trên lửa.")],
  [(0, ["G 22,76 30,52 50,42 72,50 80,72 ~1.8"]), (3, ["L 30,52 50,64 ~1 @0.6", "L 50,64 72,50 ~1 @0.6", "L 50,64 50,76 ~1 @0.6"]), (8, ["Q 34,38 40,30 34,22 ~1.3", "Q 52,34 58,24 52,14 ~1.3", "Q 70,38 76,30 70,22 ~1.3"])]),
 ("Apple", "đời thật", [("Forest Garden Plot", "Seeds Preparation", "Gieo hạt trong vườn rừng."), ("Orchard Irrigation Basin", "Seeds Preparation", "Gieo hạt trong vườn tưới.")],
  [(0, ["Q 50,34 20,30 22,60 ~1.8", "Q 22,60 34,86 50,78 ~1.8", "Q 50,78 66,86 78,60 ~1.8", "Q 78,60 80,30 50,34 ~1.8"]), (3, fruit_leaf(50, 34)), (8, ["Q 34,48 40,40 48,44 ~1 @0.6"])]),
 ("Pear", "đời thật", [("Forest Garden Plot", "Selected Cereal Seed", "Gieo giống chọn trong vườn."), ("Orchard Irrigation Basin", "Apple", "Ghép lên gốc táo.")],
  [(0, ["Q 50,22 40,32 40,48 ~1.8", "Q 40,48 20,64 32,82 ~1.8", "Q 32,82 50,92 68,82 ~1.8", "Q 68,82 80,64 60,48 ~1.8", "Q 60,48 60,32 50,22 ~1.8"]), (3, fruit_leaf(50, 22)), (8, ["Q 38,66 44,58 50,60 ~1 @0.6"])]),
 ("Peach", "đời thật", [("Forest Garden Plot", "Seed Drill Row", "Gieo hàng trong vườn rừng."), ("Sunken Garden Bed", "Sun", "Luống chìm hứng nắng.")],
  [(0, ["Q 50,30 18,28 20,60 ~1.8", "Q 20,60 36,88 50,82 ~1.8", "Q 50,82 64,88 80,60 ~1.8", "Q 80,60 82,28 50,30 ~1.8"]), (3, ["Q 50,30 40,52 50,82 ~1.3"] + fruit_leaf(50, 30)), (8, ["Q 30,44 36,38 42,40 ~1 @0.6"])]),
 ("Cherry", "đời thật", [("Forest Garden Plot", "Seeds Container", "Gieo hạt từ túi giống."), ("Orchard Irrigation Basin", "Rain", "Vườn hứng mưa.")],
  [(0, ["C 34,68 14 ~1.8", "C 66,64 14 ~1.8"]), (3, ["Q 34,54 40,34 54,16 ~1.5", "Q 66,50 62,32 54,16 ~1.5", "Q 54,16 66,10 72,18 ~1.3"]), (8, ["Q 28,64 30,58 36,58 ~1 @0.6", "Q 60,60 62,54 68,54 ~1 @0.6"])]),
 ("Plum", "đời thật", [("Forest Garden Plot", "Rain", "Mưa nuôi cây mận."), ("Terraced Hillside Field", "Water", "Ruộng bậc thang tưới nước.")],
  [(0, [ell(50, 56, 26, 26, 26, 0, 1.8)]), (3, ["Q 50,30 44,56 50,82 ~1.2"] + fruit_leaf(50, 30)), (8, ["Q 34,48 38,42 44,42 ~1 @0.6"])]),
 ("Apricot", "đời thật", [("Forest Garden Plot", "Sun", "Nắng nuôi cây mơ."), ("Orchard Irrigation Basin", "Sun", "Vườn tưới nắng ấm.")],
  [(0, [ell(50, 56, 28, 26, 26, 0, 1.8)]), (3, ["Q 50,32 46,56 52,82 ~1.2 @0.7"] + fruit_leaf(50, 32)), (8, ["D 36,48 1.2", "D 62,64 1.2", "D 44,70 1.2"])]),
 ("Fig", "đời thật", [("Forest Garden Plot", "Water", "Vườn rừng tưới nước."), ("Sunken Garden Bed", "Seeds Container", "Luống chìm gieo hạt.")],
  [(0, ["Q 50,20 24,40 24,66 ~1.8", "Q 24,66 36,88 50,88 ~1.8", "Q 50,88 64,88 76,66 ~1.8", "Q 76,66 76,40 50,20 ~1.8"]), (3, ["L 50,20 50,10 ~1.6"]), (8, ["L 36,50 64,50 ~1 @0.5", "L 32,62 68,62 ~1 @0.5", "L 38,74 62,74 ~1 @0.5", "D 50,80 1.4"])]),
 ("Date Palm Fruit", "đời thật", [("Sunken Garden Bed", "Selected Cereal Seed", "Gieo giống ở luống chìm."), ("Sunken Garden Bed", "Sand", "Luống chìm cát sa mạc.")],
  [(0, [ell(32, 60, 9, 14, 14, 0, 1.6), ell(50, 66, 9, 14, 14, 0, 1.6), ell(68, 58, 9, 14, 14, 0, 1.6)]), (3, ["Q 32,46 40,30 50,16 ~1.4", "Q 50,52 50,34 50,16 ~1.4", "Q 68,44 60,30 50,16 ~1.4"]), (8, ["Q 50,16 38,6 22,10 ~1.3", "Q 50,16 62,6 80,10 ~1.3"])]),
 ("Walnut", "đời thật", [("Terraced Hillside Field", "Seeds Preparation", "Ruộng bậc thang gieo hạt."), ("Terraced Hillside Field", "Time", "Cây óc chó lâu năm trên đồi bậc thang.")],
  [(0, ["C 50,52 30 ~1.8"]), (3, ["Q 50,22 40,52 50,82 ~1.5", "Q 34,34 30,52 34,70 ~1 @0.6", "Q 66,34 70,52 66,70 ~1 @0.6"]), (8, ["Q 42,32 44,48 42,62 ~1 @0.5"])]),
 ("Almond", "đời thật", [("Terraced Hillside Field", "Selected Cereal Seed", "Gieo giống chọn trên đồi."), ("Orchard Irrigation Basin", "Selected Cereal Seed", "Gieo giống trong vườn tưới.")],
  [(0, ["Q 50,12 20,50 50,88 ~1.8", "Q 50,88 80,50 50,12 ~1.8"]), (3, ["Q 50,24 38,50 50,76 ~1.2 @0.7"]), (8, ["L 50,12 50,88 ~1 @0.4", "D 44,40 1.2", "D 56,60 1.2"])]),
 ("Chestnut", "đời thật", [("Terraced Hillside Field", "Seed Drill Row", "Gieo hàng ở ruộng đồi."), ("Forest Garden Plot", "Fire", "Nướng hạt dẻ.")],
  [(0, ["C 50,56 26 ~1.8"] + spikes(50, 56, 26, 36, 16, 1.2)), (3, ["C 50,56 10 ~1.2"]), (8, ["D 50,56 3"])]),
 ("Hazelnut", "đời thật", [("Terraced Hillside Field", "Seeds Container", "Gieo hạt đồi."), ("Forest Garden Plot", "Wind", "Gió rừng.")],
  [(0, [ell(50, 62, 20, 22, 22, 0, 1.8), "P 26,48 30,32 50,26 70,32 74,48 ~1.8"]), (3, ["L 34,34 32,48 ~1 @0.6", "L 44,30 44,48 ~1 @0.6", "L 56,30 56,48 ~1 @0.6", "L 66,34 68,48 ~1 @0.6"]), (8, ["L 50,26 50,16 ~1.5"])]),
 ("Pomegranate", "đời thật", [("Terraced Hillside Field", "Rain", "Mưa trên đồi."), ("Sunken Garden Bed", "Water", "Luống chìm tưới nước.")],
  [(0, [ell(50, 58, 28, 26, 26, 0, 1.8)]), (3, ["P 38,34 40,24 46,30 50,20 54,30 60,24 62,34 ~1.6"]), (8, [f'D {x},{y} 1.6' for x, y in ((40, 54), (52, 50), (60, 60), (46, 66), (56, 72), (36, 68))])]),
 ("Mango", "đời thật", [("Terraced Hillside Field", "Sun", "Nắng trên đồi."), ("Sunken Garden Bed", "Rain", "Mưa cho luống chìm.")],
  [(0, ["Q 28,30 12,62 36,84 ~1.8", "Q 36,84 62,92 80,66 ~1.8", "Q 80,66 84,28 56,24 ~1.8", "Q 56,24 40,22 28,30 ~1.8"]), (3, fruit_leaf(52, 24)), (8, ["Q 32,50 40,44 46,48 ~1 @0.6"])]),
 ("Banana", "đời thật", [("Terraced Hillside Field", "Wind", "Gió đồi."), ("Sunken Garden Bed", "Wind", "Gió vào luống chìm.")],
  [(0, ["Q 20,36 36,80 74,86 ~1.8", "Q 74,86 40,92 18,52 ~1.8", "Q 18,52 16,44 20,36 ~1.4"]), (3, ["Q 30,32 48,72 80,76 ~1.4", "Q 80,76 46,84 28,48 ~1.2"]), (8, ["L 20,36 18,26 ~1.6", "L 20,36 30,28 ~1.4"])]),
 ("Coconut", "đời thật", [("Sunken Garden Bed", "Ocean", "Ven biển gieo dừa."), ("Ocean", "Selected Cereal Seed", "Gieo giống ven biển.")],
  [(0, ["C 40,56 26 ~1.8", ell(72, 42, 14, 20, 20, 30, 1.6, None, 0, 360)]), (3, ["Q 40,34 32,56 40,82 ~1 @0.6", "Q 20,42 40,36 60,42 ~1 @0.6"]), (8, ["D 32,48 2.5", "D 42,48 2.5", "D 37,58 2.5"])]),
 ("Papaya", "đời thật", [("Sunken Garden Bed", "Seeds Preparation", "Luống chìm gieo hạt."), ("Sunken Garden Bed", "Seed Drill Row", "Luống chìm gieo hàng.")],
  [(0, [ell(50, 52, 20, 40, 26, 0, 1.8)]), (3, [ell(50, 52, 10, 28, 20, 0, 1.2, None)]), (8, [f'D {50+dx},{y} 2' for dx, y in ((-4, 36), (4, 44), (-3, 54), (4, 62), (-2, 72))])]),
]

_nodes, _bn, _ids, _pairs = game.load()
_loc = {}
for m in ('batch01', 'batch02', 'batch03', 'batch04', 'batch05', 'batch06', 'batch07'):
    mod = __import__(m)
    for it in mod.ITEMS: _loc[it[0].lower()] = it[1]
_own = {s[0].lower(): slug(s[0]) for s in SPEC}
UNRES = []
def rid(name):
    k = name.strip().lower()
    if k in _own: return _own[k]
    if k in _bn: return _bn[k][0]
    if k in _loc: return _loc[k]
    UNRES.append(name); return 'MISSING_' + k
ITEMS = [(n, slug(n), t, [(rid(a), rid(b), lg) for a, b, lg in recs], geo) for n, t, recs, geo in SPEC]
