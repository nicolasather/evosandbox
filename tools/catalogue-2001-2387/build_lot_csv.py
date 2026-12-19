"""Dựng CSV lô từ file nguồn dạng dòng: stt|item|A|B|lý do.
Cách dùng: python3 -I tools/catalogue-2001-2387/build_lot_csv.py <nguon.txt> <ra.csv>
Dòng đạt: trạng thái "đạt tự kiểm nghĩa". Dòng gần nghĩa nhưng yếu: thêm "|~" cuối dòng nguồn để ghi "tạm chấp nhận". Dòng sai nghĩa: xóa khỏi nguồn."""
import csv, sys
src, out = sys.argv[1], sys.argv[2]
rows = []
for ln in open(src, encoding="utf-8"):
    ln = ln.strip()
    if not ln or ln.startswith("#"):
        continue
    parts = [x.strip() for x in ln.split("|")]
    stt, item, a, b, why = parts[:5]
    weak = len(parts) > 5 and parts[5] == "~"
    st = "[Giả định] tạm chấp nhận: gần nghĩa, cần rà lại" if weak else "[Giả định] đạt tự kiểm nghĩa"
    rows.append([stt, item, "đời thật", a, b, why, st])
with open(out, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["stt", "item", "loai", "nguyen_lieu_A", "nguyen_lieu_B", "ly_do_logic", "trang_thai"])
    w.writerows(rows)
print("ghi", len(rows), "dòng ->", out)
