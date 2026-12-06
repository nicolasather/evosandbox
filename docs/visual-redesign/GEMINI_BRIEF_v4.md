# Brief gửi Gemini: Civilisation theo ảnh mẫu v4

Cách làm: với MỖI sheet, mở một cuộc trò chuyện Gemini mới, đính kèm ảnh mẫu (ảnh village xanh mà Anh Tuấn gửi), dán nguyên khối 'PROMPT' bên dưới, rồi tải ảnh về. Đặt tên file đúng như dòng `file:` và bỏ vào `public/assets/visual-reference/civilisation/`; sau đó chạy `python3 tools/civ-iso/build.py` để cắt thành sprite. Nếu Gemini cho nền không phải magenta, nói: 'make the background exactly #FF00FF'. Nếu sai thứ tự hoặc thiếu món, yêu cầu tạo lại chỉ sheet đó.

Quy ước: 1 ô đất = hình thoi 128x64 px. Công trình W x H ô có nền rộng (W+H)*64 px. Tên `key` là tên sprite game đang dùng; `(NEW)` = chưa có trong game, cần em viết thêm code đọc.

Lưu ý thật [Sự thật]: Gemini hay làm lệch nhất quán nhân vật giữa các sheet và hay ra nền không đều; sheet nào lệch thì làm lại từng hàng. Ảnh sinh ra là ảnh phẳng 2D, không phải model 3D.


---

## Sheet A1: Cây, bụi, đá, hoa (thay civ-02)

- file: `civ-02-scenery-vegetation-rocks.png`
- ô lưới: 512x640 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 512x640 px.

OBJECTS, in this exact order:
1. tree_con_0..3: 4 cây thông/tùng hình nón nhiều tầng, cao 3 kích cỡ khác nhau, tán xanh đậm, bóng nhẹ; cao 1.6-2.4 ô
2. tree_br_0..3: 4 cây lá rộng tán tròn (như ảnh mẫu), 2 xanh lá, 1 vàng-cam thu, 1 xanh nhạt non; thân nâu rõ
3. tree_fruit_0..1 (NEW): 2 cây ăn quả thấp tán tròn có quả đỏ/vàng, dùng cho vườn cây
4. bush_0..3: 4 bụi cây xanh, 1 có quả mọng đỏ
5. rock_0..2: 3 tảng đá xám nhám, rêu ở chân, nhỏ/vừa/lớn
6. flowers_0..3 (NEW): 4 mảng hoa dại nhỏ (vàng, trắng, tím, hỗn hợp) + cỏ cao, đường kính ~1 ô, thấp sát đất
7. reeds_0..1 (NEW): 2 cụm sậy/lau bên bờ nước
```


---

## Sheet A2: Lửa trại, khói, bọt nước, gỗ đá (thay civ-04)

- file: `civ-04-scenery-hearth-water-vfx.png`
- ô lưới: 512x512 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 512x512 px.

OBJECTS, in this exact order:
1. fire_0..3: đống lửa trại vòng đá, 4 khung lửa khác nhau (nhỏ→to→chao nghiêng), than hồng, KHÔNG có nền đất
2. smoke_0..3 (NEW): 4 cụm khói bồng bềnh mềm màu trắng-xám, bán trong suốt, từ nhỏ đến lớn
3. foam_straight / foam_corner (NEW): viền bọt sóng trắng dọc bờ sông, 1 đoạn thẳng 1 ô và 1 góc cong, dạng dải mỏng trên nền xanh nhạt trong suốt
4. prop_woodpile, prop_stonepile: chồng củi, chồng đá đẽo
5. res_stump: gốc cây chặt
6. prop_pier (NEW): cầu tàu gỗ nhỏ 1x2 ô nhô ra sông, có cọc và 1 thùng, như ảnh mẫu
```


---

## Sheet B1: Công trình giai đoạn 1 (thay civ-03)

- file: `civ-03-scenery-buildings-farms-stages.png`
- ô lưới: 640x640 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 640x640 px.

Mỗi công trình = 3 ảnh liền nhau theo hàng: _0 mới đặt móng (sàn đất, vài cọc, đống vật liệu), _1 đang dựng (khung/tường nửa chừng, giàn giáo nhỏ), _2 hoàn thiện. Cùng một vị trí, cùng góc nhìn, cùng kích thước nền.

