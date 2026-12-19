"""Hình 2D (nét, không màu) cho lô 1 (item 2001–2050), hệ 100×100.

Mỗi item: danh sách lớp [(z, opacity, [primitive...])]. Primitive:
  ("P", "d-string")  đường SVG thô
  ("C", cx, cy, r)   vòng tròn
Lớp z=0 là khung mờ, z=1 hình chính, z=2 chi tiết, z=3 điểm nhấn.
Quy ước: currentColor, không màu, không chữ, không nền. [Đề xuất] — chờ Anh Tuấn duyệt schema hình.
"""

F = ("P", "M4 4h92v92h-92z")  # khung

def P(d):
    return ("P", d)

def C(cx, cy, r):
    return ("C", cx, cy, r)

SHAPES = {
    2001: ("Strait", [  # eo biển: hai bờ đất song song, nước chảy giữa
        P("M4 10H36Q44 30 36 50Q44 70 36 90H4Z"), P("M96 10H64Q56 30 64 50Q56 70 64 90H96Z"),
        P("M46 30q2 -3 4 0t4 0M46 50q2 -3 4 0t4 0M46 70q2 -3 4 0t4 0"),
    ]),
    2002: ("Peninsula", [  # bán đảo: đất liền thuôn ra biển, nước ở ba phía
        P("M8 14H50Q56 22 52 34Q60 42 78 46Q88 52 80 62Q68 70 56 74Q48 84 40 86H22Q18 70 10 60Z"),
        P("M10 84q6 -4 12 0t12 0"),
    ]),
    2003: ("Archipelago", [  # quần đảo: nhiều đảo nhỏ
        C(18, 26, 7), C(44, 16, 5), C(70, 30, 9), C(30, 60, 6), C(58, 62, 8), C(82, 70, 5), C(18, 84, 4),
    ]),
    2004: ("Continent", [  # lục địa: khối đất lớn, bờ đều hơn
        P("M16 18Q40 6 62 14Q82 22 88 40Q92 60 80 74Q70 90 48 90Q30 92 18 78Q6 62 10 42Q10 28 16 18Z"),
        P("M34 40Q44 34 54 42Q60 54 48 62Q36 62 32 52Z"),
    ]),
    2005: ("Atoll", [  # đảo san hô vòng: vòng đảo và đầm nước giữa
        C(50, 50, 40), C(50, 50, 26), P("M24 58q8 6 14 0"),
    ]),
    2006: ("Strainer", [  # rây: lòng bát có lưới lỗ và cán
        P("M14 40Q50 94 86 40"), P("M14 40Q50 26 86 40"), P("M86 40L96 30"),
        C(30, 48, 2.5), C(44, 52, 2.5), C(56, 52, 2.5), C(70, 48, 2.5), C(38, 64, 2.5), C(62, 64, 2.5), C(50, 74, 2.5),
    ]),
    2007: ("Peeler", [  # dao bào vỏ: cán ngang và lưỡi hình chữ U mở ra
        P("M18 70L60 70L60 82Q60 90 52 90L18 90Z"), P("M60 70L84 40Q90 32 84 24Q76 20 70 26L46 56"), P("M46 56L40 66"),
    ]),
    2008: ("Tongs", [  # cái kẹp: hai nhánh kim loại mảnh nối ở đầu trên
        P("M36 88L50 18M64 88L50 18"), P("M42 16Q50 8 58 16"), C(50, 52, 4),
    ]),
    2009: ("Shampoo", [  # dầu gội: chai có nắp và nhãn
        P("M34 36H66V92H34Z"), P("M40 24H60V36H40Z"), P("M42 56H58M42 66H58"),
    ]),
    2010: ("Razor", [  # dao cạo an toàn: đầu có lưỡi và cán
        P("M24 22H76L70 40H30Z"), P("M30 30H70"), P("M40 40H60V92H40Z"), P("M44 56H56"),
    ]),
    2011: ("Lotion", [  # kem dưỡng: chai có nắp bơm và vòi
        P("M30 44H70V92H30Z"), P("M40 44V34H60V44"), P("M50 34V22H72"), P("M38 62H62"),
    ]),
    2012: ("Nail polish", [  # sơn móng: lọ nhỏ và cọ
        P("M30 50H62V92H30Z"), P("M38 50V40H54V50"), P("M70 20L84 34"), P("M66 26L78 14"),
    ]),
    2013: ("Face mask", [  # mặt nạ: khuôn mặt với lỗ mắt và miệng
        P("M50 8C78 8 86 40 84 56C82 80 68 92 50 92C32 92 18 80 16 56C14 40 22 8 50 8Z"),
        P("M32 42q8 -6 14 0M54 42q8 -6 14 0M38 70q12 8 24 0"),
    ]),
    2014: ("Tissue", [  # khăn giấy: hộp và tờ giấy kéo ra
        P("M16 60H84V92H16Z"), P("M22 60V24H78V60"), P("M50 24V10q0 -4 6 -4H66V24"), P("M32 40h36M32 50h30"),
    ]),
    2015: ("Piano key", [  # phím đàn: các phím liền nhau, phím đen
        P("M6 30H94V92H6Z"), P("M26 30V92M46 30V92M66 30V92M86 30V92"),
        P("M20 30H32V60H20ZM40 30H52V60H40ZM72 30H84V60H72Z"),
    ]),
    2016: ("Guitar string", [  # đàn guitar: thân hình số 8, cần và dây
        C(38, 66, 16), C(62, 80, 12), P("M50 58L90 12"), P("M54 62L92 16"), P("M46 56L40 50"),
    ]),
    2017: ("Reed", [  # cây sậy: thân thẳng, lá hai bên và chùm hoa ở ngọn
        P("M50 96V26"), P("M50 26Q40 16 36 4M50 26Q60 16 64 4"),
        P("M50 62Q36 58 30 44M50 56Q64 52 70 38"), P("M50 78Q38 76 34 66"),
    ]),
    2018: ("Sheet music", [  # bản nhạc: khuông và nốt
        P("M8 18H92V84H8Z"), P("M8 34H92M8 46H92M8 58H92M8 70H92"),
        C(30, 64, 5), P("M35 64V40"), C(60, 52, 5), P("M65 52V28"),
    ]),
    2019: ("Concert", [  # buổi hòa nhạc: sân khấu, khán giả và nốt nhạc
        P("M4 66H96V74H4Z"), C(20, 50, 5), C(40, 46, 5), C(60, 46, 5), C(80, 50, 5),
        P("M20 58V66M40 54V66M60 54V66M80 58V66"),
        P("M70 22V8M70 8L84 14V26"), C(78, 26, 4),
    ]),
    2020: ("Stage", [  # sân khấu: sàn, rèm hai bên
        P("M10 72H90L96 88H4Z"), P("M10 72L18 20H34V72M90 72L82 20H66V72"),
        P("M34 20q16 8 32 0"),
    ]),
    2021: ("Recording studio", [  # phòng thu: tường tiêu âm và micro
        P("M6 8H94V92H6Z"), P("M14 20H40V48H14ZM60 20H86V48H60ZM14 60H40V84H14ZM60 60H86V84H60Z"),
        C(50, 50, 6), P("M50 56V70"),
    ]),
    2022: ("Vinyl", [  # đĩa than: nhiều vòng đồng tâm
        C(50, 50, 44), C(50, 50, 32), C(50, 50, 18), C(50, 50, 3),
        P("M76 18q-4 -2 -4 2"),
    ]),
    2023: ("Test tube", [  # ống nghiệm: thân tròn đáy, miệng và giá
        P("M40 12H60V76Q60 90 50 90Q40 90 40 76Z"), P("M36 12H64"),
        P("M44 40H56"), P("M20 92H80"),
    ]),
    2024: ("Beaker", [  # cốc thí nghiệm: có mỏ rót và vạch chia
        P("M22 20L26 90H74L78 20Z"), P("M16 20H84"), P("M16 20L10 12"),
        P("M34 64H66M36 46H64M38 80H62"),
    ]),
    2025: ("Flask", [  # bình tam giác: đáy rộng, cổ hẹp
        P("M40 12H60V34L88 88H12L40 34Z"), P("M34 12H66"),
        P("M28 74H72"),
    ]),
    2026: ("Lab coat", [  # áo blouse: thân, cổ và tay
        P("M34 8L50 22L66 8L92 24L84 40L74 36V92H26V36L16 40L8 24Z"),
        P("M50 22V92"), P("M40 56H46M54 56H60"),
    ]),
    2027: ("Goggles", [  # kính bảo hộ: hai tròng, cầu nối và dây
        C(32, 50, 20), C(68, 50, 20), P("M52 46Q50 42 48 46"),
        P("M12 40L2 34M88 40L98 34M12 56Q2 66 12 74M88 56Q98 66 88 74"),
    ]),
    2028: ("Specimen", [  # mẫu vật: lọ và vật mẫu bên trong
        P("M28 30H72V88Q72 94 66 94H34Q28 94 28 88Z"), P("M34 22H66V30H34Z"),
        C(50, 62, 12), P("M42 62q8 -6 16 0"),
    ]),
    2029: ("Scalpel", [  # dao mổ: cán rời và lưỡi nhỏ
        P("M14 78L50 42L58 50L22 86Z"), P("M50 42L86 14L92 20L58 50"),
        P("M14 78L22 86"),
    ]),
    2030: ("Forceps", [  # kẹp phẫu thuật: hai nhánh và mấu khóa
        P("M24 8L46 72M76 8L54 72"), C(50, 80, 6), P("M40 30L60 30"),
    ]),
}
