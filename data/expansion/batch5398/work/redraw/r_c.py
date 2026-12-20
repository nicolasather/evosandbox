from r_a import W
D = {}
# --- lot 016 turbochargers: scroll housing + fins; acoustic/thermal effect at z8
D['ev_acoustic_turbocharger'] = W(
 '<path d="M20 50 A30 30 0 1 1 22 40"/><path d="M20 50 A30 30 0 0 0 50 80"/><circle cx="50" cy="50" r="12"/>'
 '<path d="M50 38 L58 44 L50 50 Z M62 50 L56 58 L50 50 Z M50 62 L42 56 L50 50 Z M38 50 L44 42 L50 50 Z"/>'
 '<path d="M80 20 L92 30 L80 40"/>',
 '<path d="M70 62 Q80 56 90 62 M70 72 Q82 64 94 72"/><path d="M50 14 V24"/><circle cx="50" cy="50" r="3"/>'
 '<path d="M8 70 L16 68 M10 80 L18 78"/>',
 '<path d="M14 88 Q50 92 86 88" opacity="0.6"/><path d="M26 98 H74" opacity="0.4"/>')
D['ev_thermal_turbocharger'] = W(
 '<path d="M20 50 A30 30 0 1 1 22 40"/><path d="M20 50 A30 30 0 0 0 50 80"/><circle cx="50" cy="50" r="12"/>'
 '<path d="M50 38 L58 44 L50 50 Z M62 50 L56 58 L50 50 Z M50 62 L42 56 L50 50 Z M38 50 L44 42 L50 50 Z"/>'
 '<path d="M80 20 L92 30 L80 40"/>',
 '<path d="M30 10 Q34 16 30 22 Q26 28 30 34"/><path d="M50 8 Q54 14 50 20 Q46 26 50 32"/><path d="M70 10 Q74 16 70 22"/>'
 '<circle cx="50" cy="50" r="3"/>',
 '<path d="M14 88 H86" opacity="0.6"/><path d="M26 98 H74" opacity="0.4"/>')
# --- lot 017 (optical / modular / wireless families), each family gets its own motif
D['ev_modular_alternator'] = W(
 '<rect x="20" y="24" width="60" height="8"/><rect x="20" y="36" width="60" height="8"/><rect x="20" y="48" width="60" height="8"/><rect x="20" y="60" width="60" height="8"/>'
 '<path d="M50 22 V72"/>',
 '<circle cx="28" cy="28" r="2"/><circle cx="72" cy="28" r="2"/><circle cx="28" cy="64" r="2"/><circle cx="72" cy="64" r="2"/>'
 '<path d="M10 40 H20 M80 52 H90"/>',
 '<path d="M14 84 H86" opacity="0.6"/><path d="M26 94 H74" opacity="0.4"/>')
D['ev_modular_autoclave'] = W(
 '<rect x="26" y="20" width="48" height="16" rx="3"/><rect x="26" y="40" width="48" height="16" rx="3"/><rect x="26" y="60" width="48" height="16" rx="3"/>'
 '<path d="M36 20 V76 M64 20 V76"/>',
 '<path d="M30 28 H70 M30 48 H70 M30 68 H70"/><path d="M50 12 V20 M42 12 H58"/><circle cx="20" cy="50" r="4"/>',
 '<path d="M14 88 H86" opacity="0.6"/><path d="M22 96 H78" opacity="0.4"/>')
D['ev_modular_lathe'] = W(
 '<path d="M10 70 H90 V78 H10 Z"/><rect x="14" y="48" width="14" height="22"/><rect x="40" y="48" width="14" height="22"/><rect x="66" y="48" width="14" height="22"/>'
 '<path d="M28 40 H72"/>',
 '<path d="M21 54 V64 M47 54 V64 M73 54 V64"/><path d="M50 30 V40 M42 30 H58"/><circle cx="86" cy="40" r="4"/>',
 '<path d="M6 90 H94" opacity="0.6"/><path d="M14 96 H86" opacity="0.4"/>')
