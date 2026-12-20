# Lô 4: item 151–200 (sheet Item Catalogue, dòng dữ liệu 151–200). Nguyên liệu viết bằng TÊN, resolve ra id ở cuối file.
import sys, math, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, HERE + '/../lo1'); sys.path.insert(0, HERE + '/../lo2'); sys.path.insert(0, HERE + '/../lo3')
import game

def f(v): return f'{v:.1f}'.rstrip('0').rstrip('.')
def pts(p): return ' '.join(f'{f(x)},{f(y)}' for x, y in p)
def spikes(cx, cy, r1, r2, n, w=1.2, dot=0, off=0):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n + off
        x1, y1 = cx + r1 * math.cos(a), cy + r1 * math.sin(a)
        x2, y2 = cx + r2 * math.cos(a), cy + r2 * math.sin(a)
        out.append(f'L {f(x1)},{f(y1)} {f(x2)},{f(y2)} ~{w}')
        if dot: out.append(f'D {f(x2)},{f(y2)} {dot}')
    return out
def spiral(cx, cy, r0, r1, turns, n=40, w=1.4):
    p = []
    for i in range(n + 1):
        t = i / n; a = 2 * math.pi * turns * t - math.pi / 2; r = r0 + (r1 - r0) * t
        p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return [f'P {pts(p)} ~{w}']
def _filo():
    c=[]
    for i in range(0,31):
        a=math.pi+ (math.pi*1.3)*i/30
        c.append((50+24*math.cos(a),46+24*math.sin(a)))
    c=[(26,88),(26,64)]+c+[(66,60)]
    out=[];inn=[]
    for i,(x,y) in enumerate(c):
        x0,y0=c[max(i-1,0)];x1,y1=c[min(i+1,len(c)-1)]
        dx,dy=x1-x0,y1-y0;l=math.hypot(dx,dy) or 1
        nx,ny=-dy/l,dx/l
        out.append((x+4*nx,y+4*ny));inn.append((x-4*nx,y-4*ny))
    cl=lambda p:[(min(max(x,0),100),min(max(y,0),100)) for x,y in p]
    return ['P '+pts(cl(out))+' ~1.8','P '+pts(cl(inn))+' ~1.8'],['P '+pts(cl(c[3:-3:2]))+' ~0.9 @0.4']
