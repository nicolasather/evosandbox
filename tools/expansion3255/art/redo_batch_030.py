"""Batch 30 (items 1450-1499). Engines and motors, power generation, nuclear and fusion,
transport, factory and manufacturing equipment, and design tools. Layered line glyphs."""
import json, math
from pathlib import Path
from render import render, P, C, E, R
from redo_batch_015 import flat, wave, bolt, cloud_shape, drop, house
from redo_batch_029 import steam_engine, diesel, jet_engine, turbofan, rocket_eng
from redo_batch_026 import rocket_body, flame_tail
from redo_batch_027 import gear

ROOT = Path(__file__).resolve().parents[3]

def rotor_wankel(cx=50, cy=50):
    return [E(cx, cy, 24, 16, None, 1.3), P(f'M{cx - 12} {cy} C{cx - 6} {cy - 16} {cx + 6} {cy - 16} {cx + 12} {cy} C{cx + 6} {cy + 16} {cx - 6} {cy + 16} {cx - 12} {cy}', 0.5, 1)]

def motor(cx=50, cy=50, r=18):
    return [C(cx, cy, r, None, 1.3), C(cx, cy, r * 0.4, 0.6, 1), P(f'M{cx + r} {cy} L{cx + r + 12} {cy}', None, 1.2), R(cx + r + 12, cy - 4, 6, 8, 0, None, 1.1)]

def coil_xf(x=30, y=40):
    return [R(x, y, 40, 24, 3, None, 1.3), P(f'M{x + 10} {y - 8} L{x + 10} {y} M{x + 30} {y - 8} L{x + 30} {y}', None, 1.1), P(f'M{x + 10} {y + 24} L{x + 10} {y + 32} M{x + 30} {y + 24} L{x + 30} {y + 32}', None, 1.1)]

def pylon(cx=50, base=84, h=60):
    return [P(f'M{cx - 14} {base} L{cx} {base - h} L{cx + 14} {base}', None, 1.3), P(f'M{cx - 8} {base - h * 0.5} L{cx + 8} {base - h * 0.5} M{cx - 12} {base - h * 0.75} L{cx + 12} {base - h * 0.75}', 0.5, 1)]

def three_phase(cx=50, cy=56):
    return [P(f'M{cx - 24} {cy} C{cx - 24} {cy - 20} {cx - 6} {cy - 20} {cx} {cy} C{cx + 6} {cy + 20} {cx + 24} {cy + 20} {cx + 24} {cy}', None, 1.3), P(f'M{cx - 24} {cy + 10} L{cx + 24} {cy + 10}', 0.4, 1)]

def tidal(cx=50, cy=60):
    return [R(20, 56, 60, 14, 2, None, 1.2), P(f'M30 56 L30 36 M50 56 L50 36 M70 56 L70 36', 0.5, 1), C(30, 30, 6, 0.6, 1), wave(74, 14, 86, 3, 3, 0.5, 1)]

def turbine(cx=50, base=84, h=54):
    return [P(f'M{cx} {base} L{cx} {base - h}', None, 1.3), P(f'M{cx} {base - h} L{cx - 22} {base - h - 6} M{cx} {base - h} L{cx + 22} {base - h - 6} M{cx} {base - h} L{cx} {base - h - 22}', None, 1.2)]

def offshore(cx=50):
    return turbine(40, 74, 40) + [wave(78, 10, 90, 3, 3, 0.5, 1)]

def solar_cell(cx=50, cy=50):
    return [R(20, 30, 60, 40, 2, None, 1.3), P('M40 30 L40 70 M60 30 L60 70 M20 50 L80 50', 0.4, 1)]

def solar_collector(cx=50, cy=50):
    return [P('M20 70 L80 34 L86 46 L26 82 Z', None, 1.3), P('M30 66 L76 40', 0.4, 1)]

def trough(cx=50, cy=50):
    return [P('M16 40 C30 70 70 70 84 40', None, 1.3), P('M50 60 L50 78', None, 1.2), C(50, 82, 3, None, 1.1)]

def geothermal(cx=50, base=84):
    return [R(24, 62, 52, 22, 2, None, 1.2), P('M40 62 L40 40 M60 62 L60 40', 0.5, 1), C(50, 30, 4, 0.6, 1), P('M50 34 L50 60', 0.4, 1), wave(84, 14, 86, 2, 3, 0.4, 1)]

