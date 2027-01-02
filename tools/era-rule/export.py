import json,sys
from gen import *
o=json.load(open(WORK/'out.json'))
ids=sorted({x for t,rs in o['new'].items() for r in rs for x in [t,*r]} | {x for t,rs in o['exceptions'].items() for r in rs for x in [t,*r]})
ix={x:k for k,x in enumerate(ids)}
def enc(m): return {str(ix[t]):' '.join('.'.join(str(ix[x]) for x in r) for r in rs) for t,rs in sorted(m.items()) if rs}
out={'about':'Built by tools/era-rule/build.py. Keys and numbers are positions in "ids". add = ways made for the no-time-jump rule; keep = old ways that still jump, kept only because nothing closer in time exists.',
 'ids':ids,'add':enc(o['new']),'keep':enc(o['exceptions'])}
json.dump(out,open(DATA/'recipes.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump({'about':'Estimated years for items that carried a placeholder year. Estimates, not sourced.','years':fix,'eras':{**SAVED.get('eras',{}),**MOVED},'back':SAVED.get('back',{})},open(DATA/'dates.json','w'),separators=(',',':'))
