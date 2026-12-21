# Nhóm 6: item 51-60 (Self-Healing 51-59, Multi-Agent 60, viết tay)
D = {}
SHF = '<g data-z="0"><path d="M50 12 A38 38 0 1 1 49.9 12"/><path d="M50 12 L44 6 M50 12 L56 7"/><path d="M14 50 H18 M82 50 H86" opacity="0.5" stroke-width="1.2"/></g>'
MAF = '<g data-z="0"><circle cx="24" cy="26" r="7"/><circle cx="76" cy="26" r="7"/><circle cx="50" cy="80" r="7"/><path d="M30 28 L44 74 M70 28 L56 74 M31 26 H69"/><path d="M14 50 H18 M82 50 H86" opacity="0.5" stroke-width="1.2"/></g>'
D["ev_self_healing_firewall_core"] = {
 "rec": [["firewall","exp26_shielded_network_connector"],["public_key_cryptography","exp26_managed_network_switch"],["cryptography","c_router"],["rsa_encryption","exp26_ethernet_switch"]],
 "svg": SHF + """<g data-z="4"><path d="M34 36 H66 M34 46 H66 M34 56 H66 M34 66 H66"/><path d="M42 36 V46 M58 36 V46 M50 46 V56 M42 56 V66 M58 56 V66"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M30 30 H70" opacity="0.4" stroke-width="1"/><path d="M28 84 H72" opacity="0.4" stroke-width="1"/><path d="M22 46 H28 M72 46 H78 M22 56 H28 M72 56 H78" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_biometric_vault"] = {
 "rec": [["c_camera","c_encryption"],["optical_character_recognition","c_algorithm"],["c_sensor","c_encryption"],["speech_recognition","cryptography"]],
 "svg": SHF + """<g data-z="4"><circle cx="50" cy="50" r="16"/><path d="M44 50 A6 6 0 0 1 56 50 M40 50 A10 10 0 0 1 60 50 M38 56 A12 12 0 0 1 62 56" opacity="0.8"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M50 34 V38 M50 62 V66 M26 60 H30" opacity="0.4" stroke-width="1"/><path d="M70 60 H74" opacity="0.4" stroke-width="1"/><path d="M34 50 H38 M62 50 H66" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_smart_contract"] = {
 "rec": [["digital_signature","distributed_computing"],["cryptography","c_algorithm"],["public_key_cryptography","software"],["c_encryption","database"]],
 "svg": SHF + """<g data-z="4"><path d="M34 30 H62 V70 H34 Z"/><path d="M40 40 H56 M40 48 H56 M40 56 H50" opacity="0.8"/><circle cx="56" cy="62" r="4"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M66 36 H72 M66 44 H72" opacity="0.4" stroke-width="1"/><path d="M22 54 V60 M78 54 V60" opacity="0.4" stroke-width="1"/><path d="M30 84 H70" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_digital_passport"] = {
 "rec": [["digital_signature","exp26_photodiode_junction"],["elliptic_curve_cryptography","c_hologram"],["exp26_imaging_sensor_pixel","c_optical_scanner_head"],["public_key_cryptography","exp26_electronic_camera_shutter"]],
 "svg": SHF + """<g data-z="4"><rect x="32" y="28" width="36" height="46" rx="2"/><rect x="38" y="36" width="10" height="12"/><path d="M52 38 H62 M52 44 H62 M38 56 H62 M38 62 H58" opacity="0.8"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M36 80 H64" opacity="0.4" stroke-width="1"/><path d="M26 50 H30" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_semantic_index"] = {
 "rec": [["nosql_database","sql"],["exp26_indexed_data_file","information_theory"],["artificial_intelligence","exp26_relational_data_table"],["data","c_algorithm"]],
 "svg": SHF + """<g data-z="4"><path d="M34 28 H66 V72 H34 Z"/><path d="M34 28 V72"/><path d="M40 38 H58 M40 46 H58 M40 54 H52" opacity="0.8"/><circle cx="62" cy="62" r="5"/><path d="M66 66 L72 72"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M26 30 H32 M26 38 H32" opacity="0.4" stroke-width="1"/><path d="M74 30 H80" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_knowledge_graph"] = {
 "rec": [["neural_network","exp26_relational_data_table"],["category_theory","database"],["nosql_database","attention_mechanism"],["digital_twin","relational_database"]],
 "svg": SHF + """<g data-z="4"><circle cx="38" cy="38" r="4"/><circle cx="62" cy="38" r="4"/><circle cx="50" cy="60" r="4"/><circle cx="70" cy="64" r="3"/><path d="M38 38 L62 38 M38 38 L50 60 M62 38 L50 60 M50 60 L70 64"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M30 50 H34 M66 50 H70" opacity="0.4" stroke-width="1"/><path d="M40 84 H60" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_speech_codec"] = {
 "rec": [["speech_recognition","c_voice_assistant"],["shannon_entropy","c_voice_assistant"],["telegraph","speech_recognition"],["c_robot","speech_recognition"]],
 "svg": SHF + """<g data-z="4"><path d="M30 50 V42 M36 50 V36 M42 50 V56 M48 50 V30 M54 50 V64 M60 50 V40 M66 50 V46 M72 50 V52"/><path d="M26 50 H74" opacity="0.4" stroke-width="1"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><rect x="28" y="66" width="44" height="6" rx="2" opacity="0.4" stroke-width="1"/><path d="M30 30 H40" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_vision_encoder"] = {
 "rec": [["computer_vision","c_camera"],["optical_character_recognition","exp26_imaging_sensor_pixel"],["c_hologram","exp26_photodiode_junction"],["c_optical_scanner_head","photon"]],
 "svg": SHF + """<g data-z="4"><path d="M26 50 Q50 28 74 50 Q50 72 26 50 Z"/><circle cx="50" cy="50" r="9"/><circle cx="50" cy="50" r="3" fill="currentColor" stroke="none"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M30 84 H70" opacity="0.4" stroke-width="1"/><path d="M50 36 V40" opacity="0.4" stroke-width="1"/><path d="M26 64 H32 M68 64 H74" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_self_healing_haptic_driver"] = {
 "rec": [["haptic_interface","c_sensor"],["c_actuator","exp26_electromagnet_core"],["haptic_interface","c_robot"],["electric_motor","c_actuator"]],
 "svg": SHF + """<g data-z="4"><circle cx="50" cy="50" r="8"/><path d="M34 42 A22 22 0 0 0 34 58 M66 42 A22 22 0 0 1 66 58" opacity="0.8"/><path d="M28 36 A30 30 0 0 0 28 64 M72 36 A30 30 0 0 1 72 64" opacity="0.5" stroke-width="1"/></g><g data-z="8"><path d="M26 76 H74" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="24" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M50 40 V36 M50 60 V64" opacity="0.4" stroke-width="1"/><path d="M30 84 H70" opacity="0.4" stroke-width="1"/></g>"""
}
D["ev_multi_agent_neural_kernel"] = {
 "rec": [["artificial_intelligence","software"],["gradient_descent","c_robot"],["c_machine_learning","unix"],["neural_network","distributed_computing"]],
 "svg": MAF + """<g data-z="4"><circle cx="36" cy="40" r="4"/><circle cx="36" cy="60" r="4"/><circle cx="50" cy="32" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="50" cy="68" r="4"/><circle cx="64" cy="42" r="4"/><circle cx="64" cy="58" r="4"/><path d="M40 40 L46 34 M40 40 L46 50 M40 60 L46 50 M40 60 L46 68 M54 32 L60 42 M54 50 L60 42 M54 50 L60 58 M54 68 L60 58" opacity="0.8"/></g><g data-z="8"><path d="M26 92 H74" opacity="0.4" stroke-width="1"/><circle cx="50" cy="50" r="1.5" fill="currentColor" stroke="none"/></g><g data-z="12"><path d="M22 44 H28 M72 44 H78" opacity="0.4" stroke-width="1"/><path d="M50 22 V26" opacity="0.4" stroke-width="1"/></g>"""
}
