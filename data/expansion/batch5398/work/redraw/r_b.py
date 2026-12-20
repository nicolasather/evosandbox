from r_a import W
D = {}
# counterweight variants: hanging block + rope over pulley
CW = '<path d="M50 6 V14"/><circle cx="50" cy="14" r="5"/><path d="M50 19 V34"/>'
def cw(main, detail, back): return W(main+CW, detail, back)
def sp(main, detail, back): return W(main, detail+'<path d="M74 40 L80 44 L70 48 L80 52 L70 56 L80 60 L74 64"/>', back)
D['ev_counterweight_aqueduct_arch'] = cw(
 '<path d="M8 80 V52 A22 22 0 0 1 52 52 V80"/><path d="M52 80 V52 A22 22 0 0 1 96 52 V80"/><path d="M4 80 H100"/>'
 '<path d="M30 60 V80 M74 60 V80"/>',
 '<path d="M14 66 L24 70 M60 66 L70 70"/><path d="M36 38 L38 42 M64 38 L62 42"/>',
 '<path d="M2 92 H98"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_counterweight_camshaft'] = cw(
 '<path d="M8 50 H92"/><ellipse cx="22" cy="50" rx="6" ry="10"/><ellipse cx="50" cy="50" rx="14" ry="6"/><ellipse cx="78" cy="50" rx="6" ry="10"/>'
 '<path d="M20 36 L30 36"/>',
 '<path d="M44 40 L56 44 M40 58 L50 56"/><circle cx="50" cy="50" r="2"/><path d="M14 40 H28"/>',
 '<path d="M6 88 H94"/><path d="M14 92 H86" opacity="0.5"/>')
D['ev_counterweight_canal_lock'] = cw(
 '<path d="M24 80 V30 M76 80 V30"/><path d="M24 30 H76"/><path d="M24 50 H76"/><path d="M24 80 H76"/>'
 '<path d="M10 40 H24 M76 40 H90"/>',
 '<path d="M30 38 L36 44 M44 66 L56 66"/><path d="M14 60 H24 M76 60 H86"/>',
 '<path d="M4 92 H96"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_counterweight_chainmail_ring'] = cw(
 '<circle cx="34" cy="52" r="16"/><circle cx="58" cy="50" r="16"/><circle cx="46" cy="66" r="16"/><circle cx="72" cy="66" r="10"/>',
 '<path d="M34 42 L34 48 M58 40 L58 46 M46 56 L46 62"/><circle cx="34" cy="52" r="4"/><circle cx="58" cy="50" r="4"/>',
 '<path d="M8 92 H92"/><path d="M14 96 H84" opacity="0.5"/>')
D['ev_counterweight_compass_rose'] = cw(
 '<path d="M50 20 L58 50 L50 80 L42 50 Z"/><path d="M20 50 L50 42 L80 50 L50 58 Z"/><circle cx="50" cy="50" r="30"/>',
 '<path d="M50 14 L52 22 L48 22 Z"/><path d="M84 50 L78 52 L78 48 Z"/><circle cx="50" cy="50" r="3"/>',
 '<path d="M4 94 H96"/><path d="M14 6 H86" opacity="0.4"/>')
D['ev_counterweight_crankshaft'] = cw(
 '<path d="M10 40 H90"/><path d="M28 40 V62 Q36 70 44 62 V40"/><path d="M56 40 V62 Q64 70 72 62 V40"/><circle cx="20" cy="40" r="5"/><circle cx="80" cy="40" r="5"/>',
 '<path d="M32 50 L40 50 M60 50 L68 50"/><path d="M20 30 H30 M70 30 H80"/>',
 '<path d="M6 90 H94"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_counterweight_dioptra'] = cw(
 '<path d="M50 10 L20 84 M50 10 L80 84"/><path d="M30 60 H70"/><circle cx="50" cy="10" r="5"/><path d="M26 74 H74"/>',
 '<path d="M46 40 L54 40 M42 52 L58 52"/><path d="M20 84 L14 92 M80 84 L86 92"/>',
 '<path d="M6 94 H94"/><path d="M50 98 V94" opacity="0.5"/>')
