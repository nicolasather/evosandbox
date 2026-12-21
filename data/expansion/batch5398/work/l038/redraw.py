#!/usr/bin/env python3
"""Vẽ lại svg cho 21 item 'không đạt' của lô 038 (chỉ sửa trường svg). Dùng: redraw.py <out.json> <review.md>"""
import json, re, sys

OUT, REVIEW = sys.argv[1], sys.argv[2]
P = 'fill="none" stroke="currentColor" stroke-width="2"'      # nét chính
S = 'fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.5"'  # nét phụ
M = 'fill="none" stroke="currentColor" stroke-width="1.5"'    # nét vừa

BASE = {
# Vòng Bishop: thân vòng (2 đường tròn + đường giữa), hub, 4 nan, khung mặt trời, bulông
'bishop_ring': [
 (0, f'<circle cx="50" cy="50" r="40" {P}/><circle cx="50" cy="50" r="33" {P}/>'
     f'<circle cx="50" cy="50" r="13" {P}/><path d="M50 37 L50 17 M50 63 L50 83 M37 50 L17 50 M63 50 L83 50" {P}/>'),
 (4, f'<path d="M42.6 42.6 L28 28 M57.4 57.4 L72 72 M57.4 42.6 L72 28 M42.6 57.4 L28 72" {M}/>'
     f'<circle cx="50" cy="50" r="6" {S}/>'),
 (8, f'<rect x="36" y="36" width="28" height="28" {S}/>'
     + ''.join(f'<circle cx="{x}" cy="{y}" r="1.8" {M}/>' for x, y in
               [(50,13.5),(86.5,50),(50,86.5),(13.5,50),(75.8,24.2),(24.2,24.2),(75.8,75.8),(24.2,75.8)])),
 (12, f'<circle cx="50" cy="50" r="36.5" {S}/>'),
],
# Vỏ Matrioshka: 3 vỏ đồng tâm, cửa sổ trên mỗi vỏ, vĩ tuyến/kinh tuyến, lõi sao
'matrioshka_shell': [
 (0, f'<circle cx="50" cy="50" r="42" {P}/><circle cx="50" cy="50" r="31" {P}/>'
     f'<circle cx="50" cy="50" r="20" {P}/><circle cx="50" cy="50" r="6" {M}/>'),
 (4, ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1" {M}/>' for x, y, w, h in
             [(47,6,6,4),(89,48,6,4),(47,90,6,4),(5,48,6,4)])
     + f'<ellipse cx="50" cy="50" rx="42" ry="12" {S}/><ellipse cx="50" cy="50" rx="16" ry="42" {S}/>'),
 (8, ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1" {M}/>' for x, y, w, h in
             [(69,26,6,4),(25,70,6,4),(47,28,6,4),(68,47,4,6)])
     + f'<ellipse cx="50" cy="50" rx="20" ry="6" {S}/>'),
 (12, f'<path d="M58 50 L62 50 M42 50 L38 50 M50 58 L50 62 M50 42 L50 38" {S}/>'),
],
# Động cơ sao: vòng thu quanh sao, các tấm thu, tia năng lượng
'stellar_engine': [
 (0, f'<circle cx="50" cy="50" r="36" {P}/><circle cx="50" cy="50" r="9" {P}/>'),
 (4, '<path d="M50 38 L50 34 M62 50 L66 50 M50 62 L50 66 M38 50 L34 50 '
     'M58.5 41.5 L61.3 38.7 M58.5 58.5 L61.3 61.3 M41.5 58.5 L38.7 61.3 M41.5 41.5 L38.7 38.7" '
     f'{M}/>'),
 (8, ''.join(f'<rect x="47.5" y="11.5" width="5" height="3" {M} transform="rotate({k} 50 50)"/>'
             for k in range(0, 360, 45))
     + f'<circle cx="50" cy="50" r="24" {S}/>'),
 (12, f'<path d="M88 50 L97 50 M50 88 L50 97" {S}/>'),
],
# Đẩy Shkadov: sao ở giữa, gương hình cung bên trái, tia phản xạ và tia phụt bên phải
'shkadov_thruster': [
 (0, f'<circle cx="50" cy="50" r="12" {P}/><path d="M24 12 Q6 50 24 88" fill="none" stroke="currentColor" stroke-width="2.5"/>'),
 (4, f'<path d="M30 20 Q16 50 30 80" {S}/><path d="M38 50 L20 50" {M}/>'),
 (8, f'<path d="M38 42 L20 30 M38 58 L20 70 M62 42 L80 34 M62 50 L86 50 M62 58 L80 66" {S}/>'
     f'<circle cx="50" cy="50" r="18" {S}/>'),
 (12, f'<path d="M86 50 L94 46 M86 50 L94 54 M50 34 L50 38 M50 62 L50 66" {S}/>'),
],
# Ổn định lỗ sâu: hai miệng elip, thành họng, vòng cuộn hai bên, đường cắt
'wormhole_stabilizer': [
 (0, f'<ellipse cx="50" cy="18" rx="30" ry="7" {P}/><ellipse cx="50" cy="82" rx="30" ry="7" {P}/>'
     f'<path d="M20 18 Q36 50 20 82 M80 18 Q64 50 80 82" {P}/><circle cx="50" cy="50" r="5" {P}/>'),
 (4, f'<ellipse cx="50" cy="34" rx="22" ry="3" {M}/><ellipse cx="50" cy="66" rx="22" ry="3" {M}/>'
     f'<ellipse cx="50" cy="50" rx="12" ry="3" {M}/>'),
 (8, f'<path d="M12 30 Q6 36 12 42 Q18 48 12 54 Q6 60 12 66 Q18 72 12 78 M88 30 Q94 36 88 42 Q82 48 88 54 Q94 60 88 66 Q82 72 88 78" {S}/>'
     f'<path d="M14 50 L86 50" {S}/>'),
 (12, ''.join(f'<circle cx="{x}" cy="{y}" r="1.5" {M}/>' for x, y in [(12,30),(12,78),(88,30),(88,78)])),
],
# Vòng nối (docking): vành ngoài, vành trong, nón giữa, 6 kẹp chốt, chốt
'docking_collar': [
 (0, f'<circle cx="50" cy="50" r="40" {P}/><circle cx="50" cy="50" r="30" {P}/>'
     f'<circle cx="50" cy="50" r="18" {P}/><path d="M50 32 L50 20 M50 68 L50 80 M32 50 L20 50 M68 50 L80 50" {P}/>'),
 (4, ''.join(f'<rect x="46" y="7" width="8" height="6" rx="1" {M}{"" if k == 0 else f" transform=\"rotate({k} 50 50)\""}/>'
             for k in range(0, 360, 60))),
 (8, ''.join(f'<circle cx="{x}" cy="{y}" r="1.8" {M}/>' for x, y in
             [(65,24),(80,50),(65,76),(35,76),(20,50),(35,24)])
     + f'<circle cx="50" cy="50" r="10" {S}/>'),
 (12, f'<circle cx="50" cy="50" r="36" {S}/>'),
],
# Cuộn trường warp: thân elip, 5 vòng cuộn, hai nút cuộn, đường trường bao quanh
'warp_field_coil': [
 (0, f'<ellipse cx="50" cy="50" rx="34" ry="14" {P}/><ellipse cx="50" cy="50" rx="20" ry="7" {P}/>'
     f'<circle cx="16" cy="50" r="4" {P}/><circle cx="84" cy="50" r="4" {P}/>'),
 (4, ''.join(f'<ellipse cx="{x}" cy="50" rx="3" ry="22" {M}/>' for x in [30,40,50,60,70])),
 (8, f'<path d="M6 50 Q50 2 94 50 Q50 98 6 50" {S}/><path d="M8 40 L14 40 M86 60 L92 60" {S}/>'),
 (12, f'<path d="M16 50 Q50 38 84 50" {S}/>'),
],
# Bong bóng Alcubierre: bong bóng dẹt, vòng vật chất lạ, con tàu, vệt chuyển động
'alcubierre_ring': [
 (0, f'<path d="M8 50 C8 34 28 24 50 24 C72 24 92 34 92 50 C92 66 72 76 50 76 C28 76 8 66 8 50 Z" {P}/>'),
 (4, f'<ellipse cx="50" cy="50" rx="28" ry="12" {P}/><path d="M44 50 L56 46 L58 50 L56 54 Z" {M}/>'),
 (8, ''.join(f'<path d="{d}" {S}/>' for d in ['M88 40 L96 40', 'M90 50 L98 50', 'M88 60 L96 60', 'M50 76 L50 86', 'M30 76 L26 88', 'M70 76 L74 88'])),
 (12, f'<path d="M20 50 L36 50 M64 50 L80 50" {S}/>'),
],
}