OBJECTS, in this exact order:
1. bld_shelter [nền 320x160 px, 3x2 ô]: lều/nhà tranh mái rơm vàng, khung gỗ, cửa tối; 3 giai đoạn: _0 nền móng đất+đá, _1 khung gỗ dựng chưa mái, _2 hoàn thiện
2. bld_storage [nền 256x128 px, 2x2 ô]: kho gỗ mái ván nâu, thùng và bao bên cạnh; 3 giai đoạn
3. bld_workshop [nền 256x128 px, 2x2 ô]: xưởng mái ván gỗ nâu, bàn làm việc, đe nhỏ, dụng cụ treo; 3 giai đoạn
4. bld_granary [nền 256x128 px, 2x2 ô]: kho thóc nhấc cao trên cột, mái rơm, thang; 3 giai đoạn
5. bld_forge [nền 256x128 px, 2x2 ô]: lò rèn tường đá, mái ván tối, ống khói đá (KHÔNG vẽ khói, khói là sprite riêng); 3 giai đoạn
6. bld_market [nền 256x128 px, 2x2 ô]: quầy chợ mái vải sọc ĐỎ-TRẮNG như ảnh mẫu, sạp hàng, thùng; 3 giai đoạn
```


---

## Sheet B2: Công trình giai đoạn 2 (thay civ-07)

- file: `civ-07-era2-era3-buildings.png`
- ô lưới: 640x640 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 640x640 px.

Như B1: mỗi công trình 3 ảnh _0, _1, _2 trên một hàng.

OBJECTS, in this exact order:
1. bld_assembly [nền 320x160 px, 3x2 ô]: nhà họp lớn mái rơm dài, hiên cột gỗ, băng rôn; 3 giai đoạn
2. bld_well [nền 128x64 px, 1x1 ô]: giếng đá tròn, mái gỗ nhỏ, tời xô; 3 giai đoạn
3. bld_pottery_kiln [nền 128x64 px, 1x1 ô]: lò nung gốm tổ ong bằng đất sét đỏ nâu, miệng lò tối; 3 giai đoạn
4. bld_records_hall_2 [nền 256x128 px, 2x2 ô]: đền/nhà lưu trữ đá có cột kiểu Hy Lạp, mái ngói đỏ-cam, bậc thềm — như tòa nhà bên trái sông trong ảnh mẫu (chỉ cần bản hoàn thiện)
5. bld_house_0..2 (NEW) [nền 256x128 px, 2x2 ô]: nhà ở xây tường vữa kem, MÁI NGÓI ĐỎ-CAM như ảnh mẫu, cửa sổ nhỏ, 3 giai đoạn (hiện đang mượn sprite lều)
```


---

## Sheet C1: Công trình MỚI trong game (5 cái vừa thêm) + đường + cầu

- file: `civ-14-era4-civic-landmarks.png`
- ô lưới: 704x704 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 704x704 px.