D['ev_counterweight_drawbridge'] = cw(
 '<path d="M8 30 L70 22 L70 72 L8 80 Z"/><path d="M8 40 L70 32 M8 54 L70 46 M8 66 L70 58"/><path d="M70 22 L92 16"/><path d="M92 16 V40"/>',
 '<path d="M20 44 L26 44 M40 36 L46 36 M56 52 L62 52"/><path d="M14 74 L14 84 M64 66 L64 84"/>',
 '<path d="M4 92 H96"/><path d="M12 96 H60" opacity="0.5"/>')
D['ev_counterweight_groma'] = cw(
 '<path d="M50 20 V82"/><path d="M20 36 H80"/><path d="M50 30 L20 54 M50 30 L80 54"/><path d="M20 36 L20 56 M80 36 L80 56"/>',
 '<path d="M50 44 L58 40 L58 48 L50 52"/><circle cx="20" cy="60" r="3"/><circle cx="80" cy="60" r="3"/>',
 '<path d="M8 90 H92"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_counterweight_jacquard_loom'] = cw(
 '<path d="M14 84 H86 M14 84 V30 M86 84 V30 M14 30 H86"/><path d="M26 30 V84 M38 30 V84 M50 30 V84 M62 30 V84 M74 30 V84"/>',
 '<path d="M26 56 H74"/><path d="M32 46 L32 66 M68 46 L68 66"/><path d="M50 18 V30"/>',
 '<path d="M6 94 H94"/><path d="M16 98 H84" opacity="0.5"/>')
D['ev_counterweight_plate_cuirass'] = cw(
 '<path d="M28 26 Q50 14 72 26 L78 56 Q76 78 50 86 Q24 78 22 56 Z"/><path d="M30 30 V80 M50 22 V86 M70 30 V80"/>',
 '<path d="M34 44 H66 M34 58 H66"/><path d="M28 36 L34 36 M66 36 L72 36"/>',
 '<path d="M10 92 H90"/><path d="M18 96 H82" opacity="0.5"/>')
D['ev_counterweight_sextant'] = cw(
 '<path d="M20 76 A46 46 0 0 1 86 30"/><path d="M20 76 L86 30"/><path d="M20 76 L56 44 L86 30"/><circle cx="20" cy="76" r="5"/>',
 '<path d="M48 52 L66 40 M30 68 L40 60"/><path d="M60 46 L72 38"/><path d="M14 84 H40" opacity="0.6"/>',
 '<path d="M4 94 H96"/><path d="M30 98 H70" opacity="0.5"/>')
D['ev_counterweight_verge_escapement'] = cw(
 '<circle cx="50" cy="50" r="30"/><path d="M50 20 V80 M20 50 H80"/><path d="M42 26 L58 26 M42 74 L58 74"/>',
 '<path d="M34 46 L28 40 M66 54 L72 60"/><circle cx="50" cy="50" r="6"/>',
 '<path d="M8 92 H92"/><path d="M16 96 H84" opacity="0.5"/>')
D['ev_counterweight_waterwheel'] = cw(
 '<circle cx="50" cy="52" r="32"/><circle cx="50" cy="52" r="6"/><path d="M50 20 V84 M18 52 H82"/><path d="M30 32 L70 72 M70 32 L30 72"/>',
 '<path d="M50 30 L50 74"/><path d="M28 52 L72 52"/>',
 '<path d="M6 94 H94"/><path d="M18 98 H82" opacity="0.5"/>')
