"""Batch 42 (items 2050-2099). Photography, board and card games, puzzles, and video game icons.
Layered line glyphs in the 100x100 stroke-only standard."""
import json
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat

ROOT = Path(__file__).resolve().parents[3]
GROUND = (4, [P('M14 86 L86 86', 0.4, 1)])
DOT = (6, [C(76, 24, 2, 0.6, 1)])

def tail(*extra):
    return [GROUND, DOT, *extra]

def card(x, y, w=30, h=42, rot=0):
    return [R(x, y, w, h, 3, None, 1.2), P(f'M{x+6} {y+6} L{x+w-6} {y+h-6} M{x+w-6} {y+6} L{x+6} {y+h-6}', 0.3, 1)]

def board(x=18, y=18, s=64, n=3):
    out = [R(x, y, s, s, 1, None, 1.2)]
    step = s / n
    d = ''.join(f'M{x+step*i} {y} L{x+step*i} {y+s} M{x} {y+step*i} L{x+s} {y+step*i} ' for i in range(1, n))
    out.append(P(d, 0.3, 1))
    return out

def pixel_ship(x=36, y=30):
    return [P(f'M{x} {y+20} L{x+4} {y+20} L{x+4} {y+12} L{x+8} {y+12} L{x+8} {y+4} L{x+16} {y+4} L{x+16} {y+12} L{x+20} {y+12} L{x+20} {y+20} L{x+28} {y+20} L{x+28} {y+30} L{x} {y+30} Z', None, 1.1)]

def gem(cx, cy, s=12):
    return [P(f'M{cx} {cy-s} L{cx+s} {cy} L{cx} {cy+s} L{cx-s} {cy} Z', None, 1.2), P(f'M{cx-s} {cy} L{cx+s} {cy} M{cx} {cy-s} L{cx} {cy+s}', 0.3, 1)]

def controller(cx=50, cy=50):
    return [P('M26 40 L74 40 C84 40 86 56 80 66 C76 72 66 70 62 60 L38 60 C34 70 24 72 20 66 C14 56 16 40 26 40 Z', None, 1.2), P('M34 48 L34 56 M30 52 L38 52', 0.4, 1), C(64, 48, 2, 0.6, 1), C(70, 54, 2, 0.6, 1)]

def dice(x=30, y=30):
    return [R(x, y, 30, 30, 4, None, 1.2), C(x+8, y+8, 2, None, 1.1), C(x+22, y+22, 2, None, 1.1), C(x+15, y+15, 2, None, 1.1)]

def sword_hilt(cx=50):
    return [P('M50 14 L50 66', None, 1.2), P('M38 66 L62 66', None, 1.2), C(50, 74, 4, None, 1.1)]

