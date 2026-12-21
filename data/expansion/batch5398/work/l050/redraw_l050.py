# Vẽ lại svg cho 81 item lô 050 "không đạt". Chỉ ghi trường "svg"; "rec" giữ nguyên.
# Mỗi khái niệm có hình riêng (z0 = vật chính, z4 = chi tiết, z8 = nét phụ).
# Tiền tố id (codex/guild/academic/public) thêm một huy hiệu nhỏ ở góc trên-phải để phân biệt.
import json, sys, os

C = {
 'supply_chain_twin': (
  '<rect x="10" y="46" width="26" height="26"/><rect x="64" y="46" width="26" height="26"/><rect x="38" y="18" width="24" height="20"/>',
  '<path d="M23 46 V72 M10 59 H36 M77 46 V72 M64 59 H90"/><path d="M38 59 H46 M54 59 H62 M50 38 V46"/>',
  '<path d="M12 84 H88"/><path d="M40 28 H56"/>'),
 'creative_commons_vault': (
  '<circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="26"/>',
  '<path d="M46 43 A8 8 0 1 0 46 57"/><path d="M62 43 A8 8 0 1 0 62 57"/><circle cx="50" cy="18" r="2"/><circle cx="50" cy="82" r="2"/><circle cx="18" cy="50" r="2"/><circle cx="82" cy="50" r="2"/>',
  '<path d="M18 92 H82"/>'),
 'digital_twin_city': (
  '<path d="M12 60 V36 H26 V60"/><path d="M26 60 V20 H44 V60"/><path d="M44 60 V42 H58 V60"/><path d="M58 60 V28 H76 V60"/><path d="M76 60 V46 H88 V60"/><path d="M10 60 H90"/>',
  '<path d="M30 28 H38 M30 36 H38 M30 44 H38 M48 50 H54 M63 36 H71 M63 44 H71"/>',
  '<path d="M12 68 V80 M26 68 V76 M44 68 V80 M58 68 V84 M76 68 V76 M10 92 H90"/>'),
 'neuro_cinema': (
  '<rect x="14" y="22" width="72" height="56" rx="4"/>',
  '<path d="M38 40 Q30 40 32 50 Q28 56 36 62 Q46 66 50 58 Q54 66 64 62 Q72 56 68 50 Q70 40 62 40 Q56 34 50 40 Q44 34 38 40 Z"/><path d="M50 40 V58"/><path d="M20 26 V32 M30 26 V32 M70 26 V32 M80 26 V32 M20 68 V74 M30 68 V74 M70 68 V74 M80 68 V74"/>',
  '<path d="M14 88 H86"/><path d="M40 52 Q36 50 34 54 M60 52 Q64 50 66 54"/>'),
 'living_history_sim': (
  '<path d="M34 18 H66 M34 82 H66"/><path d="M36 18 L64 18 L52 50 L64 82 L36 82 L48 50 Z"/>',
  '<path d="M42 28 H58 L50 42 Z"/><path d="M40 74 H60 L50 60 Z"/>',
  '<path d="M14 30 V82 M86 30 V82"/><path d="M22 36 H26 M22 50 H26 M22 64 H26 M74 36 H78 M74 50 H78 M74 64 H78"/>'),
 'deep_time_monument': (
  '<path d="M38 86 V24 L50 12 L62 24 V86 Z"/><path d="M28 86 H72"/>',
  '<path d="M44 40 H56 M44 52 H56 M44 64 H56 M44 76 H56"/><circle cx="50" cy="32" r="3"/>',
  '<circle cx="50" cy="50" r="44"/><ellipse cx="50" cy="86" rx="30" ry="6"/>'),
 'civic_charter': (
  '<path d="M18 16 H78 V24 H18 Z"/><path d="M18 76 H78 V84 H18 Z"/><rect x="24" y="24" width="48" height="52"/>',
  '<path d="M32 36 H64 M32 44 H64 M32 52 H56"/><circle cx="60" cy="66" r="7"/><path d="M56 72 L54 84 M64 72 L66 84"/>',
  '<path d="M32 60 H44"/><path d="M14 92 H86"/>'),
 'trade_treaty': (
  '<rect x="18" y="18" width="60" height="52" rx="2"/>',
  '<path d="M28 36 H64 M58 30 L64 36 L58 42"/><path d="M70 52 H34 M40 46 L34 52 L40 58"/><circle cx="50" cy="80" r="8"/><path d="M46 88 L44 96 M54 88 L56 96"/>',
  '<path d="M26 24 H50 M26 28 H42"/><path d="M30 62 H40 M30 66 H44"/>'),
 'patent_ledger': (
  '<path d="M50 12 C36 12 30 24 30 34 C30 44 40 48 40 56 H60 C60 48 70 44 70 34 C70 24 64 12 50 12 Z"/>',
  '<rect x="24" y="64" width="52" height="24"/><path d="M30 72 H70 M30 80 H70"/><path d="M42 56 V64 M58 56 V64"/>',
  '<path d="M14 26 L20 32 M8 46 H16 M92 46 H84 M88 60 L82 58"/><path d="M24 90 H76"/><path d="M28 84 H72"/>'),
 'museum_wing': (
  '<path d="M14 40 L50 16 L86 40 Z"/><path d="M14 40 H86"/><path d="M10 80 H90 M14 86 H86"/>',
  '<path d="M22 46 V76 M38 46 V76 M52 46 V76 M68 46 V76"/><circle cx="50" cy="30" r="4"/><path d="M18 46 H72"/>',
  '<path d="M76 56 H90 V76 H76 Z"/><path d="M8 40 H14"/>'),
 'documentary_reel': (
  '<rect x="12" y="40" width="50" height="36" rx="3"/><path d="M62 50 L86 38 V78 L62 66 Z"/>',
  '<circle cx="34" cy="28" r="10"/><path d="M34 18 V38 M24 28 H44"/><path d="M20 84 H54"/><path d="M18 40 V32 M30 40 V32"/>',
  '<path d="M10 92 H90"/><path d="M18 60 H40 M18 66 H40"/>'),
 'radio_drama': (
  '<rect x="14" y="30" width="72" height="50" rx="4"/><path d="M30 30 L62 10"/>',
  '<circle cx="34" cy="58" r="12"/><circle cx="34" cy="58" r="4"/><rect x="54" y="42" width="26" height="8"/><path d="M58 66 H80 M58 72 H80"/>',
  '<path d="M22 80 V86 M78 80 V86"/><path d="M14 92 H86"/>'),
 'podcast_studio': (
  '<rect x="38" y="14" width="24" height="42" rx="12"/><path d="M28 46 Q28 70 50 70 Q72 70 72 46"/><path d="M50 70 V84 M36 86 H64"/>',
  '<path d="M38 26 H62 M38 34 H62 M38 42 H62"/><path d="M14 40 Q10 50 14 60 M86 40 Q90 50 86 60"/>',
  '<path d="M6 32 Q2 50 6 68 M94 32 Q98 50 94 68"/>'),
 'virtual_gallery': (
  '<rect x="10" y="34" width="80" height="36" rx="10"/>',
  '<circle cx="34" cy="52" r="10"/><circle cx="66" cy="52" r="10"/><path d="M44 52 H56"/><path d="M20 34 Q50 16 80 34"/>',
  '<path d="M10 44 Q2 40 4 56 M90 44 Q98 40 96 56"/><path d="M14 88 H86"/>'),
 'augmented_classroom': (
  '<rect x="28" y="30" width="44" height="30"/><path d="M38 60 L32 84 M62 60 L68 84"/>',
  '<path d="M14 22 V14 H22 M22 86 H14 V78 M86 78 V86 H78"/><circle cx="50" cy="45" r="9"/><path d="M41 45 H59 M50 36 V54"/>',
  '<path d="M18 92 H82"/><path d="M34 14 H66"/>'),
 'holodeck_scene': (
  '<rect x="16" y="36" width="36" height="36"/><path d="M16 36 L28 24 H64 V60 L52 72"/><path d="M52 36 L64 24 M52 72 V36"/>',
  '<ellipse cx="50" cy="88" rx="30" ry="6"/><path d="M26 82 L30 76 M70 82 L66 76"/>',
  '<path d="M44 94 H56"/><path d="M8 20 H12 M8 30 H12"/>'),
 'translation_matrix': (
  '<rect x="12" y="44" width="42" height="42"/><path d="M26 44 V86 M40 44 V86 M12 58 H54 M12 72 H54"/>',
  '<path d="M56 32 H86 V50 H70 L62 56 V50 H56 Z"/><path d="M60 60 H90 V78 H84 V86 L76 78 H60 Z"/>',
  '<path d="M10 92 H54"/><path d="M62 94 H92"/>'),
 'ethnography_archive': (
  '<rect x="22" y="36" width="56" height="50" rx="2"/><path d="M22 52 H78 M22 68 H78"/>',
  '<circle cx="50" cy="22" r="6"/><path d="M38 32 Q50 24 62 32"/><path d="M44 44 H56 M44 60 H56 M44 76 H56"/>',
  '<path d="M14 90 H86"/><path d="M30 26 H34"/>'),
 'mythology_compendium': (
  '<rect x="18" y="68" width="64" height="16"/><rect x="24" y="52" width="56" height="16"/><rect x="16" y="36" width="60" height="16"/>',
  '<path d="M50 38 L52 43 L57 43 L53 46 L55 51 L50 48 L45 51 L47 46 L43 43 L48 43 Z"/><path d="M30 68 V84 M30 52 V68"/>',
  '<path d="M14 92 H86"/><path d="M22 20 L26 24 M50 14 V22"/>'),
 'philosophy_treatise': (
  '<path d="M30 30 Q30 18 50 18 Q70 18 70 30 V66 Q70 84 50 84 Q30 84 30 66 Z"/><path d="M32 26 L30 12 L42 20 M68 26 L68 12 L58 20"/>',
  '<circle cx="42" cy="40" r="7"/><circle cx="58" cy="40" r="7"/><circle cx="42" cy="40" r="2"/><circle cx="58" cy="40" r="2"/><path d="M47 50 L50 56 L53 50"/><path d="M30 58 Q38 66 40 80 M70 58 Q62 66 60 80"/>',
  '<path d="M42 84 V92 M58 84 V92"/><path d="M20 94 H80"/>'),
 'logic_manual': (
  '<path d="M22 28 H50 A20 20 0 0 1 50 68 H22 Z"/><path d="M8 38 H22 M8 58 H22 M70 48 H92"/>',
  '<rect x="20" y="76" width="60" height="12"/><path d="M50 76 V88"/>',
  '<path d="M18 94 H82"/><path d="M34 40 H40"/>'),
 'mathematics_codex': (
  '<path d="M18 82 V26 L70 82 Z"/><path d="M18 82 H70"/>',
  '<path d="M46 14 L62 60 M70 14 L62 60"/><circle cx="62" cy="62" r="2"/><path d="M26 70 H30 M26 60 H30"/>',
  '<path d="M12 90 H88"/><path d="M26 40 L34 46"/>'),
 'astronomical_almanac': (
  '<path d="M24 58 L64 38 L72 52 L32 72 Z"/><path d="M48 64 L36 88 M48 64 L60 88 M48 64 V90"/>',
  '<path d="M66 40 L76 32"/><circle cx="26" cy="64" r="6"/><path d="M30 64 L36 60"/>',
  '<path d="M22 18 L24 24 L30 24 L25 28 L27 34 L22 30 L17 34 L19 28 L14 24 L20 24 Z"/><circle cx="40" cy="14" r="1.5"/><circle cx="60" cy="22" r="1.5"/>'),
 'botanical_herbarium': (
  '<path d="M50 90 V30"/><path d="M50 70 Q34 68 30 52 Q44 54 50 70"/><path d="M50 56 Q66 54 70 38 Q56 40 50 56"/>',
  '<circle cx="50" cy="22" r="6"/><path d="M50 16 V8 M44 22 H36 M56 22 H64 M50 28 V36"/><path d="M42 62 L36 58 M58 46 L64 42"/>',
  '<rect x="14" y="14" width="54" height="76"/><path d="M24 94 H76"/>'),
 'geological_survey': (
  '<path d="M10 72 L34 36 L48 56 L62 28 L90 72 Z"/><path d="M10 84 H90"/>',
  '<path d="M34 36 V22 L44 26 L34 30"/><path d="M20 62 H40 M52 64 H80 M18 76 H34"/>',
  '<path d="M10 90 H90"/><circle cx="72" cy="56" r="3"/>'),
 'climate_record': (
  '<rect x="40" y="14" width="12" height="50" rx="6"/><circle cx="46" cy="76" r="9"/>',
  '<path d="M46 40 V70"/><path d="M56 24 H60 M56 36 H60 M56 48 H60"/><path d="M60 58 Q64 50 72 52 Q76 42 86 46 Q92 54 86 60 H60 Z"/>',
  '<path d="M66 68 L64 74 M76 68 L74 74 M86 68 L84 74"/><path d="M14 92 H86"/>'),
 'economic_model': (
  '<path d="M14 14 V86 H88"/><rect x="24" y="56" width="10" height="30"/><rect x="40" y="46" width="10" height="40"/><rect x="56" y="40" width="10" height="46"/><rect x="72" y="30" width="10" height="56"/>',
  '<path d="M28 46 L44 36 L60 30 L76 34"/><path d="M70 32 L76 34 L74 40"/>',
  '<path d="M14 30 H88 M14 58 H88"/>'),
 'civic_voting_system': (
  '<path d="M18 50 H82 V86 H18 Z"/><path d="M34 50 H66"/>',
  '<rect x="40" y="20" width="20" height="28"/><path d="M46 34 L50 38 L56 28"/>',
  '<path d="M18 66 H82"/><path d="M30 72 H70"/><path d="M24 58 H30 M70 58 H76"/><path d="M44 92 H56"/>'),
 'reputation_token': (
  '<circle cx="50" cy="40" r="26"/><circle cx="50" cy="40" r="18"/>',
  '<path d="M50 28 L54 37 L64 37 L56 43 L59 52 L50 46 L41 52 L44 43 L36 37 L46 37 Z"/><path d="M40 62 L32 90 L42 84 L48 92"/><path d="M60 62 L68 90 L58 84 L52 92"/>',
  '<circle cx="50" cy="40" r="32"/>'),
 'open_source_license': (
  '<rect x="18" y="46" width="44" height="36" rx="4"/><path d="M30 46 V32 Q30 16 42 16 Q54 16 54 30 V36"/>',
  '<circle cx="40" cy="60" r="4"/><path d="M40 64 V72"/><path d="M76 40 L68 54 L76 68 M90 40 L98 54 L90 68 M82 38 L78 70"/>',
  '<path d="M10 92 H90"/><path d="M12 42 H18"/>'),
 'sensory_documentary': (
  '<path d="M12 50 Q50 14 88 50 Q50 86 12 50 Z"/>',
  '<circle cx="50" cy="50" r="14"/><circle cx="50" cy="50" r="5"/><path d="M20 26 Q24 22 20 16 M80 26 Q76 22 80 16"/>',
  '<path d="M10 88 H90"/><path d="M30 80 H70"/>'),
 'planetary_charter': (
  '<circle cx="44" cy="50" r="28"/><ellipse cx="44" cy="50" rx="28" ry="9"/>',
  '<path d="M30 40 Q36 34 44 40 Q40 48 32 46 Z"/><path d="M52 60 Q60 56 64 64 Q58 70 52 66 Z"/><path d="M44 22 V78"/>',
  '<circle cx="86" cy="50" r="2"/><circle cx="80" cy="70" r="2"/><path d="M14 92 H86"/>'),
 'inter_species_lexicon': (
  '<path d="M14 20 H56 V50 H34 L22 60 V50 H14 Z"/><path d="M46 46 H86 V76 H78 V86 L66 76 H46 Z"/>',
  '<path d="M24 30 H46 M24 38 H40"/><ellipse cx="66" cy="62" rx="7" ry="5"/><circle cx="56" cy="54" r="2.5"/><circle cx="62" cy="50" r="2.5"/><circle cx="70" cy="50" r="2.5"/><circle cx="76" cy="54" r="2.5"/>',
  '<path d="M14 94 H86"/><path d="M22 60 V66"/>'),
 'library_catalog': (
  '<path d="M12 86 V14 H68 V86 Z"/><path d="M12 40 H68 M12 66 H68"/>',
  '<rect x="18" y="18" width="8" height="22"/><rect x="28" y="20" width="7" height="20"/><rect x="38" y="16" width="9" height="24"/><rect x="20" y="44" width="10" height="22"/><rect x="34" y="48" width="8" height="18"/><rect x="46" y="44" width="12" height="22"/>',
  '<path d="M72 46 L80 44 L82 62 L74 64 Z"/><path d="M12 94 H68"/>'),
 'census_scroll': (
  '<rect x="22" y="24" width="48" height="52"/><path d="M16 18 H76 V26 H16 Z"/><path d="M16 74 H76 V82 H16 Z"/>',
  '<circle cx="34" cy="40" r="5"/><circle cx="48" cy="40" r="5"/><circle cx="62" cy="40" r="5"/><path d="M26 62 Q34 50 42 62 M40 62 Q48 50 56 62 M54 62 Q62 50 70 62"/>',
  '<path d="M30 70 V66 M36 70 V66 M42 70 V66"/>'),
 'cartographic_atlas': (
  '<path d="M10 36 L34 30 L60 36 L84 30 V84 L60 90 L34 84 L10 90 Z"/>',
  '<path d="M34 30 V84 M60 36 V90"/><circle cx="46" cy="58" r="8"/><path d="M46 48 V68 M36 58 H56"/>',
  '<path d="M14 74 Q22 62 26 68 T40 56"/>'),
 'musical_score': (
  '<path d="M8 30 H92"/><path d="M8 42 H92"/><path d="M8 54 H92"/><path d="M8 66 H92"/><path d="M8 78 H92"/>',
  '<ellipse cx="30" cy="66" rx="5" ry="4"/><path d="M35 66 V36"/><ellipse cx="56" cy="54" rx="5" ry="4"/><path d="M61 54 V24"/><path d="M35 36 H61"/>',
  '<path d="M74 40 Q82 50 74 60 Q66 70 78 80"/>'),
 'theater_stage': (
  '<path d="M14 86 V30 H86 V86"/><path d="M8 86 H92"/>',
  '<path d="M14 30 Q30 40 24 58 Q20 72 26 86"/><path d="M86 30 Q70 40 76 58 Q80 72 74 86"/><path d="M34 44 H66"/>',
  '<circle cx="36" cy="82" r="2"/><circle cx="50" cy="82" r="2"/><circle cx="64" cy="82" r="2"/>'),
 'currency_standard': (
  '<path d="M50 22 V84"/><path d="M36 86 H64"/><path d="M18 32 H82"/>',
  '<path d="M18 32 L10 50 M18 32 L26 50 M82 32 L74 50 M82 32 L90 50"/><path d="M10 50 Q18 62 26 50 M74 50 Q82 62 90 50"/><circle cx="50" cy="18" r="4"/>',
  '<circle cx="22" cy="80" r="8"/><circle cx="22" cy="80" r="4"/>'),
 'maritime_law': (
  '<path d="M14 62 H86 L76 80 H24 Z"/><path d="M50 62 V18"/>',
  '<path d="M50 22 L74 56 H50 Z"/><path d="M50 28 L30 56 H50 Z"/><path d="M50 18 L60 22 L50 26"/>',
  '<path d="M8 92 Q18 86 28 92 T48 92 T68 92 T88 92"/>'),
}