D['ev_modular_radar_array'] = W(
 '<rect x="18" y="18" width="26" height="26"/><rect x="56" y="18" width="26" height="26"/><rect x="18" y="56" width="26" height="26"/><rect x="56" y="56" width="26" height="26"/>',
 '<path d="M31 27 L31 35 M69 27 L69 35 M31 65 L31 73 M69 65 L69 73"/><path d="M44 31 H56 M44 69 H56"/>',
 '<path d="M10 90 H90" opacity="0.6"/><path d="M50 4 V14" opacity="0.4"/>')
D['ev_modular_sonar_transducer'] = W(
 '<rect x="16" y="40" width="20" height="30"/><rect x="40" y="40" width="20" height="30"/><rect x="64" y="40" width="20" height="30"/>',
 '<path d="M26 40 V28 M50 40 V28 M74 40 V28"/><path d="M20 22 Q26 16 32 22 M44 22 Q50 16 56 22 M68 22 Q74 16 80 22"/>',
 '<path d="M8 86 H92" opacity="0.6"/><path d="M26 96 H74" opacity="0.4"/>')
D['ev_optical_alternator'] = W(
 '<circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="10"/><path d="M50 24 V40 M50 60 V76 M24 50 H40 M60 50 H76"/>',
 '<path d="M50 50 L84 30 M50 50 L84 70"/><path d="M14 22 L30 34 M14 78 L30 66"/><circle cx="50" cy="50" r="3"/>',
 '<path d="M8 90 H92" opacity="0.6"/><path d="M20 98 H80" opacity="0.4"/>')
D['ev_optical_fuel_injector'] = W(
 '<path d="M38 14 H62 V50 L50 82 L38 50 Z"/><path d="M42 26 H58"/><path d="M38 50 H62"/>',
 '<path d="M50 14 V6 M30 30 L14 22 M70 30 L86 22"/><path d="M50 82 L50 96"/><path d="M40 60 L28 86 M60 60 L72 86"/>',
 '<path d="M8 92 H92" opacity="0.6"/>')
D['ev_optical_gas_turbine'] = W(
 '<circle cx="50" cy="50" r="30"/><path d="M50 22 L60 42 L50 50 L40 42 Z"/><path d="M78 50 L62 56 L58 66 L70 62 Z"/><path d="M50 78 L40 58 L50 50 L60 58 Z"/>'
 '<path d="M22 50 L38 50 M62 50 L78 50"/>',
 '<path d="M50 50 L14 34 M50 50 L14 66"/><path d="M20 84 L28 76"/><circle cx="50" cy="50" r="4"/>',
 '<path d="M8 92 H92" opacity="0.6"/><path d="M26 98 H74" opacity="0.4"/>')
D['ev_optical_jet_nozzle'] = W(
 '<path d="M10 40 L40 30 V70 L10 60 Z"/><path d="M40 30 L70 22 V78 L40 70"/><path d="M70 22 L92 34 V66 L70 78"/>',
 '<path d="M24 46 H56 M24 54 H56"/><path d="M14 44 L4 40 M14 56 L4 60"/>',
 '<path d="M6 92 H94" opacity="0.6"/>')
D['ev_optical_lidar_scanner'] = W(
 '<rect x="22" y="60" width="56" height="20" rx="3"/><path d="M50 60 V44"/><path d="M36 44 H64 L56 28 H44 Z"/>',
 '<path d="M50 28 L10 8 M50 28 L88 8 M50 28 L14 30 M50 28 L86 30"/><circle cx="50" cy="28" r="3"/>',
 '<path d="M8 88 H92" opacity="0.6"/>')