OBJECTS, in this exact order:
1. orchard [nền 320x160 px, 3x2 ô]: vườn cây ăn quả: 6 cây ăn quả xếp hàng trong ô đất, có hàng rào gỗ thấp, quả đỏ/vàng
2. watermill [nền 256x128 px, 2x2 ô]: cối xay nước: nhà đá-gỗ mái ngói đỏ, BÁNH XE NƯỚC gỗ lớn bên phải (mặt đông-nam), mương nước nhỏ chảy qua
3. gatehouse [nền 256x128 px, 2x2 ô]: cổng thành: 2 tháp đá vuông có lỗ châu mai nối bằng cổng vòm gỗ, cửa lớn, cờ nhỏ đỏ
4. prop_bridge [nền 192x96 px, 1x2 ô]: cầu ván gỗ thẳng 1x2 ô bắc qua nước, lan can dây thừng, như cầu dưới cùng ảnh mẫu (2 hướng: chạy dọc trục x, chạy dọc trục y)
5. prop_channel [nền 128x64 px, 1x1 ô]: mương tưới 1 ô: lòng đá xếp, nước xanh trong chảy, 1 viên đá bậc
6. prop_cobble [nền 128x64 px, 1x1 ô]: ô đường lát đá cuội xám-be (như đường trong ảnh mẫu); cần 4 biến thể để ghép không lặp (_0.._3)
```


---

## Sheet D1: Hàng rào, giá phơi, đồ nhỏ, ô đất (thay civ-08)

- file: `civ-08-props-fences-terrain-tiles.png`
- ô lưới: 512x512 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 512x512 px.

OBJECTS, in this exact order:
1. prop_fence: chuồng thú 2x1 ô: hàng rào gỗ vây quanh, cỏ khô, 2 con cừu trắng
2. prop_rack: giá phơi/khung dệt 1x1: khung gỗ, treo cá-thịt khô và sợi len đỏ
3. farm_bare / farm_plowed / farm_grow / farm_ripe: ruộng 3x2 ô: đất trống, đất đã cày luống, mạ xanh nhỏ, lúa vàng chín — 4 ảnh cùng khung, luống chạy cùng một hướng
4. tile_grass_0..3 (NEW): 4 ô cỏ hình thoi 128x64 liền mạch (ghép không thấy mép), xanh tươi, vài hoa nhỏ; KHÔNG cần nền magenta, tự cắt đúng hình thoi
5. tile_dirt, tile_sand, tile_water, tile_cobble (NEW): 4 ô thoi 128x64: đất sân khô nâu cam, cát mịn, nước xanh gợn sóng (như sông ảnh mẫu), đá cuội xám-be
6. tile_cliff_edge (NEW): mép khối đất dưới cùng của mặt bản đồ: lớp đất nâu + cỏ trên mép, như cạnh tấm diorama trong ảnh mẫu (1 mảnh dài 1 ô, hai mặt trái/phải)
```


---

## Sheet E1: Dân làng: đứng/đi 4 hướng (thay civ-05)

- file: `civ-05-human-villager-directions-anim.png`
- ô lưới: 320x400 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border. Nhân vật như búp bê voxel nhỏ trong ảnh mẫu: đầu to, thân chunky, áo thô màu đất (nâu, xanh rêu, đỏ gạch), cao ~ 0.8 ô (≈ 100 px). MỘT nhân vật duy nhất (cùng mặt, cùng áo) xuyên suốt cả sheet.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 320x400 px.

OBJECTS, in this exact order:
1. v_idle_s / _n / _w / _e: đứng nhìn xuống-phải(s), lên-trái(n), trái(w), phải(e) — tay buông
2. v_walk_s/_n/_w/_e (2 khung mỗi hướng: _0 chân trái trước, _1 chân phải trước) (NEW: khung thứ 2): 8 ảnh đi bộ
3. v_carry_wood, v_carry_wood_b, v_haul_stone: vác khúc gỗ trên vai (nhìn trước, nhìn sau), ôm tảng đá
```


---

## Sheet E2: Dân làng: làm việc (thay civ-09)

- file: `civ-09-villager-task-animations.png`
- ô lưới: 320x400 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border. Cùng nhân vật với sheet E1.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 320x400 px.

OBJECTS, in this exact order:
1. v_chop_s/_n/_w/_e (mỗi hướng 2 khung: giơ rìu / vung xuống) (NEW: khung 2): chặt cây/đập đá
2. v_crouch_s/_n/_w/_e: ngồi xổm hái quả/nhặt
3. v_sow, v_harvest, v_cook, v_sleep: gieo hạt, gặt lúa, nấu ăn bên lửa, nằm ngủ trên đất
```


---

## Sheet E3: Dân làng: cảm xúc (thay civ-12)

- file: `civ-12-villager-idle-emotional-states.png`
- ô lưới: 320x400 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border. Cùng nhân vật với sheet E1.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 320x400 px.

