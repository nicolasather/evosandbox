# Lô 5: item 201–250 (Item Catalogue, dòng dữ liệu 201–250). Nguyên liệu viết bằng TÊN.
import sys, math, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
for d in ('lo1', 'lo2', 'lo3', 'lo4'): sys.path.insert(0, HERE + '/../' + d)
import game
from batch04 import f, pts, spikes, spiral, person, slug

def ell(cx, cy, rx, ry, n=28, rot=0, w=1.6, op=None, a0=0, a1=360, closed=True):
    p = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        x, y = rx * math.cos(a), ry * math.sin(a)
        r = math.radians(rot)
        p.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)))
    o = f' @{op}' if op else ''
    if closed and a1 - a0 >= 360: return f'G {pts(p[:-1])} ~{w}{o}'
    return f'P {pts(p)} ~{w}{o}'
def planet(extra0=(), extra3=(), extra8=(), r=30):
    return [(0, [f'C 50,50 {r} ~1.8']), (3, list(extra3)), (8, list(extra8))] if not extra0 else [(0, [f'C 50,50 {r} ~1.8'] + list(extra0)), (3, list(extra3)), (8, list(extra8))]
BEARD = ["Q 36,46 50,80 64,46 ~1.6", "Q 40,54 50,72 60,54 ~1 @0.6"]
GLASSES = ["C 43,37 5 ~1.1", "C 57,37 5 ~1.1", "L 48,37 52,37 ~1"]