D['ev_optical_turbocharger'] = W(
 '<path d="M14 50 A30 30 0 1 1 16 40"/><path d="M14 50 A30 30 0 0 0 44 80"/><circle cx="50" cy="50" r="12"/>'
 '<path d="M50 38 L58 44 L50 50 Z M62 50 L56 58 L50 50 Z M50 62 L42 56 L50 50 Z M38 50 L44 42 L50 50 Z"/>',
 '<path d="M76 38 L86 50 L76 62 Z"/><path d="M84 20 L92 30 M84 80 L92 70"/><path d="M64 50 L74 50"/>',
 '<path d="M10 88 H90" opacity="0.6"/>')
D['ev_wireless_alternator'] = W(
 '<circle cx="50" cy="50" r="22"/><path d="M34 40 L66 40 M34 50 L66 50 M34 60 L66 60"/><path d="M50 28 V72"/>',
 '<path d="M18 30 Q8 50 18 70 M82 30 Q92 50 82 70"/><path d="M24 20 Q14 50 24 80 M76 20 Q86 50 76 80" opacity="0.5"/>',
 '<path d="M8 92 H92" opacity="0.6"/>')
D['ev_wireless_autoclave'] = W(
 '<rect x="28" y="36" width="44" height="50" rx="8"/><path d="M28 56 H72"/><path d="M36 36 V26 H64 V36"/>',
 '<path d="M50 26 V6"/><path d="M42 12 Q50 6 58 12"/><path d="M14 40 Q20 50 14 60 M86 40 Q80 50 86 60"/>',
 '<path d="M14 90 H86" opacity="0.6"/>')
D['ev_wireless_fuel_injector'] = W(
 '<path d="M40 22 H60 V60 L50 82 L40 60 Z"/><path d="M44 34 H56 M44 46 H56"/>',
 '<path d="M30 20 Q24 36 30 52 M70 20 Q76 36 70 52" opacity="0.7"/><path d="M18 14 Q10 36 18 58" opacity="0.5"/><path d="M82 14 Q90 36 82 58" opacity="0.5"/>'
 '<path d="M50 82 L50 96"/>',
 '<path d="M10 92 H90" opacity="0.6"/>')
D['ev_wireless_gas_turbine'] = W(
 '<circle cx="50" cy="50" r="24"/><path d="M50 26 L60 44 L50 50 L40 44 Z"/><path d="M74 50 L58 56 L54 66 L66 62 Z"/><path d="M50 74 L40 56 L50 50 L60 56 Z"/>',
 '<path d="M24 26 Q14 50 24 74 M76 26 Q86 50 76 74" opacity="0.7"/><path d="M14 16 Q4 50 14 84" opacity="0.5"/>',
 '<path d="M10 92 H90" opacity="0.6"/>')
D['ev_wireless_jet_nozzle'] = W(
 '<path d="M10 40 L40 30 V70 L10 60 Z"/><path d="M40 30 L70 22 V78 L40 70"/><path d="M70 22 L92 34 V66 L70 78"/>',
 '<path d="M80 12 Q88 26 80 40 M86 6 Q96 26 86 46" opacity="0.7"/><path d="M24 46 H56"/>',
 '<path d="M6 92 H94" opacity="0.6"/>')
D['ev_wireless_lathe'] = W(
 '<path d="M10 70 H90 V78 H10 Z"/><rect x="14" y="48" width="14" height="22"/><rect x="40" y="48" width="14" height="22"/>'
 '<path d="M28 58 H40"/>',
 '<path d="M80 40 V30 M70 30 Q80 16 90 30 M78 24 H82" opacity="0.8"/><path d="M50 30 V40"/><path d="M76 16 Q84 8 92 16" opacity="0.6"/>',
 '<path d="M6 90 H94" opacity="0.6"/>')
D['ev_wireless_lidar_scanner'] = W(
 '<rect x="22" y="60" width="56" height="20" rx="3"/><path d="M50 60 V44"/><path d="M36 44 H64 L56 28 H44 Z"/>',
 '<path d="M24 22 Q14 14 24 6 M76 22 Q86 14 76 6" opacity="0.7"/><path d="M50 10 Q60 16 50 22" opacity="0.6"/>',
 '<path d="M8 88 H92" opacity="0.6"/>')