def reactor_core(cx=50, cy=50):
    return [C(cx, cy, 24, None, 1.3), C(cx, cy, 12, 0.6, 1), P(f'M{cx} {cy - 24} L{cx} {cy - 34}', None, 1.2)]

def pwr(cx=50, cy=50):
    return [R(34, 26, 32, 50, 6, None, 1.3), R(40, 34, 20, 14, 2, 0.5, 1), P('M50 76 L50 84 M40 84 L60 84', None, 1.1)]

def bwr(cx=50, cy=50):
    return [R(34, 26, 32, 50, 6, None, 1.3), P('M40 54 C44 46 56 46 60 54', 0.5, 1), P('M50 76 L50 84', None, 1.1)]

def candu(cx=50, cy=50):
    return [R(20, 40, 60, 24, 12, None, 1.3), P('M32 40 L32 64 M44 40 L44 64 M56 40 L56 64 M68 40 L68 64', 0.4, 1)]

def breeder(cx=50, cy=50):
    return [C(cx, cy, 22, None, 1.3), C(cx, cy, 12, 0.6, 1), C(cx, cy, 6, 0.8, 1), P(f'M{cx} {cy - 22} L{cx} {cy - 32}', None, 1.2)]

def salt(cx=50, cy=50):
    return [R(30, 30, 40, 40, 4, None, 1.3), P('M36 48 C44 42 56 54 64 46 M36 60 C44 54 56 66 64 58', 0.5, 1)]

def smr(cx=50, cy=50):
    return [R(34, 40, 32, 30, 8, None, 1.3), R(44, 30, 12, 10, 1, 0.5, 1), P('M50 70 L50 84', None, 1.1)]

def fusion(cx=50, cy=50):
    return [C(cx, cy, 22, None, 1.3), C(cx, cy, 12, 0.6, 1), P('M30 50 C40 30 60 70 70 50', 0.5, 1)]

def tokamak_glyph(cx=50, cy=50):
    return [E(cx, cy, 26, 14, None, 1.3), E(cx, cy, 14, 6, 0.6, 1), P(f'M{cx - 26} {cy} C{cx - 26} {cy - 30} {cx + 26} {cy - 30} {cx + 26} {cy}', 0.5, 1)]

def stellarator(cx=50, cy=50):
    return [P('M20 50 C20 20 50 20 50 50 C50 80 80 80 80 50 C80 20 50 20 50 50', None, 1.3), P('M20 50 C20 80 50 80 50 50 C50 20 80 20 80 50', 0.5, 1)]

def laser_fusion(cx=50, cy=50):
    return [C(cx, cy, 10, None, 1.3), P(f'M14 {cy} L{cx - 14} {cy} M{cx + 14} {cy} L86 {cy} M{cx} 14 L{cx} {cy - 14} M{cx} {cy + 14} L{cx} 86', 0.5, 1)]

def iter_(cx=50, cy=50):
    return [E(cx, cy, 24, 12, None, 1.3), E(cx, cy, 12, 6, 0.6, 1), P(f'M{cx} {cy - 12} L{cx} {cy - 24}', 0.5, 1)]

def magnetic(cx=50, cy=50):
    return [P('M22 66 C22 30 78 30 78 66', None, 1.3), P('M30 66 C30 40 70 40 70 66', 0.5, 1), P('M22 66 L30 66 M78 66 L70 66', 0.4, 1)]

def laser_ignition(cx=50, cy=50):
    return [C(cx, cy, 8, None, 1.3), P(f'M14 {cy - 10} L{cx - 8} {cy - 4} M14 {cy + 10} L{cx - 8} {cy + 4} M86 {cy - 10} L{cx + 8} {cy - 4} M86 {cy + 10} L{cx + 8} {cy + 4}', 0.6, 1.1)]

def thorium(cx=50, cy=50):
    return [C(50, 50, 16, None, 1.3), P('M50 34 L50 26 M66 50 L74 50 M34 50 L26 50', 0.5, 1), C(50, 16, 3, 0.6, 1)]

def rtg(cx=50, cy=50):
    return [R(28, 44, 44, 22, 4, None, 1.3), P('M36 44 L36 36 M44 44 L44 36 M56 44 L56 36 M64 44 L64 36', 0.5, 1), C(50, 30, 4, 0.6, 1)]

def bev(cx=50, cy=50):
    return [P('M18 66 L26 50 L40 46 L60 46 L74 50 L84 66 Z', None, 1.3), C(34, 70, 6, None, 1.2), C(70, 70, 6, None, 1.2)]

