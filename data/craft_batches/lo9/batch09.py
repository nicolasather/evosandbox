# Lô 9: item 401–450 (Item Catalogue, dòng dữ liệu 401–450): cây ăn quả, rau củ, đậu, ngũ cốc, cây công nghiệp.
import sys, math, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
for d in ('lo1', 'lo2', 'lo3', 'lo4', 'lo5', 'lo6', 'lo7', 'lo8'): sys.path.insert(0, HERE + '/../' + d)
import game
from plants import *
from batch04 import slug

def two(a, b, c, d, t1, t2): return [(a, b, t1), (c, d, t2)]
def fr(cx, cy, r, extra=(), leafy=True):
    g = circle(cx, cy, r) + (leaf(cx, cy - r + 2, -50, 16, 0.3, 1.3) + stem(cx, cy - r, cx, cy - r - 6, 1.4) if leafy else [])
    return [(0, g), (3, list(extra)), (8, [])]
def sp(*a, **k): return a

SPEC = [
 ("Pineapple", "đời thật", two("Sunken Garden Bed", "Certified Seed Lot", "Raised Field Agriculture", "Sun", "Gieo giống chứng nhận ở luống chìm.", "Ruộng nâng đón nắng nhiệt đới."),
  [(0, ell(50, 66, 22, 24, 24, 0, 1.8)), (3, [f'L {x},{y} {x+8},{y+8} ~0.9 @0.6' for x in (36, 46, 56) for y in (54, 66, 78)] + [f'L {x+8},{y} {x},{y+8} ~0.9 @0.6' for x in (36, 46, 56) for y in (54, 66, 78)]), (8, leaf(50, 44, -90, 30, 0.2, 1.5, False) + leaf(50, 44, -60, 26, 0.2, 1.5, False) + leaf(50, 44, -120, 26, 0.2, 1.5, False))]),
 ("Avocado", "đời thật", two("Sunken Garden Bed", "Seed Selection", "Forest Garden Plot", "Soil", "Chọn hạt giống ở luống chìm.", "Vườn rừng đất tốt."),
  [(0, ["Q 50,12 28,40 22,62 ~1.8", "Q 22,62 28,88 50,88 ~1.8", "Q 50,88 72,88 78,62 ~1.8", "Q 78,62 72,40 50,12 ~1.8"]), (3, ell(50, 64, 14, 16, 20, 0, 1.4)), (8, circle(50, 64, 6, 1.2) + ["D 50,64 2.5"])]),
 ("Olive", "đời thật", two("Terraced Hillside Field", "Sand", "Orchard Irrigation Basin", "Seed Selection", "Đồi bậc thang đất khô, hợp cây ô liu.", "Vườn tưới chọn hạt giống."),
  [(0, ell(36, 64, 11, 17, 20, 30, 1.8) + ell(64, 58, 11, 17, 20, -30, 1.8)), (3, stem(50, 18, 50, 48, 1.5) + leaf(50, 30, -140, 22, 0.25, 1.3) + leaf(50, 30, -40, 22, 0.25, 1.3)), (8, ["D 34,62 1.5", "D 66,56 1.5"])]),
 ("Lemon", "đời thật", two("Orchard Irrigation Basin", "Seeds Container", "Citrus Fruit", "Soil", "Gieo hạt trong vườn tưới.", "Trồng giống họ cam chanh trong đất."),
  [(0, ell(50, 56, 32, 22, 26, 0, 1.8) + ["Q 18,56 12,56 14,52 ~1.6", "Q 82,56 88,56 86,52 ~1.6"]), (3, leaf(50, 36, -60, 18, 0.3, 1.3)), (8, ["D 40,50 1", "D 58,62 1", "D 64,50 1"])]),
 ("Orange", "đời thật", two("Sunken Garden Bed", "Seed Furrow Marker", "Citrus Fruit", "Sun", "Gieo theo rãnh ở luống chìm.", "Giống họ cam chanh dưới nắng."),
  [(0, circle(50, 56, 30, 1.8)), (3, leaf(50, 28, -50, 18, 0.3, 1.3) + stem(50, 26, 50, 18, 1.5)), (8, ["D 38,48 1", "D 62,52 1", "D 46,68 1", "D 60,70 1"])]),
 ("Onion", "đời thật", two("Raked Seed Bed", "Seeds Preparation", "Raked Seed Bed", "Soil", "Gieo hạt trên luống cào.", "Trồng củ trong đất cào."),
  [(0, bulb(50, 58, 24, True, 2)), (3, stem(50, 24, 50, 10, 1.5) + ["L 40,88 42,94 ~1 @0.7", "L 50,90 50,96 ~1 @0.7", "L 60,88 58,94 ~1 @0.7"]), (8, [])]),
 ("Garlic", "đời thật", two("Raked Seed Bed", "Selected Cereal Seed", "Onion", "Soil", "Gieo giống chọn trên luống cào.", "Củ họ hành trồng trong đất."),
  [(0, bulb(50, 58, 20, True, 3)), (3, ["L 46,32 44,14 ~1.5", "L 54,32 56,14 ~1.5", "Q 44,14 50,8 56,14 ~1.2"]), (8, ["L 50,36 50,76 ~0.8 @0.5"])]),
 ("Carrot", "đời thật", two("Raked Seed Bed", "Graded Seed Grain", "Seed Bed Furrow", "Soil", "Gieo hạt phân loại trên luống cào.", "Rãnh luống đất mềm cho củ."),
  [(0, carrot(50, 40, 92, 14, 3)), (3, [])]),
 ("Cabbage", "đời thật", two("Raked Seed Bed", "Certified Seed Lot", "Manured Agricultural Field", "Rain", "Gieo giống chứng nhận.", "Ruộng ủ phân đón mưa."),
  [(0, head(50, 54, 32, 3)), (3, ["Q 18,60 22,36 40,28 ~1.3", "Q 82,60 78,36 60,28 ~1.3"]), (8, ["L 50,26 50,84 ~0.8 @0.5"])]),
 ("Lettuce", "đời thật", two("Raked Seed Bed", "Seed Selection", "Raked Seed Bed", "Water", "Chọn hạt giống gieo luống.", "Tưới nước luống cào."),
  [(0, leaf(50, 84, -90, 60, 0.35, 1.6, True) + leaf(50, 84, -140, 54, 0.3, 1.5, True) + leaf(50, 84, -40, 54, 0.3, 1.5, True)), (3, leaf(50, 84, -165, 44, 0.3, 1.3, False) + leaf(50, 84, -15, 44, 0.3, 1.3, False)), (8, [])]),
 ("Spinach", "đời thật", two("Raked Seed Bed", "Seed Drill Row", "Manured Agricultural Field", "Water", "Gieo hàng trên luống.", "Ruộng ủ phân tưới nước."),
  [(0, leaf(50, 86, -90, 54, 0.4, 1.7) + leaf(30, 86, -120, 40, 0.38, 1.5) + leaf(70, 86, -60, 40, 0.38, 1.5)), (3, stem(50, 86, 50, 96, 1.5)), (8, [])]),
 ("Cucumber", "đời thật", two("Raked Seed Bed", "Seeds Container", "Raked Seed Bed", "Sun", "Gieo hạt từ túi giống.", "Luống đón nắng."),
  [(0, pod(18, 68, 82, 34, 11, 0, False)), (3, [f'D {x},{y} 1' for x, y in ((34, 62), (44, 56), (54, 54), (64, 48), (72, 44), (30, 70))]), (8, stem(82, 34, 90, 28, 1.5) + leaf(70, 66, 30, 18, 0.3, 1.3))]),
 ("Pumpkin", "đời thật", two("Raked Seed Bed", "Seed Furrow Marker", "Raked Seed Bed", "Time", "Gieo theo rãnh.", "Chờ lớn qua thời gian."),
  [(0, ell(50, 58, 34, 26, 28, 0, 1.8)), (3, ["Q 40,34 28,58 40,84 ~1.2", "Q 50,32 46,58 50,86 ~1.2", "Q 60,34 72,58 60,84 ~1.2"]), (8, stem(50, 32, 52, 18, 2) + leaf(52, 22, -20, 16, 0.3, 1.2, False))]),
 ("Eggplant", "đời thật", two("Seed Bed Furrow", "Seeds Preparation", "Seed Bed Furrow", "Sun", "Gieo hạt trong rãnh luống.", "Rãnh luống đón nắng."),
  [(0, ["Q 30,40 18,70 40,88 ~1.8", "Q 40,88 70,90 72,54 ~1.8", "Q 72,54 70,34 50,32 ~1.8", "Q 50,32 38,34 30,40 ~1.8"]), (3, ["G 40,30 58,30 60,38 38,38 ~1.5"] + stem(50, 30, 52, 16, 2)), (8, ["Q 40,56 46,48 54,52 ~1 @0.6"])]),
 ("Beetroot", "đời thật", two("Seed Bed Furrow", "Graded Seed Grain", "Seed Bed Furrow", "Water", "Gieo hạt phân loại trong rãnh.", "Rãnh luống giữ nước."),
  [(0, bulb(50, 58, 22, False, 2)), (3, ["L 50,80 50,94 ~1.2"] + tuft(50, 38, 3, 24, 50)), (8, [])]),
 ("Radish", "đời thật", two("Seed Bed Furrow", "Certified Seed Lot", "Seed Bed Furrow", "Rain", "Gieo giống chứng nhận trong rãnh.", "Rãnh luống nhận mưa."),
  [(0, ["Q 50,34 22,40 28,62 ~1.8", "Q 28,62 40,76 50,90 ~1.8", "Q 50,90 60,76 72,62 ~1.8", "Q 72,62 78,40 50,34 ~1.8"]), (3, tuft(50, 34, 3, 20, 50)), (8, ["L 50,90 50,96 ~1.2"])]),
 ("Turnip", "đời thật", two("Seed Bed Furrow", "Seeds Container", "Seed Bed Furrow", "Time", "Gieo từ túi giống trong rãnh.", "Củ lớn dần theo thời gian."),
  [(0, ell(50, 60, 26, 24, 24, 0, 1.8)), (3, tuft(50, 36, 3, 22, 56)), (8, ["L 50,82 50,94 ~1.2", "Q 30,52 36,46 44,50 ~1 @0.6"])]),
 ("Sweet Potato", "đời thật", two("Seed Bed Furrow", "Seed Furrow Marker", "Potato Tuber", "Sugar", "Gieo theo rãnh.", "Củ khoai nhiều đường."),
  [(0, ["Q 12,56 30,34 58,40 ~1.8", "Q 58,40 88,48 86,64 ~1.8", "Q 86,64 60,78 30,74 ~1.8", "Q 30,74 14,70 12,56 ~1.8"]), (3, ["Q 30,50 50,48 70,52 ~1 @0.6", "L 22,66 40,68 ~1 @0.6"]), (8, ["D 66,58 1.2", "D 40,60 1.2", "L 86,64 94,66 ~1.5"])]),
 ("Chili Pepper", "đời thật", two("Manured Agricultural Field", "Seeds Preparation", "Peppercorn", "Heat", "Gieo hạt ở ruộng ủ phân.", "Hạt cay chín nhờ nhiệt."),
  [(0, ["Q 24,26 16,50 40,76 ~1.8", "Q 40,76 78,92 78,78 ~1.8", "Q 78,78 56,60 54,40 ~1.8", "Q 54,40 52,26 24,26 ~1.8"]), (3, ["G 22,24 40,18 56,28 52,36 ~1.5"]), (8, stem(30, 22, 24, 10, 2))]),
 ("Celery", "đời thật", two("Manured Agricultural Field", "Selected Cereal Seed", "Manured Agricultural Field", "Sun", "Gieo giống chọn ở ruộng ủ phân.", "Ruộng ủ phân đón nắng."),
  [(0, [f'L {x},88 {x+dx},40 ~2.4' for x, dx in ((38, -6), (46, -2), (54, 2), (62, 6))]), (3, tuft(32, 40, 2, 22, 40) + tuft(48, 40, 2, 24, 30) + tuft(68, 40, 2, 22, 40)), (8, [f'L {x},84 {x+dx},46 ~0.8 @0.6' for x, dx in ((42, -4), (50, 0), (58, 4))])]),
 ("Cauliflower", "đời thật", two("Manured Agricultural Field", "Graded Seed Grain", "Cabbage", "Sun", "Gieo hạt phân loại.", "Họ cải bắp nở hoa nhờ nắng."),
  [(0, circle(34, 44, 12) + circle(52, 36, 14) + circle(68, 46, 12) + circle(42, 58, 12) + circle(60, 60, 12)), (3, leaf(50, 86, -130, 34, 0.3, 1.4) + leaf(50, 86, -50, 34, 0.3, 1.4) + leaf(50, 86, -90, 28, 0.3, 1.4)), (8, [])]),
 ("Broccoli", "đời thật", two("Manured Agricultural Field", "Certified Seed Lot", "Cabbage", "Rain", "Gieo giống chứng nhận.", "Họ cải bắp mưa nhiều."),
  [(0, circle(30, 38, 12) + circle(50, 30, 14) + circle(70, 38, 12) + circle(40, 50, 11) + circle(60, 50, 11)), (3, ["P 44,60 42,92 ~2", "P 56,60 58,92 ~2", "L 40,92 60,92 ~1.8"]), (8, ["D 30,38 1", "D 50,30 1", "D 70,38 1"])]),
 ("Leek", "đời thật", two("Manured Agricultural Field", "Seed Drill Row", "Onion", "Water", "Gieo hàng ở ruộng ủ phân.", "Họ hành cần nước."),
  [(0, ["G 44,92 56,92 56,50 44,50 ~1.8"]), (3, leaf(50, 50, -110, 38, 0.25, 1.5) + leaf(50, 50, -70, 38, 0.25, 1.5) + leaf(50, 50, -90, 40, 0.2, 1.5)), (8, ["L 50,92 50,98 ~1.2", "L 44,70 56,70 ~0.9 @0.6"])]),
 ("Zucchini", "đời thật", two("Manured Agricultural Field", "Seed Furrow Marker", "Pumpkin", "Water", "Gieo theo rãnh.", "Họ bí tưới nước."),
  [(0, pod(14, 72, 82, 36, 12, 0, False)), (3, ["L 24,70 70,42 ~1 @0.6", "L 34,76 80,48 ~1 @0.6"]), (8, ["G 80,34 88,28 90,36 82,40 ~1.4"] + leaf(60, 78, 10, 18, 0.3, 1.2, False))]),
 ("Pea", "đời thật", two("Legume Rotation Field", "Seeds Preparation", "Contour Planted Field", "Seed Selection", "Luân canh đậu.", "Chọn hạt giống trên ruộng đường đồng mức."),
  [(0, pod(14, 62, 86, 40, 11, 5)), (3, ["L 86,40 92,32 ~1.4"] + stem(14, 62, 8, 70, 1.4)), (8, [])]),
 ("Lentil", "đời thật", two("Legume Rotation Field", "Graded Seed Grain", "Legume Rotation Field", "Sun", "Luân canh đậu.", "Ruộng đậu nắng."),
  [(0, ["P 14,52 36,40 58,52 36,64 14,52 ~1.8", "P 44,70 66,58 88,70 66,82 44,70 ~1.8", "P 50,30 70,18 90,30 70,42 50,30 ~1.8"]), (3, ["L 14,52 58,52 ~1 @0.6", "L 44,70 88,70 ~1 @0.6", "L 50,30 90,30 ~1 @0.6"]), (8, ["Q 14,52 36,48 58,52 ~0.8 @0.4", "Q 44,70 66,66 88,70 ~0.8 @0.4"])]),
 ("Chickpea", "đời thật", two("Legume Rotation Field", "Certified Seed Lot", "Legume Rotation Field", "Sand", "Luân canh đậu.", "Đậu chịu hạn trên đất cát."),
  [(0, ["Q 18,60 16,36 40,30 ~1.8", "Q 40,30 66,28 72,56 ~1.8", "Q 72,56 70,84 44,84 ~1.8", "Q 44,84 20,84 18,60 ~1.8", "P 40,30 46,14 56,30 ~1.8"]), (3, ["Q 46,20 44,50 46,84 ~1.2 @0.6", "Q 30,50 36,60 30,72 ~1 @0.5"]), (8, ["Q 80,70 84,60 90,66 ~1.2", "Q 90,66 94,76 84,80 ~1.2", "Q 84,80 76,82 80,70 ~1.2"])]),
 ("Common Bean", "đời thật", two("Legume Rotation Field", "Seed Selection", "Maize", "Legume Rotation Field", "Luân canh đậu.", "Đậu leo theo thân ngô."),
  [(0, ["Q 20,50 14,70 34,74 ~1.8", "Q 34,74 56,78 72,52 ~1.8", "Q 72,52 76,34 54,36 ~1.8", "Q 54,36 36,34 20,50 ~1.8"]), (3, ["Q 30,52 44,48 60,44 ~1.1"]), (8, ["D 36,58 1.5", "D 48,52 1.5", "D 60,48 1.5"])]),
 ("Peanut", "đời thật", two("Legume Rotation Field", "Seed Drill Row", "Soil", "Legume Rotation Field", "Gieo hàng đậu.", "Quả đậu phộng chín trong đất."),
  [(0, ell(34, 50, 14, 10, 20, -20, 1.8) + ell(60, 58, 14, 10, 20, -20, 1.8)), (3, ["L 46,56 48,52 ~1.5", "Q 22,44 34,42 44,46 ~0.9 @0.5", "Q 48,64 60,60 72,62 ~0.9 @0.5"]), (8, ["L 8,86 92,86 ~1.2", "L 34,60 34,86 ~1 @0.6"])]),
 ("Mung Bean", "đời thật", two("Legume Rotation Field", "Seeds Container", "Legume Rotation Field", "Heat", "Gieo từ túi giống.", "Đậu mùa nóng."),
  [(0, ["Q 50,90 44,60 56,34 ~2.2", "Q 56,34 64,22 74,20 ~2.2"] + leaf(56, 34, -150, 16, 0.4, 1.4) + leaf(56, 34, -20, 16, 0.4, 1.4) + ell(50, 90, 9, 6, 16, 0, 1.6)), (3, ["Q 20,84 24,76 30,84 ~1 @0.6", "Q 76,84 80,76 86,84 ~1 @0.6", "L 24,88 30,88 ~0.9 @0.5"] + ell(24, 86, 5, 3.5, 12, 0, 1.2) + ell(80, 86, 5, 3.5, 12, 0, 1.2)), (8, ["D 24,86 1", "D 80,86 1"])]),
 ("Broad Bean", "đời thật", two("Legume Rotation Field", "Seed Furrow Marker", "Legume Rotation Field", "Wind", "Gieo theo rãnh.", "Đậu chịu gió."),
  [(0, pod(12, 70, 88, 34, 12, 3)), (3, ["L 12,70 6,78 ~1.5"]), (8, ["Q 28,58 52,60 76,44 ~0.9 @0.5"])]),
 ("Alfalfa", "đời thật", two("Contour Planted Field", "Seeds Preparation", "Contour Planted Field", "Water", "Gieo trên ruộng đồng mức.", "Cỏ linh lăng ham nước."),
  [(0, stem(50, 90, 50, 24, 1.6) + leaf(50, 70, -150, 18, 0.3, 1.2, False) + leaf(50, 70, -30, 18, 0.3, 1.2, False) + leaf(50, 52, -150, 16, 0.3, 1.2, False) + leaf(50, 52, -30, 16, 0.3, 1.2, False) + leaf(50, 34, -150, 14, 0.3, 1.2, False) + leaf(50, 34, -30, 14, 0.3, 1.2, False)), (3, circle(50, 18, 6, 1.4)), (8, ["D 50,18 1.5"])]),
 ("Clover", "đời thật", two("Contour Planted Field", "Selected Cereal Seed", "Contour Planted Field", "Rain", "Gieo giống chọn.", "Cỏ ba lá nhờ mưa."),
  [(0, leaf(50, 50, -90, 26, 0.55, 1.6) + leaf(50, 50, 30, 26, 0.55, 1.6) + leaf(50, 50, 150, 26, 0.55, 1.6)), (3, stem(50, 50, 52, 94, 1.5)), (8, ["D 50,50 1.8"])]),
 ("Lupin", "đời thật", two("Contour Planted Field", "Graded Seed Grain", "Contour Planted Field", "Sun", "Gieo hạt phân loại.", "Hoa lupin nắng."),
  [(0, stem(50, 92, 50, 20, 1.6) + [f'C {50+(-5 if i%2 else 5)},{22+i*8} 5 ~1.3' for i in range(7)]), (3, leaf(50, 86, -140, 24, 0.3, 1.3, False) + leaf(50, 86, -40, 24, 0.3, 1.3, False)), (8, [])]),
 ("Barley", "đời thật", two("Cross Ploughing System", "Seeds Preparation", "Raised Field Agriculture", "Seed Selection", "Gieo hạt qua hệ cày chéo.", "Ruộng nâng chọn hạt giống."),
  [(0, ear(50, 18, 90, 5, 11, True)), (3, []), (8, [])]),
 ("Oat", "đời thật", two("Cross Ploughing System", "Selected Cereal Seed", "Raised Field Agriculture", "Seeds Preparation", "Cày chéo gieo giống chọn.", "Ruộng nâng gieo hạt."),
  [(0, stem(50, 94, 50, 30, 1.6) + ["Q 50,30 24,34 22,52 ~1.4", "Q 50,30 76,34 78,52 ~1.4", "Q 50,34 42,46 38,62 ~1.4", "Q 50,34 58,46 62,62 ~1.4"]), (3, [ell(22, 56, 4, 8, 12, 0, 1.2)[0], ell(78, 56, 4, 8, 12, 0, 1.2)[0], ell(38, 66, 4, 8, 12, 0, 1.2)[0], ell(62, 66, 4, 8, 12, 0, 1.2)[0]]), (8, [])]),
 ("Rye", "đời thật", two("Cross Ploughing System", "Graded Seed Grain", "Cross Ploughing System", "Ice", "Cày chéo gieo hạt phân loại.", "Lúa mạch đen chịu lạnh."),
  [(0, ear(50, 16, 92, 6, 9, True)), (3, ["L 50,92 50,98 ~1.2"]), (8, [])]),
 ("Sorghum", "đời thật", two("Cross Ploughing System", "Certified Seed Lot", "Cross Ploughing System", "Sun", "Cày chéo gieo giống chứng nhận.", "Cao lương ưa nắng."),
  [(0, stem(50, 94, 50, 46, 1.8) + ell(50, 30, 18, 24, 22, 0, 1.8)), (3, [f'D {50+dx},{18+dy} 1.5' for dx, dy in ((-8, 4), (0, 0), (8, 4), (-8, 16), (0, 12), (8, 16), (-4, 26), (4, 26))] + leaf(50, 80, -150, 24, 0.3, 1.3, False)), (8, [])]),
 ("Millet", "đời thật", two("Cross Ploughing System", "Seed Selection", "Cross Ploughing System", "Sand", "Cày chéo chọn hạt giống.", "Kê chịu hạn trên đất cát."),
  [(0, stem(50, 94, 50, 40, 1.6) + ["Q 50,40 20,20 30,10 ~1.6", "Q 50,40 80,20 70,10 ~1.6", "Q 50,40 50,10 50,8 ~1.6"]), (3, [f'D {x},{y} 1.4' for x, y in ((28, 16), (34, 22), (24, 24), (72, 16), (66, 22), (76, 24), (50, 14), (50, 22), (46, 30), (54, 30))]), (8, [])]),
 ("Buckwheat", "đời thật", two("Cross Ploughing System", "Seed Drill Row", "Cross Ploughing System", "Rain", "Cày chéo gieo hàng.", "Kiều mạch nhờ mưa."),
  [(0, [f'G {x},{y} {x+8},{y+8} {x},{y+16} {x-8},{y+8} ~1.4' for x, y in ((50, 20), (34, 40), (66, 40), (50, 56))]), (3, stem(50, 72, 50, 94, 1.5) + leaf(50, 84, -140, 20, 0.3, 1.2, False)), (8, [])]),
 ("Quinoa", "đời thật", two("Cross Ploughing System", "Seeds Container", "Cross Ploughing System", "Wind", "Gieo từ túi giống.", "Diêm mạch vùng cao gió."),
  [(0, stem(50, 94, 50, 36, 1.8) + [f'C {x},{y} 5 ~1.3' for x, y in ((50, 20), (38, 28), (62, 28), (44, 38), (56, 38), (32, 40), (68, 40))]), (3, leaf(50, 80, -145, 22, 0.3, 1.2, False) + leaf(50, 68, -35, 22, 0.3, 1.2, False)), (8, [])]),
 ("Sugar Beet", "đời thật", two("Cross Ploughing System", "Seed Furrow Marker", "Beetroot", "Sugar", "Gieo theo rãnh.", "Củ cải cho đường."),
  [(0, ["Q 50,36 18,44 30,68 ~1.8", "Q 30,68 44,86 50,94 ~1.8", "Q 50,94 56,86 70,68 ~1.8", "Q 70,68 82,44 50,36 ~1.8"]), (3, tuft(50, 36, 4, 26, 70)), (8, ["L 36,54 46,70 ~0.9 @0.6", "L 64,54 54,70 ~0.9 @0.6"])]),
 ("Sunflower", "đời thật", two("Level Basin Irrigation", "Seeds Preparation", "Level Basin Irrigation", "Sun", "Tưới bể phẳng, gieo hạt.", "Hoa hướng dương hướng về nắng."),
  [(0, circle(50, 40, 14) + [f'Q {F(50+18*math.cos(math.radians(a)))},{F(40+18*math.sin(math.radians(a)))} {F(50+28*math.cos(math.radians(a+14)))},{F(40+28*math.sin(math.radians(a+14)))} {F(50+34*math.cos(math.radians(a)))},{F(40+34*math.sin(math.radians(a)))} ~1.3' for a in range(0, 360, 30)]), (3, stem(50, 56, 50, 96, 1.8) + leaf(50, 80, -150, 20, 0.3, 1.3) + leaf(50, 72, -30, 20, 0.3, 1.3)), (8, ["D 50,40 2", "D 44,36 1.2", "D 56,36 1.2", "D 44,44 1.2", "D 56,44 1.2"])]),
 ("Rapeseed", "đời thật", two("Level Basin Irrigation", "Graded Seed Grain", "Vegetable Oil", "Level Basin Irrigation", "Gieo hạt phân loại.", "Cây lấy dầu thực vật."),
  [(0, stem(50, 94, 50, 24, 1.6) + stem(50, 62, 30, 40, 1.4) + stem(50, 52, 70, 32, 1.4)), (3, [f'C {x},{y} 3.5 ~1.2' for x, y in ((50, 20), (40, 24), (60, 24), (28, 36), (72, 28), (24, 42), (34, 44))]), (8, ["D 50,20 1", "D 28,36 1", "D 72,28 1"])]),
 ("Sesame", "đời thật", two("Level Basin Irrigation", "Certified Seed Lot", "Level Basin Irrigation", "Heat", "Gieo giống chứng nhận.", "Mè ưa nóng."),
  [(0, ["G 40,20 60,20 62,80 38,80 ~1.8"]), (3, ["L 50,20 50,80 ~1 @0.6", "L 40,50 60,50 ~1 @0.6"]), (8, ["D 44,30 1.2", "D 56,34 1.2", "D 46,62 1.2", "D 56,70 1.2"] + leaf(50, 80, -140, 20, 0.3, 1.2, False))]),
 ("Flax Seed", "đời thật", two("Level Basin Irrigation", "Seed Selection", "Cloth", "Level Basin Irrigation", "Chọn hạt giống.", "Cây lấy sợi vải lanh."),
  [(0, stem(50, 94, 50, 26, 1.4) + leaf(50, 80, -130, 16, 0.2, 1.1, False) + leaf(50, 70, -50, 16, 0.2, 1.1, False) + leaf(50, 58, -130, 14, 0.2, 1.1, False) + leaf(50, 46, -50, 14, 0.2, 1.1, False)), (3, circle(50, 20, 8, 1.6) + circle(34, 30, 5, 1.2) + circle(66, 30, 5, 1.2)), (8, ["D 50,20 1.5"])]),
 ("Hemp Plant", "đời thật", two("Level Basin Irrigation", "Seed Drill Row", "Rope", "Level Basin Irrigation", "Gieo hàng.", "Cây lấy sợi làm dây thừng."),
  [(0, stem(50, 94, 50, 30, 1.6) + [f'Q 50,{y} {50+dx*0.5},{y-12} {50+dx},{y-14} ~1.2' for y, dx in ((80, -26), (80, 26), (62, -24), (62, 24), (46, -20), (46, 20))]), (3, leaf(50, 30, -90, 20, 0.2, 1.3)), (8, [])]),
 ("Tobacco Plant", "đời thật", two("Level Basin Irrigation", "Seeds Container", "Smoke", "Level Basin Irrigation", "Gieo từ túi giống.", "Lá khô làm khói."),
  [(0, leaf(50, 90, -90, 66, 0.45, 1.7) + leaf(50, 90, -130, 52, 0.4, 1.5) + leaf(50, 90, -50, 52, 0.4, 1.5)), (3, stem(50, 90, 50, 98, 1.6)), (8, [])]),
 ("Cotton Plant", "đời thật", two("Level Basin Irrigation", "Seed Furrow Marker", "Cotton Boll", "Soil", "Gieo theo rãnh.", "Quả bông mọc trong đất."),
  [(0, stem(50, 94, 50, 56, 1.6) + circle(38, 44, 10) + circle(52, 36, 11) + circle(64, 46, 10)), (3, ["Q 38,54 30,60 28,66 ~1.4", "Q 50,48 40,62 46,66 ~1.2", "Q 64,56 74,62 72,68 ~1.4"] + leaf(50, 80, -140, 22, 0.3, 1.2, False) + leaf(50, 70, -40, 22, 0.3, 1.2, False)), (8, [])]),
 ("Jute", "đời thật", two("Field Water Furrow", "Seeds Preparation", "Rope", "Field Water Furrow", "Gieo hạt ở rãnh nước.", "Sợi đay bện dây."),
  [(0, stem(46, 94, 46, 14, 1.6) + stem(54, 94, 54, 20, 1.6) + leaf(46, 30, -150, 22, 0.25, 1.2, False) + leaf(54, 40, -30, 22, 0.25, 1.2, False) + leaf(46, 56, -150, 20, 0.25, 1.2, False) + leaf(54, 66, -30, 20, 0.25, 1.2, False)), (3, ["L 40,94 60,94 ~1.5"]), (8, [])]),
]

