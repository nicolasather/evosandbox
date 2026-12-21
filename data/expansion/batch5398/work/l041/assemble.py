import json, glob, os
D = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
L = os.path.join(D, 'l041')
CODE = {
 'PVP':'exp26_pressure_vessel_parts','ST':'steel','CFM':'exp26_carbon_composite_mast','CF':'carbon_fiber',
 'GL':'glass','PL':'plastic','SI':'silicon','CU':'exp26_copper_sheet_blank','IB':'exp26_iron_bar_blank',
 'LE':'lens','PRB':'exp26_glass_prism_blank',
 'EM':'exp26_electromagnet_core','SC':'superconductor','EMO':'electric_motor','MCM':'magnetic_core_memory',
 'MSP':'exp26_magnetic_storage_platter','BB':'exp26_electrical_busbar','RL':'relay','TR':'electrical_transformer',
 'RF':'refrigerator','VC':'exp26_vacuum_condenser_system','VI':'exp26_vacuum_insulated_glass_vessel',
 'HS':'hydrogen_storage_alloy','FC':'fuel_cell'}
rec = {}
for line in open(os.path.join(L, 'recipes.txt'), encoding='utf-8'):
    if line.startswith('#') or '|' not in line: continue
    iid, quad, f = [x.strip() for x in line.split('|')]
    rec[iid] = [[CODE[c], f] for c in quad.split(',')]
svg = {}
for f in sorted(glob.glob(os.path.join(L, 'g*.txt'))):
    cur = None
    for line in open(f, encoding='utf-8').read().splitlines():
        if line.startswith('@@ '):
            cur = line[3:].strip(); svg[cur] = []
        elif line.startswith('REC ') or not line.strip():
            continue
        else:
            svg[cur].append(line.strip())
ids = set(rec) & set(svg)
out = {'items': {}}
for k in sorted(ids):
    out['items'][k] = {'rec': rec[k], 'svg': ''.join(svg[k])}
json.dump(out, open(os.path.join(D, 'out', 'out_lot_041.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('recipes:', len(rec), 'svg items:', len(svg), 'written:', len(out['items']))