FILO_OUT,FILO_IN=_filo()
_PC = [0]
_SHAPES = [
    ['C 50,38 14 ~1.8'],                                                   # tròn
    ['Q 34,38 36,22 50,20 ~1.8', 'Q 50,20 64,22 66,38 ~1.8', 'Q 66,38 62,58 50,60 ~1.8', 'Q 50,60 38,58 34,38 ~1.8'],  # trái xoan dài
    ['Q 30,40 34,28 50,26 ~1.8', 'Q 50,26 66,28 70,40 ~1.8', 'Q 70,40 64,52 50,52 ~1.8', 'Q 50,52 36,52 30,40 ~1.8'],  # mặt rộng
    ['P 36,24 64,24 66,44 56,56 44,56 34,44 36,24 ~1.8'],                  # hàm vuông
    ['Q 34,36 40,22 50,22 ~1.8', 'Q 50,22 60,22 66,36 ~1.8', 'P 66,36 54,58 50,60 46,58 34,36 ~1.8'],                     # cằm nhọn
    ['C 50,38 13 ~1.8', 'Q 36,36 34,40 36,44 ~1.2', 'Q 64,36 66,40 64,44 ~1.2'],                                          # tròn có tai
]
_NOSES = [['L 50,40 48,46 ~1.1'], ['P 50,38 47,46 52,46 ~1.1'], ['Q 50,40 54,46 49,46 ~1.1'], ['L 50,38 50,46 ~1.1', 'L 47,46 53,46 ~1.1'], ['C 50,45 1.6 ~1.1']]
_EYES = [['D 44,37 1.3', 'D 56,37 1.3'], ['C 44,37 2 ~1', 'C 56,37 2 ~1'], ['L 41,37 47,37 ~1.2', 'L 53,37 59,37 ~1.2'], ['D 43,36 1.3', 'D 57,36 1.3'], ['D 45,38 1.6', 'D 55,38 1.6']]
_BROWS = [[], ['L 41,32 47,31 ~1 @0.8', 'L 53,31 59,32 ~1 @0.8'], ['L 41,31 47,33 ~1 @0.8', 'L 53,33 59,31 ~1 @0.8'], ['Q 41,32 44,30 47,32 ~1 @0.8', 'Q 53,32 56,30 59,32 ~1 @0.8'], ['L 40,32 48,32 ~1.2 @0.8', 'L 52,32 60,32 ~1.2 @0.8'], ['L 41,33 47,30 ~1 @0.8', 'L 59,33 53,30 ~1 @0.8'], ['L 42,31 46,31 ~1 @0.8', 'L 54,31 58,31 ~1 @0.8']]
def person(head=(), body=(), face=()):
    i = _PC[0]; _PC[0] += 1
    base = list(_SHAPES[i % 6]) + ['L 46,52 46,58 ~1.4', 'L 54,52 54,58 ~1.4', 'Q 14,96 50,56 86,96 ~1.8']
    feat = list(_EYES[i % 5]) + list(_NOSES[(i // 2) % 5]) + list(_BROWS[(i // 3) % 7])
    return [(0, base), (3, list(head)), (6, feat + list(face)), (8, list(body))]

SPEC = [
 ("Black Rat", "đời thật",
  [("Ship", "Wheat", "Chuột đen theo tàu ăn lúa mì trong hầm."), ("Granary", "Ship", "Chuột từ kho lúa theo tàu đi xa.")],
  [(0, ["G 28,60 36,46 58,44 72,52 74,64 60,70 38,70 ~1.8", "G 72,52 88,58 72,64 ~1.6", "Q 28,62 10,70 14,86 ~1.4"]),
   (3, ["C 66,46 4 ~1.2", "L 40,70 40,80 ~1.4", "L 62,70 62,80 ~1.4", "L 88,58 96,55 ~1 @0.7"]), (8, ["D 80,57 1.4"])]),
 ("Rat Flea", "đời thật",
  [("Black Rat", "Sheep Fleece", "Bọ chét sống trên chuột và len."), ("Black Rat", "Cloth", "Bọ chét nhảy từ chuột sang quần áo.")],
  [(0, ["G 22,58 28,42 46,32 68,36 78,50 72,66 52,74 32,70 ~1.8", "G 78,50 90,48 90,60 78,60 ~1.6"]),
   (3, ["P 36,70 22,88 12,76 ~1.6", "P 54,74 56,92 72,86 ~1.5", "P 72,64 80,82 ~1.4", "L 84,48 92,38 ~1.1", "L 40,34 40,70 ~1 @0.5", "L 52,32 52,74 ~1 @0.5", "L 64,36 64,70 ~1 @0.5"]), (8, ["D 84,53 1.5", "D 30,52 1.2", "D 30,60 1.2"])]),
 ("Yersinia pestis", "đời thật",
  [("Bacterium", "Rat Flea", "Vi khuẩn cư trú trong dạ dày bọ chét."), ("Infectious Disease", "Rat Flea", "Bọ chét truyền bệnh dịch hạch.")],
  [(0, ["G 22,40 78,40 86,50 78,60 22,60 14,50 ~1.8"]), (3, ["C 24,50 6 ~1.2", "C 76,50 6 ~1.2"]),
   (6, ["L 34,40 34,60 ~0.9 @0.5", "L 66,40 66,60 ~0.9 @0.5"]), (8, ["D 24,50 1.5", "D 76,50 1.5"])]),
 ("Pig", "đời thật",
  [("Woven Livestock Pen", "Pasture Water Trough", "Lợn nuôi trong chuồng có máng nước."), ("Woven Livestock Pen", "Potato Tuber", "Lợn nuôi chuồng ăn khoai.")],
  [(0, ["G 24,50 40,38 66,40 78,52 74,68 30,68 20,60 ~1.8", "G 78,50 90,54 90,62 78,62 ~1.6"]),
   (3, ["P 64,40 68,30 76,42 ~1.4", "L 34,68 34,82 ~1.5", "L 66,68 66,82 ~1.5", "Q 22,52 12,44 16,36 ~1.4"]), (8, ["D 73,50 1.3", "D 86,57 0.9"])]),
 ("Horseshoe Bat", "đời thật",
  [("Cave Area", "Forest Feature", "Dơi móng ngựa trú trong hang gần rừng."), ("Cave Area", "Moon", "Dơi móng ngựa bay đêm từ hang.")],
  [(0, ["G 44,42 56,42 54,66 46,66 ~1.8", "P 50,50 20,32 8,56 22,52 32,66 40,58 48,70 ~1.6", "P 50,50 80,32 92,56 78,52 68,66 60,58 52,70 ~1.6"]),
   (3, ["P 45,42 43,28 49,38 ~1.3", "P 55,42 57,28 51,38 ~1.3"]), (8, ["Q 45,47 50,53 55,47 ~1.3", "D 47,43 1", "D 53,43 1"])]),
 ("Fruit Bat", "đời thật",
  [("Cave Area", "Sun Dried Fruit", "Dơi ăn quả trú hang, kiếm quả."), ("Citrus Fruit", "Moon", "Dơi ăn quả kiếm trái cây ban đêm.")],
  [(0, ["L 14,12 86,12 ~1.6", "G 38,28 62,28 66,58 50,72 34,58 ~1.8"]),
   (3, ["L 45,12 45,28 ~1.4", "L 55,12 55,28 ~1.4", "P 38,28 22,52 40,66 ~1.5", "P 62,28 78,52 60,66 ~1.5"]), (8, ["G 44,66 56,66 50,80 ~1.4", "D 47,70 1", "D 53,70 1"])]),
 ("Dromedary Camel", "đời thật",
  [("Herding Staff", "Desert Waystation", "Người chăn dắt lạc đà qua trạm sa mạc."), ("Camel Pack Saddle", "Sand", "Lạc đà thồ yên qua cát.")],
  [(0, ["G 20,56 28,48 40,46 48,30 56,46 74,48 78,60 22,64 ~1.8", "P 74,48 80,30 88,26 ~1.6", "G 82,28 94,28 96,36 84,38 ~1.6"]),
   (3, ["L 28,64 28,86 ~1.5", "L 38,64 38,86 ~1.5", "L 62,64 62,86 ~1.5", "L 72,64 72,86 ~1.5", "L 20,56 14,68 ~1.2"]), (8, ["D 88,31 1.2"])]),
 ("Mosquito", "đời thật",
  [("Settling Pond", "Rain", "Muỗi đẻ trứng ở nước đọng sau mưa."), ("Settling Pond", "Sun", "Muỗi sinh sôi ở ao tù ấm nắng.")],
  [(0, ["G 28,62 38,52 56,48 64,50 54,56 36,66 ~1.8", "C 68,44 5 ~1.6", "C 77,38 4 ~1.4"]),
   (3, ["L 80,38 94,50 ~1.4", "P 64,40 54,16 72,30 ~1.3", "P 68,38 78,14 80,32 ~1.3", "P 52,56 46,76 40,88 ~1.2", "P 44,60 34,78 ~1.2", "P 56,58 58,80 ~1.2"]), (8, ["D 78,37 1"])]),
 ("Tsetse Fly", "đời thật",
  [("Forest Area", "Herding Staff", "Ruồi tsetse sống trong rừng, hút máu gia súc."), ("Forest Area", "Pig", "Ruồi tsetse tìm vật chủ trong rừng.")],
  [(0, ["G 36,46 62,44 66,62 40,66 ~1.8", "C 72,52 8 ~1.6", "L 80,56 92,68 ~1.5"]),
   (3, ["G 40,46 14,38 18,58 56,54 ~1.4", "L 44,66 40,82 ~1.3", "L 54,66 56,82 ~1.3"]), (8, ["D 74,50 1.6", "L 46,46 46,64 ~1 @0.5", "L 54,46 54,64 ~1 @0.5"])]),
 ("Wet Market", "đời thật",
  [("Market Stall Arcade", "Fresh Raw Fish", "Chợ bày cá tươi sống."), ("Central Market Square", "Pig", "Quảng trường chợ bán gia súc sống.")],
  [(0, ["P 12,38 88,38 ~1.8", "Q 12,38 22,26 32,38 ~1.4", "Q 32,38 42,26 52,38 ~1.4", "Q 52,38 62,26 72,38 ~1.4", "Q 72,38 80,26 88,38 ~1.4", "L 16,38 16,60 ~1.5", "L 84,38 84,60 ~1.5", "G 16,60 84,60 84,68 16,68 ~1.6"]),
   (3, ["L 24,68 24,88 ~1.5", "L 76,68 76,88 ~1.5"]), (8, ["Q 32,56 40,48 48,56 ~1.2", "Q 48,56 40,62 32,56 ~1.2", "Q 58,56 66,48 74,56 ~1.2", "Q 74,56 66,62 58,56 ~1.2"])]),
 ("Coronavirus", "đời thật",
  [("Virus Particle", "Horseshoe Bat", "Virus ổ chứa trong dơi móng ngựa."), ("Virus Particle", "Wet Market", "Virus lây sang người qua chợ.")],
  [(0, ["C 50,50 18 ~1.8"] ), (3, spikes(50, 50, 18, 30, 14, 1.3, 3.4)), (8, ["C 50,50 8 ~1 @0.6", "D 46,48 1", "D 54,52 1"])]),
 ("Filovirus", "đời thật",
  [("Virus Particle", "Fruit Bat", "Virus Ebola/Marburg trú trong dơi ăn quả."), ("Marburg Virus Disease", "Fruit Bat", "Dơi ăn quả là ổ chứa virus Marburg.")],
  [(0, FILO_OUT), (3, FILO_IN), (8, ["D 70,64 1.5"])]),
 ("Vibrio Cholerae", "đời thật",
  [("Bacterium", "Water", "Vi khuẩn tả sống trong nước nhiễm bẩn."), ("Bacterium", "Settling Pond", "Vi khuẩn tả sinh sôi ở ao nước tù.")],
  [(0, ["P 22,76 20,50 30,36 50,32 ~2.2", "P 28,78 28,54 36,44 50,40 ~1.4"]),
   (3, ["Q 52,34 62,16 74,26 ~1.3", "Q 74,26 84,34 90,16 ~1.3"]), (8, ["D 22,76 1.6", "D 50,36 1.6"])]),
 ("Plasmodium", "đời thật",
  [("Compound Microscope", "Mosquito", "Soi ký sinh trùng từ muỗi dưới kính hiển vi."), ("Mosquito", "Infectious Disease", "Muỗi truyền sốt rét.")],
  [(0, ["C 50,50 30 ~1.8"]), (3, ["C 54,46 11 ~1.5"]), (6, ["C 54,46 6 ~0.9 @0.6"]), (8, ["D 62,38 3", "C 32,66 6 ~1 @0.6", "C 70,68 5 ~1 @0.6"])]),
 ("Simian Immunodeficiency Virus", "đời thật",
  [("Virus Particle", "Forest Area", "Virus ở linh trưởng sống trong rừng."), ("Infectious Disease", "Forest Feature", "Bệnh lây giữa khỉ trong rừng.")],
  [(0, ["C 50,50 22 ~1.8"]), (3, ["G 40,38 60,38 54,62 46,62 ~1.4"]), (6, spikes(50, 50, 22, 30, 8, 1.3) + ["D 50,50 2"]), (8, ["L 44,44 56,44 ~1 @0.5"])]),
 ("Mobile Testing Container", "tương lai",
  [("Lab-on-a-chip", "Cargo Container", "Container chứa phòng xét nghiệm trên chip."), ("Mobile Testing Laboratory", "Cargo Container", "Phòng xét nghiệm lưu động đặt trong container.")],
  [(0, ["G 12,32 88,32 88,68 12,68 ~1.8", "C 28,76 6 ~1.6", "C 72,76 6 ~1.6"]),
   (3, ["L 24,32 24,68 ~1 @0.5", "L 36,32 36,68 ~1 @0.5", "L 48,32 48,68 ~1 @0.5"]), (8, ["L 68,40 68,60 ~1.8", "L 58,50 78,50 ~1.8"])]),
 ("Bank", "đời thật",
  [("Money", "Merchant Partnership Contract", "Ngân hàng nhận tiền và hợp đồng thương nhân."), ("Money", "Double-Entry Bookkeeping", "Ngân hàng ghi sổ kép tiền gửi.")],
  [(0, ["G 14,34 50,16 86,34 ~1.8", "G 12,76 88,76 88,84 12,84 ~1.6"]),
   (3, ["L 24,40 24,72 ~1.6", "L 40,40 40,72 ~1.6", "L 60,40 60,72 ~1.6", "L 76,40 76,72 ~1.6"]), (8, ["C 50,26 5 ~1.1"])]),
 ("Speculative Mania", "đời thật",
  [("Stock Exchange", "Money", "Giá bị đẩy lên nhờ tiền đổ vào sàn."), ("Bank", "Stock Exchange", "Vay ngân hàng mua cổ phiếu.")],
  [(0, ["L 12,12 12,86 ~1.4", "L 12,86 90,86 ~1.4", "P 14,76 30,62 44,68 62,36 78,46 90,18 ~2"]),
   (3, ["P 80,18 90,18 90,28 ~1.6"]), (8, ["C 76,28 10 ~1 @0.6", "C 56,34 5 ~0.9 @0.6"])]),
 ("Inflation", "đời thật",
  [("Paper Money", "Central Bank", "Ngân hàng trung ương in thêm tiền giấy."), ("Paper Money", "Speculative Mania", "Cơn sốt đẩy giá làm tiền mất giá.")],
  [(0, ["C 36,64 18 ~1.8", "C 36,64 10 ~1 @0.6", "L 36,58 36,70 ~1.2"]), (3, ["L 74,84 74,20 ~1.8", "P 64,32 74,20 84,32 ~1.8"]), (8, ["C 36,48 18 ~1.2 @0.5"])]),
 ("Currency Peg", "đời thật",
  [("Money", "Bretton Woods System", "Hệ thống Bretton Woods neo tiền vào vàng và USD."), ("Central Bank", "Treaty", "Hiệp ước buộc ngân hàng trung ương giữ tỷ giá.")],
  [(0, ["C 32,56 18 ~1.8", "C 68,56 18 ~1.8"]), (3, ["G 44,50 56,50 56,62 44,62 ~1.4"]), (8, ["G 44,12 56,12 56,26 50,34 44,26 ~1.5", "L 32,50 32,62 ~1.1", "L 68,50 68,62 ~1.1"])]),
 ("Oil Embargo", "đời thật",
  [("Crude Oil", "Treaty", "Các nước ký cấm vận dầu."), ("Crude Oil", "Government", "Chính phủ cấm xuất dầu.")],
  [(0, ["G 30,26 70,26 72,50 70,74 30,74 28,50 ~1.8"]), (3, ["L 29,40 71,40 ~1.4", "L 28,60 72,60 ~1.4"]), (8, ["C 50,50 38 ~1.8", "L 24,76 76,24 ~1.8"])]),
 ("Tulip Bulb", "đời thật",
  [("Plant", "Silk Road", "Củ tulip theo Con đường Tơ lụa sang châu Âu."), ("Plant", "Trade", "Củ tulip là hàng hóa buôn bán.")],
  [(0, ["Q 32,82 50,44 68,82 ~1.8", "Q 32,82 50,98 68,82 ~1.8"]),
   (3, ["L 50,63 50,38 ~1.8", "P 34,38 34,16 42,26 50,10 58,26 66,16 66,38 ~1.7", "Q 34,38 50,50 66,38 ~1.6", "L 44,94 40,99 ~1 @0.6", "L 56,94 60,99 ~1 @0.6"]), (8, ["Q 42,70 50,64 58,70 ~0.9 @0.5", "L 50,38 50,44 ~1 @0.5"])]),
 ("Late Blight", "đời thật",
  [("Potato Tuber", "Wind", "Gió mang bào tử mốc sương sang ruộng khoai."), ("Potato Tuber", "Infectious Disease", "Nấm bệnh lây qua cây khoai.")],
  [(0, ["Q 50,8 84,30 50,72 ~1.8", "Q 50,72 16,30 50,8 ~1.8", "L 50,72 50,92 ~1.6"]), (3, ["L 50,12 50,72 ~1.1", "L 50,32 34,24 ~1 @0.7", "L 50,32 66,24 ~1 @0.7", "L 50,50 32,44 ~1 @0.7", "L 50,50 68,44 ~1 @0.7"]),
   (8, ["D 38,34 4", "D 62,40 5", "D 56,24 3", "D 40,52 3.5"])]),
 ("Collectivized Agriculture", "đời thật",
  [("Village Collective Granary", "Labor Union", "Hợp tác xã tập trung kho lúa và lao động."), ("Raised Field Agriculture", "Government", "Nhà nước tổ chức cánh đồng tập thể.")],
  [(0, ["G 34,38 70,38 70,60 34,60 ~1.8", "G 54,22 70,22 70,38 54,38 ~1.6", "C 34,72 12 ~1.8", "C 72,76 8 ~1.6"]),
   (3, ["L 8,90 92,90 ~1.4", "P 8,84 16,90 24,84 32,90 40,84 ~1 @0.6"]), (8, ["D 34,72 2", "D 72,76 1.5"])]),
 ("Drought", "đời thật",
  [("Sun", "Clay", "Nắng thiêu đất sét thành nứt nẻ."), ("Sun", "Sand", "Nắng và cát khô hạn.")],
  [(0, ["C 70,22 10 ~1.6", "L 8,52 92,52 ~1.8"] + spikes(70, 22, 14, 20, 8, 1.3)),
   (3, ["P 12,66 28,60 42,70 58,62 72,74 88,64 ~1.4", "P 42,70 38,86 ~1.4", "P 58,62 60,50 ~1.3 @0.7"]), (8, ["P 72,74 78,88 ~1.2"])]),
 ("Pesticide", "đời thật",
  [("Sulfuric Acid", "Plant", "Axit điều chế thuốc xử lý cây trồng."), ("Sulfur", "Plant", "Lưu huỳnh phun lên cây trừ sâu bệnh.")],
  [(0, ["G 34,46 66,46 66,86 34,86 ~1.8", "G 42,34 58,34 58,46 42,46 ~1.6"]), (3, ["P 42,34 42,24 68,24 76,32 ~1.5"]),
   (8, ["D 82,34 1.5", "D 88,28 1.2", "D 86,40 1.2", "G 40,60 60,60 60,76 40,76 ~1 @0.5"])]),
 ("Meteoroid", "đời thật",
  [("Asteroid Belt", "Gravity", "Trọng lực hất mảnh đá khỏi vành đai."), ("Asteroid Belt", "Planet", "Mảnh đá hướng về hành tinh.")],
  [(0, ["G 58,36 74,34 82,46 76,60 60,62 50,50 ~1.8"]), (3, ["L 50,50 10,90 ~1.4", "L 58,38 22,72 ~1.2 @0.7", "L 62,60 36,92 ~1.2 @0.7"]), (8, ["C 68,46 4 ~1 @0.6", "D 62,56 1.5"])]),
 ("Earthquake", "đời thật",
  [("Plate Tectonics", "Earth", "Các mảng kiến tạo trượt gây động đất."), ("Earth", "Energy", "Năng lượng đất đá giải phóng.")],
  [(0, ["P 6,52 40,52 46,60 ~1.8", "P 54,58 58,68 94,68 ~1.8", "P 46,60 40,74 52,86 ~1.6"]),
   (3, ["G 66,34 80,34 80,68 66,68 ~1.4", "P 62,34 73,24 84,34 ~1.4"]), (8, ["Q 14,34 22,24 30,34 ~1 @0.6", "Q 30,34 38,44 46,34 ~1 @0.6"])]),
 ("Tropical Cyclone", "đời thật",
  [("Ocean", "Energy", "Năng lượng nhiệt của đại dương nuôi bão."), ("Wind", "Heat", "Gió xoáy hút nhiệt thành bão nhiệt đới.")],
  [(0, spiral(50, 50, 6, 38, 2.4, 48, 1.8)), (3, spiral(50, 50, 6, 28, 2.4, 40, 1.1)), (8, ["C 50,50 4 ~1.4"])]),
 ("Nitrogen Fertilizer", "đời thật",
  [("Haber Process", "Raised Field Agriculture", "Đạm tổng hợp bón cho ruộng."), ("Haber Process", "Plant", "Phân đạm nuôi cây trồng.")],
  [(0, ["G 28,30 72,30 76,88 24,88 ~1.8"]), (3, ["P 32,30 38,20 62,20 68,30 ~1.5"]), (8, ["P 42,50 42,72 58,50 58,72 ~1.8"])]),
 ("Platinum", "đời thật",
  [("Mining", "Stone Ore Crushing Hammer", "Khai quặng và đập nhỏ để lấy bạch kim."), ("Chromite Ore", "Mining", "Bạch kim đi kèm quặng cromit khi khai mỏ.")],
  [(0, ["G 18,62 64,62 64,78 18,78 ~1.8", "G 18,62 34,46 80,46 64,62 ~1.6", "G 64,62 80,46 80,62 64,78 ~1.6"]), (3, ["L 26,70 56,70 ~1 @0.5"]), (8, ["L 72,18 72,32 ~1.2", "L 65,25 79,25 ~1.2", "L 20,30 20,40 ~1 @0.6", "L 15,35 25,35 ~1 @0.6"])]),
 ("Heavy Water", "đời thật",
  [("Water", "Centrifuge", "Ly tâm tách nước nặng."), ("Water", "Hydrogen", "Nước giàu đồng vị hydro nặng.")],
  [(0, ["Q 50,10 28,46 34,68 ~1.8", "Q 34,68 50,88 66,68 ~1.8", "Q 66,68 72,46 50,10 ~1.8"]),
   (3, ["P 36,54 36,70 44,70 48,62 44,54 36,54 ~1.4"]), (8, ["P 54,58 60,54 66,58 56,70 68,70 ~1.4"])]),
 ("Space Debris", "đời thật",
  [("Satellite", "Rocket Engine", "Mảnh vệ tinh và động cơ tên lửa bỏ lại."), ("Satellite", "Rocket", "Vệ tinh hỏng cùng tầng tên lửa trôi trên quỹ đạo.")],
  [(0, ["P 6,90 50,62 94,90 ~1.8"]), (3, ["G 30,26 42,22 46,34 34,40 ~1.4", "G 58,40 74,30 80,44 66,52 ~1.4", "G 44,52 52,54 50,62 42,60 ~1.2"]),
   (8, ["L 20,20 28,16 ~1.2", "L 70,18 76,24 ~1.2", "D 84,56 1.5", "D 16,50 1.5"])]),
 ("War", "đời thật",
  [("City", "Gunpowder Artillery", "Pháo đánh vào thành phố."), ("Gunpowder", "Government", "Nhà nước dùng thuốc súng làm chiến tranh.")],
  [(0, ["L 14,14 74,74 ~2", "L 86,14 26,74 ~2"]), (3, ["L 62,56 78,40 ~1.6", "L 38,56 22,40 ~1.6"]), (8, ["D 78,78 1.8", "D 22,78 1.8"])]),
 ("Homer", "đời thật",
  [("Language", "Greek Alphabet Ostracon", "Ngôn ngữ Hy Lạp ghi trên mảnh gốm."), ("Ship", "Language", "Thi sĩ kể chuyện hải trình.")],
  person(["Q 34,24 50,14 66,24 ~1.5", "P 36,28 40,22 44,26 ~1 @0.7", "P 56,26 60,22 64,28 ~1 @0.7"], ["G 20,70 32,70 32,86 20,86 ~1.2", "P 20,70 26,62 32,70 ~1.2"], ["L 41,37 47,37 ~1.1", "Q 36,46 50,72 64,46 ~1.4"])),
 ("Geoffrey Chaucer", "đời thật",
  [("Quill Pen", "Codex", "Ghi chép bằng bút lông vào bản thảo."), ("Language", "Gothic Cathedral", "Hành hương đến nhà thờ Gothic bằng tiếng Anh trung đại.")],
  person(["Q 30,48 32,22 50,16 ~1.6", "Q 50,16 68,22 70,48 ~1.6"], ["G 30,74 70,74 70,90 30,90 ~1.4", "L 50,74 50,90 ~1 @0.6"], ["Q 44,46 50,49 56,46 ~1.1"])),
 ("Miguel de Cervantes", "đời thật",
  [("Quill Pen", "Ship", "Bị bắt trên tàu, viết trong tù."), ("Quill Pen", "Gunpowder Artillery", "Nhà văn từng chiến đấu ở Lepanto.")],
  person(["G 32,24 68,24 62,12 38,12 ~1.5", "L 30,26 70,26 ~1.5"], ["L 80,52 80,92 ~1.5", "L 74,60 86,60 ~1.3"], ["P 42,48 50,52 58,48 ~1.1", "P 44,50 40,56 ~1 @0.7", "P 56,50 60,56 ~1 @0.7"])),
 ("William Shakespeare", "đời thật",
  [("Quill Pen", "Open-Air Amphitheatre", "Viết kịch cho nhà hát ngoài trời."), ("Theatre Masks", "Language", "Kịch bằng ngôn ngữ giàu hình ảnh.")],
  person(["Q 36,28 38,18 50,16 ~1.3", "P 36,50 42,56 ~1 @0.6"], ["Q 36,62 50,70 64,62 ~1.4", "L 74,50 82,84 ~1.4", "P 74,50 80,56 ~1.2"], ["Q 44,47 50,50 56,47 ~1.1", "L 46,54 54,54 ~1 @0.6"])),
 ("Jane Austen", "đời thật",
  [("Quill Pen", "Public Library", "Viết tiểu thuyết dưới bóng thư viện."), ("Quill Pen", "Chair", "Ngồi bên bàn viết tiểu thuyết.")],
  person(["Q 32,34 50,10 68,34 ~1.8", "P 32,34 50,28 68,34 ~1.2", "Q 44,12 50,6 56,12 ~1.2"], ["G 28,76 48,76 48,90 28,90 ~1.3", "L 38,76 38,90 ~1 @0.6"], ["Q 45,46 50,49 55,46 ~1.1"])),
 ("Mary Shelley", "đời thật",
  [("Quill Pen", "Anatomical Atlas", "Viết Frankenstein từ giải phẫu học."), ("Electricity", "Anatomical Atlas", "Điện kích thích cơ thể trong thí nghiệm galvanic.")],
  person(["Q 34,34 50,12 66,34 ~1.4", "Q 32,38 28,52 30,60 ~1.3", "Q 68,38 72,52 70,60 ~1.3"], ["P 74,60 66,72 76,72 66,88 ~1.8", "P 20,60 28,70 22,76 ~1 @0.6"], ["Q 45,46 50,49 55,46 ~1.1"])),
 ("Victor Hugo", "đời thật",
  [("Fountain Pen", "Gothic Cathedral", "Tiểu thuyết về nhà thờ Gothic."), ("Gothic Cathedral", "Paper", "Bản thảo về nhà thờ.")],
  person(["Q 34,28 50,20 66,28 ~1.4"], ["G 14,70 22,70 22,88 14,88 ~1.2", "G 78,70 86,70 86,88 78,88 ~1.2", "P 14,70 18,62 22,70 ~1.2", "P 78,70 82,62 86,70 ~1.2"], ["Q 38,46 50,64 62,46 ~1.4", "L 46,48 54,48 ~1 @0.6"])),
 ("Leo Tolstoy", "đời thật",
  [("Fountain Pen", "Raised Field Agriculture", "Nhà văn làm ruộng và viết."), ("Fountain Pen", "War", "Viết Chiến tranh và Hòa bình.")],
  person(["Q 34,28 50,18 66,28 ~1.3"], ["P 30,64 38,60 ~1 @0.6", "L 78,60 78,90 ~1.4"], ["Q 36,46 50,86 64,46 ~1.6", "Q 40,52 50,70 60,52 ~1 @0.6", "L 44,32 48,34 ~1 @0.7", "L 52,34 56,32 ~1 @0.7"])),
 ("F. Scott Fitzgerald", "đời thật",
  [("Typewriter", "Wall Street Crash of 1929", "Viết về thời kỳ cực thịnh rồi sụp đổ."), ("Typewriter", "Speculative Mania", "Viết về cơn sốt đầu cơ thập niên 1920.")],
  person(["Q 34,26 50,14 66,26 ~1.5", "L 30,28 70,28 ~1.5"], ["G 70,66 86,66 84,84 72,84 ~1.4", "L 78,66 78,56 ~1.2", "Q 74,56 78,50 82,56 ~1 @0.7"], ["Q 45,47 50,50 55,47 ~1.1"])),
 ("Totalitarianism", "đời thật",
  [("Police Force", "Radio", "Cảnh sát và radio kiểm soát thông tin."), ("Government", "Police Force", "Nhà nước dùng cảnh sát kiểm soát toàn bộ xã hội.")],
  [(0, ["C 50,50 34 ~1.8", "C 50,50 16 ~1.6"]), (3, ["Q 18,50 50,28 82,50 ~1.5", "Q 18,50 50,72 82,50 ~1.5"]), (8, ["D 50,50 7", "L 50,6 50,16 ~1.2", "L 50,84 50,94 ~1.2"])]),
 ("George Orwell", "đời thật",
  [("Typewriter", "Totalitarianism", "Viết 1984 về chế độ toàn trị."), ("Paper", "Totalitarianism", "Bản thảo chống toàn trị.")],
  person(["Q 34,26 50,18 66,26 ~1.3"], ["Q 14,16 24,10 34,16 ~1 @0.8", "Q 14,16 24,22 34,16 ~1 @0.8", "D 24,16 2"], ["P 44,46 50,49 56,46 ~1.1", "L 44,45 56,45 ~1 @0.7"])),
 ("Aldous Huxley", "đời thật",
  [("Fountain Pen", "Assembly Line", "Viết về xã hội sản xuất dây chuyền."), ("Gene", "Fountain Pen", "Viết về xã hội thiết kế gen.")],
  person(["Q 34,28 50,16 66,28 ~1.3"], ["P 68,60 68,72 62,86 78,86 72,72 72,60 ~1.4", "L 68,60 72,60 ~1.2"], ["Q 45,47 50,50 55,47 ~1.1", "C 44,37 4 ~0.9 @0.7", "C 56,37 4 ~0.9 @0.7"])),
 ("Gabriel García Márquez", "đời thật",
  [("Typewriter", "Rain", "Viết 100 năm cô đơn dưới mưa Macondo."), ("Time", "Typewriter", "Viết về dòng thời gian lặp lại.")],
  person(["Q 34,26 50,16 66,26 ~1.3"], ["P 14,26 22,18 24,28 14,26 ~1.2", "P 26,28 34,20 36,30 26,28 ~1.2", "P 74,22 82,14 84,24 74,22 ~1.2"], ["P 40,46 50,49 60,46 ~1.2", "L 42,45 58,45 ~1 @0.7"])),
 ("Chinua Achebe", "đời thật",
  [("Typewriter", "Decolonization", "Viết trong thời kỳ phi thực dân hóa."), ("Language", "Decolonization", "Phản biện thực dân bằng chính ngôn ngữ của nó.")],
  person(["Q 34,28 50,18 66,28 ~1.3"], ["G 70,56 84,56 84,80 70,80 ~1.4", "L 74,64 80,64 ~1 @0.6", "L 77,64 77,74 ~1 @0.6"], ["Q 45,47 50,50 55,47 ~1.1", "C 44,37 4 ~0.9 @0.7", "C 56,37 4 ~0.9 @0.7"])),
 ("Murasaki Shikibu", "đời thật",
  [("Paper", "Thickened Writing Ink", "Viết bằng mực trên giấy."), ("Language", "Raw Silk Thread", "Truyện cung đình tơ lụa.")],
  person(["Q 34,34 50,14 66,34 ~1.5", "Q 32,38 24,70 26,92 ~1.5", "Q 68,38 76,70 74,92 ~1.5"], ["G 70,60 86,60 82,82 74,82 ~1.3", "L 78,60 78,70 ~1 @0.6"], ["Q 45,47 50,49 55,47 ~1.1"])),
 ("Wu Cheng'en", "đời thật",
  [("Paper", "Movable Type", "Tác giả in sách bằng chữ rời."), ("Movable Type", "Language", "Truyện Tây Du Ký in bằng chữ rời.")],
  person(["Q 36,24 50,12 64,24 ~1.5", "L 38,26 62,26 ~1.2"], ["L 76,44 76,92 ~1.8", "C 76,40 4 ~1.2", "C 88,52 6 ~1.2", "D 88,50 1"], ["Q 45,47 50,50 55,47 ~1.1"])),
]

def slug(n): return 'c_' + re.sub(r'[^a-z0-9]+', '_', n.lower()).strip('_')
_nodes, _bn, _ids, _pairs = game.load()
_loc = {}
for m in ('batch01', 'batch02', 'batch03'):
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
