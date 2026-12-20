# Lô 10: item 451–500 (Item Catalogue, dòng dữ liệu 451–500): cây công nghiệp, thảo dược, quả, rau củ, đồ dùng bàn ăn.
import sys, math, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
for d in ('lo1', 'lo2', 'lo3', 'lo4', 'lo5', 'lo6', 'lo7', 'lo8', 'lo9'): sys.path.insert(0, HERE + '/../' + d)
import game
from plants import *
from batch04 import slug

def two(a, b, c, d, t1, t2): return [(a, b, t1), (c, d, t2)]
def sprig(n=3, leafy=1.0, ang=35, ln=20, top=None):
    out = stem(50, 94, 50, 24, 1.6)
    for i in range(n):
        y = 82 - i * (50 / max(n, 1))
        out += leaf(50, y, -90 - ang, ln * leafy, 0.3, 1.2, False) + leaf(50, y, -90 + ang, ln * leafy, 0.3, 1.2, False)
    return out
def fruit(cx, cy, r, ry=None, extra=(), stemv=True):
    ry = ry or r
    g = ell(cx, cy, r, ry, 28, 0, 1.8)
    if stemv: g += stem(cx, cy - ry, cx, cy - ry - 8, 1.6) + leaf(cx, cy - ry - 4, -45, 16, 0.3, 1.2, False)
    return [(0, g), (3, list(extra)), (8, [])]
def berries(pos, r=7):
    return [c for x, y in pos for c in circle(x, y, r, 1.6)]
def tree(trunk=True):
    return stem(50, 94, 50, 56, 2.2) + leaf(50, 60, -150, 30, 0.35, 1.4) + leaf(50, 60, -30, 30, 0.35, 1.4) + leaf(50, 60, -90, 34, 0.3, 1.4)

