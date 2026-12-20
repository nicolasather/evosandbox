def W(main, detail, back):
    return ('<g data-z="0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+main+'</g>'
            '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity="0.7">'+detail+'</g>'
            '<g data-z="8" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.5">'+back+'</g>')
D = {}
# --- lot 002
D['ev_carved_leather_sling'] = W(
 '<path d="M8 40 C20 14 80 14 92 40"/><path d="M8 40 C6 56 14 70 30 74"/><path d="M92 40 C94 56 86 70 70 74"/>'
 '<path d="M30 74 C42 90 58 90 70 74"/><path d="M34 60 C44 80 56 80 66 60"/>',
 '<path d="M14 34 L18 40 M24 26 L28 33 M40 20 L42 27 M58 20 L60 27 M74 26 L72 33 M86 34 L82 40"/>'
 '<path d="M38 62 L44 68 M50 66 L50 74 M60 62 L56 68"/><path d="M44 46 H56"/>',
 '<path d="M4 90 H96"/><path d="M8 96 L14 92 M86 96 L92 92"/>')
D['ev_carved_pumice_scraper'] = W(
 '<path d="M20 22 L60 12 L86 28 L88 66 L66 90 L28 86 L12 58 Z"/>'
 '<path d="M12 58 Q30 48 44 60 Q58 72 66 60"/>',
 '<path d="M30 30 L36 38 M48 22 L52 32 M70 36 L64 46 M26 66 L34 72"/>'
 '<path d="M40 40 Q48 36 56 42"/><path d="M28 80 L36 76 M52 84 L60 80"/>',
 '<path d="M4 94 H96"/><path d="M8 4 H92" opacity="0.4"/>')
D['ev_knapped_shell_bead'] = W(
 '<path d="M50 10 L78 24 L90 52 L76 84 L50 92 L24 84 L10 52 L22 24 Z"/>'
 '<path d="M50 10 L50 92"/><path d="M22 24 L76 84"/>',
 '<path d="M36 34 L44 40 M60 30 L56 40 M30 60 L40 56 M66 62 L58 66"/>'
 '<circle cx="50" cy="48" r="6"/>',
 '<path d="M4 96 H96"/><path d="M20 4 L30 8 M78 4 L70 8"/>')
D['ev_woven_leather_sling'] = W(
 '<path d="M8 40 C20 14 80 14 92 40"/><path d="M8 40 L30 74"/><path d="M92 40 L70 74"/>'
 '<path d="M30 74 L70 74"/><path d="M26 64 H74"/><path d="M36 54 H64"/>',
 '<path d="M38 44 L38 74 M50 44 L50 74 M62 44 L62 74"/>'
 '<path d="M30 60 L70 60"/><path d="M34 70 L44 56 M56 70 L66 56"/>',
 '<path d="M4 90 H96"/><path d="M14 96 H86" opacity="0.5"/>')
D['ev_woven_pumice_scraper'] = W(
 '<rect x="26" y="26" width="48" height="48" rx="6"/><path d="M26 42 H74 M26 58 H74"/><path d="M42 26 V74 M58 26 V74"/>',
 '<path d="M30 30 L34 34 M66 30 L62 34"/><path d="M14 40 L26 46 M86 40 L74 46 M14 62 L26 56 M86 62 L74 56"/>'
 '<path d="M50 10 L50 20 M40 12 L46 18 M60 12 L54 18"/>',
 '<path d="M4 94 H96"/><path d="M10 84 H90" opacity="0.4"/>')
# --- lot 004
D['ev_burnished_leather_sling'] = W(
 '<path d="M10 42 C22 16 78 16 90 42"/><path d="M10 42 C8 58 18 72 36 76"/><path d="M90 42 C92 58 82 72 64 76"/>'
 '<path d="M36 76 C46 86 54 86 64 76"/>',
 '<path d="M20 36 Q30 28 40 34"/><path d="M26 48 Q34 42 44 48"/><path d="M60 34 Q70 28 80 36"/><path d="M56 48 Q66 42 74 48"/>'
 '<path d="M40 58 C46 70 54 70 60 58"/>',
 '<path d="M4 94 H96"/><path d="M14 8 Q50 2 86 8" opacity="0.4"/>')