D['ev_wireless_radar_array'] = W(
 '<path d="M18 56 Q50 20 82 56 Z"/><path d="M50 56 V80 M36 80 H64"/><path d="M30 50 L70 50"/>',
 '<path d="M34 34 Q50 26 66 34" opacity="0.7"/><path d="M26 26 Q50 14 74 26" opacity="0.5"/>',
 '<path d="M10 88 H90" opacity="0.6"/>')
D['ev_wireless_sonar_transducer'] = W(
 '<path d="M30 30 L70 30 L58 70 L42 70 Z"/><path d="M36 42 H64"/><path d="M42 70 V84 M58 70 V84"/>',
 '<path d="M80 40 Q90 50 80 60" opacity="0.7"/><path d="M86 30 Q100 50 86 70" opacity="0.5"/><path d="M20 40 Q10 50 20 60" opacity="0.7"/>',
 '<path d="M14 92 H86" opacity="0.6"/>')
D['ev_wireless_turbocharger'] = W(
 '<path d="M20 52 A28 28 0 1 1 22 42"/><path d="M20 52 A28 28 0 0 0 48 80"/><circle cx="50" cy="52" r="11"/>'
 '<path d="M50 41 L57 47 L50 52 Z M61 52 L55 59 L50 52 Z M50 63 L43 57 L50 52 Z M39 52 L45 45 L50 52 Z"/>',
 '<path d="M82 22 Q92 34 82 46 M88 14 Q100 34 88 54" opacity="0.7"/><path d="M50 16 V26"/>',
 '<path d="M10 90 H90" opacity="0.6"/>')
# --- lot 018 technology family (wireless / industrial / automated)
D['ev_wireless_thermocouple'] = W(
 '<path d="M30 20 L50 70 L70 20"/><path d="M38 48 H62"/><circle cx="50" cy="74" r="6"/>',
 '<path d="M80 36 Q90 46 80 56" opacity="0.7"/><path d="M18 36 Q8 46 18 56" opacity="0.7"/><path d="M50 10 V18"/>',
 '<path d="M10 92 H90" opacity="0.6"/>')
D['ev_wireless_euv_lithography_lens'] = W(
 '<ellipse cx="50" cy="40" rx="30" ry="12"/><path d="M20 40 V56 Q50 70 80 56 V40"/><path d="M30 48 H70"/>',
 '<path d="M18 22 Q50 10 82 22" opacity="0.7"/><path d="M26 16 Q50 6 74 16" opacity="0.5"/>',
 '<path d="M12 90 H88" opacity="0.6"/>')
D['ev_industrial_piston_valve'] = W(
 '<rect x="30" y="20" width="40" height="60" rx="4"/><rect x="38" y="36" width="24" height="16"/><path d="M50 52 V80"/>',
 '<circle cx="78" cy="40" r="10"/><path d="M78 30 V22 M70 40 H64"/><path d="M14 40 H30 M14 60 H30"/>',
 '<path d="M10 90 H90" opacity="0.6"/>')
D['ev_industrial_turbocharger'] = W(
 '<path d="M20 52 A28 28 0 1 1 22 42"/><path d="M20 52 A28 28 0 0 0 48 80"/><circle cx="50" cy="52" r="11"/>'
 '<path d="M50 41 L57 47 L50 52 Z M61 52 L55 59 L50 52 Z M50 63 L43 57 L50 52 Z M39 52 L45 45 L50 52 Z"/>',
 '<rect x="78" y="34" width="14" height="14"/><path d="M78 41 H72 M92 41 H96"/><path d="M50 16 V24"/>',
 '<path d="M10 90 H90" opacity="0.6"/>')
D['ev_industrial_fiber_optic_cable'] = W(
 '<path d="M10 40 H90 M10 60 H90"/><path d="M10 30 H90 M10 70 H90"/>',
 '<path d="M20 36 L30 44 M40 36 L50 44 M60 36 L70 44 M80 36 L90 44"/><circle cx="8" cy="50" r="4"/><circle cx="92" cy="50" r="4"/>',
 '<path d="M10 84 H90" opacity="0.6"/><path d="M20 92 H80" opacity="0.4"/>')
