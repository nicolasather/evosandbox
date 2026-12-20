import json,glob,sys
from cand import pool,owner,taken,item_info
# (item, old_pair, [candidate new pairs in preference order])
PLAN=[
("ev_pneumatic_battery_pack","capacitor|copper",["exp26_glass_bottle_blank|copper","glass|iron","coal|glass","c_sulfur|copper"]),
("ev_pneumatic_solar_inverter","exp26_glass_prism_blank|optics",["exp26_polished_optical_glass|optics","anc27_bronze_mirror_disc|exp26_glass_window_pane"]),
("ev_pneumatic_solar_inverter","exp26_quartz_crystal_blank|iron",["quartz_chunk|exp26_polished_optical_glass","quartz_nodule|iron"]),
("ev_hydraulic_dynamo","exp26_copper_tube_blank|steam",["exp26_copper_wire_coil|water_power","water_power|exp26_copper_rod_blank"]),
("ev_hydraulic_spectrometer","exp26_glass_prism_blank|exp26_single_magnifying_lens",["exp26_convex_lens_pair|exp26_glass_reticle_blank","exp26_glass_reticle_blank|exp26_polished_concave_mirror"]),
("ev_solid_state_capacitor_bank","capacitor|glass",["exp26_glass_bottle_blank|capacitor","exp26_glass_tube_blank|capacitor"]),
("ev_solid_state_oscilloscope","glass|vacuum_chamber",["exp26_glass_tube_blank|vacuum_chamber","exp26_glass_window_pane|vacuum_chamber"]),
("ev_solid_state_fuel_injector","anc27_bronze_pump_check_valve|steam_engine",["anc27_archimedean_screw_pump|steam_engine","anc27_ceramic_wastewater_pipe|steam_engine"]),
("ev_solid_state_thermocouple","c_alloy|thermometer",["exp26_drawn_glass_bead|thermometer","c_zinc|thermometer","exp26_copper_rod_blank|c_alloy"]),
("ev_brushless_piston_valve","anc27_ctesibian_piston_pump|c_alloy",["anc27_ctesibian_piston_pump|c_magnet","anc27_ctesibian_piston_pump|c_zinc"]),
("ev_brushless_transformer","exp26_copper_wire_coil|glass",["exp26_copper_wire_coil|c_magnet","exp26_copper_wire_coil|c_zinc","exp26_copper_wire_coil|anc27_iron_bloomery_furnace"]),
("ev_brushless_heat_pump","pressure_cooker|refrigeration",["exp26_copper_tube_blank|pressure_cooker","exp26_copper_tube_blank|thermometer"]),
("ev_laser_gpu_accelerator","lens|exp26_glass_prism_blank",["exp26_glass_prism_blank|exp26_single_magnifying_lens","exp26_glass_prism_blank|exp26_convex_lens_pair"]),
("ev_laser_gps_receiver","lens|exp26_triangular_optical_prism",["exp26_triangular_optical_prism|exp26_glass_reticle_blank","exp26_triangular_optical_prism|exp26_concave_mirror_blank"]),
("ev_thermal_transformer","iron|thermometer",["iron|exp26_glass_tube_blank","iron|exp26_glass_bottle_blank"]),
("ev_thermal_autoclave","iron|pressure_cooker",["copper|pressure_cooker","exp26_glass_cup_blank|pressure_cooker"]),
("ev_thermal_gpu_accelerator","copper|thermometer",["exp26_copper_bowl_blank|thermometer","exp26_copper_nail_blank|thermometer"]),
("ev_wireless_microcontroller","c_alloy|exp26_copper_wire_coil",["c_alloy|exp26_copper_rod_blank","c_solder|exp26_copper_rod_blank"]),
("ev_wireless_nvme_drive","exp26_copper_wire_coil|iron",["exp26_printed_circuit_copper_trace|iron","exp26_copper_rod_blank|iron"]),
("ev_wireless_servo_motor","c_magnetite|gear",["axle|c_magnetite","c_magnetite|exp26_copper_rod_blank"]),
("ev_wireless_servo_motor","axle|exp26_copper_wire_coil",["axle|exp26_copper_rod_blank","axle|c_solder"]),
("ev_wireless_cleanroom_wafer","c_solder|glass",["c_solder|exp26_polished_optical_glass","c_solder|exp26_glass_bottle_blank"]),
("ev_industrial_gas_turbine","steam|exp26_copper_wire_coil",["steam|exp26_copper_rod_blank","steam|exp26_copper_bowl_blank"]),
("ev_industrial_microcontroller","exp26_printed_circuit_copper_trace|c_alloy",["exp26_printed_circuit_copper_trace|c_zinc","exp26_printed_circuit_copper_trace|c_lead_ore"]),
("ev_industrial_stepper_driver","exp26_printed_circuit_copper_trace|exp26_copper_rod_blank",["exp26_copper_rod_blank|exp26_silicon_logic_gate","exp26_copper_rod_blank|exp26_mosfet_transistor_cell"]),
("ev_industrial_wi_fi_transceiver","c_antenna|steam",["c_antenna|c_zinc","c_antenna|c_solder"]),
("ev_automated_dynamo","c_magnetite|exp26_linked_iron_chain",["c_magnetite|exp26_iron_hook_blank","c_magnetite|exp26_threaded_iron_rod"]),
("ev_automated_gas_turbine","exp26_hammered_copper_sheet|steam",["exp26_hammered_copper_sheet|exp26_threaded_iron_rod"]),
("ev_automated_gas_turbine","exp26_rolled_copper_tube|steam",["exp26_iron_hook_blank|exp26_rolled_copper_tube"]),
("ev_automated_microcontroller","exp26_printed_circuit_copper_trace|exp26_annealed_copper_sheet",["exp26_annealed_copper_sheet|c_solder","exp26_annealed_copper_sheet|c_zinc"]),
("ev_automated_gps_receiver","c_antenna|exp26_hammered_copper_sheet",["c_antenna|exp26_copper_bowl_blank","c_antenna|exp26_copper_tube_blank"]),
("ev_automated_gps_receiver","c_antenna|exp26_annealed_copper_sheet",["c_antenna|exp26_copper_nail_blank","c_antenna|exp26_copper_rod_blank"]),
("ev_automated_rfid_tag","exp26_copper_wire_coil|exp26_hammered_copper_sheet",["exp26_copper_bowl_blank|exp26_copper_wire_coil","exp26_copper_wire_coil|exp26_copper_nail_blank"]),
("ev_automated_euv_lithography_lens","exp26_drawn_glass_bead|glass",["exp26_drawn_glass_bead|exp26_glass_cup_blank","exp26_drawn_glass_bead|exp26_glass_bottle_blank"]),
]
def key(a,b): return '|'.join(sorted((a,b)))
PLAN += [
("ev_solid_state_capacitor_bank","capacitor|glass",["exp26_glass_window_pane|capacitor","exp26_glass_cup_blank|capacitor","exp26_glass_tube_blank|capacitor","c_solder|glass"]),
("ev_laser_gpu_accelerator","lens|exp26_glass_prism_blank",["exp26_glass_prism_blank|exp26_glass_window_pane","exp26_glass_prism_blank|exp26_polished_concave_mirror","exp26_glass_prism_blank|exp26_quartz_crystal_blank"]),
("ev_automated_euv_lithography_lens","exp26_drawn_glass_bead|glass",["exp26_drawn_glass_bead|exp26_glass_window_pane","exp26_drawn_glass_bead|exp26_flattened_glass_pane","exp26_drawn_glass_bead|exp26_polished_optical_glass"]),
("ev_wireless_servo_motor","c_magnetite|gear",["c_magnetite|exp26_copper_bowl_blank","c_magnetite|exp26_iron_hook_blank","c_magnetite|anc27_bronze_pump_check_valve","c_magnetite|exp26_threaded_iron_rod"]),
("ev_industrial_gas_turbine","steam|exp26_copper_wire_coil",["steam|exp26_copper_nail_blank","steam|exp26_copper_tube_blank","steam|exp26_copper_bowl_blank","steam|anc27_bronze_pump_check_valve"]),
("ev_automated_microcontroller","exp26_annealed_copper_sheet|exp26_printed_circuit_copper_trace",["exp26_printed_circuit_copper_trace|exp26_iron_hook_blank","exp26_printed_circuit_copper_trace|exp26_threaded_iron_rod","exp26_printed_circuit_copper_trace|c_tile"]),
("ev_automated_gps_receiver","c_antenna|exp26_annealed_copper_sheet",["c_antenna|exp26_iron_hook_blank","c_antenna|exp26_threaded_iron_rod","c_antenna|exp26_copper_tube_blank","c_antenna|c_tile"]),
]
PLAN += [("ev_automated_gps_receiver","c_antenna|exp26_annealed_copper_sheet",["c_antenna|exp26_wrought_iron_stock","c_antenna|exp26_copper_foil_sheet","c_antenna|exp26_drawn_copper_rod","c_antenna|exp26_copper_wire_coil"])]
PLAN += [
("ev_industrial_gas_turbine","steam|exp26_copper_wire_coil",["steam|exp26_wrought_iron_stock","steam|exp26_drawn_copper_rod","steam|exp26_copper_foil_sheet","steam|c_tile","steam|c_screw"]),
("ev_automated_gps_receiver","c_antenna|exp26_annealed_copper_sheet",["c_antenna|c_tile","c_antenna|c_saw","c_antenna|c_screw","c_antenna|c_alloy"]),
]
PLAN += [
("ev_automated_gps_receiver","c_antenna|exp26_annealed_copper_sheet",["c_antenna|exp26_wire_loop_antenna","c_antenna|exp26_tuned_loop_antenna"]),
("ev_industrial_gas_turbine","steam|exp26_copper_wire_coil",["exp26_copper_wire_coil|exp26_threaded_iron_rod","exp26_copper_wire_coil|exp26_iron_hook_blank","exp26_copper_wire_coil|c_saw"]),
]
PLAN += [("ev_industrial_gas_turbine","steam|exp26_copper_wire_coil",["steam|cordage","steam|binding","steam|cutting"])]