SPEC = [
 ("Sisal", "đời thật", two("Field Water Furrow", "Selected Cereal Seed", "Rope", "Sun", "Gieo giống ở rãnh nước.", "Sợi xơ cây bện thành dây dưới nắng."),
  [(0, [f'Q 50,92 {50+dx*0.4},{60} {50+dx},{14} ~1.6' for dx in (-34, -18, 0, 18, 34)]), (3, [f'Q 50,92 {50+dx*0.3},{62} {50+dx*0.8},{24} ~0.9 @0.5' for dx in (-26, 0, 26)]), (8, [])]),
 ("Tea Plant", "đời thật", two("Field Water Furrow", "Graded Seed Grain", "Tea Leaf", "Soil", "Gieo hạt ở rãnh nước.", "Lá trà trồng thành cây."),
  [(0, stem(50, 94, 50, 40, 1.8) + leaf(50, 40, -90, 20, 0.3, 1.5) + leaf(50, 58, -145, 24, 0.3, 1.5) + leaf(50, 58, -35, 24, 0.3, 1.5) + leaf(50, 76, -150, 24, 0.3, 1.5) + leaf(50, 76, -30, 24, 0.3, 1.5)), (3, circle(34, 34, 5, 1.3) + circle(66, 40, 5, 1.3)), (8, ["D 34,34 1.2", "D 66,40 1.2"])]),
 ("Coffee Plant", "đời thật", two("Field Water Furrow", "Certified Seed Lot", "Coffee Bean", "Soil", "Gieo giống chứng nhận ở rãnh nước.", "Hạt cà phê mọc thành cây."),
  [(0, stem(50, 94, 50, 30, 1.8) + leaf(50, 40, -145, 24, 0.3, 1.5) + leaf(50, 40, -35, 24, 0.3, 1.5) + leaf(50, 64, -150, 24, 0.3, 1.5) + leaf(50, 64, -30, 24, 0.3, 1.5)), (3, ell(34, 50, 5, 7, 14, 0, 1.4) + ell(66, 56, 5, 7, 14, 0, 1.4) + ell(36, 74, 5, 7, 14, 0, 1.4)), (8, ["L 34,45 34,55 ~0.8 @0.6", "L 66,51 66,61 ~0.8 @0.6", "L 36,69 36,79 ~0.8 @0.6"])]),
 ("Cocoa Tree", "đời thật", two("Field Water Furrow", "Seed Selection", "Cocoa Bean", "Soil", "Chọn hạt giống ở rãnh nước.", "Hạt cacao mọc thành cây."),
  [(0, stem(50, 94, 50, 26, 2.2) + ell(32, 52, 9, 16, 20, -15, 1.8) + ell(68, 60, 9, 16, 20, 15, 1.8)), (3, ["L 32,40 36,46 ~0.9 @0.5", "L 32,52 32,64 ~0.9 @0.5", "L 68,48 64,56 ~0.9 @0.5", "L 68,60 68,72 ~0.9 @0.5"] + leaf(50, 30, -140, 22, 0.3, 1.3, False) + leaf(50, 30, -40, 22, 0.3, 1.3, False)), (8, [])]),
 ("Basil", "đời thật", two("Medicinal Herb Garden", "Seeds Preparation", "Medicinal Herb Garden", "Sun", "Gieo hạt ở vườn thảo dược.", "Húng quế ưa nắng."),
  [(0, stem(50, 94, 50, 36, 1.6) + leaf(50, 40, -90, 22, 0.45, 1.6) + leaf(50, 60, -150, 26, 0.45, 1.6) + leaf(50, 60, -30, 26, 0.45, 1.6) + leaf(50, 80, -160, 24, 0.45, 1.5) + leaf(50, 80, -20, 24, 0.45, 1.5)), (3, []), (8, [])]),
 ("Mint", "đời thật", two("Medicinal Herb Garden", "Selected Cereal Seed", "Medicinal Herb Garden", "Water", "Gieo giống chọn ở vườn thảo dược.", "Bạc hà ưa ẩm."),
  [(0, stem(50, 94, 50, 30, 1.6) + leaf(50, 34, -120, 24, 0.35, 1.5) + leaf(50, 34, -60, 24, 0.35, 1.5) + leaf(50, 58, -130, 26, 0.35, 1.5) + leaf(50, 58, -50, 26, 0.35, 1.5) + leaf(50, 80, -140, 24, 0.35, 1.5) + leaf(50, 80, -40, 24, 0.35, 1.5)), (3, ["P 44,28 50,20 56,28 ~1.3"]), (8, [])]),
 ("Thyme", "đời thật", two("Medicinal Herb Garden", "Graded Seed Grain", "Medicinal Herb Garden", "Sand", "Gieo hạt phân loại.", "Cỏ xạ hương trên đất khô."),
  [(0, ["Q 50,94 46,60 30,30 ~1.4", "Q 50,94 54,60 70,30 ~1.4", "Q 50,94 50,60 50,20 ~1.4"] + [c for x, y in ((30, 30), (34, 44), (70, 30), (66, 44), (50, 20), (48, 36), (52, 50)) for c in circle(x, y, 3.5, 1.2)]), (3, []), (8, [])]),
 ("Rosemary", "đời thật", two("Medicinal Herb Garden", "Certified Seed Lot", "Medicinal Herb Garden", "Wind", "Gieo giống chứng nhận.", "Hương thảo chịu gió."),
  [(0, stem(50, 94, 50, 18, 1.8) + [f'L 50,{y} {50+dx},{y-12} ~1.3' for y in (30, 42, 54, 66, 78) for dx in (-14, 14)]), (3, []), (8, [])]),
 ("Oregano", "đời thật", two("Medicinal Herb Garden", "Seed Selection", "Medicinal Herb Garden", "Rain", "Chọn hạt giống.", "Kinh giới cay nhờ mưa."),
  [(0, stem(50, 94, 50, 30, 1.6) + [c for y, dx in ((34, 12), (50, -14), (66, 14), (80, -12)) for c in leaf(50, y + 8, -90 + (40 if dx > 0 else -40), 18, 0.5, 1.4, False)]), (3, circle(50, 24, 6, 1.4)), (8, [])]),
 ("Parsley", "đời thật", two("Medicinal Herb Garden", "Seed Drill Row", "Medicinal Herb Garden", "Soil", "Gieo hàng.", "Mùi tây trồng trong đất."),
  [(0, stem(50, 94, 50, 60, 1.6) + [c for ang in (-140, -90, -40) for c in stem(50, 60, 50 + 24 * math.cos(math.radians(ang)), 60 + 24 * math.sin(math.radians(ang)), 1.3)] + [c for ang in (-140, -90, -40) for c in leaf(50 + 24 * math.cos(math.radians(ang)), 60 + 24 * math.sin(math.radians(ang)), ang, 16, 0.5, 1.3, False)]), (3, []), (8, [])]),
 ("Coriander", "đời thật", two("Medicinal Herb Garden", "Seeds Container", "Medicinal Herb Garden", "Heat", "Gieo từ túi giống.", "Rau mùi mùa ấm."),
  [(0, stem(50, 94, 50, 56, 1.6) + [c for ang in (-120, -90, -60) for c in leaf(50, 56, ang, 30, 0.45, 1.4)]), (3, [f'Q {50+dx},{56} {50+dx*1.4},{40} {50+dx*1.6},{34} ~0.9 @0.5' for dx in (-10, 10)]), (8, [])]),
 ("Dill", "đời thật", two("Medicinal Herb Garden", "Seed Furrow Marker", "Pickles", "Medicinal Herb Garden", "Gieo theo rãnh.", "Thì là ướp dưa chua."),
  [(0, stem(50, 94, 50, 36, 1.6) + [f'Q 50,36 {50+dx*0.6},24 {50+dx},{16+abs(dx)*0.2} ~1.2' for dx in (-26, -14, 0, 14, 26)]), (3, [f'L {50+dx},{16+abs(dx)*0.2} {50+dx+3},{10+abs(dx)*0.2} ~1 @0.6' for dx in (-26, -14, 0, 14, 26)]), (8, [f'D {50+dx},{14+abs(dx)*0.2} 1.5' for dx in (-26, -14, 0, 14, 26)])]),
 ("Lime Fruit", "đời thật", two("Orchard Irrigation Basin", "Raked Seed Bed", "Citrus Fruit", "Wind", "Vườn tưới gieo luống cào.", "Họ cam chanh gió biển."),
  [(0, ell(50, 56, 30, 24, 26, 0, 1.8) + ["Q 20,56 12,54 16,50 ~1.5"]), (3, ["L 50,32 50,80 ~0.9 @0.5", "L 28,44 72,68 ~0.9 @0.5", "L 72,44 28,68 ~0.9 @0.5"]), (8, leaf(50, 32, -60, 16, 0.3, 1.2, False))]),
 ("Grapefruit", "đời thật", two("Mixed Intercropping Plot", "Seeds Preparation", "Citrus Fruit", "Rain", "Gieo hạt ở ruộng xen canh.", "Họ cam chanh nhờ mưa."),
  [(0, ell(50, 56, 34, 34, 28, 0, 1.8)), (3, ["L 50,22 50,90 ~1 @0.6", "L 20,40 80,72 ~1 @0.6", "L 80,40 20,72 ~1 @0.6", "L 16,56 84,56 ~1 @0.6"]), (8, ["C 50,56 8 ~1.2"])]),
 ("Persimmon", "đời thật", two("Mixed Intercropping Plot", "Selected Cereal Seed", "Forest Garden Plot", "Time", "Gieo giống chọn.", "Cây hồng lâu năm."),
  [(0, ell(50, 60, 30, 24, 26, 0, 1.8)), (3, ["P 32,40 42,34 50,40 58,34 68,40 ~1.6", "L 50,40 50,26 ~1.8"]), (8, ["Q 34,62 42,54 50,60 ~1 @0.5"])]),
 ("Guava", "đời thật", two("Mixed Intercropping Plot", "Graded Seed Grain", "Sunken Garden Bed", "Heat", "Gieo hạt phân loại.", "Ổi vùng nóng."),
  [(0, ell(50, 56, 28, 30, 26, 0, 1.8) + stem(50, 26, 50, 16, 1.5)), (3, leaf(50, 20, -40, 18, 0.3, 1.2, False)), (8, [f'D {x},{y} 1.3' for x, y in ((42, 50), (54, 56), (46, 66), (58, 46), (38, 60))])]),
 ("Lychee", "đời thật", two("Mixed Intercropping Plot", "Certified Seed Lot", "Terraced Hillside Field", "Heat", "Gieo giống chứng nhận.", "Vải vùng nóng."),
  [(0, circle(50, 58, 28, 1.8)), (3, [f'L {x},{y} {x+6},{y+6} ~1 @0.6' for x in (32, 44, 56) for y in (46, 58, 70)] + [f'L {x+6},{y} {x},{y+6} ~1 @0.6' for x in (32, 44, 56) for y in (46, 58, 70)]), (8, stem(50, 30, 50, 20, 1.6) + leaf(50, 22, -40, 16, 0.3, 1.2, False))]),
 ("Durian", "đời thật", two("Mixed Intercropping Plot", "Seed Selection", "Forest Garden Plot", "Heat", "Chọn hạt giống.", "Sầu riêng nhiệt đới."),
  [(0, ell(50, 58, 28, 32, 26, 0, 1.8) + [f'L {50+34*math.cos(math.radians(a))*0.88:.0f},{58+32*math.sin(math.radians(a))*0.88:.0f} {50+44*math.cos(math.radians(a)):.0f},{58+40*math.sin(math.radians(a)):.0f} ~1.4' for a in range(0, 360, 24)]), (3, ["Q 50,28 44,58 50,90 ~1 @0.5"]), (8, [])]),
 ("Jackfruit", "đời thật", two("Mixed Intercropping Plot", "Seed Drill Row", "Sunken Garden Bed", "Time", "Gieo hàng.", "Mít kết trái chậm."),
  [(0, ell(50, 58, 24, 34, 26, 0, 1.8)), (3, [f'L {x},{y} {x+6},{y+6} ~1 @0.6' for x in (36, 46, 56) for y in (36, 50, 64, 78)] + [f'L {x+6},{y} {x},{y+6} ~1 @0.6' for x in (36, 46, 56) for y in (36, 50, 64, 78)]), (8, stem(50, 24, 50, 14, 1.6))]),
 ("Cranberry", "đời thật", two("Mixed Intercropping Plot", "Seeds Container", "Forest Garden Plot", "Ice", "Gieo hạt từ túi.", "Việt quất đỏ vùng lạnh."),
  [(0, berries([(36, 56), (60, 50), (48, 72), (70, 70)], 10)), (3, ["Q 40,30 50,40 60,30 ~1.3", "L 50,40 50,52 ~1.3"] + leaf(50, 40, -30, 18, 0.3, 1.2, False)), (8, [f'D {x},{y} 1.5' for x, y in ((36, 56), (60, 50), (48, 72), (70, 70))])]),
 ("Blueberry", "đời thật", two("Mixed Intercropping Plot", "Seed Furrow Marker", "Orchard Irrigation Basin", "Wind", "Gieo theo rãnh.", "Việt quất gió mát."),
  [(0, berries([(38, 58), (62, 58), (50, 76), (50, 44)], 10)), (3, [f'P {x-3},{y-6} {x},{y-3} {x+3},{y-6} ~1 @0.7' for x, y in ((38, 58), (62, 58), (50, 76), (50, 44))]), (8, stem(50, 34, 50, 24, 1.4))]),
 ("Strawberry", "đời thật", two("Mixed Intercropping Plot", "Seeds Container II", "Raked Seed Bed", "Rain", "Gieo từ túi giống.", "Dâu tây nhờ mưa."),
  [(0, ["Q 50,24 22,30 24,56 ~1.8", "Q 24,56 40,84 50,90 ~1.8", "Q 50,90 60,84 76,56 ~1.8", "Q 76,56 78,30 50,24 ~1.8"]), (3, leaf(50, 24, -140, 18, 0.35, 1.3, False) + leaf(50, 24, -40, 18, 0.35, 1.3, False) + leaf(50, 24, -90, 18, 0.3, 1.3, False)), (8, [f'D {x},{y} 1.2' for x, y in ((38, 44), (50, 40), (62, 44), (36, 58), (50, 56), (64, 58), (44, 70), (56, 70))])]),
 ("Raspberry", "đời thật", two("Mixed Intercropping Plot", "Seed Drill", "Raked Seed Bed", "Wind", "Gieo bằng máy gieo.", "Mâm xôi gió nhẹ."),
  [(0, [c for x, y in ((38, 46), (52, 42), (62, 52), (44, 58), (56, 64), (40, 70), (52, 76)) for c in circle(x, y, 7, 1.4)]), (3, leaf(46, 34, -140, 18, 0.35, 1.3, False) + leaf(54, 34, -40, 18, 0.35, 1.3, False)), (8, [f'D {x},{y} 1.2' for x, y in ((38, 46), (52, 42), (62, 52), (44, 58), (56, 64), (40, 70), (52, 76))])]),
 ("Watermelon", "đời thật", two("Mixed Intercropping Plot", "Mechanized Row Seeding", "Sunken Garden Bed", "Soil", "Gieo hàng bằng máy.", "Dưa hấu luống chìm."),
  [(0, ell(50, 56, 38, 30, 28, 0, 1.8)), (3, ["Q 20,40 34,50 28,64 ~1.2", "Q 36,28 50,50 44,70 ~1.2", "Q 54,26 64,48 58,70 ~1.2", "Q 72,32 80,50 74,64 ~1.2"]), (8, stem(50, 26, 50, 14, 1.8))]),
 ("Melon", "đời thật", two("Mixed Intercropping Plot", "Raked Seed Bed", "Raked Seed Bed", "Heat", "Gieo trên luống cào.", "Dưa mùa nóng."),
  [(0, circle(50, 56, 32, 1.8)), (3, ["Q 50,24 34,56 50,88 ~1 @0.6", "Q 50,24 66,56 50,88 ~1 @0.6", "L 18,56 82,56 ~1 @0.5"]), (8, stem(50, 24, 50, 14, 1.8) + leaf(50, 18, -30, 18, 0.3, 1.2, False))]),
 ("Asparagus", "đời thật", two("Branching Field Furrow", "Seeds Container II", "Branching Field Furrow", "Soil", "Gieo từ túi giống.", "Măng tây mọc từ đất."),
  [(0, [f'P {x-4},92 {x-4},40 {x},24 {x+4},40 {x+4},92 ~1.7' for x in (34, 50, 66)]), (3, [f'L {x-4},{y} {x+4},{y} ~0.9 @0.6' for x in (34, 50, 66) for y in (36, 50)]), (8, [])]),
 ("Kale", "đời thật", two("Branching Field Furrow", "Seed Drill", "Branching Field Furrow", "Ice", "Gieo bằng máy gieo.", "Cải xoăn chịu lạnh."),
  [(0, leaf(50, 88, -90, 66, 0.35, 1.6, True) + leaf(50, 88, -130, 54, 0.35, 1.5, True) + leaf(50, 88, -50, 54, 0.35, 1.5, True)), (3, [f'Q {x},{y} {x+3},{y-3} {x+6},{y} ~1 @0.6' for x, y in ((38, 54), (58, 50), (46, 34), (54, 66))]), (8, [])]),
 ("Okra", "đời thật", two("Branching Field Furrow", "Mechanized Row Seeding", "Branching Field Furrow", "Heat", "Gieo hàng bằng máy.", "Đậu bắp ưa nóng."),
  [(0, ["P 34,30 40,30 56,30 62,30 56,60 46,94 40,60 34,30 ~1.8", "G 38,24 58,24 56,32 40,32 ~1.5", "L 48,24 50,12 ~1.6"]), (3, ["L 44,32 46,88 ~1 @0.6", "L 52,32 48,88 ~1 @0.6"]), (8, ["L 40,50 56,50 ~0.8 @0.5", "L 42,66 52,66 ~0.8 @0.5"])]),
 ("Taro", "đời thật", two("Branching Field Furrow", "Raked Seed Bed", "Branching Field Furrow", "Water", "Gieo trên luống cào.", "Khoai môn ngập nước."),
  [(0, leaf(50, 46, -90, 36, 0.8, 1.7) + leaf(50, 46, -150, 8, 0.5, 1.2, False)), (3, stem(50, 46, 50, 80, 1.8) + ["L 50,46 50,20 ~0.9 @0.6", "L 50,46 28,34 ~0.9 @0.6", "L 50,46 72,34 ~0.9 @0.6"]), (8, ell(50, 86, 14, 8, 16, 0, 1.6))]),
 ("Yam", "đời thật", two("Fallow Field Regime", "Seeds Preparation", "Fallow Field Regime", "Soil", "Gieo hạt sau đất nghỉ.", "Củ mọc trong đất bỏ hóa."),
  [(0, ["Q 10,60 20,36 50,40 ~1.8", "Q 50,40 84,42 90,62 ~1.8", "Q 90,62 70,80 40,76 ~1.8", "Q 40,76 12,78 10,60 ~1.8"]), (3, ["Q 24,52 40,48 60,54 ~1 @0.6", "Q 30,66 50,64 74,68 ~1 @0.6"]), (8, ["L 90,62 96,66 ~1.5", "D 36,58 1.2", "D 64,60 1.2"])]),
 ("Bok Choy", "đời thật", two("Fallow Field Regime", "Selected Cereal Seed", "Fallow Field Regime", "Water", "Gieo giống chọn.", "Cải thìa mọng nước."),
  [(0, ["P 40,90 36,50 40,34 ~1.7", "P 60,90 64,50 60,34 ~1.7", "L 40,90 60,90 ~1.7", "P 50,90 50,48 ~1.3"] + leaf(40, 40, -130, 26, 0.5, 1.4) + leaf(60, 40, -50, 26, 0.5, 1.4) + leaf(50, 44, -90, 28, 0.45, 1.4)), (3, []), (8, [])]),
 ("Sweet Corn", "đời thật", two("Fallow Field Regime", "Graded Seed Grain", "Maize", "Sun", "Gieo hạt phân loại.", "Ngô ngọt chín nắng."),
  [(0, ell(50, 50, 14, 34, 26, 0, 1.8)), (3, [f'D {50+dx},{26+dy*8} 1.8' for dy in range(7) for dx in (-6, 0, 6)] + leaf(50, 88, -140, 36, 0.3, 1.4) + leaf(50, 88, -40, 36, 0.3, 1.4)), (8, [])]),
 ("Bell Pepper", "đời thật", two("Fallow Field Regime", "Certified Seed Lot", "Chili Pepper", "Water", "Gieo giống chứng nhận.", "Ớt mọng nước thành ớt chuông."),
  [(0, ["Q 50,30 20,32 22,62 ~1.8", "Q 22,62 30,86 40,82 ~1.8", "Q 40,82 50,92 60,82 ~1.8", "Q 60,82 70,86 78,62 ~1.8", "Q 78,62 80,32 50,30 ~1.8"]), (3, ["Q 38,32 36,62 40,82 ~1 @0.6", "Q 62,32 64,62 60,82 ~1 @0.6"] + stem(50, 30, 52, 16, 2.2)), (8, ["G 42,28 58,28 56,34 44,34 ~1.3"])]),
 ("Ginger Root", "đời thật", two("Fallow Field Regime", "Seed Drill Row", "Fallow Field Regime", "Heat", "Gieo hàng.", "Gừng ưa nóng ẩm."),
  [(0, ["P 14,68 24,54 40,58 52,50 66,54 80,46 90,56 82,68 62,72 40,74 22,76 14,68 ~1.8", "P 40,58 44,40 52,36 54,50 ~1.5", "P 66,54 72,34 78,30 80,46 ~1.5"]), (3, ["L 24,62 36,66 ~1 @0.6", "L 52,62 64,66 ~1 @0.6"]), (8, ["D 44,40 1.3", "D 74,34 1.3"])]),
 ("Turmeric Root", "đời thật", two("Fallow Field Regime", "Seeds Container", "Ginger Root", "Sun", "Gieo từ túi giống.", "Củ họ gừng dưới nắng."),
  [(0, ["P 14,70 28,54 48,56 68,50 86,60 80,74 56,76 32,78 14,70 ~1.8", "P 30,54 34,38 44,34 46,54 ~1.5"]), (3, ["L 26,66 40,68 ~1 @0.6", "L 56,64 72,66 ~1 @0.6", "L 36,58 38,76 ~0.8 @0.5"]), (8, ["D 40,40 1.3"])]),
 ("Horseradish", "đời thật", two("Fallow Field Regime", "Seed Furrow Marker", "Fallow Field Regime", "Sun", "Gieo theo rãnh.", "Cải ngựa ưa nắng."),
  [(0, ["P 44,50 38,92 50,98 56,50 44,50 ~1.8"] + leaf(50, 50, -100, 40, 0.45, 1.5) + leaf(50, 50, -60, 40, 0.45, 1.5) + leaf(50, 50, -140, 32, 0.45, 1.4)), (3, ["L 43,62 53,62 ~0.9 @0.6", "L 42,76 52,76 ~0.9 @0.6"]), (8, [])]),
 ("Sage Herb", "đời thật", two("Slash And Char Field", "Seed Selection", "Slash And Char Field", "Sun", "Chọn hạt giống ở ruộng đốt rẫy.", "Xô thơm ưa nắng."),
  [(0, stem(50, 94, 50, 30, 1.6) + [c for y in (40, 58, 76) for c in leaf(50, y, -165, 28, 0.38, 1.5) + leaf(50, y, -15, 28, 0.38, 1.5)]), (3, []), (8, [])]),
 ("Lavender", "đời thật", two("Slash And Char Field", "Seed Drill Row", "Slash And Char Field", "Wind", "Gieo hàng.", "Oải hương hợp đất gió."),
  [(0, [c for dx in (-14, 0, 14) for c in stem(50, 94, 50 + dx, 40, 1.4)] + [f'Q {50+dx-4},{y+4} {50+dx},{y-4} {50+dx+4},{y+4} ~1.2' for dx in (-14, 0, 14) for y in (24, 32, 40)]), (3, []), (8, [])]),
 ("Aloe Vera", "đời thật", two("Slash And Char Field", "Seeds Container", "Slash And Char Field", "Sand", "Gieo từ túi giống.", "Lô hội chịu khô."),
  [(0, leaf(50, 90, -90, 70, 0.22, 1.7, False) + leaf(50, 90, -125, 62, 0.22, 1.6, False) + leaf(50, 90, -55, 62, 0.22, 1.6, False) + leaf(50, 90, -155, 52, 0.22, 1.5, False) + leaf(50, 90, -25, 52, 0.22, 1.5, False)), (3, [f'D {50+dx},{y} 1' for dx, y in ((0, 40), (-14, 50), (14, 50), (-26, 66), (26, 66))]), (8, [])]),
 ("Chamomile", "đời thật", two("Slash And Char Field", "Seed Furrow Marker", "Slash And Char Field", "Water", "Gieo theo rãnh.", "Cúc La Mã cần nước."),
  [(0, circle(50, 36, 8, 1.8) + [c for a in range(0, 360, 36) for c in [f'Q {50+10*math.cos(math.radians(a)):.0f},{36+10*math.sin(math.radians(a)):.0f} {50+18*math.cos(math.radians(a+10)):.0f},{36+18*math.sin(math.radians(a+10)):.0f} {50+22*math.cos(math.radians(a)):.0f},{36+22*math.sin(math.radians(a)):.0f} ~1.2']]), (3, stem(50, 60, 50, 96, 1.6) + leaf(50, 80, -150, 20, 0.3, 1.2, False) + leaf(50, 72, -30, 20, 0.3, 1.2, False)), (8, ["D 50,36 3"])]),
 ("Ginseng", "đời thật", two("Slash And Char Field", "Seeds Container II", "Slash And Char Field", "Soil", "Gieo từ túi giống.", "Rễ sâm lớn trong đất."),
  [(0, ["Q 38,44 34,60 40,72 ~1.8", "Q 62,44 66,60 60,72 ~1.8", "L 38,44 62,44 ~1.6", "Q 40,72 36,84 34,92 ~1.5", "Q 60,72 64,84 66,92 ~1.5", "Q 50,72 50,84 50,94 ~1.5"]), (3, ["L 36,54 62,54 ~0.8 @0.5", "L 36,64 62,64 ~0.8 @0.5"] + stem(50, 44, 50, 26, 1.6) + leaf(50, 28, -150, 22, 0.35, 1.3) + leaf(50, 28, -30, 22, 0.35, 1.3) + leaf(50, 28, -90, 22, 0.35, 1.3)), (8, ["D 50,20 3"])]),
 ("Cinnamon Tree", "đời thật", two("Slash And Char Field", "Seed Drill", "Slash And Char Field", "Heat", "Gieo bằng máy.", "Quế vùng nóng ẩm."),
  [(0, stem(50, 94, 50, 56, 2.2) + leaf(50, 60, -150, 26, 0.3, 1.4) + leaf(50, 60, -30, 26, 0.3, 1.4) + leaf(50, 50, -90, 26, 0.3, 1.4)), (3, ["P 20,90 26,76 32,92 ~1.6", "G 16,80 34,80 34,92 16,92 ~1.4"]), (8, ["L 20,86 30,86 ~0.9 @0.6", "L 70,76 76,92 ~1.8", "L 80,72 86,92 ~1.8"])]),
 ("Clove Tree", "đời thật", two("Slash And Char Field", "Mechanized Row Seeding", "Slash And Char Field", "Rain", "Gieo hàng bằng máy.", "Đinh hương vùng mưa."),
  [(0, stem(50, 94, 50, 52, 2.2) + leaf(50, 54, -150, 26, 0.3, 1.4) + leaf(50, 54, -30, 26, 0.3, 1.4)), (3, [f'L {x},{y} {x},{y+18} ~1.8' for x, y in ((30, 18), (44, 12), (58, 14), (72, 20))] + [f'C {x},{y-3} 4 ~1.2' for x, y in ((30, 18), (44, 12), (58, 14), (72, 20))]), (8, [])]),
 ("Nutmeg Tree", "đời thật", two("Slash And Char Field", "Raked Seed Bed", "Slash And Char Field", "Time", "Gieo trên luống cào.", "Cây nhục đậu khấu lâu năm."),
  [(0, ell(50, 54, 22, 26, 24, 0, 1.8)), (3, ["Q 50,28 38,54 50,80 ~1 @0.6", "Q 50,28 62,54 50,80 ~1 @0.6"]), (8, ["Q 34,40 50,28 66,40 ~1.4", "D 50,54 3"])]),
 ("Fork", "đời thật", two("Steel", "Spoon", "Iron", "Spoon", "Rèn thép thành dụng cụ ăn.", "Rèn sắt thành dụng cụ ăn."),
  [(0, ["L 50,92 50,52 ~2.4", "L 32,12 32,40 ~2", "L 41,12 41,40 ~2", "L 50,12 50,40 ~2", "L 59,12 59,40 ~2", "L 68,12 68,40 ~2", "Q 32,40 50,56 68,40 ~2"]), (3, ["L 50,56 50,76 ~1 @0.5"]), (8, [])]),
 ("Plate", "đời thật", two("Clay", "Updraft Pottery Kiln", "Porcelain", "Heat", "Nung đất sét trong lò gốm thành đĩa.", "Nung sứ thành đĩa."),
  [(0, ell(50, 56, 40, 16, 26, 0, 1.8)), (3, ell(50, 56, 28, 10, 22, 0, 1.2)), (8, [])]),
 ("Bowl", "đời thật", two("Clay", "Wheel", "Porcelain", "Wheel", "Nặn đất sét trên bàn xoay.", "Nặn sứ trên bàn xoay."),
  [(0, ["Q 14,40 50,96 86,40 ~1.8", "L 14,40 86,40 ~1.8"]), (3, ["Q 30,40 50,60 70,40 ~1.1 @0.6", "L 36,88 64,88 ~1.6"]), (8, [])]),
 ("Teapot", "đời thật", two("Porcelain", "Tea Leaf", "Porcelain", "Brewed Tea", "Sứ pha lá trà.", "Sứ đựng trà đã pha."),
  [(0, ["Q 22,50 26,82 50,84 ~1.8", "Q 50,84 74,82 78,50 ~1.8", "Q 78,50 70,36 50,36 ~1.8", "Q 50,36 30,36 22,50 ~1.8", "Q 78,50 96,52 88,70 ~1.7", "Q 22,46 8,56 12,70 ~1.6"]), (3, ["Q 34,36 50,24 66,36 ~1.4", "L 50,24 50,18 ~1.5"]), (8, ["D 50,16 2", "Q 28,60 50,64 72,60 ~0.9 @0.5"])]),
 ("Kettle", "đời thật", two("Steel", "Water", "Steel Plate", "Water", "Thép đựng nước đun.", "Tấm thép đựng nước."),
  [(0, ["P 22,82 22,52 40,34 60,34 78,52 78,82 22,82 ~1.8", "P 78,56 92,40 ~1.7"]), (3, ["Q 30,28 50,10 70,28 ~1.6", "L 50,34 50,28 ~1.5"]), (8, ["L 22,66 78,66 ~1 @0.5"] + ["Q 84,32 88,24 84,16 ~1.1 @0.6"])]),
 ("Frying Pan", "đời thật", two("Iron", "Fire", "Steel Plate", "Vegetable Oil", "Rèn sắt trên lửa.", "Tấm thép rán dầu."),
  [(0, ell(38, 52, 30, 14, 26, 0, 1.8) + ["L 66,52 94,52 ~2.4"]), (3, ell(38, 52, 22, 9, 22, 0, 1.2)), (8, ["D 28,50 2", "D 40,54 1.5", "L 8,70 70,70 ~1 @0.1"])]),
]