D['ev_counterweight_windmill_sails'] = cw(
 '<path d="M50 50 L20 20 M50 50 L80 20 M50 50 L80 80 M50 50 L20 80"/><path d="M14 16 L30 24 L24 40 L8 30 Z"/><path d="M86 16 L70 24 L76 40 L92 30 Z"/>'
 '<path d="M50 50 V96"/>',
 '<circle cx="50" cy="50" r="4"/><path d="M26 58 L34 66 M62 40 L70 34"/>',
 '<path d="M6 96 H94"/><path d="M16 88 H84" opacity="0.5"/>')
# spring-loaded variants (zigzag coil appended)
D['ev_spring_loaded_aqueduct_arch'] = sp(
 '<path d="M8 80 V52 A22 22 0 0 1 52 52 V80"/><path d="M52 80 V52 A22 22 0 0 1 96 52 V80"/><path d="M4 80 H100"/><path d="M30 60 V80 M74 60 V80"/>',
 '<path d="M14 66 L24 70 M60 66 L70 70"/>', '<path d="M2 92 H98"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_spring_loaded_blast_furnace'] = sp(
 '<path d="M36 80 L40 20 H60 L64 80 Z"/><path d="M30 80 H70"/><path d="M42 30 H58"/>',
 '<path d="M40 40 L60 46 M40 52 L60 58"/><path d="M50 14 V20"/>', '<path d="M6 92 H94"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_spring_loaded_camshaft'] = sp(
 '<path d="M8 50 H92"/><ellipse cx="22" cy="50" rx="6" ry="10"/><ellipse cx="50" cy="50" rx="14" ry="6"/><ellipse cx="78" cy="50" rx="6" ry="10"/>',
 '<path d="M44 40 L56 44"/><circle cx="50" cy="50" r="2"/>', '<path d="M6 88 H94"/><path d="M14 92 H86" opacity="0.5"/>')
D['ev_spring_loaded_canal_lock'] = sp(
 '<path d="M24 80 V30 M76 80 V30"/><path d="M24 30 H76"/><path d="M24 50 H76"/><path d="M24 80 H76"/><path d="M10 40 H24 M76 40 H90"/>',
 '<path d="M30 38 L36 44 M44 66 L56 66"/>', '<path d="M4 92 H96"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_spring_loaded_chainmail_ring'] = sp(
 '<circle cx="34" cy="52" r="16"/><circle cx="58" cy="50" r="16"/><circle cx="46" cy="66" r="16"/>',
 '<path d="M34 42 L34 48 M58 40 L58 46"/><circle cx="34" cy="52" r="4"/>', '<path d="M8 92 H92"/><path d="M14 96 H84" opacity="0.5"/>')
D['ev_spring_loaded_compass_rose'] = sp(
 '<path d="M50 20 L58 50 L50 80 L42 50 Z"/><path d="M20 50 L50 42 L80 50 L50 58 Z"/><circle cx="50" cy="50" r="30"/>',
 '<path d="M50 14 L52 22 L48 22 Z"/><circle cx="50" cy="50" r="3"/>', '<path d="M4 94 H96"/><path d="M14 6 H86" opacity="0.4"/>')
D['ev_spring_loaded_crankshaft'] = sp(
 '<path d="M10 40 H90"/><path d="M28 40 V62 Q36 70 44 62 V40"/><path d="M56 40 V62 Q64 70 72 62 V40"/><circle cx="20" cy="40" r="5"/><circle cx="80" cy="40" r="5"/>',
 '<path d="M32 50 L40 50 M60 50 L68 50"/>', '<path d="M6 90 H94"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_spring_loaded_dioptra'] = sp(
 '<path d="M50 10 L20 84 M50 10 L80 84"/><path d="M30 60 H70"/><circle cx="50" cy="10" r="5"/><path d="M26 74 H74"/>',
 '<path d="M46 40 L54 40 M42 52 L58 52"/>', '<path d="M6 94 H94"/><path d="M50 98 V94" opacity="0.5"/>')