ENV = {
 'martian': f'<path d="M0 92 Q50 86 100 92" {S}/><circle cx="20" cy="95" r="1" {M}/><circle cx="78" cy="96" r="1" {M}/>',
 'asteroid': (f'<path d="M6 90 L12 84 L18 88 L14 95 L6 95 Z" {S}/>'
              f'<path d="M80 86 L86 81 L92 86 L89 93 L81 93 Z" {S}/>'),
 'interstellar': ''.join(f'<circle cx="{x}" cy="{y}" r="1" {M}/>' for x, y in
                         [(12,12),(88,10),(90,88),(10,86),(22,62),(78,68)]),
}

def build(kind, locale):
    groups = {z: inner for z, inner in BASE[kind]}
    groups[12] = groups.get(12, '') + ENV[locale]   # chi tiết theo bối cảnh vào lớp 12
    return ''.join(f'<g data-z="{z}">{groups[z]}</g>' for z in sorted(groups))

# Lấy danh sách 21 item "không đạt" từ review
ids = []
for line in open(REVIEW, encoding='utf-8'):
    cols = [c.strip() for c in line.split('|')]
    if len(cols) > 2 and cols[1] == 'không đạt':
        ids.append(cols[0])
assert len(ids) == 21, len(ids)

data = json.load(open(OUT, encoding='utf-8'))
items = data['items']
done = []
for iid in ids:
    m = re.match(r'ev_(martian|asteroid|interstellar)_(.+)$', iid)
    locale, kind = m.group(1), m.group(2)
    assert kind in BASE, kind
    items[iid]['svg'] = build(kind, locale)   # chỉ đổi svg, giữ nguyên rec
    done.append(iid)
json.dump(data, open(OUT, 'w', encoding='utf-8'))
print('redrawn', len(done))
