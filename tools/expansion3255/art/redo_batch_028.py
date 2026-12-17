"""Batch 28 (items 1350-1399). Operating systems, networking, wireless, computing models,
quantum hardware, machine learning, cryptography-based systems and internet services.
Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape
from redo_batch_027 import mouse, keyboard, terminal, chip, tubes, gear, punch_card
from redo_batch_023 import graph, lock, key
from redo_batch_020 import molecule

ROOT = Path(__file__).resolve().parents[3]

def window(x=18, y=22, w=64, h=50):
    return [R(x, y, w, h, 2, None, 1.3), R(x, y, w, 8, 1, 0.5, 1), P(f'M{x + w - 8} {y + 14} L{x + w - 8} {y + h - 6}', 0.4, 1)]

def apple(cx=50, cy=50, r=16):
    return [P(f'M{cx} {cy - r * 0.4} C{cx - r} {cy - r * 1.3} {cx - r * 1.2} {cy + r * 0.6} {cx} {cy + r} C{cx + r * 1.2} {cy + r * 0.6} {cx + r} {cy - r * 1.3} {cx} {cy - r * 0.4} Z', None, 1.3), P(f'M{cx} {cy - r * 0.4} C{cx + 2} {cy - r * 0.9} {cx + 6} {cy - r * 1.2} {cx + 8} {cy - r * 1.3}', 0.6, 1)]

def page(x=22, y=20, w=56, h=60):
    return [P(f'M{x} {y} L{x + w * 0.7} {y} L{x + w} {y + h * 0.2} L{x + w} {y + h} L{x} {y + h} Z', None, 1.3), P(f'M{x + 10} {y + 26} L{x + w - 10} {y + 26} M{x + 10} {y + 36} L{x + w - 10} {y + 36} M{x + 10} {y + 46} L{x + w - 20} {y + 46}', 0.4, 1)]

def net_nodes(cx=50, cy=50):
    pts = [(cx - 24, cy - 14), (cx, cy - 26), (cx + 24, cy - 14), (cx - 18, cy + 16), (cx + 18, cy + 16)]
    return pts

def lan(cx=50, cy=50):
    return [R(cx - 8, cy - 24, 16, 12, 1, None, 1.2), R(cx - 30, cy + 8, 16, 12, 1, None, 1.2), R(cx + 14, cy + 8, 16, 12, 1, None, 1.2), P(f'M{cx} {cy - 12} L{cx} {cy - 4} L{cx - 22} {cy - 4} L{cx - 22} {cy + 8} M{cx} {cy - 4} L{cx + 22} {cy - 4} L{cx + 22} {cy + 8}', 0.6, 1)]

def waves(cx=50, cy=60):
    return [P(f'M{cx - 10} {cy} A10 10 0 0 1 {cx + 10} {cy}', None, 1.2), P(f'M{cx - 20} {cy} A20 20 0 0 1 {cx + 20} {cy}', 0.6, 1), P(f'M{cx - 30} {cy} A30 30 0 0 1 {cx + 30} {cy}', 0.4, 1), C(cx, cy + 4, 2, None, 1.1)]

def bt_rune(cx=50, cy=50):
    return [P(f'M{cx - 6} {cy - 14} L{cx + 6} {cy - 4} L{cx - 6} {cy + 6} L{cx + 6} {cy + 14} M{cx + 6} {cy - 4} L{cx - 6} {cy + 4} L{cx + 6} {cy + 14} M{cx} {cy - 14} L{cx} {cy + 14}', None, 1.4)]

def plug(cx=50, cy=50):
    return [R(cx - 8, cy - 18, 16, 16, 3, None, 1.3), P(f'M{cx - 4} {cy - 18} L{cx - 4} {cy - 26} M{cx + 4} {cy - 18} L{cx + 4} {cy - 26}', None, 1.1), P(f'M{cx - 4} {cy - 2} L{cx - 4} {cy + 14} M{cx + 4} {cy - 2} L{cx + 4} {cy + 14}', None, 1.1)]

def neuron_net(x0=16, y0=24):
    layers = [[(x0, y0 + 14 * i) for i in range(3)], [(x0 + 22, y0 + 10 + 14 * i) for i in range(4)], [(x0 + 44, y0 + 20 + 14 * i) for i in range(2)]]
    out = []
    for a, b in zip(layers, layers[1:]):
        for p in a:
            for q in b:
                out.append(P(f'M{p[0]} {p[1]} L{q[0]} {q[1]}', 0.3, 0.8))
    for L in layers:
        out += [C(x, y, 3, None, 1.2) for x, y in L]
    return out

def tree_lattice(cx=50, cy=50):
    return [C(cx, cy - 22, 4, None, 1.2), C(cx - 14, cy, 4, None, 1.2), C(cx + 14, cy, 4, None, 1.2), P(f'M{cx} {cy - 18} L{cx - 14} {cy - 4} M{cx} {cy - 18} L{cx + 14} {cy - 4}', 0.5, 1)]

def coin(cx=50, cy=50, r=16):
    return [C(cx, cy, r, None, 1.4), C(cx, cy, r - 4, 0.5, 1), P(f'M{cx} {cy - 6} L{cx} {cy + 6}', 0.6, 1)]

def chain(x0=18, y=50, n=4, w=12, o=None):
    return [R(x0 + i * w, y - 6, w, 12, 5, None, 1.2) for i in range(n)]

def blocks(x=22, y=40, n=3):
    return [R(x + i * 18, y - i * 14, 16, 14, 1, None, 1.2) for i in range(n)]

def contract(x=24, y=34, w=52, h=36):
    return [R(x, y, w, h, 3, None, 1.3), P(f'M{x + 8} {y + 12} L{x + w - 8} {y + 12} M{x + 8} {y + 22} L{x + w - 20} {y + 22}', 0.5, 1), P(f'M{x + w - 10} {y + h - 4} L{x + w - 4} {y + h - 10}', None, 1.1)]

def mag_glass(cx=50, cy=50, r=16):
    return [C(cx - 4, cy - 4, r, None, 1.4), P(f'M{cx + 8} {cy + 8} L{cx + 24} {cy + 24}', None, 1.8)]

def folder(x=20, y=34, w=60, h=40):
    return [P(f'M{x} {y} L{x + 18} {y} L{x + 24} {y + 6} L{x + w} {y + 6} L{x + w} {y + h} L{x} {y + h} Z', None, 1.3)]

def cloud_store(cx=50, cy=50):
    return [cloud_shape(cx, cy, 16, None, 1.3), P(f'M{cx - 6} {cy + 6} L{cx} {cy + 12} L{cx + 6} {cy + 6}', 0.5, 1)]

def search_bar(x=14, y=44, w=72, h=14):
    return [R(x, y, w, h, 7, None, 1.3), C(x + 8, y + 7, 3, 0.6, 1)]

def chat_bubble(x=20, y=30, w=56, h=30):
    return [R(x, y, w, h, 8, None, 1.3), P(f'M{x + 12} {y + h} L{x + 8} {y + h + 10} L{x + 22} {y + h}', None, 1.2), C(x + w * 0.3, y + h / 2, 2, 0.6, 1), C(x + w * 0.5, y + h / 2, 2, 0.6, 1), C(x + w * 0.7, y + h / 2, 2, 0.6, 1)]

def wiki_globe(cx=50, cy=50, r=22):
    return [C(cx, cy, r, None, 1.3), E(cx, cy, r, r * 0.35, 0.5, 1), P(f'M{cx} {cy - r} L{cx} {cy + r}', 0.4, 1)]

def open_source(cx=50, cy=50, r=18):
    return [C(cx, cy, r, None, 1.3), P(f'M{cx - 10} {cy} L{cx - 4} {cy + 6} L{cx + 8} {cy - 6}', 0.6, 1.1)]

D = {}
D['windows_operating_system'] = [(0, window(16, 22, 68, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [R(20, 60, 12, 8, 0, 0.6, 1)])]
D['macintosh_computer'] = [(0, [R(30, 20, 40, 40, 4, None, 1.3)]), (4, [apple(50, 40, 8)]), (6, [R(40, 60, 20, 6, 0, None, 1.2), P('M14 86 L86 86', 0.4, 1)])]
D['http'] = [(0, [R(14, 40, 26, 20, 2, None, 1.2), R(60, 40, 26, 20, 2, None, 1.2)]), (4, [P('M40 50 L60 50', 0.6, 1), P('M56 46 L60 50 L56 54', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['html'] = [(0, page(22, 20, 56, 60)), (4, [P('M32 56 L40 50 M32 56 L40 62', 0.6, 1.1), P('M58 56 L50 50 M58 56 L50 62', 0.6, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['url'] = [(0, search_bar(14, 42, 72, 16)), (4, [P('M24 50 L40 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['dns'] = [(0, [C(50, 36, 8, None, 1.3), C(50, 66, 8, None, 1.3)]), (4, [P('M50 44 L50 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['tcp_ip'] = [(0, [C(30, 50, 10, None, 1.2), C(70, 50, 10, None, 1.2)]), (4, [P('M40 50 L60 50', 0.5, 1), P('M46 44 L54 44 M46 56 L54 56', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ethernet'] = [(0, [R(18, 46, 64, 22, 2, None, 1.3)]), (4, [R(28, 52, 8, 8, 0, 0.6, 1), R(44, 52, 8, 8, 0, 0.6, 1), R(60, 52, 8, 8, 0, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['wi_fi'] = [(0, waves(50, 66)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 26, 2, 0.6, 1)])]
D['bluetooth'] = [(0, bt_rune(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 26, 2, 0.6, 1)])]
D['usb'] = [(0, plug(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 26, 2, 0.6, 1)])]
D['edge_computing'] = [(0, [C(50, 40, 12, None, 1.3)]), (4, [C(24, 70, 6, None, 1.2), C(76, 70, 6, None, 1.2)]), (6, [P('M50 52 L24 64 M50 52 L76 64', 0.5, 1), P('M14 86 L86 86', 0.4, 1)])]
D['distributed_computing'] = [(0, graph([(30, 40), (50, 26), (70, 40), (50, 62)], [((30, 40), (50, 26)), ((50, 26), (70, 40)), ((70, 40), (50, 62)), ((50, 62), (30, 40))], 4)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['grid_computing'] = [(0, [R(20, 26, 22, 18, 2, None, 1.2), R(58, 26, 22, 18, 2, None, 1.2), R(20, 56, 22, 18, 2, None, 1.2), R(58, 56, 22, 18, 2, None, 1.2)]), (4, [P('M31 44 L31 56 M69 44 L69 56 M42 35 L58 35 M42 65 L58 65', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['mainframe_computer'] = [(0, [R(18, 22, 26, 56, 2, None, 1.3), R(48, 22, 26, 56, 2, None, 1.3)]), (4, [R(24, 30, 14, 6, 0, 0.6, 1), R(54, 30, 14, 6, 0, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['supercomputer'] = [(0, [R(16, 22, 18, 56, 2, None, 1.2), R(38, 22, 18, 56, 2, None, 1.2), R(60, 22, 18, 56, 2, None, 1.2)]), (4, [P('M18 34 L32 34 M40 34 L54 34 M62 34 L76 34', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['qubit'] = [(0, [C(50, 46, 16, None, 1.3)]), (4, [P('M50 30 L50 62 M34 46 L66 46', 0.4, 1), C(50, 30, 3, None, 1.1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['quantum_error_correction'] = [(0, graph([(30, 36), (50, 36), (70, 36), (30, 62), (50, 62), (70, 62)], [((30, 36), (50, 36)), ((50, 36), (70, 36)), ((30, 62), (50, 62)), ((50, 62), (70, 62)), ((30, 36), (30, 62)), ((50, 36), (50, 62)), ((70, 36), (70, 62))], 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['perceptron'] = [(0, [C(30, 36, 6, None, 1.2), C(30, 64, 6, None, 1.2), C(70, 50, 8, None, 1.3)]), (4, [P('M36 36 L64 50 M36 64 L64 50', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['backpropagation'] = [(0, neuron_net(16, 24)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M80 20 L20 20', 0.3, 0.8)])]
D['convolutional_neural_network'] = [(0, [R(20, 26, 56, 46, 2, None, 1.2)]), (4, [R(30, 36, 14, 14, 0, 0.6, 1), R(54, 46, 14, 14, 0, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['transformer_architecture'] = [(0, [R(22, 20, 24, 12, 2, None, 1.2), R(22, 40, 24, 12, 2, None, 1.2), R(22, 60, 24, 12, 2, None, 1.2)]), (4, [R(54, 20, 24, 12, 2, 0.6, 1), R(54, 40, 24, 12, 2, 0.6, 1), R(54, 60, 24, 12, 2, 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['attention_mechanism'] = [(0, graph([(24, 30), (24, 50), (24, 70)], [], 3)), (4, [P('M24 30 L76 50 M24 50 L76 50 M24 70 L76 50', 0.5, 1), C(76, 50, 4, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['large_language_model'] = [(0, chat_bubble(20, 26, 56, 26)), (4, [P('M30 80 L60 80', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['diffusion_model'] = [(0, [C(50, 50, 22, None, 1.2)]), (4, [C(50, 50, 14, 0.6, 1), C(50, 50, 6, 0.8, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['generative_adversarial_network'] = [(0, [R(18, 34, 26, 30, 3, None, 1.2)]), (4, [R(56, 34, 26, 30, 3, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1), P('M44 50 L56 50', 0.5, 1)])]
D['reinforcement_learning'] = [(0, [C(30, 50, 8, None, 1.2), C(70, 50, 8, None, 1.2)]), (4, [P('M38 42 C44 24 56 24 62 42', 0.5, 1), P('M62 58 C56 76 44 76 38 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['expert_system'] = [(0, graph([(50, 22), (32, 44), (68, 44), (40, 68), (60, 68)], [((50, 22), (32, 44)), ((50, 22), (68, 44)), ((32, 44), (40, 68)), ((68, 44), (60, 68))], 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['decision_tree_algorithm'] = [(0, graph([(50, 20), (32, 42), (68, 42), (22, 66), (42, 66)], [((50, 20), (32, 42)), ((50, 20), (68, 42)), ((32, 42), (22, 66)), ((32, 42), (42, 66))], 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['random_forest'] = [(0, [P('M24 80 L24 40 L30 24 M24 40 L18 30 M24 40 L32 34', None, 1.2), P('M50 80 L50 30 L56 16 M50 30 L44 22 M50 30 L58 28', None, 1.2), P('M76 80 L76 44 L70 26 M76 44 L82 36', None, 1.2)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 20, 2, 0.6, 1)])]
D['support_vector_machine'] = [(0, [C(30, 60, 4, None, 1.2), C(36, 36, 4, None, 1.2), C(68, 34, 4, None, 1.2), C(72, 62, 4, None, 1.2)]), (4, [P('M14 50 L86 50', 0.5, 1), P('M14 40 L86 40 M14 60 L86 60', 0.3, 0.8)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['k_means_clustering'] = [(0, [C(26, 36, 2, 0.8, 1), C(32, 46, 2, 0.8, 1), C(22, 52, 2, 0.8, 1), C(64, 30, 2, 0.8, 1), C(72, 40, 2, 0.8, 1), C(60, 66, 2, 0.8, 1), C(74, 70, 2, 0.8, 1)]), (4, [C(28, 44, 9, 0.5, 1), C(68, 50, 11, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['gradient_descent'] = [(0, [P('M14 30 C30 60 40 70 50 74 C60 78 70 80 86 84', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M26 46 L34 60', 0.5, 1)])]
D['artificial_general_intelligence_concept'] = [(0, [C(50, 50, 22, None, 1.3)]), (4, [E(50, 50, 22, 8, 0.5, 1), E(50, 50, 8, 22, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ai_alignment'] = [(0, [C(36, 50, 12, None, 1.2), C(64, 50, 12, None, 1.2)]), (4, [P('M48 50 L52 50', 0.8, 1.2), P('M30 40 L42 40 M58 60 L70 60', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['explainable_ai'] = [(0, [C(50, 46, 20, None, 1.3)]), (4, [P('M42 46 L58 46 M50 38 L50 54', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['federated_learning'] = [(0, [C(50, 46, 8, None, 1.2)]), (4, [C(26, 30, 5, None, 1.1), C(74, 30, 5, None, 1.1), C(26, 66, 5, None, 1.1), C(74, 66, 5, None, 1.1)]), (6, [P('M30 34 L44 42 M70 34 L56 42 M30 62 L44 54 M70 62 L56 54', 0.4, 1), P('M14 86 L86 86', 0.4, 1)])]
D['homomorphic_encryption'] = [(0, lock(50, 50, 12)), (4, [P('M32 40 L68 40 M32 50 L68 50', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['blockchain'] = [(0, blocks(20, 62, 3)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['smart_contract'] = [(0, contract(24, 30, 52, 40)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cryptocurrency'] = [(0, coin(50, 50, 20)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bitcoin'] = [(0, coin(50, 50, 20)), (4, [P('M46 40 L46 60 M54 40 L54 60 M42 44 L58 44 M42 56 L58 56', 0.6, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['ethereum'] = [(0, [P('M50 16 L68 50 L50 62 L32 50 Z M32 56 L50 84 L68 56 L50 66 Z', None, 1.3)]), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['zero_knowledge_proof'] = [(0, lock(40, 50, 12)), (4, [C(70, 40, 6, 0.6, 1), P('M64 40 L72 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['digital_signature'] = [(0, [P('M14 60 C26 40 34 70 46 52 C54 40 62 64 74 50 C78 46 82 50 86 48', None, 1.4)]), (4, [R(20, 26, 60, 46, 3, None, 1.2)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['public_key_infrastructure'] = [(0, [C(50, 24, 8, None, 1.2), C(30, 66, 8, None, 1.2), C(70, 66, 8, None, 1.2)]), (4, [P('M50 32 L50 46 M38 58 L44 52 M62 58 L56 52 M50 46 L38 58 M50 46 L62 58', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['search_engine'] = [(0, [C(44, 44, 18, None, 1.4), P('M57 57 L76 76', None, 1.8)]), (4, [P('M36 40 L52 40', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['social_network'] = [(0, [C(30, 36, 7, None, 1.2), C(68, 30, 7, None, 1.2), C(54, 62, 7, None, 1.2), C(24, 70, 6, None, 1.2)]), (4, [P('M36 40 L62 34 M60 36 L56 56 M30 42 L24 64 M36 70 L48 66', 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['wikipedia'] = [(0, wiki_globe(50, 46, 22)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [P('M34 30 L40 30 M60 60 L66 60', 0.5, 1)])]
D['open_source_software'] = [(0, open_source(50, 46, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1350:1400]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_028.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 28 written', len(out))
