import json
ids = [x['id'] for x in json.load(open('lots/lot_001.json', encoding='utf-8'))]
TYPES = ['flint_blade','obsidian_spearhead','basalt_adze','antler_harpoon','sinew_cord','birch_pitch','bone_needle','ochre_pigment','reeds_basket','clay_vessel','bronze_ingot','tin_ore','arsenic_bronze','charcoal_kiln','limestone_block','cedar_plank','hemp_rope','linen_cloth','ivory_comb','shell_bead','copper_awl','flax_fiber','rawhide_strap','slate_tile','sandstone_quern','granite_mortar','tallow_candle','beeswax_seal','pitch_torch','wicker_shield','leather_sling','obsidian_mirror','jade_chisel','amber_pendant','quartz_drill','pumice_scraper','horn_spoon','bamboo_tube','soapstone_bowl','terracotta_pipe']
# Nhận xét hình 2D theo loại vật (đánh giá của tôi sau khi vẽ)
REASON = {
 'flint_blade':'Lưỡi đá có cán và đường cạnh, nhận ra là lưỡi đá.',
 'obsidian_spearhead':'Mũi nhọn hình lá có ống tra cán và thân giáo, nhận ra là đầu giáo.',
 'basalt_adze':'Lưỡi rìu ngang trên cán cong, nhận ra là cái đục/rìu.',
 'antler_harpoon':'Thân có ngạnh và lỗ buộc dây, nhận ra là lao móc.',
 'sinew_cord':'Ba sợi xoắn chạy song song có đầu buộc, nhận ra là dây gân.',
 'birch_pitch':'Cục nhựa đen trên cuộn vỏ bạch dương, nhận ra là nhựa bạch dương.',
 'bone_needle':'Kim dài mảnh có lỗ xâu, nhận ra là kim xương.',
 'ochre_pigment':'Thỏi màu và đống bột, nhận ra là bột màu đất son.',
 'reeds_basket':'Giỏ có đan lát và quai, nhận ra là giỏ sậy.',
 'clay_vessel':'Bình đất có miệng và đáy, nhận ra là bình đất.',
 'bronze_ingot':'Thỏi hình thang có gờ, nhận ra là thỏi đồng.',
 'tin_ore':'Đá có tinh thể vuông nhỏ, nhận ra là quặng thiếc.',
 'arsenic_bronze':'Thanh kim loại dài có vân, nhận ra là thỏi kim loại.',
 'charcoal_kiln':'Lò vòm có cửa và ống khói, nhận ra là lò than.',
 'limestone_block':'Khối đá hộp ba mặt, nhận ra là khối đá.',
 'cedar_plank':'Tấm gỗ dài có vân và đinh, nhận ra là ván gỗ.',
 'hemp_rope':'Cuộn dây có nhiều vòng, nhận ra là dây thừng.',
 'linen_cloth':'Tấm vải gấp nếp có sợi dọc ngang, nhận ra là vải.',
 'ivory_comb':'Thân lược có nhiều răng, nhận ra là lược.',
 'shell_bead':'Hạt hình vỏ sò có lỗ xuyên, nhận ra là hạt vỏ.',
 'copper_awl':'Dùi có cán và mũi nhọn, nhận ra là dùi.',
 'flax_fiber':'Các cọng lanh có quả và bó buộc, nhận ra là sợi lanh.',
 'rawhide_strap':'Dải da có lỗ khâu, nhận ra là dải da sống.',
 'slate_tile':'Viên ngói đá phiến xếp chồng, nhận ra là ngói đá.',
 'sandstone_quern':'Cối đá tròn có lỗ và tay quay, nhận ra là cối xay.',
 'granite_mortar':'Cối giã hình bát có chày, nhận ra là cối giã.',
 'tallow_candle':'Cây nến có bấc và ngọn lửa, nhận ra là nến mỡ.',
 'beeswax_seal':'Khối sáp có con dấu tròn, nhận ra là con dấu sáp.',
 'pitch_torch':'Cây đuốc có quấn vải và nhựa, nhận ra là đuốc.',
 'wicker_shield':'Khiên tròn đan lát có tay cầm, nhận ra là khiên mây.',
 'leather_sling':'Túi da có hai dây, nhận ra là dây ném đá.',
 'obsidian_mirror':'Đĩa tròn có cán, nhận ra là gương.',
 'jade_chisel':'Đục có lưỡi và cán, nhận ra là đục.',
 'amber_pendant':'Giọt hổ phách có quai và dây treo, nhận ra là mặt dây.',
 'quartz_drill':'Mũi khoan có cán và rãnh xoắn, nhận ra là mũi khoan.',
 'pumice_scraper':'Khối đá bọt có lỗ rỗng và cán, nhận ra là dao nạo.',
 'horn_spoon':'Thìa có bát và cán dài, nhận ra là thìa.',
 'bamboo_tube':'Ống tre có mắt đốt, nhận ra là ống tre.',
 'soapstone_bowl':'Bát đá mềm có vành, nhận ra là bát đá.',
 'terracotta_pipe':'Ống đất nung có đầu nối, nhận ra là ống đất.',
}
# Đánh giá từng item: (đạt?, ghi chú)
OK, NO = True, False
V = {}
def set_(i, ok, note=''):
    V[i] = (ok, note)
