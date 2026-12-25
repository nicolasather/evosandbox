"""items.txt + recipes.txt + art_*.py -> data/expansion/erafill. Run tools/era-rule/dump.mjs and tools/era-fill/dump.mjs (with the expansion on, then off) first: work/play.json, raw.json, base.json."""
import json
from common import *
from check import run,NEW,P,ERAS
from artlib import D,A
import art_a,art_b,art_c
from refs import R
good=run(verbose=False)
POS={n['id']:ERAS.index(n['era']) for n in P}
MAT={'stone','wood','plant','cloth','metal','circuit','mesh','fur','clay','earth','plain','glass'}
rows=[];shapes=[]
for k,it in enumerate(NEW):
    rec=good[it['id']][:4]
    assert len(rec)==4,it['n']
    assert it['mat'] in MAT and it['l1'] and it['l2']
    stage=max([ERAS.index(it['era'])]+[POS.get(i,0) for r in rec for i in r])
    a=A();D[k](a);shapes.append(['clay' if it['mat']=='earth' else it['mat'],a.out()])
    rows.append([it['id'],90001+k,it['n'],it['ds'],it['cat'],ERAS[stage],rec,it['l1'],it['l2']])
assert len({r[0] for r in rows})==len(rows)
out=HERE.parent.parent/'data'/'expansion'/'erafill';out.mkdir(exist_ok=True)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
(out/'items.json').write_text('{"items":[\n'+',\n'.join(map(J,rows))+'\n]}\n')
(out/'shapes.json').write_text('{"shapes":[\n'+',\n'.join(map(J,shapes))+'\n]}\n')
(out/'refs.json').write_text(json.dumps({NEW[k]['id']:u for k,u in sorted(R.items())},indent=1)+'\n')
print(len(rows),'items;',len(R),'with a source found')
