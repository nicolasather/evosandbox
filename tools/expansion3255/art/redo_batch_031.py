"""Batch 31 (items 1500-1549). Aerospace and vehicles, sensing and fabrication, water and energy
plants, heavy industry, marine and space facilities, and early stone and wooden tools and vessels.
Layered line glyphs built from shared helpers."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, drop, house
from redo_batch_026 import rocket_body, flame_tail, capsule, station
from redo_batch_027 import gear, chip
from redo_batch_030 import pylon, turbine, reactor_core, tokamak_glyph

ROOT = Path(__file__).resolve().parents[3]

def wing_plane(x=18, y=46, s=1.0):
    return [P(f'M{x} {y} L{x + 56 * s} {y - 6} L{x + 64 * s} {y - 12} L{x + 70 * s} {y - 2} L{x + 56 * s} {y + 6} Z', None, 1.3), P(f'M{x + 30 * s} {y} L{x + 22 * s} {y + 16} L{x + 36 * s} {y + 6}', 0.5, 1)]

def airship_glyph(cx=50, cy=44):
    return [E(cx, cy, 30, 12, None, 1.4), P(f'M{cx - 26} {cy + 10} L{cx - 34} {cy + 18} L{cx - 22} {cy + 12}', None, 1.1), P(f'M{cx - 4} {cy + 12} L{cx - 4} {cy + 22} L{cx + 4} {cy + 22} L{cx + 4} {cy + 12}', 0.6, 1.1)]

def wind_tunnel(cx=50, cy=50):
    return [R(14, 36, 72, 28, 2, None, 1.3), P('M14 44 L40 40 L40 60 L14 56', 0.5, 1), P('M50 46 L74 46 M50 54 L74 54', 0.4, 1)]

def supersonic(cx=50, cy=50):
    return [P('M14 56 L60 48 L86 52 L60 56 Z', None, 1.4), P('M44 50 L58 34 L62 50', 0.6, 1.1)]

def boeing(cx=50, cy=50):
    return [P('M14 48 C14 40 84 40 86 48 C86 54 60 56 14 54 Z', None, 1.4), P('M36 52 L46 66 L54 52', 0.5, 1.1), P('M58 52 L64 66 L70 52', 0.5, 1.1), C(30, 56, 2, 0.6, 1)]

def quad(cx=50, cy=50):
    return [P('M30 46 L70 46 M30 54 L70 54', None, 1.2), C(30, 42, 8, 0.6, 1), C(70, 42, 8, 0.6, 1), C(30, 58, 8, 0.6, 1), C(70, 58, 8, 0.6, 1), C(50, 50, 4, None, 1.2)]

def auto_car(cx=50, cy=50):
    return [P('M16 60 L26 46 L44 42 L62 42 L76 50 L84 60 Z', None, 1.3), C(32, 62, 6, None, 1.2), C(70, 62, 6, None, 1.2), C(50, 28, 3, 0.6, 1), P('M46 22 L54 22', 0.5, 1)]

def lidar_glyph(cx=50, cy=50):
    return [C(50, 60, 10, None, 1.2), P('M50 50 L20 24 M50 50 L40 20 M50 50 L60 20 M50 50 L80 24', 0.4, 1), P('M50 46 L50 30', 0.5, 1)]

def sonar_glyph(cx=50, cy=50):
    return [C(50, 50, 8, None, 1.2), C(50, 50, 18, 0.5, 1), C(50, 50, 28, 0.3, 1)]

def cable(cx=50, cy=50):
    return [P('M14 60 C30 80 70 80 86 60', None, 1.4), P('M14 66 C30 86 70 86 86 66', 0.5, 1), wave(88, 14, 86, 2, 3, 0.4, 1)]

def photolith(cx=50, cy=50):
    return [R(20, 34, 60, 34, 2, None, 1.3), P('M30 44 L70 44 M30 56 L60 56', 0.5, 1), P('M50 20 L50 34 M44 24 L56 24', 0.5, 1)]

def euv(cx=50, cy=50):
    return [R(20, 34, 60, 34, 2, None, 1.3), C(50, 50, 8, 0.6, 1), P('M14 26 L30 40 M86 26 L70 40', 0.5, 1)]

def cleanroom(cx=50, cy=50):
    return [R(18, 28, 64, 48, 2, None, 1.3), P('M18 60 L82 60 M50 28 L50 76', 0.3, 0.8), R(40, 38, 20, 14, 1, 0.5, 1)]

def wafer(cx=50, cy=50):
    return [C(50, 50, 24, None, 1.3), P('M50 26 L50 74 M26 50 L74 50', 0.3, 0.8), C(50, 50, 6, 0.5, 1)]

def mems_glyph(cx=50, cy=50):
    return [R(34, 34, 32, 32, 2, None, 1.2), P('M34 44 L26 44 M34 56 L26 56 M66 44 L74 44 M66 56 L74 56', 0.6, 1), C(50, 50, 4, 0.6, 1)]

def nano(cx=50, cy=50):
    return [P('M20 60 L30 48 L44 56 L56 40 L70 52 L80 36', None, 1.3), C(30, 48, 2, 0.6, 1), C(56, 40, 2, 0.6, 1)]

def ro_glyph(cx=50, cy=50):
    return [R(20, 30, 60, 40, 3, None, 1.2), P('M30 40 L70 40 M30 50 L70 50 M30 60 L70 60', 0.4, 1), drop(50, 22, 6, 0.6, 1)]

def water_plant(cx=50, cy=50):
    return [R(18, 42, 64, 30, 3, None, 1.3), C(34, 40, 10, None, 1.2), P('M24 52 L76 52', 0.4, 1), wave(76, 24, 76, 2, 3, 0.4, 1)]

def wastewater(cx=50, cy=50):
    return [R(20, 40, 60, 32, 3, None, 1.2), C(36, 46, 6, 0.6, 1), C(56, 56, 5, 0.6, 1), P('M20 42 L80 42', 0.4, 1)]

def digester(cx=50, cy=50):
    return [E(50, 56, 22, 22, None, 1.3), P('M50 34 L50 24 M42 24 L58 24', 0.5, 1)]

def district_heat(cx=50, cy=50):
    return [R(22, 58, 22, 18, 2, None, 1.2), R(56, 52, 22, 24, 2, None, 1.2), P('M44 40 L44 58 M50 34 L50 48 M56 28 L56 52', 0.5, 1), wave(84, 14, 86, 2, 3, 0.4, 1)]

def heatpump(cx=50, cy=50):
    return [R(20, 40, 60, 30, 4, None, 1.3), C(36, 56, 8, None, 1.2), C(64, 56, 6, 0.6, 1), P('M50 40 L50 26 M42 26 L58 26', 0.5, 1)]

def capture_plant(cx=50, cy=50):
    return [R(24, 46, 22, 30, 2, None, 1.2), R(54, 36, 22, 40, 2, None, 1.2), P('M46 56 L54 56 M46 66 L54 66', 0.5, 1), cloud_shape(50, 26, 8, 0.6, 1)]

def dac_plant(cx=50, cy=50):
    return [R(20, 56, 60, 22, 2, None, 1.2), P('M26 56 L26 30 L36 30 L36 56 M44 56 L44 30 L54 30 L54 56 M62 56 L62 30 L72 30 L72 56', 0.5, 1), cloud_shape(50, 18, 6, 0.6, 1)]

def green_steel(cx=50, cy=50):
    return [R(20, 42, 60, 30, 3, None, 1.3), P('M30 52 L50 42 L70 52', 0.5, 1), P('M50 42 L50 24', None, 1.2), cloud_shape(70, 22, 6, 0.6, 1)]

def eaf(cx=50, cy=50):
    return [E(50, 56, 26, 16, None, 1.3), P('M30 50 L26 36 M70 50 L74 36', None, 1.1), bolt(50, 30, 8, 0.6, 1)]

def kiln(cx=50, cy=50):
    return [R(14, 46, 72, 22, 10, None, 1.3), P('M24 46 L24 34 M50 46 L50 34 M76 46 L76 34', 0.4, 1)]

def ammonia_plant(cx=50, cy=50):
    return [R(20, 30, 20, 50, 3, None, 1.2), R(46, 40, 16, 40, 3, 0.5, 1), R(68, 50, 14, 30, 3, 0.5, 1), P('M40 60 L46 60 M62 64 L68 64', 0.5, 1)]

def synbio_fact(cx=50, cy=50):
    return [R(18, 40, 26, 38, 2, None, 1.2), R(52, 40, 26, 38, 2, None, 1.2), P('M30 40 L30 30 M64 40 L64 30', 0.5, 1), C(31, 60, 3, 0.6, 1), C(65, 60, 3, 0.6, 1)]

def warehouse(cx=50, cy=50):
    return [R(14, 30, 72, 48, 2, None, 1.2), P('M14 46 L86 46 M14 62 L86 62 M38 30 L38 78 M62 30 L62 78', 0.4, 1)]

def port(cx=50, cy=50):
    return [R(16, 56, 18, 22, 1, None, 1.2), R(40, 46, 18, 32, 1, None, 1.2), R(64, 56, 18, 22, 1, None, 1.2), P('M14 78 L86 78', 0.4, 1)]

def drydock(cx=50, cy=50):
    return [P('M14 60 L86 60 M14 78 L86 78', None, 1.2), P('M26 60 L34 40 L66 40 L74 60', None, 1.3), P('M30 40 L30 26 M70 40 L70 26', 0.4, 1)]

def fnpp(cx=50, cy=50):
    return [P('M14 60 L86 60 L80 76 L20 76 Z', None, 1.3), R(34, 40, 32, 20, 2, None, 1.2), C(50, 40, 4, 0.6, 1)]

def space_mfg(cx=50, cy=50):
    return [R(34, 40, 32, 22, 3, None, 1.2), P('M14 52 L34 52 M66 52 L86 52', None, 1.2), R(14, 46, 20, 12, 1, 0.6, 1), R(66, 46, 20, 12, 1, 0.6, 1)]

def orbital_foundry(cx=50, cy=50):
    return [C(50, 50, 16, None, 1.3), E(50, 50, 30, 10, 0.5, 1), C(50, 50, 6, 0.6, 1)]

def moon_obs(cx=50, cy=50):
    return [C(50, 60, 26, None, 1.3), P('M50 60 L50 34 M40 42 L60 42', 0.5, 1), C(50, 34, 2, 0.6, 1), P('M14 86 L86 86', 0.4, 1)]

def oldowan(cx=50, cy=50):
    return [P('M30 66 L44 40 L56 46 L68 34 L72 58 Z', None, 1.4), P('M36 58 L48 50 M52 54 L60 46', 0.5, 1)]

def hand_axe(cx=50, cy=50):
    return [P('M30 70 C26 50 36 30 50 26 C64 30 72 52 66 70 C58 78 38 78 30 70 Z', None, 1.4), P('M40 52 C46 46 52 46 58 52', 0.5, 1)]

def mousterian(cx=50, cy=50):
    return [P('M30 62 L56 36 L68 46 L44 72 Z', None, 1.4), P('M40 56 L58 40', 0.5, 1)]

def clovis(cx=50, cy=50):
    return [P('M50 20 L64 50 L56 52 L50 80 L44 52 L36 50 Z', None, 1.4), P('M46 40 L54 40', 0.5, 1)]

def bow(cx=50, cy=50):
    return [P('M30 20 C60 40 60 60 30 80', None, 1.4), P('M30 20 L30 80', 0.5, 1), P('M34 50 L76 50', None, 1.2), P('M76 50 L70 46 M76 50 L70 54', 0.6, 1)]

def comp_bow(cx=50, cy=50):
    return [P('M30 20 C56 30 70 40 76 50 C70 60 56 70 30 80', None, 1.4), P('M30 20 L30 80', 0.5, 1), P('M30 50 L76 50', None, 1.1)]

def reed_boat(cx=50, cy=50):
    return [P('M14 60 C30 72 70 72 86 60 L80 66 C66 74 34 74 20 66 Z', None, 1.3), P('M30 62 L40 46 M50 62 L56 44 M70 62 L74 50', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def outrig(cx=50, cy=50):
    return [P('M14 62 C30 72 70 72 86 62', None, 1.3), P('M22 56 L78 56', 0.4, 1), P('M22 46 L16 60 M26 46 L26 56', None, 1.1), P('M14 86 L86 86', 0.4, 1)]

def trireme_glyph(cx=50, cy=50):
    return [P('M14 66 C26 74 74 74 86 66 L76 56 L24 56 Z', None, 1.3), P('M50 56 L50 26 M46 30 L36 52 M54 30 L64 52', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def longship(cx=50, cy=50):
    return [P('M12 60 C24 70 76 70 88 58 L80 52 L20 52 Z', None, 1.3), P('M50 52 L50 22 M50 24 L68 36 L50 46', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]

def junk(cx=50, cy=50):
    return [P('M16 62 L84 62 L76 74 L24 74 Z', None, 1.3), P('M34 62 L34 22 L38 22 M56 62 L56 16 L60 16 M70 62 L70 34', 0.6, 1.1), P('M14 86 L86 86', 0.4, 1)]

def armillary(cx=50, cy=50):
    return [C(50, 50, 26, None, 1.2), E(50, 50, 26, 10, 0.6, 1), E(50, 50, 10, 26, 0.5, 1), C(50, 50, 3, None, 1.1)]

D = {}
D['wind_tunnel'] = [(0, wind_tunnel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['supersonic_aircraft'] = [(0, supersonic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['concorde'] = [(0, supersonic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['boeing_747'] = [(0, boeing(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['airship'] = [(0, airship_glyph(50, 44)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['quadcopter_drone'] = [(0, quad(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['autonomous_vehicle'] = [(0, auto_car(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['self_driving_car'] = [(0, auto_car(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['lidar'] = [(0, lidar_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['sonar'] = [(0, sonar_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['submarine_cable'] = [(0, cable(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['semiconductor_fabrication'] = [(0, chip(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['photolithography'] = [(0, photolith(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['euv_lithography'] = [(0, euv(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['clean_room'] = [(0, cleanroom(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['wafer_fabrication'] = [(0, wafer(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mems'] = [(0, mems_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nanofabrication'] = [(0, nano(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['reverse_osmosis'] = [(0, ro_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['water_treatment_plant'] = [(0, water_plant(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['wastewater_treatment'] = [(0, wastewater(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['anaerobic_digester'] = [(0, digester(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['district_heating'] = [(0, district_heat(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['heat_pump'] = [(0, heatpump(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['carbon_capture_plant'] = [(0, capture_plant(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['direct_air_capture_plant'] = [(0, dac_plant(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['green_steel'] = [(0, green_steel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['electric_arc_furnace'] = [(0, eaf(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['cement_kiln'] = [(0, kiln(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['industrial_ammonia_plant'] = [(0, ammonia_plant(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['synthetic_biology_factory'] = [(0, synbio_fact(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['automated_warehouse'] = [(0, warehouse(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['container_port'] = [(0, port(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['dry_dock'] = [(0, drydock(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['floating_nuclear_power_plant'] = [(0, fnpp(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['space_manufacturing'] = [(0, space_mfg(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['orbital_foundry'] = [(0, orbital_foundry(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['moon_based_observatory'] = [(0, moon_obs(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['oldowan_stone_tools'] = [(0, oldowan(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['acheulean_hand_axe'] = [(0, hand_axe(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['mousterian_tool'] = [(0, mousterian(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['clovis_point'] = [(0, clovis(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['bow_and_arrow'] = [(0, bow(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['composite_bow'] = [(0, comp_bow(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['boats_of_reed'] = [(0, reed_boat(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['outrigger_canoe'] = [(0, outrig(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['trireme'] = [(0, trireme_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['viking_longship'] = [(0, longship(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['junk_ship'] = [(0, junk(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['armillary_sphere'] = [(0, armillary(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1500:1550]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_031.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 31 written', len(out))