OBJECTS, in this exact order:
1. v_hungry, v_tired, v_alert, v_celebrate: đói (ôm bụng), mệt (gục vai), cảnh giác (giơ tay nhìn xa), vui mừng (giơ hai tay)
```


---

## Sheet F1: Các nhân vật đặc biệt + chân dung (thay civ-10)

- file: `civ-10-npc-portraits-cast.png`
- ô lưới: 384x512 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border. Mỗi nhân vật có 1 ảnh ĐỨNG TOÀN THÂN (npc_*) và 1 ảnh CHÂN DUNG NỬA NGƯỜI (bust_*) khung vuông 256x256, nhìn thẳng, cùng nhân vật. Cùng phong cách búp bê voxel.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 384x512 px.

OBJECTS, in this exact order:
1. npc_elder / bust_elder: cụ già râu bạc, gậy, áo choàng
2. npc_trader / bust_trader (+ con la chở hàng cho npc_trader, ngang 2 ô): thương nhân mũ rộng, bọc hàng
3. npc_child / bust_child: trẻ con cao ~0.5 ô, áo ngắn, đang chạy nhảy
4. npc_hunter / bust_hunter: thợ săn đeo cung và giáo, áo da thú, mũ lông
5. npc_toolmaker / bust_toolmaker: thợ làm dụng cụ, tạp dề da, cầm búa đá và rìu
6. npc_ivo / bust_ivo: Ivo - người dẫn đường của game: trẻ, nhanh nhẹn, khăn quàng đỏ-cam, túi đeo; cùng nhân vật với villager
```


---

## Sheet G1: Tài nguyên cạn dần (thay civ-13)

- file: `civ-13-resource-node-depletion.png`
- ô lưới: 512x448 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 512x448 px.

OBJECTS, in this exact order:
1. res_bush_full / part / empty: bụi quả mọng: đầy quả → còn ít → trụi lá
2. res_rock_full / part / empty: mỏ đá: cụm đá lớn → đã đục bớt → chỉ còn nền sỏi
3. res_wood_full / part / empty: khúc gỗ: chồng gỗ lớn → còn vài khúc → còn dăm vụn
```


---

## Sheet H1: Mùa & thời tiết (TÙY CHỌN, thay civ-11)

- file: `civ-11-seasonal-weather-lighting.png`
- ô lưới: 512x512 px

PROMPT:

```
Use the attached reference image (the green river-valley village with thatched huts, red-tile houses, striped market awning, cobble paths, wooden pier and plank bridge, round and cone trees) as the single source of art style, palette and proportions. Match it closely; do not copy its layout.

STYLE (giữ y hệt ở mọi sheet): a handcrafted miniature 3D diorama render, like a premium tabletop toy or a Blender/Unreal "tilt-shift" scene. Soft physically-based materials, subtle glossy specular on roofs, water, leaves and wood. Chunky low-poly / slightly voxel proportions, rounded edges, rich saturated natural colours (deep leaf greens, warm straw yellow, terracotta red-orange, weathered brown timber, grey fieldstone), warm afternoon sun from the UPPER-LEFT, soft ambient occlusion, gentle contact shadow only directly under the object (NO long cast shadows, NO ground plane, NO floor tile around the object). Camera: true isometric 2:1 (dimetric), looking down about 30 degrees, object seen from its south-east corner. Same camera, same scale, same lighting on EVERY object in EVERY sheet. No text, no labels, no UI, no watermark, no border.

BACKGROUND: perfectly flat solid pure magenta #FF00FF everywhere outside the objects (no gradient, no shadow on the background, no magenta inside the objects). Each object is fully inside its own cell with at least 24 px empty magenta margin; objects never overlap or touch.

OUTPUT: one single image, 4096 px wide, objects laid out on an even grid of equal cells (cell size given below), left-to-right then top-to-bottom in the exact order listed. Keep every object at the stated relative scale (1 tile = a 128x64 px diamond). Do NOT invent extra objects, do NOT leave the order. Cell size: 512x512 px.

OBJECTS, in this exact order:
1. tree_br_winter, tree_con_winter (NEW): cùng cây A1 nhưng phủ tuyết
2. tree_br_autumn (NEW): cây lá rộng lá đỏ-cam
3. snow_pile, puddle, leaf_pile (NEW): đống tuyết nhỏ, vũng nước mưa, đống lá khô
```


---

## Thứ tự ưu tiên (nếu không muốn làm hết)
1. C1 (5 công trình mới + cầu + đường) và B1/B2 (nhà ngói đỏ, chợ sọc đỏ-trắng): thay đổi nhìn thấy rõ nhất.
2. A1 (cây, hoa) và D1 (ô đất, ruộng): tạo cảm giác 'xanh mướt' như ảnh mẫu.
3. E1-E3, F1 (dân làng): cần nhất quán nhân vật, làm sau cùng.
4. A2 (lửa, khói, bọt nước), G1, H1.