def hybrid(cx=50, cy=50):
    return [P('M18 66 L26 50 L40 46 L60 46 L74 50 L84 66 Z', None, 1.3), C(34, 70, 6, None, 1.2), C(70, 70, 6, None, 1.2), C(50, 40, 4, 0.6, 1)]

def fuelcell(cx=50, cy=50):
    return [P('M18 66 L26 50 L40 46 L60 46 L74 50 L84 66 Z', None, 1.3), C(34, 70, 6, None, 1.2), C(70, 70, 6, None, 1.2), P('M46 38 L54 38', 0.5, 1)]

def regen(cx=50, cy=50):
    return [C(cx, cy, 14, None, 1.3), P(f'M{cx + 14} {cy - 10} L{cx + 26} {cy - 10} M{cx + 20} {cy - 16} L{cx + 26} {cy - 10} L{cx + 20} {cy - 4}', 0.6, 1.1)]

def maglev(cx=50, cy=50):
    return [R(20, 44, 60, 16, 6, None, 1.3), P('M30 60 L30 70 M70 60 L70 70 M24 70 L76 70', 0.5, 1)]

def hyperloop(cx=50, cy=50):
    return [R(14, 46, 72, 14, 7, None, 1.3), P('M14 68 L86 68', 0.4, 1), C(40, 54, 2, 0.6, 1)]

def monorail(cx=50, cy=50):
    return [R(20, 40, 60, 14, 5, None, 1.3), P('M50 54 L50 80 M46 80 L54 80 M24 40 L24 22 L76 22 L76 40', 0.5, 1)]

def conveyor(cx=50, cy=50):
    return [R(14, 50, 72, 10, 5, None, 1.3), C(22, 55, 3, None, 1.1), C(78, 55, 3, None, 1.1), R(30, 40, 10, 10, 1, 0.5, 1), R(56, 40, 10, 10, 1, 0.5, 1)]

def assembly(cx=50, cy=50):
    return [R(14, 56, 72, 8, 3, None, 1.3), R(26, 40, 10, 16, 1, 0.5, 1), R(52, 40, 10, 16, 1, 0.5, 1), P('M66 40 L66 30 L76 30', 0.5, 1)]

def robot_arm(cx=50, cy=50):
    return [R(20, 74, 20, 8, 2, None, 1.2), P('M30 74 L40 46 L62 34 L72 44', None, 1.4), C(62, 34, 3, None, 1.2), P('M72 44 L80 52', None, 1.2)]

def lathe_glyph(cx=50, cy=50):
    return [R(14, 60, 72, 10, 2, None, 1.3), R(30, 44, 12, 16, 2, 0.5, 1), P('M44 46 L70 46 L70 52 L44 52', None, 1.2)]

def mill_glyph(cx=50, cy=50):
    return [R(24, 60, 52, 10, 2, None, 1.3), P('M50 30 L50 56 M42 30 L58 30', None, 1.3), C(50, 30, 4, 0.6, 1)]

def stereo(cx=50, cy=50):
    return [R(20, 60, 60, 10, 2, None, 1.2), P('M40 60 L40 36 M60 60 L60 36', 0.6, 1), C(50, 30, 4, None, 1.2), P('M50 34 L50 60', 0.4, 1)]

def sinter(cx=50, cy=50):
    return [R(20, 60, 60, 10, 2, None, 1.2), P('M30 60 C30 52 34 50 40 50 C46 50 50 52 50 60 M50 60 C50 52 58 50 64 50 C70 50 72 56 70 60', 0.6, 1), bolt(50, 30, 8, 0.6, 1)]

def addmanu(cx=50, cy=50):
    return [R(26, 34, 48, 14, 2, None, 1.2), R(26, 50, 40, 12, 2, 0.6, 1), R(26, 64, 32, 10, 2, 0.5, 1)]

def cad(cx=50, cy=50):
    return [R(22, 22, 56, 40, 2, None, 1.2), P('M30 56 L50 36 L70 56 L50 60 Z', None, 1.2), P('M28 30 L44 30 M28 40 L40 40', 0.4, 1)]

def fea(cx=50, cy=50):
    return [R(22, 26, 56, 46, 2, None, 1.2), P('M22 26 L78 72 M78 26 L22 72', 0.3, 0.8), C(50, 50, 6, 0.6, 1), C(30, 40, 3, 0.5, 1), C(70, 60, 3, 0.5, 1)]

