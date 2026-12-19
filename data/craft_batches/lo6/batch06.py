# Lô 6: item 251–300 (Item Catalogue, dòng dữ liệu 251–300): món ăn, đồ uống. Nguyên liệu viết bằng TÊN.
import sys, math, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
for d in ('lo1', 'lo2', 'lo3', 'lo4', 'lo5'): sys.path.insert(0, HERE + '/../' + d)
import game
from batch04 import f, pts, spikes, spiral, slug
from batch05 import ell

def mug(x0=30, x1=66, top=36, bot=80, handle=True):
    g = [f'G {x0},{top} {x1},{top} {x1-4},{bot} {x0+4},{bot} ~1.8']
    if handle: g += [f'Q {x1},{top+8} {x1+16},{(top+bot)//2} {x1-2},{bot-10} ~1.6']
    return g
def steam(x, y, n=2, h=16):
    return [f'Q {x+i*10},{y} {x+i*10-5},{y-h//2} {x+i*10},{y-h} ~1.1 @0.6' for i in range(n)]
def glass(x0=32, x1=68, top=22, bot=86):
    return [f'G {x0},{top} {x1},{top} {x1-6},{bot} {x0+6},{bot} ~1.8']
def bottle(cx=50, w=14, neck=8, top=10, sh=36, bot=90):
    return [f'P {cx-neck//2},{top} {cx-neck//2},{sh-10} {cx-w},{sh} {cx-w},{bot} {cx+w},{bot} {cx+w},{sh} {cx+neck//2},{sh-10} {cx+neck//2},{top} ~1.8', f'L {cx-neck//2-2},{top} {cx+neck//2+2},{top} ~1.6']
def bowl(cx=50, y=50, r=34, w=1.8):
    return [f'Q {cx-r},{y} {cx},{y+r*1.4} {cx+r},{y} ~{w}', f'L {cx-r},{y} {cx+r},{y} ~{w}']
def cubes(pos):
    return [f'G {x},{y} {x+8},{y} {x+8},{y+8} {x},{y+8} ~1.2' for x, y in pos]

