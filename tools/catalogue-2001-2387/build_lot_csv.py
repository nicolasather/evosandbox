"""Dựng CSV lô từ file nguồn dạng dòng: stt|item|A|B|lý do.
Cách dùng: python3 -I tools/catalogue-2001-2387/build_lot_csv.py <nguon.txt> <ra.csv>
Mọi dòng được ghi trạng thái "[Giả định] đạt tự kiểm nghĩa": dòng nào chưa tự kiểm thì KHÔNG đưa vào nguồn."""
import csv, sys
src, out = sys.argv[1], sys.argv[2]
rows = []
for ln in open(src, encoding="utf-8"):
    ln = ln.strip()
    if not ln or ln.startswith("#"):
        continue
    stt, item, a, b, why = [x.strip() for x in ln.split("|")]
    rows.append([stt, item, "đời thật", a, b, why, "[Giả định] đạt tự kiểm nghĩa"])
with open(out, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["stt", "item", "loai", "nguyen_lieu_A", "nguyen_lieu_B", "ly_do_logic", "trang_thai"])
    w.writerows(rows)
print("ghi", len(rows), "dòng ->", out)
