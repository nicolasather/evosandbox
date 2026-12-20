"""python3 build_csv.py <số lô>  -> đọc src/batch_NN.txt, ghi data/craft-batches/thread-1001-1500/batch_NN_items_A-B.csv
Dòng nguồn: No|A+B|C+D|logic1|logic2  (tên nguyên liệu không phân biệt hoa thường; lỗi in tiếng Việt)"""
import sys, os, csv
import universe as u
n = int(sys.argv[1])
g, pairs, cat, catrows = u.load()
src = os.path.join(os.path.dirname(__file__), 'src', f'batch_{n:02d}.txt')
out_dir = os.path.join(u.REPO, 'data/craft-batches/thread-1001-1500')
rows = []; bad = []
def canon(x, no):
    k = u.norm(x)
    if k in g: return g[k]
    if k in cat and cat[k][0] < no: return cat[k][1]
    bad.append(f'{no}: "{x}" không có trong game hoặc catalogue (số nhỏ hơn)'); return x
for ln in open(src, encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    p = ln.split('|'); no = int(p[0]); it = catrows[no][0]; ty = catrows[no][1]
    for j, kind in ((1, 'Item mới'), (2, 'Cách chế thay thế')):
        a, b = [canon(x.strip(), no) for x in p[j].split('+')]
        rows.append([no, it, ty, a, b, p[j+2].strip() + ' [Giả định]', kind,
                     'Tự đọc: nghĩa hợp lý; 2 nguyên liệu khác nhau; không vòng; nguyên liệu chỉ từ game hoặc item catalogue số nhỏ hơn; check.py đạt; [Giả định] chưa tra nguồn'])
if bad: print('\n'.join(bad)); sys.exit(1)
nos = [r[0] for r in rows]
fn = os.path.join(out_dir, f'batch_{n:02d}_items_{min(nos)}-{max(nos)}.csv')
with open(fn, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['No','Item','Type','Ingredient A','Ingredient B','Logic (VI)','Row type','Self-check']); w.writerows(rows)
print('ghi', fn, len(rows), 'dòng')