D['ev_industrial_thermocouple'] = W(
 '<rect x="40" y="10" width="20" height="58" rx="4"/><path d="M50 68 V86"/><circle cx="50" cy="88" r="6"/>',
 '<path d="M30 30 H40 M30 44 H40 M30 58 H40"/><path d="M60 22 V66" opacity="0.6"/>',
 '<path d="M10 94 H90" opacity="0.6"/>')
D['ev_industrial_euv_lithography_lens'] = W(
 '<ellipse cx="50" cy="40" rx="30" ry="12"/><path d="M20 40 V56 Q50 70 80 56 V40"/><path d="M30 48 H70"/>',
 '<rect x="30" y="70" width="40" height="14"/><path d="M40 70 V60 M60 70 V60"/>',
 '<path d="M12 92 H88" opacity="0.6"/>')
D['ev_automated_piston_valve'] = W(
 '<rect x="30" y="20" width="40" height="60" rx="4"/><rect x="38" y="36" width="24" height="16"/><path d="M50 52 V80"/>',
 '<path d="M78 40 L90 30 L84 20 M84 20 L72 28"/><circle cx="90" cy="28" r="3"/><path d="M14 40 H30"/>',
 '<path d="M10 90 H90" opacity="0.6"/>')
D['ev_automated_gas_turbine'] = W(
 '<circle cx="50" cy="50" r="26"/><path d="M50 26 L60 44 L50 50 L40 44 Z"/><path d="M74 50 L58 56 L54 66 L66 62 Z"/><path d="M50 74 L40 56 L50 50 L60 56 Z"/>',
 '<path d="M80 80 L92 62 L84 58"/><circle cx="92" cy="62" r="3"/><path d="M14 20 H26"/>',
 '<path d="M10 92 H90" opacity="0.6"/>')
D['ev_automated_turbocharger'] = W(
 '<path d="M20 52 A28 28 0 1 1 22 42"/><path d="M20 52 A28 28 0 0 0 48 80"/><circle cx="50" cy="52" r="11"/>'
 '<path d="M50 41 L57 47 L50 52 Z M61 52 L55 59 L50 52 Z M50 63 L43 57 L50 52 Z M39 52 L45 45 L50 52 Z"/>',
 '<path d="M80 76 L92 64 L86 56 M86 56 L76 62"/><circle cx="90" cy="60" r="3"/><path d="M50 16 V24"/>',
 '<path d="M10 90 H90" opacity="0.6"/>')
D['ev_automated_fiber_optic_cable'] = W(
 '<circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="18"/><circle cx="50" cy="50" r="6"/>',
 '<path d="M50 20 V8 M80 50 H92 M50 80 V92 M20 50 H8"/><path d="M68 32 L76 24" opacity="0.6"/>',
 '<path d="M8 92 H92" opacity="0.6"/>')
D['ev_automated_thermocouple'] = W(
 '<rect x="40" y="10" width="20" height="58" rx="4"/><path d="M50 68 V86"/><circle cx="50" cy="88" r="6"/>',
 '<path d="M66 28 L84 16 L88 24"/><circle cx="88" cy="24" r="3"/><path d="M30 30 H40 M30 44 H40"/>',
 '<path d="M10 94 H90" opacity="0.6"/>')
D['ev_automated_euv_lithography_lens'] = W(
 '<ellipse cx="50" cy="40" rx="30" ry="12"/><path d="M20 40 V56 Q50 70 80 56 V40"/><path d="M30 48 H70"/>',
 '<path d="M80 72 L90 56 L84 48"/><circle cx="84" cy="48" r="3"/><path d="M14 22 H28"/>',
 '<path d="M12 92 H88" opacity="0.6"/>')
