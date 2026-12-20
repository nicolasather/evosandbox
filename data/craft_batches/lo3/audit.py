import sys, importlib, xml.etree.ElementTree as ET, re
sys.path.insert(0,'/home/user/work/lo1')
ALLOWED={'svg','g','path','line','circle','polygon','polyline'}
def check(mod,out):
    items=importlib.import_module(mod).ITEMS
    bad=[]
    for n,iid,typ,recs,geo in items:
        if len(recs)<2: bad.append((n,'<2 cách chế'))
        for kind in ('2d','25d'):
            p=f'/home/user/work/lo1/{out}/{iid}_{kind}.svg'
            try: s=open(p).read()
            except Exception: bad.append((n,f'thiếu {kind}')); continue
            try: root=ET.fromstring(s)
            except Exception as e: bad.append((n,f'XML lỗi {kind}')); continue
            tags={el.tag.split('}')[-1] for el in root.iter()}
            if not tags<=ALLOWED: bad.append((n,f'thẻ lạ {tags-ALLOWED}'))
            for el in root.iter():
                f=el.get('fill')
                if f not in (None,'none','currentColor'): bad.append((n,f'fill lạ {f}'))
            hasz='data-z' in s
            if kind=='2d' and hasz: bad.append((n,'2D có data-z'))
            if kind=='25d' and not hasz: bad.append((n,'2.5D thiếu data-z'))
            if 'text' in tags or '<text' in s: bad.append((n,'có text'))
            if len(list(root.iter()))<=1: bad.append((n,f'hình rỗng {kind}'))
    print(mod,'items',len(items),'vấn đề kỹ thuật',len(bad))
    for b in bad: print('  ',b)
check('batch01','out'); check('batch02','out2'); check('batch03','out3')