BADGE = {
 'codex': '<rect x="74" y="8" width="16" height="18"/><path d="M78 8 V26"/>',
 'guild': '<path d="M76 6 V28"/><path d="M76 6 H90 L86 11 L90 16 H76"/>',
 'academic': '<path d="M80 8 L92 13 L80 18 L68 13 Z"/><path d="M74 16 V22 Q80 25 86 22 V16"/><path d="M92 13 V22"/>',
 'public': '<path d="M74 28 V14 Q74 8 81 8 Q88 8 88 14 V28 M70 28 H92"/>',
}

def build(prefix, concept):
    z0, z4, z8 = C[concept]
    z4 = z4 + BADGE[prefix]
    return ('<g data-z="0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + z0 + '</g>'
            '<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + z4 + '</g>'
            '<g data-z="8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity="0.5">' + z8 + '</g>')

if __name__ == '__main__':
    W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
    rev = open(os.path.join(W, 'review/review_lot_050.md'), encoding='utf-8').read()
    ids = [l.split('|')[1].strip() for l in rev.splitlines() if l.startswith('| ev_') and '| không đạt |' in l]
    path = os.path.join(W, 'out/out_lot_050.json')
    data = json.load(open(path, encoding='utf-8'))
    done = 0
    for iid in ids:
        _, prefix, concept = iid.split('_', 2)
        if concept not in C:
            sys.exit('thiếu khái niệm: ' + iid)
        data['items'][iid]['svg'] = build(prefix, concept)
        done += 1
    json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('đã ghi svg cho', done, 'item; khái niệm:', len(C))