D['ev_composite_leather_sling'] = W(
 '<path d="M8 40 C18 12 82 12 92 40"/><path d="M8 40 C6 60 14 72 30 76"/><path d="M92 40 C94 60 86 72 70 76"/>'
 '<path d="M30 76 C36 84 64 84 70 76"/>',
 '<circle cx="50" cy="60" r="10"/><path d="M40 60 H60"/><path d="M14 50 L24 54 M86 50 L76 54"/>'
 '<path d="M30 40 L30 46 M70 40 L70 46"/>',
 '<path d="M4 94 H96"/><path d="M22 96 V90 M78 96 V90" opacity="0.5"/>')
D['ev_flaked_leather_sling'] = W(
 '<path d="M8 40 C20 14 80 14 92 40"/><path d="M8 40 L26 74 L74 74 L92 40"/><path d="M26 74 Q50 90 74 74"/>',
 '<path d="M30 54 L40 62 L34 68 Z"/><path d="M58 52 L70 58 L62 64 Z"/><path d="M46 44 L52 50 L44 56 Z"/>'
 '<path d="M14 30 L20 36 M84 30 L78 36"/>',
 '<path d="M4 94 H96"/><path d="M12 84 L18 90 M84 84 L78 90" opacity="0.5"/>')
# --- lot 005
D['ev_raw_shell_bead'] = W(
 '<path d="M50 90 C18 90 10 62 16 44 C22 24 40 12 56 16 C72 20 80 36 76 52 C72 68 60 76 50 70 C42 65 44 54 50 52"/>',
 '<path d="M52 16 L58 10 L64 16"/><path d="M26 56 L34 50 M70 60 L66 68"/><path d="M40 30 Q48 34 56 30"/>',
 '<path d="M4 96 H96"/><path d="M50 90 L50 98" opacity="0.4"/>')
# --- lot 011
D['ev_astronomical_bellows'] = W(
 '<path d="M16 30 H84 L80 70 H20 Z"/><path d="M20 38 L80 38 M20 46 L80 46 M20 54 L80 54 M20 62 L80 62"/><path d="M16 30 L10 50 L20 70"/><path d="M84 30 L90 50 L80 70"/>',
 '<circle cx="50" cy="50" r="6"/><path d="M50 30 V20 M50 70 V80"/><path d="M36 14 L40 20 M64 14 L60 20"/>',
 '<path d="M4 90 H96"/><path d="M16 96 H84" opacity="0.5"/>')
D['ev_astronomical_crossbow_trigger'] = W(
 '<path d="M10 34 H90 L86 44 H10 Z"/><path d="M50 44 L50 72 L60 80 L60 88"/><path d="M46 56 L56 56"/><path d="M28 34 L24 22 L76 22 L72 34"/>',
 '<circle cx="66" cy="54" r="8"/><path d="M66 46 V54 M66 54 H74"/><path d="M14 26 L18 30 M82 26 L78 30"/>',
 '<path d="M6 92 H94"/><path d="M10 84 H30" opacity="0.5"/>')
D['ev_astronomical_portcullis'] = W(
 '<path d="M14 84 H86 V40 Q86 14 50 14 Q14 14 14 40 Z"/>'
 '<path d="M26 84 V30 M38 84 V22 M50 84 V16 M62 84 V22 M74 84 V30"/><path d="M14 56 H86 M14 70 H86"/>',
 '<path d="M50 6 L53 12 L60 12 L54 16 L56 22 L50 19 L44 22 L46 16 L40 12 L47 12 Z"/>'
 '<path d="M30 40 L34 44 M70 40 L66 44"/>',
 '<path d="M8 92 H92"/><path d="M24 96 H76" opacity="0.5"/>')
D['ev_astronomical_pulley_block'] = W(
 '<circle cx="30" cy="36" r="14"/><circle cx="70" cy="36" r="14"/><path d="M30 22 V36 M70 22 V36"/>'
 '<path d="M16 36 V70 H84 V36"/><path d="M44 36 H56"/>',
 '<circle cx="30" cy="36" r="5"/><circle cx="70" cy="36" r="5"/><path d="M50 70 V84 M42 84 H58"/>'
 '<circle cx="50" cy="14" r="6"/><path d="M44 8 L56 20"/>',
 '<path d="M4 94 H96"/><path d="M14 4 H24 M76 4 H86" opacity="0.5"/>')