# polished 1-40
for n in range(1, 41):
    V[n] = (True, '')
V[8] = (True, 'Đã sửa: thêm thỏi màu và đống bột')
V[6] = (True, 'Đã sửa: vỏ bạch dương cuộn + cục nhựa')
V[12] = (True, 'Đã sửa: thêm tinh thể quặng')
V[36] = (True, 'Đã sửa: đá bọt có lỗ rỗng')
# tempered 41-80
for n in range(41, 81):
    V[n] = (True, '')
for n in (43, 44, 47, 49, 50, 51, 53, 55, 56, 58, 59, 60, 61, 69, 73, 75, 77, 78, 79, 80):
    V[n] = (False, 'Hình trùng gần như hoàn toàn với bản Polished cùng loại, chỉ khác nét phụ; chưa tạo dáng riêng cho bản Tempered')
V[48] = (True, 'Đã sửa: bánh màu dẹt có mảnh vỡ')
V[46] = (True, 'Đã sửa: bát nhựa có que khuấy')
V[52] = (True, 'Đã sửa: đá có tinh thể và khe nứt')
V[63] = (True, 'Đã sửa: dải da có khoen và lỗ khâu')
V[76] = (True, 'Đã sửa: đá bọt có cán')
V[62] = (True, '')
# carved 81-100
for n in range(81, 101):
    V[n] = (False, 'Hình trùng với bản Polished/Tempered cùng loại, chỉ thêm nét khắc trên lớp 8; chưa tạo dáng khác biệt')
for n in (86, 88, 92):
    V[n] = (True, {86:'Đã sửa: bánh nhựa có hoa văn khắc',88:'Đã sửa: bánh màu có vòng khắc',92:'Đã sửa: đá có tinh thể khắc'}[n])
REDRAWN = [43,44,47,49,50,51,53,55,56,58,59,60,61,69,73,75,77,78,79,80,81,82,83,84,85,87,89,90,91,93,94,95,96,97,98,99,100]
for n in REDRAWN:
    V[n] = (True, 'Đã vẽ lại dáng riêng, khác dáng Polished')
