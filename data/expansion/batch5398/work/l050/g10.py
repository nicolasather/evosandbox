# Nhóm 10 (academic 92–98, public 99–100) — công thức viết tay + hình viết tay
BASE = '<g data-z="0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20 L46 26 L46 88 L12 82 Z"/><path d="M54 26 L88 20 L88 82 L54 88 Z"/><path d="M46 26 Q50 24 54 26 L54 88 Q50 90 46 88 Z"/><path d="M8 84 L12 82 M88 82 L92 84"/></g>'
DET = '<g data-z="8" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.5"><path d="M18 14 L42 14"/><path d="M58 14 L82 14"/><path d="M18 92 L40 92"/><path d="M60 92 L82 92"/><circle cx="50" cy="60" r="2"/></g>'

ITEMS = [
 ("ev_academic_digital_twin_city",
  [["anc27_street_grid_survey","exp26_ruled_manuscript_page"],["exp26_folded_paper_quire","measurement"],["number_system","exp26_clay_bowl"],["exp26_writing_quill","anc27_knotted_surveying_rope"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 74 L82 74"/><rect x="24" y="44" width="12" height="30"/><rect x="42" y="30" width="14" height="44"/><rect x="62" y="50" width="12" height="24"/><path d="M30 36 L36 36 M46 40 L52 40"/><path d="M50 22 L50 30"/></g>'),
 ("ev_academic_sensory_documentary",
  [["anc27_egyptian_arched_harp","art"],["anc27_lyre_sound_box","epic_of_gilgamesh"],["linear_b_tablet","flute"],["anc27_ancient_harp_frame","cylinder_seal"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="26" y="34" width="34" height="26" rx="3"/><path d="M60 40 L74 32 L74 66 L60 58"/><circle cx="43" cy="47" r="6"/><path d="M28 70 Q50 62 72 70"/><path d="M34 26 L44 26"/></g>'),
 ("ev_academic_neuro_cinema",
  [["communication","exp26_clay_lamp"],["anc27_dong_son_bronze_drum","ritual"],["anc27_egyptian_hieroglyphic_inscription","teaching"],["language","exp26_clay_bowl"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="50" r="20"/><path d="M40 42 Q46 36 50 44 Q54 36 60 42"/><path d="M38 58 Q46 64 50 56 Q54 64 62 58"/><path d="M50 30 L50 24 M50 70 L50 76"/><circle cx="50" cy="50" r="4"/></g>'),
 ("ev_academic_living_history_sim",
  [["exp26_scriptable_command_shell","exp26_writing_quill"],["exp26_simple_data_file","exp26_hand_cut_paper_sheet"],["exp26_relational_data_table","exp26_clay_lamp"],["exp26_transactional_data_store","anc27_ancestor_memorial_stele"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M40 22 L60 22 L56 40 L44 40 Z"/><path d="M42 40 L58 40 L58 60 L42 60 Z"/><path d="M40 60 L60 60 L56 78 L44 78 Z"/><path d="M30 30 L40 30 M60 30 L70 30"/><path d="M30 70 L40 70 M60 70 L70 70"/></g>'),
 ("ev_academic_planetary_charter",
  [["calendar","anc27_boundary_inscription_marker"],["anc27_bronze_mirror_disc","writing"],["anc27_brahmi_rock_inscription","census"],["anc27_sealed_cargo_hold","cylinder_seal"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="50" r="24"/><ellipse cx="50" cy="50" rx="24" ry="8"/><path d="M26 50 Q50 34 74 50"/><path d="M40 36 Q50 42 60 36"/><path d="M50 26 L50 74"/></g>'),
 ("ev_academic_inter_species_lexicon",
  [["language","roman_numerals"],["communication","anc27_bronze_cash_coin"],["teaching","papyrus"],["cultural_transmission","theatre_masks"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M26 34 L68 34 L68 58 L42 58 L34 66 L34 58 L26 58 Z"/><path d="M34 44 L58 44"/><path d="M60 68 Q66 64 70 68 Q74 72 68 78 Q62 82 56 78"/><path d="M54 58 L60 60"/></g>'),
 ("ev_academic_deep_time_monument",
  [["bone","exp26_clay_bowl"],["stone_tool","exp26_dressed_building_stone"],["clay_core","cylinder_seal"],["cuneiform_tablet","stone_tool"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M42 24 L58 24 L62 80 L38 80 Z"/><path d="M36 80 L64 80 L64 88 L36 88 Z"/><path d="M46 36 L54 36 M45 46 L55 46 M44 58 L56 58 M43 68 L57 68"/><path d="M50 16 L50 24"/></g>'),
 ("ev_public_library_catalog",
  [["exp26_library_binding_book","exp26_printed_library_catalogue"],["exp26_bound_manuscript_volume","exp26_book_cover_board"],["exp26_case_bound_book","exp26_handwritten_index_slip"],["exp26_writing_quill","exp26_bound_manuscript_volume"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="30" y="30" width="40" height="8"/><rect x="30" y="44" width="40" height="8"/><rect x="30" y="58" width="40" height="8"/><path d="M36 30 L36 66 M64 30 L64 66"/><path d="M40 76 L60 76"/></g>'),
 ("ev_public_civic_charter",
  [["anc27_bronze_mirror_disc","trade"],["papyrus","anc27_zapotec_inscribed_monument"],["anc27_street_grid_survey","census"],["anc27_boundary_inscription_marker","measurement"]],
  '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M30 26 L70 26 L70 74 L30 74 Z"/><path d="M50 26 L50 74"/><path d="M36 36 L46 36 M36 46 L46 46 M36 56 L46 56"/><path d="M56 62 L66 52"/><path d="M50 16 L40 26 M50 16 L60 26"/></g>'),
]