# Công thức thứ 2 làm sâu (20/12/2026): cây + công cụ/chế biến cụ thể.
_OV = {'Pineapple': ('Orchard Irrigation Basin', 'Wicker Carry Basket', 'Quả vườn tưới, gom bằng giỏ.'), 'Avocado': ('Apple grafting', 'Forest Garden Plot', 'Ghép cành cây ăn quả ở vườn rừng.'), 'Olive': ('Vegetable Oil', 'Terrace farming', 'Dầu ép từ cây trồng ở ruộng bậc thang.'), 'Lemon': ('Citrus grafting', 'Citrus Fruit', 'Ghép cành họ cam chanh.'), 'Orange': ('Citrus grafting', 'Shallow Harvest Basket', 'Ghép cành cam, hái bằng giỏ nông.'), 'Onion': ('Pickled Vegetable Jar', 'Hoe', 'Củ muối dưa, cuốc đất lấy củ.'), 'Garlic': ('Onion', 'Underground Root Cellar', 'Họ hành, ủ củ trong hầm.'), 'Carrot': ('Stew', 'Wooden Digging Stick', 'Củ nấu hầm, đào bằng gậy.'), 'Cabbage': ('Manured Agricultural Field', 'Spade Cultivation Tool', 'Ruộng bón phân, xới bằng mai.'), 'Lettuce': ('Greenhouse', 'Water', 'Rau lá trồng nhà kính, tưới nước.'), 'Spinach': ('Greenhouse', 'Forged Iron Agricultural Hoe', 'Rau lá nhà kính, xới bằng cuốc sắt.'), 'Cucumber': ('Pickles', 'Water', 'Dưa chuột muối chua.'), 'Pumpkin': ('Stew', 'Cellar Storage Room', 'Bí nấu hầm, trữ trong hầm.'), 'Eggplant': ('Stew', 'Greenhouse', 'Cà nấu hầm, trồng nhà kính.'), 'Beetroot': ('Pickles', 'Spade Cultivation Tool', 'Củ dền muối, đào bằng mai.'), 'Radish': ('Sun Dried Vegetables', 'Hoe', 'Củ phơi nắng, cuốc đất.'), 'Turnip': ('Underground Root Cellar', 'Wooden Digging Stick', 'Củ cất hầm, đào bằng gậy.'), 'Sweet Potato': ('Potato Tuber', 'Cellar Storage Room', 'Củ họ khoai, trữ hầm.'), 'Chili Pepper': ('Peppercorn', 'Spice trade', 'Gia vị cay buôn bán.'), 'Celery': ('Stew', 'Level Basin Irrigation', 'Rau nấu hầm, cần nước tưới ngập.'), 'Cauliflower': ('Cabbage', 'Greenhouse', 'Họ cải trồng nhà kính.'), 'Broccoli': ('Cabbage', 'Hoe', 'Họ cải, vun gốc bằng cuốc.'), 'Leek': ('Onion', 'Level Basin Irrigation', 'Họ hành, tưới ngập.'), 'Zucchini': ('Pumpkin', 'Shallow Harvest Basket', 'Họ bí, hái bằng giỏ nông.'), 'Pea': ('Stew', 'Legume Rotation Field', 'Đậu nấu hầm, luân canh đậu.'), 'Lentil': ('Porridge', 'Legume Rotation Field', 'Cháo đậu, luân canh đậu.'), 'Chickpea': ('Flour', 'Legume Rotation Field', 'Bột đậu, luân canh đậu.'), 'Common Bean': ('Maize', 'Legume Rotation Field', 'Ngô và đậu trồng xen.'), 'Peanut': ('Vegetable Oil', 'Legume Rotation Field', 'Dầu từ đậu luân canh.'), 'Mung Bean': ('Food Drying Rack', 'Legume Rotation Field', 'Đậu phơi trên giàn.'), 'Broad Bean': ('Winnowing Basket', 'Legume Rotation Field', 'Đậu sảy bằng nia.'), 'Alfalfa': ('Milk', 'Contour Planted Field', 'Cỏ làm thức ăn cho bò sữa.'), 'Clover': ('Honey', 'Contour Planted Field', 'Cỏ ba lá cho mật ong.'), 'Lupin': ('Soybean', 'Contour Planted Field', 'Họ đậu cải tạo đất.'), 'Barley': ('Beer', 'Raised Field Agriculture', 'Mạch nha ủ bia.'), 'Oat': ('Porridge', 'Raised Field Agriculture', 'Yến mạch nấu cháo.'), 'Rye': ('Bread', 'Cross Ploughing System', 'Bánh mì đen từ lúa mạch đen.'), 'Sorghum': ('Syrup', 'Cross Ploughing System', 'Cao lương ép xi-rô.'), 'Millet': ('Flour', 'Cross Ploughing System', 'Bột kê.'), 'Buckwheat': ('Pasta', 'Cross Ploughing System', 'Mì kiều mạch.'), 'Quinoa': ('Grain Sifting Sieve', 'Cross Ploughing System', 'Sàng rửa hạt diêm mạch.'), 'Sunflower': ('Vegetable Oil', 'Forged Iron Sickle', 'Dầu hướng dương, cắt đầu hoa bằng liềm sắt.'), 'Sesame': ('Rotary Hand Mill', 'Level Basin Irrigation', 'Xay hạt vừng, tưới ngập.'), 'Flax Seed': ('Linen', 'Level Basin Irrigation', 'Cây lanh dệt vải lanh.'), 'Cotton Plant': ('Cotton Boll', 'Shallow Harvest Basket', 'Hái quả bông bằng giỏ.'), 'Sisal': ('Rope', 'Wooden Digging Stick', 'Sợi dứa bện dây, nhổ bằng gậy.'), 'Tea Plant': ('Tea Leaf', 'Tea infuser', 'Lá trà pha bằng dụng cụ ủ trà.'), 'Coffee Plant': ('Coffee Bean', 'Coffee roasting', 'Hạt cà phê rang.'), 'Cocoa Tree': ('Cocoa Bean', 'Fermentation', 'Hạt cacao ủ lên men.'), 'Basil': ('Pestle And Mortar Set', 'Medicinal Herb Garden', 'Giã lá thảo mộc.'), 'Mint': ('Healing Infusion Bowl', 'Medicinal Herb Garden', 'Pha thảo mộc thành nước hãm.'), 'Thyme': ('Powdered Dried Herbs', 'Medicinal Herb Garden', 'Bột thảo mộc khô.'), 'Rosemary': ('Air Dried Herbs', 'Medicinal Herb Garden', 'Thảo mộc phơi gió.'), 'Oregano': ('Food Drying Rack', 'Medicinal Herb Garden', 'Sấy thảo mộc trên giàn.'), 'Parsley': ('Stew', 'Medicinal Herb Garden', 'Rau thơm cho món hầm.'), 'Coriander': ('Spice trade', 'Medicinal Herb Garden', 'Gia vị buôn bán.'), 'Lime Fruit': ('Citrus Fruit', 'Ship', 'Chanh cho thủy thủ trên tàu.'), 'Grapefruit': ('Citrus grafting', 'Orchard Irrigation Basin', 'Ghép cành bưởi chùm, vườn tưới.'), 'Persimmon': ('Food Drying Rack', 'Forest Garden Plot', 'Hồng phơi sấy.'), 'Guava': ('Syrup', 'Sunken Garden Bed', 'Ổi nấu xi-rô.'), 'Lychee': ('Wicker Carry Basket', 'Terraced Hillside Field', 'Hái vải ở sườn đồi bậc thang.'), 'Durian': ('Primary Fruit Ferment', 'Forest Garden Plot', 'Quả nặng mùi lên men.'), 'Jackfruit': ('Stew', 'Sunken Garden Bed', 'Mít nấu hầm.'), 'Cranberry': ('Shallow Harvest Basket', 'Forest Garden Plot', 'Hái quả mọng bằng giỏ nông.'), 'Blueberry': ('Syrup', 'Orchard Irrigation Basin', 'Quả mọng nấu xi-rô.'), 'Strawberry': ('Raked Seed Bed', 'Greenhouse', 'Dâu trồng nhà kính.'), 'Raspberry': ('Raked Seed Bed', 'Primary Fruit Ferment', 'Mâm xôi lên men.'), 'Watermelon': ('Level Basin Irrigation', 'Sunken Garden Bed', 'Dưa hấu cần nhiều nước.'), 'Melon': ('Silk Road', 'Raked Seed Bed', 'Dưa theo Con đường tơ lụa.'), 'Asparagus': ('Branching Field Furrow', 'Spade Cultivation Tool', 'Đào măng tây bằng mai.'), 'Kale': ('Branching Field Furrow', 'Greenhouse', 'Cải xoăn nhà kính.'), 'Okra': ('Stew', 'Branching Field Furrow', 'Đậu bắp nấu hầm.'), 'Taro': ('Level Basin Irrigation', 'Branching Field Furrow', 'Khoai môn tưới ngập.'), 'Yam': ('Underground Root Cellar', 'Fallow Field Regime', 'Củ mài trữ hầm.'), 'Bok Choy': ('Soy Sauce', 'Fallow Field Regime', 'Cải chíp xào xì dầu.'), 'Sweet Corn': ('Maize', 'Sugar', 'Ngô ngọt thêm đường.'), 'Bell Pepper': ('Chili Pepper', 'Greenhouse', 'Ớt chuông nhà kính.'), 'Ginger Root': ('Spice trade', 'Fallow Field Regime', 'Gừng buôn bán.'), 'Turmeric Root': ('Ginger Root', 'Plant Yellow Dye', 'Nghệ cho thuốc nhuộm vàng.'), 'Horseradish': ('Pestle And Mortar Set', 'Fallow Field Regime', 'Giã củ cải ngựa.'), 'Sage Herb': ('Air Dried Herbs', 'Slash And Char Field', 'Xô thơm phơi gió.'), 'Lavender': ('Shrine Incense Burner', 'Slash And Char Field', 'Oải hương xông.'), 'Aloe Vera': ('Medicinal Oil Infusion', 'Slash And Char Field', 'Dầu thuốc từ lô hội.'), 'Chamomile': ('Healing Infusion Bowl', 'Slash And Char Field', 'Hoa cúc pha nước hãm.'), 'Ginseng': ('Apothecary Remedy Jar', 'Slash And Char Field', 'Nhân sâm trong lọ thuốc.'), 'Cinnamon Tree': ('Spice trade', 'Slash And Char Field', 'Quế buôn bán.'), 'Clove Tree': ('Arabian Incense Caravan', 'Slash And Char Field', 'Đinh hương theo đoàn buôn.'), 'Nutmeg Tree': ('Silk Road spice routes', 'Slash And Char Field', 'Nhục khấu theo đường gia vị.')}
for _i,_s in enumerate(SPEC):
    if _s[0] in _OV:
        _a,_b,_t=_OV[_s[0]]
        SPEC[_i]=(_s[0],_s[1],[_s[2][0],(_a,_b,_t)],_s[3])

_nodes, _bn, _ids, _pairs = game.load()
_loc = {}
for m in ('batch01', 'batch02', 'batch03', 'batch04', 'batch05', 'batch06', 'batch07', 'batch08'):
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