D = {}
D['instant_camera'] = [(0, [R(20, 40, 60, 36, 3, None, 1.2), R(34, 28, 30, 14, 1, None, 1.1), C(50, 56, 12, None, 1.1), C(50, 56, 4, 0.5, 1), R(28, 62, 18, 8, 0, 0.5, 1)]), *tail()]
D['polaroid_photography'] = [(0, [R(24, 20, 52, 60, 1, None, 1.2), R(30, 26, 40, 40, 0, 0.4, 1), P('M30 72 L70 72', 0.4, 1)]), *tail()]
D['35mm_film_photography'] = [(0, [R(14, 36, 72, 28, 1, None, 1.2), P('M14 42 L86 42 M14 58 L86 58', 0.3, 1), R(24, 46, 10, 8, 0, 0.5, 1), R(44, 46, 10, 8, 0, 0.5, 1), R(64, 46, 10, 8, 0, 0.5, 1)]), *tail()]
D['photojournalism'] = [(0, [R(18, 30, 64, 44, 3, None, 1.2), C(50, 52, 12, None, 1.1), P('M34 30 L40 22 L60 22 L66 30', None, 1.1), P('M22 80 L78 80', 0.3, 1)]), *tail()]
D['go_board_game'] = [(0, board(16, 16, 68, 6) + [C(34, 34, 4, None, 1.1), C(34, 34, 1, 0.8, 1), C(50, 50, 4, None, 1.1), C(66, 66, 4, None, 1.1)]), *tail()]
D['shogi'] = [(0, [P('M50 14 L70 30 L66 84 L34 84 L30 30 Z', None, 1.2), P('M44 44 L56 44 M42 58 L58 58', 0.4, 1)]), *tail()]
D['xiangqi'] = [(0, [C(50, 50, 30, None, 1.2), C(50, 50, 20, 0.4, 1), P('M30 50 L70 50 M50 30 L50 70', 0.3, 1), C(50, 50, 6, None, 1.1)]), *tail()]
D['backgammon'] = [(0, [R(14, 30, 72, 40, 2, None, 1.2), P('M24 30 L30 60 L36 30 M40 30 L46 60 L52 30 M56 30 L62 60 L68 30 M72 30 L78 60', 0.4, 1), C(30, 78, 4, None, 1.1)]), *tail()]
D['mahjong'] = [(0, card(34, 20, 32, 46, 0) + [P('M42 36 L58 36 M42 44 L58 44 M42 52 L58 52', 0.4, 1)]), *tail()]
D['poker'] = [(0, card(26, 24, 30, 42) + card(44, 32, 30, 42) + [P('M52 42 L60 58 L68 42 L60 36 Z', None, 1.0)]), *tail()]
D['bridge_card_game'] = [(0, card(30, 22, 28, 40) + card(48, 22, 28, 40) + [P('M40 40 L40 50 M56 40 L56 50', 0.4, 1), P('M16 80 L84 80', 0.3, 1)]), *tail()]
D['tarot_cards'] = [(0, [R(30, 18, 40, 64, 4, None, 1.2), R(36, 26, 28, 48, 2, 0.4, 1), C(50, 50, 8, None, 1.1), P('M50 42 L50 58', 0.3, 1)]), *tail()]
D['mancala'] = [(0, [E(50, 56, 34, 14, None, 1.2), C(30, 56, 4, None, 1.1), C(40, 56, 4, None, 1.1), C(50, 56, 4, None, 1.1), C(60, 56, 4, None, 1.1), C(70, 56, 4, None, 1.1)]), *tail()]
D['senet'] = [(0, [R(16, 30, 68, 40, 1, None, 1.2), P('M28 30 L28 70 M40 30 L40 70 M52 30 L52 70 M64 30 L64 70 M76 30 L76 70', 0.3, 1), C(28, 50, 3, None, 1.1), C(40, 50, 3, None, 1.1)]), *tail()]
D['royal_game_of_ur'] = [(0, [R(16, 26, 68, 48, 2, None, 1.2), P('M16 42 L84 42 M16 58 L84 58 M32 26 L32 74 M48 26 L48 74 M64 26 L64 74', 0.3, 1), gem(40, 34, 4)[0]]), *tail()]
D['snakes_and_ladders'] = [(0, board(18, 18, 64, 4) + [P('M30 82 C40 60 60 60 66 40', None, 1.1), P('M70 80 L70 40 M80 80 L80 40 M70 60 L80 60', 0.4, 1)]), *tail()]
D['monopoly'] = [(0, [R(18, 18, 64, 64, 1, None, 1.2), R(30, 30, 40, 40, 0, 0.5, 1), P('M30 50 L70 50 M50 30 L50 70', 0.3, 1), C(50, 50, 6, None, 1.1)]), *tail()]
D['scrabble'] = [(0, [R(22, 22, 56, 56, 1, None, 1.2), R(40, 40, 20, 20, 0, None, 1.1), P('M26 26 L26 30 M74 74 L74 70', 0.3, 1)]), *tail()]
D['dungeons_dragons'] = [(0, [P('M50 16 L80 36 L70 80 L30 80 L20 36 Z', None, 1.2), P('M50 16 L50 80 M20 36 L80 36 M30 80 L50 36 L70 80', 0.3, 1)]), *tail()]
D['role_playing_game'] = [(0, [P('M30 80 L30 40 L40 26 L60 26 L70 40 L70 80', None, 1.2), R(44, 56, 12, 24, 0, None, 1.1), P('M36 46 L64 46', 0.3, 1)]), *tail()]
D['trading_card_game'] = [(0, card(36, 18, 28, 40) + [C(50, 34, 4, None, 1.1), P('M42 52 L58 52', 0.3, 1), P('M16 80 L84 80', 0.3, 1)]), *tail()]
D['magic_the_gathering'] = [(0, [P('M50 16 L72 28 L72 52 C72 68 60 78 50 84 C40 78 28 68 28 52 L28 28 Z', None, 1.2), P('M50 30 L50 70 M36 46 L64 46', 0.3, 1)]), *tail()]
D['pokemon_trading_card_game'] = [(0, card(34, 18, 32, 46) + [C(50, 36, 6, None, 1.1), P('M38 50 L62 50 M44 56 L56 56', 0.3, 1)]), *tail()]
D['yu_gi_oh'] = [(0, card(34, 18, 32, 46) + [P('M50 30 L58 42 L50 56 L42 42 Z', None, 1.1), P('M38 60 L62 60', 0.3, 1)]), *tail()]
D['warhammer_40_000'] = [(0, [P('M30 80 L30 40 L40 26 L50 40 L60 26 L70 40 L70 80 Z', None, 1.2), C(50, 54, 6, None, 1.1), P('M42 66 L58 66', 0.3, 1)]), *tail()]
D['sudoku'] = [(0, [R(18, 18, 64, 64, 1, None, 1.2), P('M18 39 L82 39 M18 61 L82 61 M39 18 L39 82 M61 18 L61 82', 0.3, 1), C(30, 28, 3, None, 1.1)]), *tail()]
D['crossword_puzzle'] = [(0, [R(18, 18, 64, 64, 1, None, 1.2), P('M18 36 L82 36 M18 54 L82 54 M18 72 L82 72 M36 18 L36 82 M54 18 L54 82 M72 18 L72 82', 0.2, 1), R(36, 18, 18, 18, 0, 0.5, 1)]), *tail()]
D['wordle'] = [(0, [R(20, 20, 20, 20, 2, None, 1.1), R(42, 20, 20, 20, 2, 0.5, 1.1), R(64, 20, 16, 20, 2, None, 1.1), R(20, 42, 20, 20, 2, 0.5, 1.1), R(42, 42, 20, 20, 2, None, 1.1), R(64, 42, 16, 20, 2, None, 1.1)]), *tail()]
D['space_invaders'] = [(0, pixel_ship(20, 26) + [P('M30 62 L30 74 M50 62 L50 74 M70 62 L70 74', 0.4, 1), P('M50 18 L50 20', None, 1.1)]), *tail()]
D['the_legend_of_zelda'] = [(0, [P('M50 16 L58 46 L80 46 L62 60 L70 84 L50 68 L30 84 L38 60 L20 46 L42 46 Z', None, 1.2), C(50, 52, 4, 0.5, 1)]), *tail()]
D['sonic_the_hedgehog'] = [(0, [C(50, 50, 14, None, 1.2), P('M36 56 L22 66 L36 64 M64 46 L80 36 L66 40 M60 60 L76 68', 0.5, 1.1), C(68, 42, 2, 0.6, 1)]), *tail()]
D['street_fighter_ii'] = [(0, [C(44, 34, 7, None, 1.1), P('M40 44 L36 66 L46 66 L50 80 M42 52 L60 60 L66 54', None, 1.1), P('M20 84 L80 84', 0.3, 1)]), *tail()]
D['mortal_kombat'] = [(0, [P('M50 14 L56 40 L80 40 L60 56 L70 84 L50 68 L30 84 L40 56 L20 40 L44 40 Z', None, 1.2), P('M50 40 L50 68', 0.3, 1)]), *tail()]
D['doom_video_game'] = [(0, [C(50, 46, 20, None, 1.2), R(40, 36, 20, 16, 2, 0.5, 1), P('M32 66 L68 66 M32 74 L68 74', 0.3, 1)]), *tail()]
D['half_life'] = [(0, [P('M22 30 L78 30 L78 74 L22 74 Z', None, 1.2), C(50, 52, 12, None, 1.1), C(50, 52, 4, 0.6, 1), P('M22 42 L78 42', 0.3, 1)]), *tail()]
D['counter_strike'] = [(0, [P('M22 56 L36 56 L50 40 L66 40 L78 56 L60 66 L40 66 Z', None, 1.2), C(30, 52, 3, 0.6, 1), P('M52 66 L56 80', 0.3, 1)]), *tail()]
D['world_of_warcraft'] = [(0, [P('M50 16 C34 16 26 40 34 60 C40 74 50 80 50 84 C50 80 60 74 66 60 C74 40 66 16 50 16 Z', None, 1.2), P('M42 36 L58 36 M50 26 L50 64', 0.3, 1), C(50, 44, 3, 0.6, 1)]), *tail()]
D['league_of_legends'] = [(0, [P('M50 16 L80 32 L80 68 L50 84 L20 68 L20 32 Z', None, 1.2), P('M50 40 L62 56 L50 72 L38 56 Z', None, 1.1), P('M20 32 L50 48 L80 32', 0.3, 1)]), *tail()]
D['dota_2'] = [(0, [C(50, 50, 28, None, 1.2), P('M30 36 L70 36 M26 50 L74 50 M30 64 L70 64', 0.3, 1), P('M50 22 L50 78', 0.3, 1)]), *tail()]
D['fortnite'] = [(0, [P('M24 74 L24 40 L40 28 L56 40 L56 74 Z', None, 1.2), P('M56 74 L76 56 L76 74', None, 1.1), P('M30 50 L50 50 M30 60 L50 60', 0.3, 1)]), *tail()]
D['roblox'] = [(0, [R(24, 34, 52, 44, 1, None, 1.2), R(34, 44, 10, 10, 0, 0.5, 1), R(56, 44, 10, 10, 0, 0.5, 1), P('M42 66 L58 66', 0.4, 1)]), *tail()]
D['the_sims'] = [(0, [C(50, 30, 8, None, 1.2), P('M40 40 L60 40 L58 66 L42 66 Z', None, 1.1), P('M42 66 L40 80 M58 66 L60 80 M30 50 L40 46 M70 50 L60 46', 0.4, 1)]), *tail()]
D['red_dead_redemption'] = [(0, [P('M22 70 L50 26 L78 70 Z', None, 1.2), P('M36 56 L64 56', 0.4, 1), C(50, 48, 4, None, 1.1), P('M22 80 L78 80', 0.3, 1)]), *tail()]
D['elden_ring'] = [(0, [P('M50 16 L56 36 L50 46 L44 36 Z', None, 1.2), P('M50 46 L50 84 M40 60 L60 60 M46 84 L54 84', None, 1.2), P('M30 36 C24 30 36 26 40 30 M70 36 C76 30 64 26 60 30', 0.3, 1)]), *tail()]
D['portal_video_game'] = [(0, [E(50, 50, 22, 30, None, 1.4), E(50, 50, 12, 20, 0.5, 1), P('M50 20 L50 80', 0.3, 1)]), *tail()]
D['celeste_video_game'] = [(0, [P('M50 26 L76 74 L24 74 Z', None, 1.2), P('M42 60 L58 60', 0.4, 1), C(50, 40, 3, 0.6, 1), P('M16 84 L84 84', 0.3, 1)]), *tail()]
D['stardew_valley'] = [(0, [P('M50 18 L56 40 L78 40 L60 54 L66 76 L50 62 L34 76 L40 54 L22 40 L44 40 Z', None, 1.2), R(40, 60, 20, 22, 0, None, 1.0)]), *tail()]
D['pokemon_video_game'] = [(0, [C(50, 50, 28, None, 1.2), P('M22 50 L78 50', None, 1.2), C(50, 50, 8, None, 1.2), C(50, 50, 4, 0.5, 1)]), *tail()]
D['final_fantasy_series'] = [(0, [P('M50 16 L80 40 L50 84 L20 40 Z', None, 1.2), P('M20 40 L80 40 M50 16 L40 40 L50 84 L60 40 Z', 0.3, 1)]), *tail()]
D['animal_crossing'] = [(0, [P('M30 80 L30 50 L50 34 L70 50 L70 80 Z', None, 1.2), P('M24 52 L50 30 L76 52', None, 1.1), R(44, 62, 12, 18, 0, 0.5, 1), C(40, 26, 2, 0.6, 1)]), *tail()]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[2050:2100]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_042.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 42 written', len(out))