D = {}
D['wankel_engine'] = [(0, rotor_wankel(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['induction_motor'] = [(0, motor(50, 50, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['brushless_dc_motor'] = [(0, motor(50, 50, 16)), (4, [C(50, 50, 4, 0.6, 1), P('M34 50 L66 50', 0.4, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['generator'] = [(0, motor(50, 50, 18)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [bolt(74, 24, 10, 0.6, 1)])]
D['dynamo'] = [(0, gear(50, 50, 16)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['transformer'] = [(0, coil_xf(30, 40)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['alternating_current_grid'] = [(0, pylon(34, 84, 56)), (4, pylon(66, 84, 56)), (6, [P('M34 30 C50 36 50 36 66 30', 0.5, 1), P('M14 86 L86 86', 0.4, 1)])]
D['direct_current_transmission'] = [(0, pylon(40, 84, 52)), (4, [P('M40 30 L86 30', 0.5, 1), P('M14 86 L86 86', 0.4, 1)]), (6, [P('M14 34 L40 34', 0.5, 1)])]
D['three_phase_power'] = [(0, three_phase(50, 56)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['tidal_power_station'] = [(0, tidal(50, 60)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['offshore_wind_farm'] = [(0, turbine(34, 84, 46)), (4, turbine(64, 84, 46)), (6, [wave(80, 10, 90, 3, 3, 0.5, 1)])]
D['floating_wind_turbine'] = [(0, turbine(50, 62, 46)), (4, [P('M30 74 L70 74 L64 82 L36 82 Z', None, 1.2)]), (6, [wave(84, 10, 90, 2, 3, 0.4, 1)])]
D['solar_photovoltaic_cell'] = [(0, solar_cell(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['concentrated_solar_power'] = [(0, trough(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['perovskite_solar_cell'] = [(0, solar_cell(50, 50)), (4, [R(38, 36, 24, 28, 0, 0.5, 1)]), (6, [P('M14 86 L86 86', 0.4, 1)])]
D['solar_thermal_collector'] = [(0, solar_collector(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['geothermal_power_plant'] = [(0, geothermal(50, 84)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nuclear_fission_reactor'] = [(0, reactor_core(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['pressurized_water_reactor'] = [(0, pwr(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['boiling_water_reactor'] = [(0, bwr(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['candu_reactor'] = [(0, candu(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['fast_breeder_reactor'] = [(0, breeder(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['molten_salt_reactor'] = [(0, salt(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['small_modular_reactor'] = [(0, smr(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['nuclear_fusion_reactor'] = [(0, fusion(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['tokamak'] = [(0, tokamak_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['stellarator'] = [(0, stellarator(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['inertial_confinement_fusion'] = [(0, laser_fusion(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['iter'] = [(0, iter_(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['magnetic_confinement'] = [(0, magnetic(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['laser_ignition_fusion'] = [(0, laser_ignition(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['thorium_fuel_cycle'] = [(0, thorium(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['radioisotope_thermoelectric_generator'] = [(0, rtg(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['battery_electric_vehicle'] = [(0, bev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['hybrid_vehicle'] = [(0, hybrid(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['hydrogen_fuel_cell_vehicle'] = [(0, fuelcell(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['regenerative_braking'] = [(0, regen(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['maglev_train'] = [(0, maglev(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['hyperloop_concept'] = [(0, hyperloop(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['monorail'] = [(0, monorail(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['conveyor_belt'] = [(0, conveyor(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['assembly_line'] = [(0, assembly(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['industrial_robot_arm'] = [(0, robot_arm(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['lathe'] = [(0, lathe_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['milling_machine'] = [(0, mill_glyph(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['stereolithography'] = [(0, stereo(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['selective_laser_sintering'] = [(0, sinter(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['additive_manufacturing'] = [(0, addmanu(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['computer_aided_design'] = [(0, cad(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]
D['finite_element_analysis'] = [(0, fea(50, 50)), (4, [P('M14 86 L86 86', 0.4, 1)]), (6, [C(76, 24, 2, 0.6, 1)])]

if __name__ == '__main__':
    items = json.load(open(ROOT / 'data/expansion/items_3255.json'))[1450:1500]
    ids = [i['id'] for i in items]
    assert set(D) == set(ids), (set(ids) - set(D), set(D) - set(ids))
    out = {k: render(k, [(z, flat(e)) for z, e in D[k] if z != -4]) for k in ids}
    (ROOT / 'data/expansion/art_redraw/batch_030.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf8')
    print('batch 30 written', len(out))