D['ev_spring_loaded_drawbridge'] = sp(
 '<path d="M8 30 L70 22 L70 72 L8 80 Z"/><path d="M8 40 L70 32 M8 54 L70 46 M8 66 L70 58"/><path d="M70 22 L92 16"/><path d="M92 16 V40"/>',
 '<path d="M20 44 L26 44 M40 36 L46 36"/>', '<path d="M4 92 H96"/><path d="M12 96 H60" opacity="0.5"/>')
D['ev_spring_loaded_groma'] = sp(
 '<path d="M50 20 V82"/><path d="M20 36 H80"/><path d="M50 30 L20 54 M50 30 L80 54"/><path d="M20 36 L20 56 M80 36 L80 56"/>',
 '<path d="M50 44 L58 40 L58 48 L50 52"/>', '<path d="M8 90 H92"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_spring_loaded_jacquard_loom'] = sp(
 '<path d="M14 84 H86 M14 84 V30 M86 84 V30 M14 30 H86"/><path d="M26 30 V84 M38 30 V84 M50 30 V84 M62 30 V84 M74 30 V84"/>',
 '<path d="M26 56 H74"/>', '<path d="M6 94 H94"/><path d="M16 98 H84" opacity="0.5"/>')
D['ev_spring_loaded_plate_cuirass'] = sp(
 '<path d="M28 26 Q50 14 72 26 L78 56 Q76 78 50 86 Q24 78 22 56 Z"/><path d="M30 30 V80 M50 22 V86 M70 30 V80"/>',
 '<path d="M34 44 H66 M34 58 H66"/>', '<path d="M10 92 H90"/><path d="M18 96 H82" opacity="0.5"/>')
D['ev_spring_loaded_sextant'] = sp(
 '<path d="M20 76 A46 46 0 0 1 86 30"/><path d="M20 76 L86 30"/><path d="M20 76 L56 44 L86 30"/><circle cx="20" cy="76" r="5"/>',
 '<path d="M48 52 L66 40"/>', '<path d="M4 94 H96"/><path d="M30 98 H70" opacity="0.5"/>')
D['ev_spring_loaded_verge_escapement'] = sp(
 '<circle cx="50" cy="50" r="30"/><path d="M50 20 V80 M20 50 H80"/><path d="M42 26 L58 26 M42 74 L58 74"/>',
 '<circle cx="50" cy="50" r="6"/>', '<path d="M8 92 H92"/><path d="M16 96 H84" opacity="0.5"/>')
D['ev_spring_loaded_waterwheel'] = sp(
 '<circle cx="50" cy="52" r="32"/><circle cx="50" cy="52" r="6"/><path d="M50 20 V84 M18 52 H82"/><path d="M30 32 L70 72 M70 32 L30 72"/>',
 '<path d="M50 30 L50 74"/>', '<path d="M6 94 H94"/><path d="M18 98 H82" opacity="0.5"/>')
D['ev_spring_loaded_windmill_sails'] = sp(
 '<path d="M50 50 L20 20 M50 50 L80 20 M50 50 L80 80 M50 50 L20 80"/><path d="M14 16 L30 24 L24 40 L8 30 Z"/><path d="M86 16 L70 24 L76 40 L92 30 Z"/><path d="M50 50 V96"/>',
 '<circle cx="50" cy="50" r="4"/>', '<path d="M6 96 H94"/><path d="M16 88 H84" opacity="0.5"/>')
D['ev_precision_blast_furnace'] = W(
 '<path d="M30 84 L34 18 Q50 10 66 18 L70 84 Z"/><path d="M26 84 H74"/><path d="M40 84 V60 Q50 52 60 60 V84"/>',
 '<path d="M34 34 H66 M34 46 H66"/><path d="M16 60 L30 60 M70 60 L84 60"/><path d="M12 74 L18 70"/>',
 '<path d="M4 94 H96"/><path d="M12 98 H88" opacity="0.5"/>')
