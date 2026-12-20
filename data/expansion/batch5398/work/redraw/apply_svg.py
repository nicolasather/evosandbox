import json,glob,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from r_a import D as A
from r_b import D as B
from r_c import D as C
ALL={}
for d in (A,B,C): ALL.update(d)
PAD='<g data-z="8" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.4"><path d="M10 6 H22"/><path d="M78 6 H90"/><path d="M10 14 H18"/><path d="M82 14 H90"/></g>'
W0=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
nonpass=[l.split() for l in open(os.path.join(W0,'nonpass.txt')) if l.strip()]
ids=[i for _,i in nonpass]
missing=[i for i in ids if i not in ALL]
extra=[i for i in ALL if i not in ids]
print('drawn',len(ALL),'needed',len(ids),'missing',missing,'extra',extra)
changed=0
for f in glob.glob(os.path.join(W0,'out','out_lot_*.json')):
    d=json.load(open(f,encoding='utf-8'))
    hit=False
    for iid in d['items']:
        if iid in ALL:
            svg=ALL[iid]
            svg=svg+PAD
            d['items'][iid]['svg']=svg; hit=True; changed+=1
    if hit: json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False)
print('updated',changed)