# Công thức thứ 2 làm sâu (20/12/2026): cây + công cụ/chế biến cụ thể.
_OV = {'Pineapple': ('Orchard Irrigation Basin', 'Wicker Carry Basket', 'Quả vườn tưới, gom bằng giỏ.'), 'Avocado': ('Apple grafting', 'Forest Garden Plot', 'Ghép cành cây ăn quả ở vườn rừng.'), 'Olive': ('Vegetable Oil', 'Terrace farming', 'Dầu ép từ cây trồng ở ruộng bậc thang.'), 'Lemon': ('Citrus grafting', 'Citrus Fruit', 'Ghép cành họ cam chanh.'), 'Orange': ('Citrus grafting', 'Shallow Harvest Basket', 'Ghép cành cam, hái bằng giỏ nông.'), 'Onion': ('Pickled Vegetable Jar', 'Hoe', 'Củ muối dưa, cuốc đất lấy củ.'), 'Garlic': ('Onion', 'Underground Root Cellar', 'Họ hành, ủ củ trong hầm.'), 'Carrot': ('Stew', 'Wooden Digging Stick', 'Củ nấu hầm, đào bằng gậy.'), 'Cabbage': ('Manured Agricultural Field', 'Spade Cultivation Tool', 'Ruộng bón phân, xới bằng mai.'), 'Lettuce': ('Greenhouse', 'Water', 'Rau lá trồng nhà kính, tưới nước.'), 'Spinach': ('Greenhouse', 'Forged Iron Agricultural Hoe', 'Rau lá nhà kính, xới bằng cuốc sắt.'), 'Cucumber': ('Pickles', 'Water', 'Dưa chuột muối chua.'), 'Pumpkin': ('Stew', 'Cellar Storage Room', 'Bí nấu hầm, trữ trong hầm.'), 'Eggplant': ('Stew', 'Greenhouse', 'Cà nấu hầm, trồng nhà kính.'), 'Beetroot': ('Pickles', 'Spade Cultivation Tool', 'Củ dền muối, đào bằng mai.'), 'Radish': ('Sun Dried Vegetables', 'Hoe', 'Củ phơi nắng, cuốc đất.'), 'Turnip': ('Underground Root Cellar', 'Wooden Digging Stick', 'Củ cất hầm, đào bằng gậy.'), 'Sweet Potato': ('Potato Tuber', 'Cellar Storage Room', 'Củ họ khoai, trữ hầm.'), 'Chili Pepper': ('Peppercorn', 'Spice trade', 'Gia vị cay buôn bán.'), 'Celery': ('Stew', 'Level Basin Irrigation', 'Rau nấu hầm, cần nước tưới ngập.'), 'Cauliflower': ('Cabbage', 'Greenhouse', 'Họ cải trồng nhà kính.'), 'Broccoli': ('Cabbage', 'Hoe', 'Họ cải, vun gốc bằng cuốc.'), 'Leek': ('Onion', 'Level Basin Irrigation', 'Họ hành, tưới ngập.'), 'Zucchini': ('Pumpkin', 'Shallow Harvest Basket', 'Họ bí, hái bằng giỏ nông.'), 'Pea': ('Stew', 'Legume Rotation Field', 'Đậu nấu hầm, luân canh đậu.'), 'Lentil': ('Porridge', 'Legume Rotation Field', 'Cháo đậu, luân canh đậu.'), 'Chickpea': ('Flour', 'Legume Rotation Field', 'Bột đậu, luân canh đậu.'), 'Common Bean': ('Maize', 'Legume Rotation Field', 'Ngô và đậu trồng xen.'), 'Peanut': ('Vegetable Oil', 'Legume Rotation Field', 'Dầu từ đậu luân canh.'), 'Mung Bean': ('Food Drying Rack', 'Legume Rotation Field', 'Đậu phơi trên giàn.'), 'Broad Bean': ('Winnowing Basket', 'Legume Rotation Field', 'Đậu sảy bằng nia.'), 'Alfalfa': ('Milk', 'Contour Planted Field', 'Cỏ làm thức ăn cho bò sữa.'), 'Clover': ('Honey', 'Contour Planted Field', 'Cỏ ba lá cho mật ong.'), 'Lupin': ('Soybean', 'Contour Planted Field', 'Họ đậu cải tạo đất.'), 'Barley': ('Beer', 'Raised Field Agriculture', 'Mạch nha ủ bia.'), 'Oat': ('Porridge', 'Raised Field Agriculture', 'Yến mạch nấu cháo.'), 'Rye': ('Bread', 'Cross Ploughing System', 'Bánh mì đen từ lúa mạch đen.'), 'Sorghum': ('Syrup', 'Cross Ploughing System', 'Cao lương ép xi-rô.'), 'Millet': ('Flour', 'Cross Ploughing System', 'Bột kê.'), 'Buckwheat': ('Pasta', 'Cross Ploughing System', 'Mì kiều mạch.'), 'Quinoa': ('Grain Sifting Sieve', 'Cross Ploughing System', 'Sàng rửa hạt diêm mạch.'), 'Sunflower': ('Vegetable Oil', 'Forged Iron Sickle', 'Dầu hướng dương, cắt đầu hoa bằng liềm sắt.'), 'Sesame': ('Rotary Hand Mill', 'Level Basin Irrigation', 'Xay hạt vừng, tưới ngập.'), 'Flax Seed': ('Linen', 'Level Basin Irrigation', 'Cây lanh dệt vải lanh.'), 'Cotton Plant': ('Cotton Boll', 'Shallow Harvest Basket', 'Hái quả bông bằng giỏ.'), 'Sisal': ('Rope', 'Wooden Digging Stick', 'Sợi dứa bện dây, nhổ bằng gậy.'), 'Tea Plant': ('Tea Leaf', 'Tea infuser', 'Lá trà pha bằng dụng cụ ủ trà.'), 'Coffee Plant': ('Coffee Bean', 'Coffee roasting', 'Hạt cà phê rang.'), 'Cocoa Tree': ('Cocoa Bean', 'Fermentation', 'Hạt cacao ủ lên men.'), 'Basil': ('Pestle And Mortar Set', 'Medicinal Herb Garden', 'Giã lá thảo mộc.'), 'Mint': ('Healing Infusion Bowl', 'Medicinal Herb Garden', 'Pha thảo mộc thành nước hãm.'), 'Thyme': ('Powdered Dried Herbs', 'Medicinal Herb Garden', 'Bột thảo mộc khô.'), 'Rosemary': ('Air Dried Herbs', 'Medicinal Herb Garden', 'Thảo mộc phơi gió.'), 'Oregano': ('Food Drying Rack', 'Medicinal Herb Garden', 'Sấy thảo mộc trên giàn.'), 'Parsley': ('Stew', 'Medicinal Herb Garden', 'Rau thơm cho món hầm.'), 'Coriander': ('Spice trade', 'Medicinal Herb Garden', 'Gia vị buôn bán.'), 'Lime Fruit': ('Citrus Fruit', 'Ship', 'Chanh cho thủy thủ trên tàu.'), 'Grapefruit': ('Citrus grafting', 'Orchard Irrigation Basin', 'Ghép cành bưởi chùm, vườn tưới.'), 'Persimmon': ('Food Drying Rack', 'Forest Garden Plot', 'Hồng phơi sấy.'), 'Guava': ('Syrup', 'Sunken Garden Bed', 'Ổi nấu xi-rô.'), 'Lychee': ('Wicker Carry Basket', 'Terraced Hillside Field', 'Hái vải ở sườn đồi bậc thang.'), 'Durian': ('Primary Fruit Ferment', 'Forest Garden Plot', 'Quả nặng mùi lên men.'), 'Jackfruit': ('Stew', 'Sunken Garden Bed', 'Mít nấu hầm.'), 'Cranberry': ('Shallow Harvest Basket', 'Forest Garden Plot', 'Hái quả mọng bằng giỏ nông.'), 'Blueberry': ('Syrup', 'Orchard Irrigation Basin', 'Quả mọng nấu xi-rô.'), 'Strawberry': ('Raked Seed Bed', 'Greenhouse', 'Dâu trồng nhà kính.'), 'Raspberry': ('Raked Seed Bed', 'Primary Fruit Ferment', 'Mâm xôi lên men.'), 'Watermelon': ('Level Basin Irrigation', 'Sunken Garden Bed', 'Dưa hấu cần nhiều nước.'), 'Melon': ('Silk Road', 'Raked Seed Bed', 'Dưa theo Con đường tơ lụa.'), 'Asparagus': ('Branching Field Furrow', 'Spade Cultivation Tool', 'Đào măng tây bằng mai.'), 'Kale': ('Branching Field Furrow', 'Greenhouse', 'Cải xoăn nhà kính.'), 'Okra': ('Stew', 'Branching Field Furrow', 'Đậu bắp nấu hầm.'), 'Taro': ('Level Basin Irrigation', 'Branching Field Furrow', 'Khoai môn tưới ngập.'), 'Yam': ('Underground Root Cellar', 'Fallow Field Regime', 'Củ mài trữ hầm.'), 'Bok Choy': ('Soy Sauce', 'Fallow Field Regime', 'Cải chíp xào xì dầu.'), 'Sweet Corn': ('Maize', 'Syrup', 'Ngô ngọt ép xi-rô.'), 'Bell Pepper': ('Chili Pepper', 'Greenhouse', 'Ớt chuông nhà kính.'), 'Ginger Root': ('Spice trade', 'Fallow Field Regime', 'Gừng buôn bán.'), 'Turmeric Root': ('Ginger Root', 'Plant Yellow Dye', 'Nghệ cho thuốc nhuộm vàng.'), 'Horseradish': ('Pestle And Mortar Set', 'Fallow Field Regime', 'Giã củ cải ngựa.'), 'Sage Herb': ('Air Dried Herbs', 'Slash And Char Field', 'Xô thơm phơi gió.'), 'Lavender': ('Shrine Incense Burner', 'Slash And Char Field', 'Oải hương xông.'), 'Aloe Vera': ('Medicinal Oil Infusion', 'Slash And Char Field', 'Dầu thuốc từ lô hội.'), 'Chamomile': ('Healing Infusion Bowl', 'Slash And Char Field', 'Hoa cúc pha nước hãm.'), 'Ginseng': ('Apothecary Remedy Jar', 'Slash And Char Field', 'Nhân sâm trong lọ thuốc.'), 'Cinnamon Tree': ('Spice trade', 'Slash And Char Field', 'Quế buôn bán.'), 'Clove Tree': ('Arabian Incense Caravan', 'Slash And Char Field', 'Đinh hương theo đoàn buôn.'), 'Nutmeg Tree': ('Silk Road spice routes', 'Slash And Char Field', 'Nhục khấu theo đường gia vị.')}
for _i,_s in enumerate(SPEC):
    if _s[0] in _OV:
        _a,_b,_t=_OV[_s[0]]
        SPEC[_i]=(_s[0],_s[1],[_s[2][0],(_a,_b,_t)],_s[3])

_nodes, _bn, _ids, _pairs = game.load()
_loc = {}
for m in ('batch01', 'batch02', 'batch03', 'batch04', 'batch05', 'batch06', 'batch07', 'batch08', 'batch09'):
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
