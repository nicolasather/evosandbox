"""Hình minh họa cho 20 quốc gia (2031–2050): đường bao giả lập, KHÔNG phải biên giới thật.
Sinh từ seed = số item, để mỗi item khác nhau. [Giả định] — cần thay bằng hình địa lý đã đối chiếu nguồn."""
import math, random

def blob(seed):
    rnd = random.Random(seed)
    n = 9
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 34 + rnd.uniform(-10, 10)
        pts.append((50 + r * math.cos(a) * 1.1, 50 + r * math.sin(a)))
    d = "M%.1f %.1f" % pts[0] + "".join(" L%.1f %.1f" % p for p in pts[1:]) + "Z"
    dots = [(rnd.uniform(24, 76), rnd.uniform(24, 76)) for _ in range(3)]
    return d, dots

COUNTRIES = {
    2031: "Korea", 2032: "Thailand", 2033: "Indonesia", 2034: "Netherlands", 2035: "Portugal",
    2036: "Sweden", 2037: "Norway", 2038: "Denmark", 2039: "Finland", 2040: "Ireland",
    2041: "Israel", 2042: "Iran", 2043: "Iraq", 2044: "Saudi Arabia", 2045: "South Africa",
    2046: "Ethiopia", 2047: "Argentina", 2048: "Peru", 2049: "Colombia", 2050: "Cuba",
}