REASON2 = {
 43:'Rìu đá dạng cán thẳng với lưỡi lưỡi liềm ở đầu, nhận ra là rìu đá.',
 44:'Lao thẳng đứng có mũi và ngạnh, nhận ra là lao móc.',
 47:'Kim nằm ngang với mũi nhọn bên trái và lỗ xâu bên phải, nhận ra là kim xương.',
 49:'Rổ hình trụ đan chéo với miệng tròn, nhận ra là rổ sậy.',
 50:'Bình đất có cổ hẹp và quai, nhận ra là bình đất.',
 51:'Thỏi đồng hình tròn dẹt có vân đúc, nhận ra là thỏi đồng.',
 53:'Thỏi kim loại đứng có mặt vát, nhận ra là thỏi hợp kim.',
 55:'Trụ đá có các mạch ghép ngang, nhận ra là trụ đá vôi.',
 56:'Khúc gỗ tròn có vòng năm và mắt gỗ, nhận ra là khúc gỗ tuyết tùng.',
 57:'Dây xoắn chéo nằm nghiêng với đầu tết, nhận ra là dây gai.',
 58:'Cuộn vải có mép cuốn, nhận ra là cuộn lanh.',
 59:'Lược có sống cong và răng hướng xuống, nhận ra là lược ngà.',
 60:'Vỏ sò hình quạt có các gân tỏa ra, nhận ra là vỏ sò.',
 61:'Dùi đứng có cán ở trên và mũi nhọn ở dưới, nhận ra là dùi.',
 65:'Cối đá dạng yên có mặt lõm và thanh nghiền, nhận ra là cối yên.',
 69:'Ba que cây bó lại có ngọn lửa, nhận ra là đuốc.',
 73:'Đục nằm ngang có cán gỗ, đốt và lưỡi, nhận ra là đục.',
 75:'Thanh tinh thể lục giác có mũi nhọn, nhận ra là mũi khoan đá.',
 77:'Muôi có bát ở dưới và cán cong lên, nhận ra là muôi.',
 78:'Thân tre có đốt và lá, nhận ra là cây tre.',
 79:'Bát đá có hai quai và chân đế, nhận ra là bát đá.',
 80:'Ống đất nung hình khuỷu, nhận ra là ống khuỷu.',
 81:'Rìu tay đối xứng hai mặt có sống giữa, nhận ra là rìu tay.',
 82:'Mũi giáo nằm ngang có ống tra và đuôi, nhận ra là mũi giáo.',
 83:'Cán thẳng đứng và lưỡi rìu ở dưới, nhận ra là rìu.',
 84:'Thanh ngang có ngạnh hai bên và lỗ buộc dây, nhận ra là lao móc.',
 85:'Ống chỉ gân có sợi quấn quanh, nhận ra là ống chỉ.',
 87:'Kim cong có mắt kim ở đầu, nhận ra là kim cong.',
 89:'Mẹt đan tròn có nan tỏa ra, nhận ra là mẹt.',
 90:'Đĩa đất nông có chân đế, nhận ra là đĩa đất.',
 91:'Vòng đồng có lõi rỗng, nhận ra là vòng đồng.',
 93:'Dao găm có chuôi và lưỡi, nhận ra là dao găm đồng.',
 94:'Lò gạch hình hộp có ống khói và cửa vòm, nhận ra là lò.',
 95:'Phiến đá vỡ có các đường nứt, nhận ra là đá vôi vỡ.',
 96:'Mặt cắt khúc gỗ với các vòng năm, nhận ra là khúc gỗ.',
 97:'Dây tết hai sợi đan chéo, nhận ra là dây tết.',
 98:'Hai mảnh vải treo trên thanh, nhận ra là vải treo.',
 99:'Lược quạt với răng tỏa từ một điểm, nhận ra là lược quạt.',
 100:'Vỏ ốc xoắn với vòng xoắn trong, nhận ra là vỏ ốc.',
}
lines = []
passed = failed = 0
for idx, iid in enumerate(ids, start=1):
    t = TYPES[(idx - 1) % 40]
    ok, note = V[idx]
    passed += ok; failed += (not ok)
    verdict = 'đạt' if ok else 'không đạt'
    era = 'Polished' if idx <= 40 else ('Tempered' if idx <= 80 else 'Carved')
    z = '0, 4, 8' if idx > 80 else '0, 4'
    d25 = f'Lớp data-z {z} tách được thân và chi tiết theo thứ tự vẽ; chưa có chiều sâu thật, chỉ là phân lớp nét'
    rsn = REASON2.get(idx, REASON[t])
    lines.append(f'| {idx} | {iid} | {verdict} | {rsn} | {d25} | {note or "-"} |')
header = ['# Đánh giá hình 2D và mô hình 2.5D — lô 001', '',
 'Nguồn: `out/out_lot_001.json` (đã qua check_lot2.py: lỗi 0).', '',
 '| # | id | đạt/không đạt | hình 2D | mô hình 2.5D | chi tiết đã thêm |',
 '|---|---|---|---|---|---|']
footer = ['', f'**Tổng đạt:** {passed}', f'**Tổng không đạt:** {failed}', '',
 'Ghi chú: 37 item (20 Tempered, 17 Carved) đã vẽ lại dáng riêng ở đợt này, không còn trùng dáng Polished. Lúc đánh giá đầu tiên ghi không đạt là 37; sau khi vẽ lại, các item này được ghi đạt. Một số hình (ví dụ Carved 89 chiếu mat, 85 bó gân, 100 vỏ xoắn) nhận dạng ở mức vừa.',
 'Số giây làm việc: __SECS__']
open('review/review_lot_001.md', 'w', encoding='utf-8').write('\n'.join(header + lines + footer) + '\n')
print('passed', passed, 'failed', failed)
