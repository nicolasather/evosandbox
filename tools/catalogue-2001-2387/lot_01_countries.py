"""Biểu tượng đại diện cho 20 quốc gia (2031–2050). KHÔNG phải biên địa lý.
[Giả định] — hình minh họa nét, mỗi nước một motif khác nhau; cần rà soát sau."""
from shapes_common import P, C

COUNTRIES = {
    2031: "Korea", 2032: "Thailand", 2033: "Indonesia", 2034: "Netherlands", 2035: "Portugal",
    2036: "Sweden", 2037: "Norway", 2038: "Denmark", 2039: "Finland", 2040: "Ireland",
    2041: "Israel", 2042: "Iran", 2043: "Iraq", 2044: "Saudi Arabia", 2045: "South Africa",
    2046: "Ethiopia", 2047: "Argentina", 2048: "Peru", 2049: "Colombia", 2050: "Cuba",
}

EMBLEMS = {
    2031: [P("M50 20a30 30 0 1 0 0.1 0z"), P("M30 50q20 -12 40 0t0 0"), P("M36 64h28")],       # vòng tròn âm dương tối giản
    2032: [P("M14 82L50 16L86 82Z"), P("M30 82L50 46L70 82"), C(50, 30, 4)],                    # núi và đỉnh nhọn
    2033: [P("M50 8L60 40L92 40L66 60L76 92L50 72L24 92L34 60L8 40L40 40Z")],                  # ngôi sao năm cánh
    2034: [P("M10 60q10 -18 20 0t20 0t20 0t20 0"), P("M10 76q10 -18 20 0t20 0t20 0t20 0"), P("M24 40V60M76 40V60")],  # sóng và cối gió
    2035: [P("M50 10L90 50L50 90L10 50Z"), C(50, 50, 14)],                                       # quả trám, la bàn
    2036: [P("M50 10V90M10 50H90"), P("M24 24L76 76M76 24L24 76"), C(50, 50, 22)],              # chữ thập và vòng tròn
    2037: [P("M10 84L40 36L56 60L70 42L90 84Z"), P("M48 26L52 20L56 26")],                         # núi và đỉnh tuyết
    2038: [P("M50 14L86 50L50 86L14 50Z"), C(50, 50, 10)],                                       # hình thoi lõi tròn
    2039: [P("M20 56q30 -40 60 0"), P("M20 70q30 -40 60 0"), P("M30 40a20 20 0 1 1 0.1 0z")],     # cung và sóng
    2040: [P("M50 88V30"), P("M50 30q-22 -6 -30 14q10 -4 30 -2"), P("M50 30q22 -6 30 14q-10 -4 -30 -2")],  # cây xanh hai bên
    2041: [P("M50 12L84 72H16Z"), P("M50 30L68 62H32Z")],                                         # tam giác lồng nhau
    2042: [P("M10 50q20 -22 40 0t40 0"), P("M10 66q20 -22 40 0t40 0"), C(50, 30, 6)],            # sóng và mặt trời
    2043: [P("M10 80q15 -14 30 0t30 0t30 0"), P("M20 46q10 -10 20 0t20 0t20 0"), P("M50 20V40")],  # hai dòng sông
    2044: [P("M12 80Q50 10 88 80"), P("M50 40V80")],                                             # vòm và cột
    2045: [P("M20 80L50 20L80 80"), P("M34 62L66 62"), C(50, 50, 6)],                            # tam giác với vòng
    2046: [P("M30 20L50 40L70 20"), P("M30 60L50 80L70 60"), C(50, 50, 8)],                      # lõi tròn hai cánh
    2047: [P("M50 88V12"), P("M50 30q-18 -4 -26 12M50 30q18 -4 26 12"), P("M50 52q-18 -4 -26 12M50 52q18 -4 26 12")],  # cánh và thân
    2048: [P("M20 88L50 12L80 88"), P("M36 60H64")],                                             # đỉnh núi kiểu Andes
    2049: [P("M50 16L84 40L70 84H30L16 40Z")],                                                    # ngũ giác
    2050: [P("M12 50L88 50"), P("M12 36L88 36"), P("M12 64L88 64"), P("M50 20L58 36L50 80L42 36Z")],  # sọc ngang và tháp
}
