"""Batch 29 (items 1400-1449). Software engineering and data systems, AI applications,
XR and interfaces, emerging hardware, networks, cybersecurity, and engines."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape
from redo_batch_023 import graph, lock, key
from redo_batch_027 import mouse, keyboard, terminal, chip, tubes, gear
from redo_batch_028 import window, search_bar, folder, cloud_store, chat_bubble, blocks, coin, contract, page, mag_glass
from redo_batch_026 import rocket_body, flame_tail, thruster
from redo_batch_025 import radar_dish, satellite

ROOT = Path(__file__).resolve().parents[3]

def branch(cx=50, top=24):
    return [C(cx, top, 3, None, 1.2), P(f'M{cx} {top + 3} L{cx} {top + 14}', None, 1.1), C(cx - 12, top + 22, 3, None, 1.1), C(cx + 12, top + 22, 3, None, 1.1), P(f'M{cx} {top + 14} L{cx - 12} {top + 19} M{cx} {top + 14} L{cx + 12} {top + 19}', 0.5, 1)]

def containers(x=18, y=44):
    return [R(x, y, 18, 16, 2, None, 1.2), R(x + 22, y, 18, 16, 2, None, 1.2), R(x + 44, y, 18, 16, 2, None, 1.2), P(f'M{x + 9} {y} L{x + 9} {y - 8} M{x + 31} {y} L{x + 31} {y - 8}', 0.5, 1)]

def whale_stack(cx=50, cy=50):
    return [C(cx, cy - 12, 12, None, 1.3), C(cx, cy + 6, 16, None, 1.3), P(f'M{cx - 12} {cy - 12} L{cx - 14} {cy + 4} M{cx + 12} {cy - 12} L{cx + 14} {cy + 4}', 0.4, 1)]

def api_plug(cx=50, cy=50):
    return [R(cx - 20, cy - 10, 40, 20, 4, None, 1.3), P(f'M{cx - 12} {cy} L{cx - 4} {cy} M{cx + 4} {cy} L{cx + 12} {cy}', 0.5, 1), C(cx, cy, 2, None, 1)]

def database_cyl(cx=50, cy=50, w=30, h=40):
    return [E(cx, cy - h / 2, w / 2, 6, None, 1.3), P(f'M{cx - w / 2} {cy - h / 2} L{cx - w / 2} {cy + h / 2} A{w / 2} 6 0 0 0 {cx + w / 2} {cy + h / 2} L{cx + w / 2} {cy - h / 2}', None, 1.3), E(cx, cy, w / 2, 6, 0.5, 1)]

def data_lake(cx=50, cy=60):
    return [E(cx, cy, 30, 10, None, 1.3), wave(cy - 4, cx - 26, cx + 26, 3, 3, 0.5, 1)]

def ocr(cx=50, cy=50):
    return [R(20, 22, 60, 56, 2, None, 1.2), P('M28 34 L44 34 M28 46 L60 46 M28 58 L52 58', 0.6, 1), P('M30 70 L36 60 L42 70', 0.5, 1)]

def mic(cx=50, cy=50):
    return [R(cx - 7, cy - 22, 14, 26, 7, None, 1.3), P(f'M{cx - 14} {cy} A14 14 0 0 0 {cx + 14} {cy} M{cx} {cy + 14} L{cx} {cy + 24}', None, 1.2)]

def speaker_wave(cx=50, cy=50):
    return [P(f'M{cx - 20} {cy - 6} L{cx - 10} {cy - 6} L{cx} {cy - 16} L{cx} {cy + 16} L{cx - 10} {cy + 6} L{cx - 20} {cy + 6} Z', None, 1.3), P(f'M{cx + 6} {cy - 8} A12 12 0 0 1 {cx + 6} {cy + 8} M{cx + 14} {cy - 14} A22 22 0 0 1 {cx + 14} {cy + 14}', 0.5, 1)]

def translate(cx=50, cy=50):
    return [R(18, 30, 26, 18, 2, None, 1.2), R(56, 52, 26, 18, 2, None, 1.2), P('M40 40 L58 40 M54 36 L58 40 L54 44 M60 61 L42 61 M46 57 L42 61 L46 65', 0.6, 1)]

def recommend(cx=50, cy=50):
    return [R(20, 24, 22, 16, 2, None, 1.2), R(56, 24, 22, 16, 2, None, 1.2), R(38, 60, 24, 16, 2, None, 1.2), P('M31 40 L49 60 M67 40 L51 60', 0.5, 1)]

def agent(cx=50, cy=50):
    return [C(cx, cy - 10, 10, None, 1.3), R(cx - 14, cy + 2, 28, 18, 4, None, 1.3), C(cx - 4, cy - 12, 2, 0.6, 1), C(cx + 4, cy - 12, 2, 0.6, 1)]

def robot_os(cx=50, cy=50):
    return [R(cx - 14, cy - 16, 28, 26, 4, None, 1.3), C(cx - 6, cy - 4, 3, 0.6, 1), C(cx + 6, cy - 4, 3, 0.6, 1), P(f'M{cx} {cy - 16} L{cx} {cy - 24} M{cx - 14} {cy - 2} L{cx - 22} {cy - 2} M{cx + 14} {cy - 2} L{cx + 22} {cy - 2}', None, 1.1), R(cx - 10, cy + 10, 20, 8, 1, 0.5, 1)]

def iot(cx=50, cy=50):
    return [C(cx, cy, 6, None, 1.3)] + [C(cx + 26 * math.cos(a), cy + 26 * math.sin(a), 4, None, 1.1) for a in [0.4, 1.9, 3.4, 4.9]] + [P(f'M{cx} {cy} L{cx + 26 * math.cos(0.4):.1f} {cy + 26 * math.sin(0.4):.1f} M{cx} {cy} L{cx + 26 * math.cos(3.4):.1f} {cy + 26 * math.sin(3.4):.1f}', 0.4, 1)]

def twin(cx=50, cy=50):
    return [R(20, 30, 22, 40, 2, None, 1.2), R(58, 30, 22, 40, 2, None, 1.2), P('M42 40 L58 40 M42 60 L58 60 M42 50 L58 50', 0.5, 1)]

def ar_glasses(cx=50, cy=50):
    return [R(18, 38, 26, 16, 6, None, 1.3), R(56, 38, 26, 16, 6, None, 1.3), P('M44 44 L56 44 M14 44 L8 40 M86 44 L92 40', None, 1.2), P('M30 38 L34 28 M70 38 L66 28', 0.5, 1)]

def vr_headset(cx=50, cy=50):
    return [R(20, 34, 60, 30, 10, None, 1.3), C(38, 50, 9, 0.6, 1), C(62, 50, 9, 0.6, 1), P('M20 44 L10 42 M80 44 L90 42', None, 1.1)]

def mr_mix(cx=50, cy=50):
    return [C(cx - 12, cy, 16, None, 1.2), R(cx + 2, cy - 14, 26, 26, 2, 0.5, 1)]

def haptic_glove(cx=50, cy=50):
    return [P(f'M{cx - 18} {cy + 14} C{cx - 20} {cy} {cx - 16} {cy - 14} {cx - 8} {cy - 18} L{cx + 12} {cy - 18} C{cx + 20} {cy - 14} {cx + 20} {cy + 6} {cx + 16} {cy + 14} Z', None, 1.3), C(cx - 8, cy - 20, 2, 0.6, 1), C(cx, cy - 22, 2, 0.6, 1), C(cx + 8, cy - 20, 2, 0.6, 1)]

def bci(cx=50, cy=50):
    return [P(f'M{cx - 22} {cy} C{cx - 22} {cy - 26} {cx + 22} {cy - 26} {cx + 22} {cy} C{cx + 22} {cy + 14} {cx + 6} {cy + 18} {cx} {cy + 14}', None, 1.3), P(f'M{cx - 12} {cy - 8} L{cx} {cy - 2} L{cx + 12} {cy - 8} M{cx} {cy - 2} L{cx} {cy + 8}', 0.5, 1), P(f'M{cx + 18} {cy + 10} L{cx + 30} {cy + 22}', 0.6, 1.1)]

def neuromorphic(cx=50, cy=50):
    return [R(24, 24, 52, 52, 2, None, 1.2)] + [C(34 + 12 * i, 34 + 12 * j, 2.5, 0.6, 1) for i in range(4) for j in range(4)]

def dna_store(cx=50, cy=50):
    return [P(f'M{cx - 16} 20 C{cx + 10} 36 {cx - 10} 56 {cx + 16} 72', None, 1.2), P(f'M{cx + 16} 20 C{cx - 10} 36 {cx + 10} 56 {cx - 16} 72', None, 1.2), P('M34 30 L66 30 M34 46 L66 46 M34 62 L66 62', 0.4, 1)]

def memristor(cx=50, cy=50):
    return [R(34, 36, 32, 28, 2, None, 1.3), P('M30 50 L38 50 M62 50 L70 50 M38 42 L46 58 L54 42 L62 58', 0.5, 1.1)]

def optical(cx=50, cy=50):
    return [P(f'M14 50 L40 50 M60 50 L86 50', 0.5, 1), P(f'M40 50 L60 50', None, 1.5), P(f'M40 36 L60 50 L40 64 Z', None, 1.2)]

def cloud_gaming(cx=50, cy=50):
    return [P('M30 40 C22 34 30 22 40 26 C46 16 60 22 58 32 C68 32 70 46 60 48 L32 48 C24 48 24 42 30 40 Z', None, 1.3), R(56, 58, 24, 16, 2, None, 1.2), P('M64 62 L72 66 L64 70 Z', None, 1.1)]

def metaverse(cx=50, cy=50):
    return [C(cx, cy, 24, None, 1.2), E(cx, cy, 24, 8, 0.5, 1), E(cx, cy, 8, 24, 0.5, 1)]

def sat_net(cx=50, cy=50):
    return [satellite(cx, cy, 10)[0], C(cx, cy, 2, None, 1)] + [P(f'M{cx} {cy} L{cx + 30 * math.cos(a):.1f} {cy + 30 * math.sin(a):.1f}', 0.3, 0.8) for a in [0.5, 2.5, 4.2]]

def mesh(cx=50, cy=50):
    pts = [(24, 30), (50, 22), (76, 30), (30, 64), (60, 66), (78, 56)]
    return graph(pts, [((24, 30), (50, 22)), ((50, 22), (76, 30)), ((24, 30), (30, 64)), ((30, 64), (60, 66)), ((60, 66), (78, 56)), ((76, 30), (78, 56)), ((50, 22), (60, 66))], 3)

def cdn(cx=50, cy=50):
    return [C(50, 24, 6, None, 1.2), C(24, 70, 6, None, 1.2), C(76, 70, 6, None, 1.2), C(50, 52, 4, 0.6, 1), P('M50 30 L50 48 M30 66 L46 56 M70 66 L54 56', 0.5, 1)]

def bug(cx=50, cy=50):
    return [E(cx, cy, 14, 10, None, 1.3), C(cx, cy - 14, 6, None, 1.2), P(f'M{cx - 14} {cy} L{cx - 26} {cy - 6} M{cx - 14} {cy + 6} L{cx - 26} {cy + 10} M{cx + 14} {cy} L{cx + 26} {cy - 6} M{cx + 14} {cy + 6} L{cx + 26} {cy + 10}', None, 1.1)]

def ransom(cx=50, cy=50):
    return [R(30, 46, 40, 30, 3, None, 1.3), P(f'M38 46 L38 36 A12 12 0 0 1 62 36 L62 46', None, 1.3), C(50, 60, 3, 0.6, 1), P('M50 63 L50 68', 0.6, 1)]

def firewall(cx=50, cy=50):
    return [R(20, 24, 60, 52, 2, None, 1.2)] + [P(f'M{x} 24 L{x} 76 M20 {y} L80 {y}', 0.4, 1) for x, y in [(36, 42), (52, 58), (68, 42)]]

def ids_detect(cx=50, cy=50):
    return [C(44, 46, 14, None, 1.3), P('M54 56 L74 76', None, 1.6), P('M38 46 L42 52 L50 40', 0.6, 1.1)]

def pw_manager(cx=50, cy=50):
    return [R(28, 46, 44, 30, 4, None, 1.3), P('M36 46 L36 36 A14 14 0 0 1 64 36 L64 46', None, 1.3), C(50, 60, 3, 0.6, 1), P('M50 63 L50 70', 0.6, 1)]

def captcha(cx=50, cy=50):
    return [R(24, 28, 52, 44, 4, None, 1.3), P('M34 42 L44 52 L38 60 M50 60 L60 44 M58 46 L66 56', 0.6, 1.1)]

def open_data(cx=50, cy=50):
    return [R(20, 24, 60, 52, 2, None, 1.2), P('M20 40 L80 40 M20 56 L80 56 M40 24 L40 76 M60 24 L60 76', 0.4, 1)]

def bias(cx=50, cy=50):
    return [P('M24 30 L76 30 L50 70 Z', None, 1.3), C(50, 46, 6, 0.6, 1), P('M50 52 L50 60', 0.6, 1)]

def steam_engine(cx=50, cy=50):
    return [R(20, 44, 48, 26, 3, None, 1.3), C(40, 70, 6, None, 1.2), C(56, 70, 6, None, 1.2), P('M30 44 L30 32 L44 32 L44 44', None, 1.2), P('M60 44 L68 30', None, 1.2)]

def diesel(cx=50, cy=50):
    return [R(20, 36, 56, 28, 3, None, 1.3), P('M26 36 L26 26 M40 36 L40 26 M54 36 L54 26 M68 36 L68 26', 0.6, 1.1), C(36, 70, 5, None, 1.2), C(64, 70, 5, None, 1.2)]

def jet_engine(cx=50, cy=50):
    return [E(44, 50, 8, 16, None, 1.3), P('M52 40 L84 44 L84 56 L52 60 Z', None, 1.3), E(44, 50, 3, 8, 0.6, 1)]

def turbofan(cx=50, cy=50):
    return [E(40, 50, 12, 22, None, 1.3), E(40, 50, 6, 12, 0.6, 1), P('M52 38 L84 44 L84 56 L52 62 Z', None, 1.3)]

def rocket_eng(cx=50, cy=50):
    return [P('M40 20 C30 40 30 60 40 76 L60 76 C70 60 70 40 60 20 Z', None, 1.3), P('M40 76 L34 86 L66 86 L60 76', None, 1.1), C(50, 36, 4, 0.6, 1)]

D = {}
D['version_control'] = [(0, branch(50, 24)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['git'] = [(0, branch(44, 24)), (4, [C(68, 56, 3, None, 1.2), P('M44 36 L68 52', None, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['containerization'] = [(0, containers(18, 44)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['docker'] = [(0, whale_stack(50, 50)), (4, [R(30, 70, 14, 10, 1, 0.5, 1), R(48, 70, 14, 10, 1, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['kubernetes'] = [(0, [C(50, 50, 22, None, 1.3)] + [C(50 + 22 * math.cos(a), 50 + 22 * math.sin(a), 4, None, 1.1) for a in [0.0, 1.05, 2.1, 3.14, 4.19, 5.24]]), (4, [C(50, 50, 6, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['api'] = [(0, api_plug(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['database'] = [(0, database_cyl(50, 50, 30, 40)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['relational_database'] = [(0, database_cyl(50, 50, 30, 40)), (4, [P('M36 40 L64 40 M36 52 L64 52 M36 64 L64 64', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['sql'] = [(0, terminal(50, 50)), (4, [P('M30 50 L40 50 M46 50 L70 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['nosql_database'] = [(0, database_cyl(40, 50, 24, 36)), (4, [C(70, 40, 6, None, 1.2), C(70, 62, 6, None, 1.2), P('M46 44 L64 40 M46 56 L64 62', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['data_warehouse'] = [(0, [R(20, 40, 60, 36, 2, None, 1.3)]), (4, [R(28, 48, 10, 20, 0, 0.5, 1), R(44, 52, 10, 16, 0, 0.5, 1), R(60, 44, 10, 24, 0, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['data_lake'] = [(0, data_lake(50, 60)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['computer_vision'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [C(50, 50, 9, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['optical_character_recognition'] = [(0, ocr(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['speech_recognition'] = [(0, mic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M68 36 L74 36 M68 44 L76 44', 0.5, 1)])]
D['text_to_speech'] = [(0, speaker_wave(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M20 24 L34 24', 0.5, 1)])]
D['machine_translation'] = [(0, translate(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['recommendation_system'] = [(0, recommend(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['autonomous_agent'] = [(0, agent(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M70 40 L84 30 M70 56 L84 66', 0.5, 1)])]
D['robotics_operating_system'] = [(0, robot_os(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['internet_of_things'] = [(0, iot(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['digital_twin'] = [(0, twin(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['augmented_reality'] = [(0, ar_glasses(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['virtual_reality'] = [(0, vr_headset(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mixed_reality'] = [(0, mr_mix(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['haptic_interface'] = [(0, haptic_glove(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['brain_computer_interface'] = [(0, bci(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['neuromorphic_chip'] = [(0, neuromorphic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dna_data_storage'] = [(0, dna_store(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['memristor'] = [(0, memristor(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['optical_computing'] = [(0, optical(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cloud_gaming'] = [(0, cloud_gaming(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['metaverse_concept'] = [(0, metaverse(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['satellite_internet'] = [(0, sat_net(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mesh_network'] = [(0, mesh(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['content_delivery_network'] = [(0, cdn(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cybersecurity'] = [(0, lock(50, 50, 14)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['computer_virus'] = [(0, bug(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['ransomware'] = [(0, ransom(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['firewall'] = [(0, firewall(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['intrusion_detection_system'] = [(0, ids_detect(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['password_manager'] = [(0, pw_manager(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['captcha'] = [(0, captcha(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['open_data'] = [(0, open_data(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['algorithmic_bias'] = [(0, bias(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['watt_steam_engine'] = [(0, steam_engine(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['diesel_engine'] = [(0, diesel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['jet_engine'] = [(0, jet_engine(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['turbofan_engine'] = [(0, turbofan(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['rocket_engine'] = [(0, rocket_eng(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1400:1450]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_029.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 29 written', len(out))