SPEC = [
 ("Cao Xueqin", "đời thật",
  [("Paper", "Porcelain", "Viết tiểu thuyết gia tộc quý tộc với đồ sứ trên giấy."), ("Paper", "Raw Silk Thread", "Bản thảo chép tay đóng chỉ tơ.")],
  person(["Q 34,26 50,10 66,26 ~1.5", "L 30,28 70,28 ~1.5"], ["Q 72,64 70,80 76,88 ~1.4", "Q 86,64 88,80 82,88 ~1.4", "L 74,62 84,62 ~1.4", "L 74,88 84,88 ~1.4"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Sun Tzu", "đời thật",
  [("Bamboo Slips", "War", "Binh pháp chép trên thẻ tre."), ("Teaching", "War", "Dạy nghệ thuật chiến tranh.")],
  person(["G 36,26 64,26 60,14 40,14 ~1.5"], ["L 72,56 72,90 ~1.4", "L 78,56 78,90 ~1.4", "L 84,56 84,90 ~1.4", "L 70,70 86,70 ~1 @0.6"], ["Q 44,47 50,50 56,47 ~1.1"])),
 ("Plato", "đời thật",
  [("Teaching", "Athenian Democracy", "Học viện và nền dân chủ Athens."), ("Geometry", "Teaching", "Học viện dạy hình học.")],
  person(["Q 34,28 50,18 66,28 ~1.3"] , ["L 72,50 72,92 ~1.5", "L 80,50 80,92 ~1.5", "L 68,50 84,50 ~1.5"], BEARD + ["L 44,32 48,34 ~1 @0.6"])),
 ("Adam Smith", "đời thật",
  [("Quill Pen", "Mercantilism", "Viết phê phán chủ nghĩa trọng thương."), ("Trade", "Mercantilism", "Thương mại tự do thay trọng thương.")],
  person(["Q 32,30 50,12 68,30 ~1.5", "Q 32,34 26,44 30,50 ~1.2", "Q 68,34 74,44 70,50 ~1.2"], ["C 74,66 8 ~1.4", "L 74,60 74,72 ~1.1"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Karl Marx", "đời thật",
  [("Quill Pen", "Industrial Capitalism", "Phân tích chủ nghĩa tư bản công nghiệp."), ("Paper", "Industrial Capitalism", "Bản thảo Tư bản.")],
  person(["Q 32,26 50,10 68,26 ~1.6", "Q 30,30 28,46 34,52 ~1.5", "Q 70,30 72,46 66,52 ~1.5"], ["G 70,60 88,60 88,82 70,82 ~1.4", "L 79,60 79,82 ~1 @0.6"], BEARD)),
 ("Sigmund Freud", "đời thật",
  [("Fountain Pen", "Hospital", "Viết ca bệnh tâm thần ở bệnh viện."), ("Language", "Hospital", "Chữa bệnh bằng đối thoại.")],
  person(["Q 34,28 50,18 66,28 ~1.3"], ["P 68,70 90,70 90,78 68,78 ~1.2", "L 70,78 70,88 ~1.2", "L 88,78 88,88 ~1.2", "L 20,60 26,56 ~1 @0.5"], GLASSES + ["Q 40,52 50,60 60,52 ~1.2"])),
 ("Richard Dawkins", "đời thật",
  [("Typewriter", "Gene", "Viết Gen ích kỷ."), ("Gene", "Language", "Mem là gen của văn hóa.")],
  person(["Q 34,28 50,20 66,28 ~1.2"], ["Q 70,50 86,60 70,70 ~1.3", "Q 86,50 70,60 86,70 ~1.3", "L 72,52 84,52 ~1 @0.6", "L 72,68 84,68 ~1 @0.6", "L 76,56 80,56 ~1 @0.6"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Douglas Hofstadter", "đời thật",
  [("Typewriter", "Gödel Incompleteness Theorems", "Viết Gödel, Escher, Bach."), ("Music", "Gödel Incompleteness Theorems", "Âm nhạc Bach gặp logic Gödel.")],
  person(["Q 34,26 50,14 66,26 ~1.3"], ["Q 70,70 78,56 86,70 ~1.5", "Q 86,70 78,84 70,70 ~1.5"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Antoine de Saint-Exupéry", "đời thật",
  [("Airplane", "Fountain Pen", "Phi công kiêm nhà văn."), ("Airplane", "Sand", "Máy bay rơi giữa sa mạc.")],
  person(["Q 34,28 50,18 66,28 ~1.3", "L 36,28 64,28 ~1.3"], ["P 16,20 36,24 16,28 ~1.3", "L 16,24 8,24 ~1.3", "Q 40,56 50,62 60,56 ~1.2", "Q 74,16 80,10 86,16 ~1 @0.6"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Lewis Carroll", "đời thật",
  [("Fountain Pen", "Boolean Algebra", "Nhà logic kiêm tác giả truyện thiếu nhi."), ("Boolean Algebra", "Paper", "Câu đố logic trên giấy.")],
  person(["G 36,24 64,24 62,4 38,4 ~1.5", "L 32,25 68,25 ~1.5"], ["Q 68,70 76,50 84,70 ~1.3", "L 72,70 72,86 ~1.3", "L 80,70 80,86 ~1.3", "L 68,86 84,86 ~1.3"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("J. R. R. Tolkien", "đời thật",
  [("Typewriter", "Language", "Nhà ngôn ngữ học viết thần thoại."), ("Language", "Sword", "Ngôn ngữ và kiếm anh hùng.")],
  person(["Q 34,28 50,18 66,28 ~1.2"], ["C 76,70 9 ~1.8", "C 76,70 5 ~1 @0.6"], ["P 40,48 50,54 60,48 ~1.2", "L 62,48 74,52 ~1.2", "C 76,54 3 ~1.1"])),
 ("Frank Herbert", "đời thật",
  [("Typewriter", "Desertification", "Viết về hành tinh sa mạc hóa."), ("Sand", "Typewriter", "Cát và máy chữ.")],
  [(0, ["Q 6,76 26,56 46,76 ~1.8", "Q 46,76 66,50 94,76 ~1.8", "L 6,90 94,90 ~1.4"]),
   (3, ["Q 54,68 68,40 82,60 ~1.6", "Q 62,70 70,48 78,62 ~1.1"]), (8, ["D 70,38 1.6", "L 14,24 30,20 ~1.2", "C 76,18 8 ~1.2"])]),
 ("Isaac Asimov", "đời thật",
  [("Typewriter", "Robot", "Viết truyện robot."), ("Robot", "Law", "Ba định luật robot.")],
  person(["Q 34,28 50,18 66,28 ~1.2", "L 34,36 34,46 ~1.3", "L 66,36 66,46 ~1.3"], ["G 70,58 88,58 88,80 70,80 ~1.4", "L 74,66 84,66 ~1 @0.7", "D 74,72 1.4", "D 84,72 1.4", "L 79,58 79,52 ~1.2"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("William Gibson", "đời thật",
  [("Typewriter", "Internet", "Viết về không gian mạng."), ("Internet", "Hologram", "Không gian mạng ảo ảnh.")],
  person(["Q 34,28 50,18 66,28 ~1.2"], ["L 8,70 92,70 ~1 @0.5", "L 8,80 92,80 ~1 @0.5", "L 20,60 20,90 ~1 @0.5", "L 80,60 80,90 ~1 @0.5"], ["P 36,35 64,35 ~1.4", "Q 45,48 50,50 55,48 ~1.1"])),
 ("Neal Stephenson", "đời thật",
  [("Typewriter", "Computer Virus", "Viết về virus máy tính."), ("Computer Virus", "Language", "Virus ngôn ngữ trong Snow Crash.")],
  person(["Q 34,28 50,18 66,28 ~1.2"], ["C 78,64 8 ~1.3"] + spikes(78, 64, 8, 13, 8, 1.1), ["P 40,48 50,54 60,48 ~1.2", "Q 40,52 50,64 60,52 ~1 @0.6"])),
 ("Liu Cixin", "đời thật",
  [("Typewriter", "Particle Accelerator", "Viết khoa học viễn tưởng cứng."), ("Planet", "Gravity", "Ba vật thể hấp dẫn nhau bất ổn.")],
  person(["Q 34,28 50,18 66,28 ~1.2"], ["C 72,60 5 ~1.3", "C 86,66 5 ~1.3", "C 76,80 5 ~1.3", "Q 72,60 80,68 86,66 ~0.9 @0.5"], ["Q 45,47 50,50 55,47 ~1.1"] + GLASSES)),
 ("Pablo Picasso", "đời thật",
  [("Oil Paint", "Theatre Masks", "Vẽ sơn dầu mặt nạ."), ("Oil Paint", "Geometry", "Hình học hóa khối trong tranh.")],
  [(0, ["G 30,20 70,20 70,80 30,80 ~1.8", "L 50,20 50,80 ~1.4"]),
   (3, ["G 36,34 50,38 46,46 ~1.3", "C 62,40 6 ~1.3", "P 40,64 52,58 64,66 ~1.3", "L 50,48 44,62 ~1.2"]), (8, ["D 42,40 1.4", "D 62,40 2"])]),
 ("Johannes Vermeer", "đời thật",
  [("Oil Paint", "Camera Obscura", "Vẽ ánh sáng qua buồng tối."), ("Camera Obscura", "Light", "Ánh sáng qua cửa sổ buồng tối.")],
  person(["Q 32,32 50,6 68,32 ~1.6", "L 34,30 66,30 ~1.2"], ["C 36,56 3 ~1.3"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Sandro Botticelli", "đời thật",
  [("Tempera Paint", "Stretched Canvas", "Vẽ tempera trên khung vải."), ("Tempera Paint", "Ocean", "Vẽ Sự ra đời của thần Vệ Nữ từ biển.")],
  [(0, [ell(50, 62, 38, 44, 26, 0, 1.8, None, 180, 360, False), "L 12,62 88,62 ~1.6", "G 40,62 60,62 50,86 ~1.5"]),
   (3, [f'L 50,86 {f(50+36*math.cos(math.radians(a)))},{f(62+40*math.sin(math.radians(a)))} ~1.1' for a in (200, 225, 250, 290, 315, 340)]), (8, ["Q 6,94 28,88 50,94 ~1 @0.7", "Q 50,94 72,88 94,94 ~1 @0.7"])]),
 ("Auguste Rodin", "đời thật",
  [("Forged Cold Chisel", "Lost-Wax Casting", "Đục và đúc tượng."), ("Bronze", "Chisel", "Tạc tượng đồng.")],
  [(0, ["C 40,28 8 ~1.8", "P 36,36 40,56 56,56 62,72 ~1.8", "P 48,36 56,50 ~1.8"]), (3, ["P 40,56 36,76 34,92 ~1.6", "P 62,72 66,92 ~1.6", "P 56,50 62,60 ~1.5"]),
   (8, ["G 24,92 76,92 76,98 24,98 ~1.4"])]),
 ("Gustav Klimt", "đời thật",
  [("Oil Paint", "Gilded Tempera Panel", "Tranh sơn dầu dát vàng."), ("Gold", "Oil Paint", "Dát vàng lá lên tranh.")],
  [(0, ["G 22,18 78,18 78,86 22,86 ~1.8"]), (3, [ell(36, 36, 8, 8, 16, 0, 1.3), ell(60, 38, 6, 6, 16, 0, 1.2), ell(50, 56, 9, 9, 16, 0, 1.3), ell(34, 70, 5, 5, 16, 0, 1.1), ell(66, 70, 7, 7, 16, 0, 1.2)]),
   (8, ["D 36,36 2", "D 50,56 2.5", "D 66,70 2", "L 22,18 78,86 ~0.8 @0.4"])]),
 ("Edvard Munch", "đời thật",
  [("Oil Paint", "Relief Woodblock Print", "Tranh dầu và tranh khắc gỗ."), ("Relief Woodblock Print", "Sun", "Hoàng hôn đỏ trong tranh khắc.")],
  [(0, [ell(50, 36, 17, 25, 26, 0, 1.8), "Q 28,98 50,68 72,98 ~1.8"]),
   (3, [ell(50, 54, 5, 8, 16, 0, 1.5), "C 43,32 3 ~1.3", "C 57,32 3 ~1.3", "Q 28,36 30,52 42,56 ~1.5", "Q 72,36 70,52 58,56 ~1.5"]),
   (8, ["Q 4,20 22,12 40,20 ~1 @0.6", "Q 60,20 78,12 96,20 ~1 @0.6", "Q 4,30 22,22 36,30 ~1 @0.5", "Q 64,30 78,22 96,30 ~1 @0.5"])]),
 ("Association Football", "đời thật",
  [("Natural Rubber Sheet", "Supple Garment Leather", "Quả bóng da bọc ruột cao su."), ("Supple Garment Leather", "Latex Sap", "Bóng da khâu bọc ruột mủ cao su.")],
  [(0, ["C 50,50 34 ~1.8"]), (3, ["G 50,36 62,45 57,60 43,60 38,45 ~1.4"] + spikes(50, 50, 14, 34, 5, 1.2, 0, -math.pi / 2 + math.pi / 5)), (8, ["D 50,50 1.5"])]),
 ("Tennis", "đời thật",
  [("Natural Rubber Sheet", "Knotted Net Cord", "Bóng cao su và lưới dây."), ("Net", "Natural Rubber Sheet", "Lưới cao su cho quần vợt.")],
  [(0, [ell(40, 38, 22, 28, 28, -20, 1.8), "L 52,60 76,88 ~2.2"]), (3, ["L 26,24 56,52 ~0.9 @0.6", "L 34,18 62,42 ~0.9 @0.6", "L 22,34 48,60 ~0.9 @0.6", "L 56,22 28,50 ~0.9 @0.6", "L 46,16 20,42 ~0.9 @0.6", "L 64,32 38,58 ~0.9 @0.6"]),
   (8, ["C 76,22 8 ~1.5", "Q 70,18 76,22 82,18 ~1 @0.6"])]),
 ("Cricket", "đời thật",
  [("Wood", "Supple Garment Leather", "Gậy gỗ và bóng da."), ("Cork Stopper", "Supple Garment Leather", "Bóng cricket lõi bần bọc da.")],
  [(0, ["G 30,10 42,10 46,60 28,60 ~1.8", "G 32,60 42,60 38,84 34,84 ~1.6", "L 62,26 62,90 ~1.4", "L 70,26 70,90 ~1.4", "L 78,26 78,90 ~1.4"]),
   (3, ["C 54,84 7 ~1.5", "L 62,26 70,26 ~1.1", "L 70,26 78,26 ~1.1"]), (8, ["Q 49,80 54,78 59,84 ~1 @0.6"])]),
 ("Maize", "đời thật",
  [("Selected Cereal Seed", "Polyculture Three Sisters Field", "Ngô trồng trong ruộng ba chị em."), ("Selected Cereal Seed", "Sun", "Hạt ngô chọn giống mọc dưới nắng.")],
  [(0, [ell(50, 44, 14, 30, 24, 0, 1.8)]), (3, ["Q 36,90 32,50 20,30 ~1.4", "Q 64,90 68,50 80,30 ~1.4", "Q 36,90 50,60 50,64 ~1 @0.5"]),
   (8, [f'D {50+dx},{26+dy*8} 1.6' for dy in range(5) for dx in (-6, 0, 6)])]),
 ("Soybean", "đời thật",
  [("Legume Rotation Field", "Selected Cereal Seed", "Đậu luân canh trong ruộng cùng hạt giống."), ("Legume Rotation Field", "Water", "Ruộng luân canh đậu tưới nước.")],
  [(0, ["Q 12,50 50,28 88,50 ~1.8", "Q 88,50 50,72 12,50 ~1.8"]), (3, ["Q 12,50 30,56 50,50 ~1 @0.5"]), (8, ["C 30,48 7 ~1.5", "C 50,46 7 ~1.5", "C 70,48 7 ~1.5"])]),
 ("Soil", "đời thật",
  [("Clay", "Sand", "Pha đất sét và cát."), ("Clay", "Plant", "Đất sét trộn mùn thực vật thành đất canh tác.")],
  [(0, ["L 8,50 92,50 ~1.8", "P 8,64 30,60 50,66 70,60 92,64 ~1.4", "P 8,78 30,74 50,80 70,74 92,78 ~1.4"]),
   (3, ["L 8,90 92,90 ~1.4"]), (8, ["L 50,50 50,28 ~1.6", "Q 50,34 38,24 34,32 ~1.3", "Q 50,38 62,26 66,34 ~1.3", "D 20,70 1.5", "D 74,86 1.5"])]),
 ("Mercury", "đời thật",
  [("Planet", "Sun", "Hành tinh gần Mặt Trời nhất."), ("Planet", "Heat", "Hành tinh cháy nắng.")],
  planet(extra3=["C 38,40 7 ~1.2", "C 62,36 4 ~1.1", "C 58,62 9 ~1.2", "C 36,62 3 ~1"], extra8=["C 38,40 3 ~0.9 @0.6"], r=30)),
 ("Venus", "đời thật",
  [("Planet", "Sulfuric Acid", "Mây axit sulfuric bao quanh hành tinh."), ("Planet", "Carbon Dioxide", "Bầu khí quyển CO₂ dày.")],
  planet(extra3=["Q 22,38 40,30 50,38 ~1.2", "Q 50,38 62,46 78,38 ~1.2", "Q 20,52 36,44 50,52 ~1.2", "Q 50,52 64,60 80,52 ~1.2", "Q 24,68 40,60 54,68 ~1.2", "Q 54,68 66,74 76,66 ~1.2"], r=32)),
 ("Mars", "đời thật",
  [("Planet", "Iron", "Hành tinh oxit sắt đỏ."), ("Planet", "Sand", "Hành tinh cát đỏ.")],
  planet(extra3=["Q 36,24 50,20 64,24 ~1.3", "C 40,54 6 ~1.2", "C 62,60 4 ~1.1", "Q 26,48 38,44 46,50 ~1 @0.6"], extra8=["P 44,36 48,40 52,38 ~1 @0.6"], r=30)),
 ("Jupiter", "đời thật",
  [("Planet", "Hydrogen", "Hành tinh khí hydro khổng lồ."), ("Hydrogen", "Gravity", "Trọng lực nén khí hydro thành hành tinh.")],
  planet(extra3=["Q 22,36 50,30 78,36 ~1.3", "Q 20,46 50,40 80,46 ~1.3", "Q 20,60 50,66 80,60 ~1.3", "Q 24,70 50,76 76,70 ~1.3"], extra8=[ell(60, 54, 8, 5, 20, 0, 1.4)], r=34)),
 ("Saturn", "đời thật",
  [("Jupiter", "Ice", "Hành tinh khí có vành băng."), ("Hydrogen", "Ice", "Khí hydro và băng tạo vành.")],
  [(0, ["C 50,50 20 ~1.8"]), (3, [ell(50, 50, 44, 12, 40, -18, 1.6), ell(50, 50, 36, 9, 40, -18, 1.1)]), (8, ["Q 32,42 50,36 68,42 ~1 @0.6", "Q 32,56 50,62 68,56 ~1 @0.6"])]),
 ("Titan", "đời thật",
  [("Moon", "Natural Gas", "Vệ tinh có hồ methane."), ("Saturn", "Natural Gas", "Mặt trăng Saturn bao phủ khí methane.")],
  planet(extra3=[ell(50, 50, 38, 38, 30, 0, 1 , 0.6)], extra8=["Q 30,56 40,48 50,56 ~1.2", "Q 50,56 60,64 70,56 ~1.2", "P 34,36 42,32 50,38 ~1 @0.6"], r=28)),
 ("Europa", "đời thật",
  [("Moon", "Water", "Vệ tinh có đại dương dưới băng."), ("Jupiter", "Ocean", "Mặt trăng Jupiter che đại dương.")],
  planet(extra3=["P 24,40 40,46 52,36 70,42 ~1.2", "P 30,62 44,56 60,66 76,58 ~1.2", "P 50,22 54,40 48,58 56,78 ~1.2", "P 22,52 36,50 ~1 @0.6"], r=30)),
 ("Enceladus", "đời thật",
  [("Moon", "Ice", "Vệ tinh băng."), ("Saturn", "Water", "Nước phun từ mặt trăng Saturn.")],
  [(0, ["C 50,60 24 ~1.8"]), (3, ["Q 42,36 38,24 44,12 ~1.3", "Q 50,36 50,22 50,8 ~1.3", "Q 58,36 62,24 56,12 ~1.3", "P 42,36 50,38 58,36 ~1.2"]), (8, ["P 28,64 38,60 48,68 ~1 @0.6", "D 40,12 1.2", "D 58,8 1.2", "D 50,4 1.2"])]),
 ("Callisto", "đời thật",
  [("Jupiter", "Moon", "Mặt trăng lớn của Jupiter."), ("Jupiter", "Cosmic Ray", "Mặt trăng chịu bức xạ Jupiter.")],
  planet(extra3=["C 38,40 8 ~1.2", "C 38,40 4 ~1 @0.6", "C 60,34 5 ~1.1", "C 62,60 11 ~1.2", "C 62,60 6 ~1 @0.6", "C 34,66 4 ~1"], r=30)),
 ("Ceres", "đời thật",
  [("Asteroid Belt", "Water", "Hành tinh lùn có băng nước."), ("Asteroid Belt", "Ice", "Hành tinh lùn băng đá.")],
  planet(extra3=["C 40,42 6 ~1.2", "C 62,58 7 ~1.2", "C 54,34 3 ~1"], extra8=["D 62,58 2.5", "L 34,70 44,66 ~1 @0.6"], r=26)),
 ("Phobos", "đời thật",
  [("Mars", "Moon", "Vệ tinh nhỏ của Mars."), ("Mars", "Gravity", "Trọng lực Mars kéo vệ tinh.")],
  [(0, ["G 20,48 28,34 46,28 66,32 80,44 78,62 62,72 40,72 24,64 ~1.8"]), (3, ["C 40,44 12 ~1.4", "C 40,44 6 ~1 @0.6", "C 64,58 5 ~1.1", "C 56,40 3 ~1"]), (8, ["L 30,56 40,54 ~1 @0.5"])]),
 ("Deimos", "đời thật",
  [("Mars", "Asteroid Belt", "Mặt trăng nhỏ có thể từ tiểu hành tinh."), ("Mars", "Space Debris", "Mặt trăng nhỏ như mảnh vụn bị bắt giữ.")],
  [(0, ["G 26,46 36,36 54,34 70,42 76,56 66,66 46,68 30,62 ~1.8"]), (3, ["C 46,50 6 ~1.2", "C 62,52 3 ~1"]), (8, ["P 34,52 44,48 ~1 @0.5"])]),
 ("Ultraviolet Lamp", "đời thật",
  [("Light", "Mercury", "Ánh sáng cực tím từ hơi thủy ngân."), ("Electricity", "Mercury", "Hơi thủy ngân phát tia cực tím.")],
  [(0, ["G 14,34 86,34 86,48 14,48 ~1.8", "L 20,48 20,58 ~1.5", "L 80,48 80,58 ~1.5"]),
   (3, ["L 26,40 74,40 ~1.2"]), (8, ["L 30,60 26,84 ~1.2", "L 42,60 40,86 ~1.2", "L 54,60 54,88 ~1.2", "L 66,60 68,86 ~1.2", "L 78,60 82,84 ~1.2"])]),
 ("Radioactivity", "đời thật",
  [("Pitchblende", "Energy", "Quặng phát năng lượng phóng xạ."), ("Pitchblende", "Sun", "Becquerel phơi quặng uranium dưới nắng.")],
  [(0, ["C 50,50 40 ~1.8", "C 50,50 6 ~1.8"]),
   (3, [ell(50, 50, 28, 28, 12, 0, 1.6, None, -90, -30, False), "L 50,50 50,22 ~1.6", ell(50, 50, 28, 28, 12, 0, 1.6, None, 30, 90, False), "L 50,50 74,64 ~1.6", ell(50, 50, 28, 28, 12, 0, 1.6, None, 150, 210, False), "L 50,50 26,64 ~1.6"]),
   (8, ["D 50,50 3"])]),
 ("Space Suit", "đời thật",
  [("Cloth", "Vacuum Chamber", "Vải thử áp suất trong buồng chân không."), ("Water Repellent Fabric", "Vacuum Chamber", "Bộ đồ áp suất kín.")],
  [(0, ["C 50,24 14 ~1.8", "G 32,40 68,40 72,74 28,74 ~1.8"]), (3, ["Q 40,20 50,16 60,20 ~1.3", "G 28,50 18,60 20,70 32,64 ~1.4", "G 72,50 82,60 80,70 68,64 ~1.4", "L 40,74 38,90 ~1.6", "L 60,74 62,90 ~1.6"]),
   (8, ["G 42,50 58,50 58,60 42,60 ~1.2"])]),
 ("Fossil", "đời thật",
  [("Sand", "Time", "Cát bồi lên qua thời gian."), ("Bone", "Time", "Xương hóa đá theo thời gian.")],
  [(0, [ell(50, 50, 40, 36, 24, 0, 1.4, 0.6)]), (3, spiral(50, 50, 4, 26, 2.6, 50, 1.6)), (8, ["L 40,40 36,34 ~1 @0.6", "D 70,70 1.5"])]),
 ("Sword", "đời thật",
  [("Bronze", "Blade Preform", "Rèn phôi đồng thành kiếm."), ("Iron", "Blade Preform", "Rèn phôi sắt thành kiếm.")],
  [(0, ["G 46,6 54,6 56,62 44,62 ~1.8", "L 50,8 50,60 ~1 @0.5"]), (3, ["G 30,62 70,62 70,68 30,68 ~1.7", "G 46,68 54,68 54,84 46,84 ~1.5"]), (8, ["C 50,90 5 ~1.5"])]),
 ("Gold", "đời thật",
  [("Sand", "River Ford Stone Bed", "Đãi cát sông ra vàng."), ("Water", "River Ford Stone Bed", "Nước sông cuốn vàng vào bãi đá.")],
  [(0, ["G 14,76 38,50 62,50 86,76 ~1.8", "G 28,50 38,30 56,30 62,50 ~1.6"]), (3, ["L 14,76 86,76 ~1.4", "L 38,50 38,76 ~1 @0.6", "L 62,50 62,76 ~1 @0.6"]), (8, ["L 72,24 72,36 ~1.3", "L 66,30 78,30 ~1.3", "L 20,30 20,38 ~1 @0.6", "L 16,34 24,34 ~1 @0.6"])]),
 ("Maze", "đời thật",
  [("Dressed Building Stone", "Geometry", "Xây đá theo hình học thành mê cung."), ("Dressed Building Stone", "Rope", "Dây Ariadne dẫn qua mê cung đá.")],
  [(0, ["G 10,10 90,10 90,90 10,90 ~1.8"]), (3, ["P 20,20 80,20 80,80 20,80 20,34 ~1.6", "P 34,34 66,34 66,66 34,66 34,48 ~1.6"]), (8, ["D 50,50 2.5"])]),
 ("Yeast", "đời thật",
  [("Beer", "Flour", "Men từ bia làm nở bột."), ("Sugar", "Fermentation", "Đường lên men nhờ men.")],
  [(0, [ell(40, 56, 16, 20, 20, 0, 1.8), ell(66, 40, 8, 10, 14, 0, 1.6)]), (3, ["L 52,48 60,44 ~1 @0.6"]), (8, ["C 22,22 3 ~1.1", "C 34,14 2 ~1", "C 80,70 4 ~1.1", "C 70,84 2.5 ~1", "D 40,56 2.5"])]),
 ("Omelette", "đời thật",
  [("Egg", "Butter", "Trứng chiên bơ."), ("Egg", "Aged Hard Cheese", "Trứng chiên phô mai.")],
  [(0, ["P 12,60 20,40 50,28 80,40 88,60 ~1.8", "Q 12,60 50,80 88,60 ~1.8"]), (3, ["Q 20,56 50,70 80,56 ~1.2", "L 20,56 80,56 ~1 @0.4"]), (8, ["D 34,44 1.4", "D 56,38 1.4", "D 70,48 1.4"])]),
 ("Boiled Egg", "đời thật",
  [("Egg", "Water", "Luộc trứng trong nước."), ("Egg", "Fire", "Luộc trứng trên lửa.")],
  [(0, [ell(34, 54, 18, 26, 24, 0, 1.8), ell(68, 54, 18, 26, 24, 0, 1.8, None, -90, 90, False)]), (3, ["L 68,28 68,80 ~1.4"]), (8, [ell(64, 58, 8, 10, 14, 0, 1.4), "D 64,58 4", "Q 50,20 54,14 58,20 ~1 @0.6"])]),
]
# sửa chỗ dùng chuỗi "ell" giữ chỗ trong Munch
SPEC = [(n, t, r, [(z, [p for p in prims if p != 'ell']) for z, prims in g]) for n, t, r, g in SPEC]

_nodes, _bn, _ids, _pairs = game.load()
_loc = {}
for m in ('batch01', 'batch02', 'batch03', 'batch04'):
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