SPEC = [
 ("Fried Egg", "đời thật", [("Egg", "Heat", "Chiên trứng bằng nhiệt."), ("Egg", "Vegetable Oil", "Trứng chiên dầu.")],
  [(0, ["G 18,44 26,28 46,22 66,26 80,38 84,56 70,72 46,78 26,70 ~1.8"]), (3, ["C 50,50 14 ~1.5"]), (8, ["D 50,50 5", "Q 32,36 40,32 46,34 ~1 @0.5"])]),
 ("Scrambled Eggs", "đời thật", [("Egg", "Milk", "Đánh trứng với sữa."), ("Egg", "Spoon", "Khuấy trứng bằng thìa.")],
  [(0, [ell(50, 66, 40, 12, 24, 0, 1.6)]), (3, ["Q 26,60 34,40 44,52 ~1.5", "Q 44,52 52,34 62,50 ~1.5", "Q 62,50 74,38 78,58 ~1.5", "Q 30,64 42,58 54,64 ~1.4"]), (8, ["D 38,50 1.5", "D 60,44 1.5", "D 70,56 1.5"])]),
 ("Custard", "đời thật", [("Egg", "Sweet Cream", "Trứng và kem ngọt hấp chín."), ("Egg", "Caramel", "Trứng và caramel.")],
  [(0, ["G 28,40 72,40 66,76 34,76 ~1.8", ell(50, 40, 22, 6, 20, 0, 1.6)]), (3, ["L 30,52 70,52 ~1 @0.5", "L 32,64 68,64 ~1 @0.5"]), (8, ["Q 44,38 50,32 56,38 ~1 @0.7"])]),
 ("Meringue", "đời thật", [("Egg", "Sugar", "Đánh lòng trắng với đường."), ("Egg", "Syrup", "Lòng trắng đánh với siro.")],
  [(0, ["P 22,82 30,62 40,54 50,18 60,54 70,62 78,82 22,82 ~1.8"]), (3, ["Q 28,70 50,60 72,70 ~1.3", "Q 36,58 50,50 64,58 ~1.3", "Q 44,44 50,38 56,44 ~1.2"]), (8, ["Q 50,18 54,12 58,16 ~1.2"])]),
 ("Caramel", "đời thật", [("Sugar", "Fire", "Nấu đường trên lửa."), ("Sugar", "Heat", "Đun đường thành caramel.")],
  [(0, ["G 26,26 62,26 62,62 26,62 ~1.8", "G 26,26 36,18 72,18 62,26 ~1.5", "G 62,26 72,18 72,54 62,62 ~1.5"]), (3, ["Q 30,62 30,76 34,80 ~1.5", "Q 46,62 48,84 44,90 ~1.5", "Q 58,62 58,72 60,76 ~1.4"]), (8, ["D 34,80 2", "D 44,90 2.5"])]),
 ("Hot Chocolate", "đời thật", [("Chocolate Bar", "Milk", "Tan chocolate vào sữa."), ("Chocolate Bar", "Water", "Pha chocolate với nước.")],
  [(0, mug()), (3, steam(40, 32, 2, 18)), (8, ["Q 34,50 48,58 62,50 ~1 @0.6", "G 40,62 52,62 52,72 40,72 ~1 @0.6"])]),
 ("Chocolate Cake", "đời thật", [("Chocolate Bar", "Flour", "Bột trộn chocolate nướng bánh."), ("Chocolate Bar", "Butter", "Bánh bơ chocolate.")],
  [(0, ["G 16,50 80,50 80,78 16,78 ~1.8", "G 16,50 34,36 94,36 80,50 ~1.6", "G 80,50 94,36 94,64 80,78 ~1.6"]), (3, ["L 16,64 80,64 ~1.1 @0.7", "Q 24,50 28,58 32,50 ~1 @0.7", "Q 44,50 48,58 52,50 ~1 @0.7", "Q 62,50 66,58 70,50 ~1 @0.7"]), (8, ["C 56,30 5 ~1.4", "L 56,25 60,16 ~1.2"])]),
 ("Sponge Cake", "đời thật", [("Flour", "Meringue", "Trứng đánh bông trộn bột."), ("Egg", "Wheat", "Trứng đánh bông và lúa mì nướng bánh.")],
  [(0, ["G 14,40 14,76 86,76 86,40 ~1.8", ell(50, 40, 36, 10, 28, 0, 1.8)]), (3, ["L 14,58 86,58 ~1.2", "Q 20,58 26,64 32,58 ~1 @0.6"]), (8, ["C 50,36 5 ~1.4", "D 34,38 1.4", "D 66,38 1.4"])]),
 ("Cheesecake", "đời thật", [("Drained Soft Cheese", "Sugar", "Phô mai mềm đánh đường."), ("Cream Cheese", "Egg", "Phô mai kem nướng với trứng.")],
  [(0, ["G 14,62 86,62 86,80 14,80 ~1.7", "P 14,62 50,30 86,62 ~1.7"]), (3, ["P 20,62 50,38 80,62 ~1.1 @0.6", "G 14,70 86,70 86,72 14,72 ~1 @0.6"]), (8, ["C 50,24 5 ~1.4", "L 50,19 54,10 ~1.2"])]),
 ("Butter Cookie", "đời thật", [("Butter", "Sugar", "Bơ và đường nướng bánh quy."), ("Butter", "Honey", "Bánh quy bơ mật ong.")],
  [(0, [ell(50, 50, 32, 32, 16, 0, 1.8)]), (3, [ell(50, 50, 26, 26, 16, 0, 1 , 0.6)]), (8, ["D 40,40 2", "D 58,38 2", "D 48,56 2", "D 62,60 2", "D 36,62 2"])]),
 ("Shortbread", "đời thật", [("Butter", "Wheat", "Bơ và lúa mì nướng giòn."), ("Butter", "Salt", "Bơ muối nướng giòn.")],
  [(0, ["G 20,28 80,28 80,72 20,72 ~1.8"]), (3, ["L 40,28 40,72 ~1.4", "L 60,28 60,72 ~1.4"]), (8, [f'D {x},{y} 1.3' for x in (30, 50, 70) for y in (40, 52, 62)])]),
 ("Toast", "đời thật", [("Bread", "Heat", "Nướng bánh mì bằng nhiệt."), ("Bread", "Fire", "Nướng bánh mì trên lửa.")],
  [(0, ["Q 20,36 24,18 40,20 ~1.8", "Q 60,20 76,18 80,36 ~1.8", "P 20,36 20,84 80,84 80,36 ~1.8", "L 40,20 60,20 ~1.8"]), (3, ["G 28,40 72,40 72,76 28,76 ~1.2 @0.6"]), (8, ["L 36,52 64,52 ~1 @0.5", "L 36,64 64,64 ~1 @0.5"])]),
 ("Sandwich", "đời thật", [("Bread", "Butter", "Bơ phết lên bánh mì kẹp."), ("Bread", "Ham", "Bánh mì kẹp giăm bông.")],
  [(0, ["G 14,28 86,28 80,40 20,40 ~1.7", "G 14,68 86,68 80,80 20,80 ~1.7"]), (3, ["Q 14,52 30,60 44,50 ~1.4", "Q 44,50 60,60 74,50 ~1.4", "L 16,48 84,48 ~1.2"]), (8, ["D 30,34 1.3", "D 50,34 1.3", "D 70,34 1.3"])]),
 ("Cheese Sandwich", "đời thật", [("Bread", "Aged Hard Cheese", "Kẹp phô mai giữa bánh mì."), ("Sandwich", "Aged Hard Cheese", "Thêm phô mai vào bánh kẹp.")],
  [(0, ["G 14,28 86,28 80,40 20,40 ~1.7", "G 14,70 86,70 80,82 20,82 ~1.7"]), (3, ["G 16,46 84,46 70,64 30,64 ~1.5"]), (8, ["C 40,52 3 ~1.1", "C 58,56 2.5 ~1.1", "C 68,50 2 ~1"])]),
 ("Garlic Bread", "đời thật", [("Bread", "Vegetable Oil", "Phết dầu lên bánh mì nướng."), ("Toast", "Vegetable Oil", "Bánh mì nướng tẩm dầu.")],
  [(0, ["G 12,40 88,26 88,56 12,70 ~1.8"]), (3, ["L 28,36 28,66 ~1.2", "L 44,32 44,62 ~1.2", "L 60,29 60,58 ~1.2", "L 76,27 76,54 ~1.2"]), (8, ["D 34,50 1.3", "D 52,46 1.3", "D 68,40 1.3"])]),
 ("Breadcrumbs", "đời thật", [("Bread", "Stone Mortar", "Giã bánh mì thành vụn."), ("Toast", "Mortar and Pestle", "Giã bánh mì nướng thành vụn.")],
  [(0, ["G 24,60 30,56 36,62 30,68 ~1.4", "G 48,48 54,44 60,50 54,56 ~1.4", "G 64,64 72,60 76,68 68,72 ~1.4"]), (3, ["G 38,30 44,28 48,34 42,38 ~1.3", "G 66,34 72,30 76,38 68,40 ~1.3", "G 18,38 24,36 26,44 20,44 ~1.2"]), (8, [f'D {x},{y} 1.5' for x, y in ((50, 70), (34, 78), (80, 52), (20, 76), (58, 28))])]),
 ("Mashed Potato", "đời thật", [("Potato Tuber", "Butter", "Nghiền khoai với bơ."), ("Potato Tuber", "Milk", "Nghiền khoai với sữa.")],
  [(0, ["Q 18,72 50,12 82,72 ~1.8", "L 18,72 82,72 ~1.6"]), (3, ["L 40,34 40,64 ~1 @0.6", "L 50,28 50,66 ~1 @0.6", "L 60,34 60,64 ~1 @0.6"]), (8, ["G 44,22 56,22 56,28 44,28 ~1.2", "Q 14,80 50,88 86,80 ~1.2"])]),
 ("Tomato Sauce", "đời thật", [("Tomato", "Heat", "Nấu cà chua thành sốt."), ("Tomato", "Vegetable Oil", "Cà chua xào dầu thành sốt.")],
  [(0, bowl(40, 44, 30)), (3, ["Q 18,44 28,38 40,44 ~1.2", "Q 40,44 52,50 62,44 ~1.2"]), (8, ["C 76,62 13 ~1.7", "P 70,50 76,46 82,50 ~1.2", "L 76,46 76,40 ~1.2"])]),
 ("Salsa", "đời thật", [("Tomato", "Peppercorn", "Cà chua trộn tiêu."), ("Tomato", "Salt", "Cà chua trộn muối.")],
  [(0, bowl(36, 52, 28)), (3, ["Q 12,52 24,46 36,52 ~1.2", "Q 36,52 48,58 60,52 ~1.2", "D 28,50 2", "D 44,52 2"]), (8, ["G 62,30 86,34 72,56 ~1.5", "G 70,62 90,64 82,84 ~1.5"])]),
 ("Orange Juice", "đời thật", [("Citrus Fruit", "Spoon", "Ép nước cam bằng thìa."), ("Citrus Fruit", "Mortar", "Giã ép nước cam.")],
  [(0, glass()), (3, ["L 34,40 66,40 ~1.2", "L 62,10 54,40 ~1.5", "C 70,26 10 ~1.5"]), (8, ["L 70,16 70,36 ~1 @0.6", "L 62,26 78,26 ~1 @0.6", "G 38,48 46,48 46,56 38,56 ~1 @0.6"])]),
 ("Fruit Jam", "đời thật", [("Sun Dried Fruit", "Sugar", "Cô quả khô với đường."), ("Sun Dried Fruit", "Honey", "Cô quả khô với mật ong.")],
  [(0, ["G 26,36 74,36 74,84 26,84 ~1.8", "G 24,28 76,28 76,36 24,36 ~1.6"]), (3, ["G 32,50 68,50 68,72 32,72 ~1.3"]), (8, ["C 50,61 5 ~1.2", "Q 28,24 50,14 72,24 ~1.1 @0.7"])]),
 ("Honey", "đời thật", [("Beeswax", "Sugar", "Tổ ong tiết mật ngọt."), ("Beeswax", "Forest Garden Plot", "Ong lấy mật hoa trong vườn rừng.")],
  [(0, ["G 50,14 76,28 76,56 50,70 24,56 24,28 ~1.8"]), (3, ["G 50,26 64,34 64,50 50,58 36,50 36,34 ~1.3"]), (8, ["Q 50,70 48,82 50,88 ~1.6", "D 50,90 3", "L 50,26 50,58 ~1 @0.5"])]),
 ("Syrup", "đời thật", [("Sugarcane", "Water", "Nấu mía với nước thành siro."), ("Sugar", "Water", "Hòa đường trong nước.")],
  [(0, bottle(50, 16, 8, 8, 34, 90)), (3, ["L 34,56 66,56 ~1.2", "G 36,60 64,60 64,80 36,80 ~1 @0.6"]), (8, ["Q 58,8 60,16 58,20 ~1.3", "D 58,22 2"])]),
 ("Molasses", "đời thật", [("Sugarcane", "Mortar", "Ép mía lấy nước cô thành mật đặc."), ("Syrup", "Heat", "Cô siro thành mật mía.")],
  [(0, ["G 28,44 72,44 72,84 28,84 ~1.8", "G 34,32 66,32 66,44 34,44 ~1.6", "P 72,50 84,50 84,62 72,62 ~1.5"]), (3, ["L 28,60 72,60 ~1.2"]), (8, ["Q 84,62 84,72 80,76 ~1.4", "D 80,78 2.5"])]),
 ("Rum", "đời thật", [("Molasses", "Yeast", "Lên men mật mía."), ("Molasses", "Alembic Still", "Chưng cất mật mía.")],
  [(0, bottle(40, 12, 6, 10, 36, 90)), (3, ["G 30,56 50,56 50,76 30,76 ~1.2"]), (8, ["L 74,20 74,90 ~1.8", "L 66,40 66,90 ~1.8", "L 82,40 82,90 ~1.8", "Q 66,40 74,26 82,40 ~1.4"])]),
 ("Whisky", "đời thật", [("Beer", "Heat", "Chưng cất bia bằng nhiệt."), ("Beer", "Alembic Still", "Chưng cất bia trong nồi cất.")],
  [(0, ["G 24,30 76,30 70,82 30,82 ~1.8"]), (3, ["L 27,50 73,50 ~1.2", "G 36,54 48,54 48,66 36,66 ~1.3", "G 52,60 64,60 64,72 52,72 ~1.3"]), (8, ["Q 30,40 50,36 70,40 ~1 @0.6"])]),
 ("Vodka", "đời thật", [("Potato Tuber", "Yeast", "Lên men khoai tây."), ("Potato Tuber", "Alembic Still", "Chưng cất khoai tây.")],
  [(0, bottle(36, 12, 6, 6, 34, 92)), (3, ["L 26,60 46,60 ~1.2", "L 26,76 46,76 ~1.2"]), (8, [ell(72, 68, 14, 10, 18, -20, 1.6), "D 68,66 1.2", "D 76,72 1.2"])]),
 ("Cider", "đời thật", [("Sun Dried Fruit", "Yeast", "Lên men quả."), ("Citrus Fruit", "Fermentation", "Quả lên men thành rượu.")],
  [(0, mug(28, 62, 34, 84)), (3, ["L 30,46 60,46 ~1.2", "Q 30,40 38,34 46,40 ~1.2", "Q 46,40 54,34 60,40 ~1.2"]), (8, ["C 42,64 3 ~1", "C 52,72 2 ~1", "C 36,74 2 ~1", "C 76,28 7 ~1.5", "L 76,21 78,14 ~1.2"])]),
 ("Sake", "đời thật", [("Rice", "Yeast", "Lên men gạo."), ("Rice", "Fermentation", "Gạo lên men thành rượu.")],
  [(0, ["Q 22,30 14,62 32,84 ~1.8", "Q 32,84 50,92 68,84 ~1.8", "Q 68,84 86,62 78,30 ~1.8", "L 40,10 40,30 ~1.7", "L 60,10 60,30 ~1.7", "L 22,30 78,30 ~1.7"]), (3, ["L 40,10 60,10 ~1.5"]), (8, ["Q 30,50 50,46 70,50 ~1 @0.5"])]),
 ("Soy Milk", "đời thật", [("Soybean", "Water", "Xay đậu nành với nước."), ("Soybean", "Heat", "Nấu sữa đậu nành.")],
  [(0, mug(30, 64, 36, 82)), (3, steam(40, 32, 2, 16)), (8, ["Q 70,36 82,44 70,52 ~1.5", "Q 70,36 58,44 70,52 ~1.5"])]),
 ("Miso", "đời thật", [("Soybean", "Rice", "Đậu nành lên men cùng gạo."), ("Soybean", "Salt", "Muối đậu nành thành tương.")],
  [(0, bowl(50, 44, 32)), (3, ["Q 20,44 35,38 50,44 ~1.3", "Q 50,44 65,50 80,44 ~1.3"]), (8, cubes([(36, 50), (52, 52), (44, 62)]) + steam(40, 36, 2, 14))]),
 ("Tempeh", "đời thật", [("Soybean", "Yeast", "Nấm men ủ đậu nành."), ("Soybean", "Fermentation", "Đậu nành lên men thành bánh.")],
  [(0, ["G 18,36 82,36 82,66 18,66 ~1.8", "G 18,36 30,26 94,26 82,36 ~1.4"]), (3, [f'C {x},{y} 3 ~1 @0.7' for x in (28, 44, 60, 74) for y in (46, 58)]), (8, ["L 82,36 94,26 ~1 @0.1"])]),
 ("Congee", "đời thật", [("Rice", "Broth", "Nấu gạo trong nước dùng."), ("Rice", "Heat", "Nấu cháo gạo.")],
  [(0, bowl(50, 46, 34)), (3, ["Q 18,46 34,40 50,46 ~1.3", "Q 50,46 66,52 82,46 ~1.3"]), (8, steam(36, 40, 3, 18) + ["L 62,30 88,16 ~1.4"])]),
 ("Fried Rice", "đời thật", [("Rice", "Butter", "Rang cơm với bơ."), ("Rice", "Vegetable Oil", "Chiên cơm với dầu.")],
  [(0, bowl(50, 52, 34)), (3, ["Q 22,52 36,28 50,22 ~1.5", "Q 50,22 64,28 78,52 ~1.5"]), (8, [f'D {x},{y} 1.5' for x, y in ((38, 38), (48, 32), (58, 40), (66, 46), (44, 46), (30, 48))] + ["G 52,30 60,30 60,36 52,36 ~1.1"])]),
 ("Pho", "đời thật", [("Wheat Noodle", "Broth", "Sợi mì trong nước dùng."), ("Wheat Noodle", "Pig", "Mì ăn với thịt heo.")],
  [(0, bowl(50, 48, 36)), (3, ["Q 20,48 32,42 44,48 ~1.2", "Q 44,48 56,54 70,48 ~1.2", "Q 24,54 40,50 54,56 ~1 @0.6"]), (8, ["L 62,28 86,10 ~1.6", "L 70,30 92,16 ~1.6"] + steam(38, 42, 2, 16))]),
 ("Spring Roll", "đời thật", [("Rice", "Pig", "Cuốn bánh tráng nhân heo."), ("Pig", "Vegetable Oil", "Chiên chả giò.")],
  [(0, ["G 20,64 28,50 74,28 82,40 ~1.8", "G 20,64 28,76 82,52 82,40 ~1.8"]), (3, ["L 28,50 28,76 ~1.2", "L 60,34 66,58 ~1 @0.6"]), (8, ["C 24,63 6 ~1.3", "D 24,63 2"])]),
 ("Tapioca Pudding", "đời thật", [("Tapioca Pearl", "Milk", "Trân châu nấu sữa."), ("Tapioca Pearl", "Sweet Cream", "Trân châu với kem ngọt.")],
  [(0, ["P 24,34 28,76 40,84 60,84 72,76 76,34 ~1.8", "L 20,34 80,34 ~1.8"]), (3, ["L 26,46 74,46 ~1.1"]), (8, [f'C {x},{y} 4 ~1.2' for x, y in ((38, 58), (52, 56), (64, 60), (44, 72), (58, 72))])]),
 ("Iced Coffee", "đời thật", [("Brewed Coffee", "Ice", "Cà phê pha đá."), ("Brewed Coffee", "Sugar", "Cà phê ngọt lạnh.")],
  [(0, glass(32, 68, 20, 88)), (3, ["L 34,44 66,44 ~1.2"] + cubes([(38, 48), (52, 50), (44, 62)])), (8, ["L 58,6 54,60 ~1.5"])]),
 ("Latte", "đời thật", [("Brewed Coffee", "Milk", "Cà phê pha sữa."), ("Brewed Coffee", "Sweet Cream", "Cà phê với kem ngọt.")],
  [(0, mug(24, 64, 44, 84)), (3, [ell(44, 46, 18, 5, 18, 0, 1.2)]), (8, ["Q 40,48 36,44 44,46 ~1 @0.8", "Q 44,46 52,44 48,48 ~1 @0.8"] + steam(38, 40, 2, 14))]),
 ("Iced Tea", "đời thật", [("Brewed Tea", "Ice", "Trà pha đá."), ("Brewed Tea", "Citrus Fruit", "Trà chanh.")],
  [(0, glass()), (3, ["L 34,40 66,40 ~1.2"] + cubes([(38, 46), (52, 48), (44, 60)])), (8, ["C 70,24 8 ~1.4", "L 62,24 78,24 ~1 @0.7", "L 70,16 70,32 ~1 @0.7"])]),
 ("Green Tea", "đời thật", [("Tea Leaf", "Heat", "Sao chè xanh bằng nhiệt."), ("Tea Leaf", "Sun", "Phơi chè xanh dưới nắng.")],
  [(0, ["Q 20,40 30,80 50,82 ~1.8", "Q 50,82 70,80 80,40 ~1.8", "L 20,40 80,40 ~1.8"]), (3, ["Q 30,46 50,52 70,46 ~1.1"]), (8, ["Q 36,30 50,6 66,24 ~1.4", "L 50,28 50,10 ~1 @0.6"])]),
 ("Yogurt", "đời thật", [("Milk", "Yeast", "Men sữa lên men."), ("Milk", "Heat", "Ủ sữa ấm thành sữa chua.")],
  [(0, ["G 28,34 72,34 66,84 34,84 ~1.8", "G 26,26 74,26 74,34 26,34 ~1.6"]), (3, ["L 30,52 70,52 ~1 @0.6", "L 30,66 70,66 ~1 @0.6"]), (8, ["L 62,22 84,14 ~1.5", "L 56,34 62,22 ~1.3"])]),
 ("Kefir", "đời thật", [("Milk", "Beer", "Men bia lên men sữa."), ("Milk", "Fermentation", "Sữa lên men kefir.")],
  [(0, bottle(40, 12, 8, 10, 36, 90)), (3, ["L 30,56 50,56 ~1 @0.6"]), (8, [f'C {x},{y} 3 ~1.2' for x, y in ((72, 60), (80, 70), (68, 78), (82, 84))])]),
 ("Whipped Cream", "đời thật", [("Sweet Cream", "Sugar", "Đánh kem với đường."), ("Sweet Cream", "Spoon", "Đánh kem bằng thìa.")],
  [(0, bowl(50, 56, 28)), (3, ["Q 28,56 34,40 46,46 ~1.6", "Q 46,46 50,30 56,42 ~1.6", "Q 56,42 66,32 72,56 ~1.6", "Q 40,38 46,28 50,30 ~1.4"]), (8, ["Q 50,30 56,18 50,12 ~1.4", "L 20,56 80,56 ~1.2"])]),
 ("Milkshake", "đời thật", [("Milk", "Ice Cream", "Quậy sữa với kem."), ("Ice Cream", "Syrup", "Kem và siro lắc thành sữa lắc.")],
  [(0, glass(30, 70, 34, 88)), (3, ["Q 28,34 50,12 72,34 ~1.6", "L 30,50 70,50 ~1 @0.6"]), (8, ["C 50,10 4 ~1.4", "L 64,8 58,60 ~1.5"])]),
 ("Cream Cheese", "đời thật", [("Sweet Cream", "Drained Soft Cheese", "Kem và phô mai mềm trộn mịn."), ("Milk", "Drained Soft Cheese", "Sữa trộn phô mai mềm.")],
  [(0, ["G 18,44 70,44 70,76 18,76 ~1.8", "G 18,44 32,32 84,32 70,44 ~1.6", "G 70,44 84,32 84,64 70,76 ~1.6"]), (3, ["L 20,62 68,62 ~1 @0.6"]), (8, ["L 74,70 92,50 ~1.5", "L 74,70 80,76 ~1.5"])]),
 ("Cheese Sauce", "đời thật", [("Aged Hard Cheese", "Milk", "Phô mai tan vào sữa."), ("Aged Hard Cheese", "Butter", "Phô mai nấu chảy với bơ.")],
  [(0, ["P 20,50 32,74 62,74 74,50 ~1.8", "L 16,50 78,50 ~1.8", "P 74,50 92,38 ~1.6"]), (3, ["Q 20,50 40,60 74,50 ~1 @0.5"]), (8, ["Q 92,38 90,52 92,64 ~1.4", "D 92,68 2.5", "L 40,84 66,84 ~1.4"])]),
 ("Bacon", "đời thật", [("Pig", "Salt", "Ướp thịt heo với muối."), ("Pig", "Smoke", "Xông khói thịt heo.")],
  [(0, ["P 12,36 30,28 48,40 66,30 88,42 ~1.8", "P 12,54 30,46 48,58 66,48 88,60 ~1.8"]), (3, ["P 12,36 12,54 ~1.4", "P 88,42 88,60 ~1.4"]), (8, ["P 12,72 30,64 48,76 66,66 88,78 ~1.8", "P 12,72 12,54 ~1.2", "P 88,78 88,60 ~1.2"])]),
 ("Ham", "đời thật", [("Pig", "Smoke Curing Chamber", "Xông khói thịt heo trong buồng xông."), ("Smoke Dried Meat", "Salt", "Thịt hun khói ướp muối.")],
  [(0, ["Q 20,50 40,16 66,30 ~1.8", "Q 66,30 88,54 62,74 ~1.8", "Q 62,74 36,90 20,50 ~1.8"]), (3, ["Q 30,50 46,36 62,42 ~1.1 @0.7"]), (8, ["L 20,50 10,60 ~1.6", "C 8,62 4 ~1.5"])]),
 ("Sausage", "đời thật", [("Pig", "Peppercorn", "Nhồi thịt heo với tiêu."), ("Pig", "Rope", "Buộc xúc xích bằng dây.")],
  [(0, ["G 14,40 40,34 44,52 18,58 ~1.8", "G 46,36 72,30 76,48 50,54 ~1.8", "G 24,66 50,60 54,78 28,84 ~1.8"]), (3, ["L 40,38 46,40 ~1.4", "L 74,36 84,38 ~1.2"]), (8, ["D 24,48 1.2", "D 56,42 1.2", "D 36,72 1.2"])]),
]

_nodes, _bn, _ids, _pairs = game.load()
_loc = {}
for m in ('batch01', 'batch02', 'batch03', 'batch04', 'batch05'):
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
