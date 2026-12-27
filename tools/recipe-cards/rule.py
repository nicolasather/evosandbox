"""Luật "đồ cũ có chừng mực" (anh Tuấn, 27/12/2026). build.py và công thức (formula/) cùng dùng file này;
lib/recipe-cards/index.ts giữ cùng luật cho game. Sửa một bên thì sửa cả bên kia.

1. Món đời sau được dùng một thứ rất cũ, nếu thứ đó vẫn còn dùng ở thời của món (everlasting.txt, có thể kèm năm hết dùng).
2. Trong mỗi cách phải có ít nhất một thứ đúng thời của món: lửa + đồ hiện đại = đồ hiện đại khác; lửa + búa thì không.
   Trước năm MODERN đồ dùng đổi chậm, nên mỗi món được tối đa MOST_ALL_OLD cách toàn đồ cũ (rau diếp = hạt giống + vườn).
3. Một thứ cũ chỉ được góp mặt trong tối đa MOST_SAME_OLD cách của cùng một món.
Luật 2 và 3 tính từ 3.000 TCN: trước đó gần như chỉ có vật liệu tự nhiên. Đồ tự nhiên không tính tuổi."""
MOST_SAME_OLD = 2
MOST_ALL_OLD = 2
MODERN = 1800
STONE_AGE_END = -10_000
EARLY = -3_000
BANDS = [(-10_000, 500_000), (-3_000, 10_000), (1, 3_000), (500, 1_000), (1500, 700), (1800, 300), (1900, 100), (1950, 60), (2101, 40), (2501, 150)]
LAST, DEEP = 400, -500_000


def window(year): return next((w for below, w in BANDS if year < below), LAST)


def newer(year): return min(window(year) // 10, max(50, abs(year) // 10))


def in_time(year, piece_id, piece_year):
    if year < STONE_AGE_END and piece_id in ('stone', 'wood', 'bone', 'fiber'): return True
    if year < DEEP: return piece_year <= STONE_AGE_END
    # được mới hơn món một chút: một phần mười khoảng thời gian, nhưng không quá một phần mười tuổi của món
    # (nếu không, món 35.000 TCN dùng được cả điện trở)
    return -newer(year) <= year - piece_year <= window(year)


def ageless(result_id, year, nature): return result_id in nature or year <= EARLY


def piece_fits(result_id, year, piece_id, piece_year, still_used, nature):
    """still_used: {id: năm hết dùng, hoặc None}"""
    if result_id in nature or in_time(year, piece_id, piece_year): return True
    if piece_id in still_used and still_used[piece_id] is not None and year > still_used[piece_id]: return False
    if piece_id in nature: return True
    if year <= STONE_AGE_END and piece_year <= year: return True
    return piece_id in still_used and piece_year <= year


def way_fits(result_id, year, pieces, still_used, nature):
    """pieces: [(id, năm)]"""
    if not all(piece_fits(result_id, year, i, y, still_used, nature) for i, y in pieces): return False
    return year < MODERN or not all_old(result_id, year, pieces, nature)


def all_old(result_id, year, pieces, nature):
    return not ageless(result_id, year, nature) and not any(in_time(year, i, y) for i, y in pieces)


def old_pieces(result_id, year, pieces, nature):
    return [] if ageless(result_id, year, nature) else [i for i, y in pieces if not in_time(year, i, y)]