D['ev_astronomical_quadrant'] = W(
 '<path d="M14 84 A70 70 0 0 1 84 14"/><path d="M14 84 L84 84 M14 84 L14 14"/><path d="M14 84 L72 26"/>'
 '<path d="M14 14 L18 84"/>',
 '<path d="M28 74 L30 70 M40 62 L42 58 M52 50 L54 46 M64 38 L66 34"/><path d="M20 66 L28 58 M40 80 L48 70"/>'
 '<circle cx="78" cy="22" r="3"/><circle cx="66" cy="16" r="2"/>',
 '<path d="M4 94 H96"/><path d="M14 6 L10 12 M84 6 L88 12" opacity="0.4"/>')
D['ev_astronomical_sextant'] = W(
 '<path d="M30 80 A56 56 0 0 1 86 24"/><path d="M30 80 L86 24"/><path d="M30 80 L62 48 L86 24"/>'
 '<path d="M10 62 L40 58"/><path d="M20 58 L24 66 M34 54 L36 62"/>',
 '<circle cx="30" cy="80" r="8"/><path d="M62 48 L70 38 L78 46 L70 56 Z"/><path d="M74 40 L84 30"/>'
 '<path d="M40 70 L48 62"/><circle cx="82" cy="18" r="3"/>',
 '<path d="M4 94 H96"/><path d="M42 98 H68" opacity="0.5"/>')
D['ev_precision_archimedes_screw'] = W(
 '<rect x="36" y="10" width="28" height="80" rx="4"/>'
 '<path d="M36 22 Q50 34 64 22 M36 34 Q50 46 64 34 M36 46 Q50 58 64 46 M36 58 Q50 70 64 58 M36 70 Q50 82 64 70"/>',
 '<path d="M50 14 V86"/><path d="M42 24 H58 M42 40 H58 M42 56 H58 M42 72 H58"/>'
 '<path d="M30 14 L36 20 M70 14 L64 20 M30 86 L36 80 M70 86 L64 80"/>',
 '<path d="M14 94 H86"/><path d="M20 6 H80" opacity="0.4"/>')
D['ev_precision_portcullis'] = W(
 '<path d="M16 86 H84 V34 Q84 14 50 14 Q16 14 16 34 Z"/>'
 '<path d="M28 86 V32 M40 86 V20 M52 86 V20 M64 86 V32 M76 86 V40"/><path d="M16 60 H84"/>',
 '<path d="M22 68 L26 66 M32 74 L36 72 M44 68 L48 66 M56 68 L60 66 M68 74 L72 72"/>'
 '<circle cx="50" cy="42" r="8"/><path d="M50 34 V50 M42 42 H58"/>',
 '<path d="M10 92 H90"/><path d="M20 98 H80" opacity="0.5"/>')
D['ev_precision_sextant'] = W(
 '<path d="M24 82 A60 60 0 0 1 84 22"/><path d="M24 82 L84 22"/><path d="M24 82 L60 46 L84 22"/>'
 '<path d="M14 54 L40 58"/>',
 '<circle cx="24" cy="82" r="6"/><circle cx="48" cy="58" r="10" opacity="0.6"/>'
 '<path d="M30 64 L40 52 M70 36 L82 24"/><path d="M14 70 L18 62 M22 74 L26 66"/>',
 '<path d="M4 94 H96"/><path d="M30 98 H70" opacity="0.5"/>')
D['ev_precision_torsion_ballista'] = W(
 '<path d="M10 40 Q50 16 90 40"/><path d="M10 52 Q50 76 90 52"/><path d="M10 40 V52 M90 40 V52"/>'
 '<path d="M50 40 V80 M42 80 H58"/>',
 '<path d="M24 44 Q30 52 24 60 M76 44 Q70 52 76 60"/><path d="M38 36 L62 36"/>'
 '<circle cx="50" cy="24" r="7"/><path d="M50 17 V10"/>',
 '<path d="M4 94 H96"/><path d="M20 88 L30 84 M80 88 L70 84" opacity="0.5"/>')
