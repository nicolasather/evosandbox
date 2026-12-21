# Sửa hình (chỉ THÊM lớp chi tiết data-z=12, không đổi màu, không đổi công thức). Các đoạn thêm do agent viết tay.
SN = {
'SHADE': '<g data-z="12"><path d="M2 4 L10 12 M12 2 L18 10 M22 4 L26 12" opacity="0.5" stroke-width="1.2"/><path d="M6 88 L14 84 M86 88 L94 84" opacity="0.5" stroke-width="1.2"/><circle cx="50" cy="50" r="1.6" opacity="0.5"/></g>',
'FIELD': '<g data-z="12"><ellipse cx="50" cy="50" rx="48" ry="24" opacity="0.5" stroke-width="1.2"/><path d="M6 40 Q50 4 94 40 M6 60 Q50 96 94 60" opacity="0.5" stroke-width="1.2"/></g>',
'BUBBLE': '<g data-z="12"><ellipse cx="50" cy="50" rx="24" ry="13" opacity="0.5" stroke-width="1.2"/><rect x="44" y="46" width="12" height="8" rx="4"/><path d="M50 40 V46" opacity="0.5" stroke-width="1.2"/></g>',
'STANDOFF': '<g data-z="12"><path d="M20 20 V12 M40 20 V12 M60 20 V12 M80 20 V12 M20 80 V88 M40 80 V88 M60 80 V88 M80 80 V88" opacity="0.5" stroke-width="1.2"/><path d="M4 12 H96 M4 88 H96" stroke-width="1.6"/></g>',
'PANELS': '<g data-z="12"><rect x="14" y="6" width="10" height="6" opacity="0.5" stroke-width="1.2"/><rect x="76" y="6" width="10" height="6" opacity="0.5" stroke-width="1.2"/><rect x="84" y="46" width="6" height="10" opacity="0.5" stroke-width="1.2"/><rect x="10" y="46" width="6" height="10" opacity="0.5" stroke-width="1.2"/><path d="M50 2 V6" opacity="0.5" stroke-width="1.2"/></g>',
'DRONE': '<g data-z="12"><circle cx="12" cy="50" r="3"/><path d="M4 50 H20" opacity="0.5" stroke-width="1.2"/><circle cx="88" cy="50" r="3"/><path d="M80 50 H96" opacity="0.5" stroke-width="1.2"/></g>',
'ARM': '<g data-z="12"><path d="M8 88 L20 76 L28 84" opacity="0.5" stroke-width="1.2"/><circle cx="28" cy="84" r="2"/><rect x="72" y="84" width="14" height="8" rx="2" opacity="0.5" stroke-width="1.2"/></g>',
'COPY': '<g data-z="12"><rect x="62" y="2" width="30" height="10" opacity="0.5" stroke-width="1.2"/><path d="M76 12 V24" opacity="0.5" stroke-width="1.2"/></g>',
'POD': '<g data-z="12"><rect x="44" y="0" width="12" height="6" rx="1" opacity="0.5" stroke-width="1.2"/><rect x="44" y="94" width="12" height="6" rx="1" opacity="0.5" stroke-width="1.2"/></g>',
'LATCH': '<g data-z="12"><path d="M20 20 L10 10 M80 80 L90 90 M80 20 L90 10 M20 80 L10 90" opacity="0.5" stroke-width="1.2"/></g>',
}
MAP = {
'ev_relativistic_solar_shade':'SHADE','ev_relativistic_warp_field_coil':'FIELD','ev_relativistic_alcubierre_ring':'BUBBLE',
'ev_relativistic_micrometeoroid_bumper':'STANDOFF','ev_relativistic_bishop_ring':'PANELS','ev_autonomous_warp_field_coil':'DRONE',
'ev_autonomous_alcubierre_ring':'BUBBLE','ev_autonomous_micrometeoroid_bumper':'STANDOFF','ev_autonomous_bishop_ring':'PANELS',
'ev_autonomous_wormhole_stabilizer':'ARM','ev_self_replicating_solar_shade':'COPY','ev_self_replicating_gravity_ring':'POD',
'ev_self_replicating_docking_collar':'LATCH','ev_self_replicating_warp_field_coil':'FIELD','ev_self_replicating_alcubierre_ring':'BUBBLE',
'ev_self_replicating_micrometeoroid_bumper':'STANDOFF'}
import sys, glob
done = set()
for g in sorted(glob.glob('g*.txt')):
    lines = open(g, encoding='utf-8').read().split('\n'); cur = None; out = []
    for l in lines:
        if l.startswith('## '): cur = l[3:]
        if l.startswith('S ') and cur in MAP and 'data-z="12"' not in l:
            l = l + SN[MAP[cur]]; done.add(cur)
        out.append(l)
    open(g, 'w', encoding='utf-8').write('\n'.join(out))
print('đã thêm chi tiết:', len(done), 'item')
