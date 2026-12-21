import json,glob,os,sys
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
items={}
for f in sorted(glob.glob(W+'/l037/g*.txt')):
    cur=None
    for line in open(f,encoding='utf-8'):
        line=line.rstrip('\n')
        if line.startswith('@@ '):
            cur=line[3:].strip(); items[cur]={'rec':[],'svg':''}
        elif line.startswith('R ') and cur:
            a,b=line[2:].split(); items[cur]['rec'].append([a,b])
        elif line.startswith('S ') and cur:
            items[cur]['svg']=line[2:]
json.dump({'items':items},open(W+'/l037/partial.json','w',encoding='utf-8'),ensure_ascii=False)
lot={x['id']:x for x in json.load(open(W+'/lots/lot_037.json'))}
pool={l.split('\t')[0]:int(l.split('\t')[2]) for l in open(W+'/pool.tsv',encoding='utf-8').read().splitlines()[1:]}
for i,v in items.items():
    x=lot.get(i)
    if not x: print('NOT IN LOT',i); continue
    for a,b in v['rec']:
        for t in (a,b):
            if t not in pool: print('MISSING',i,t)
            elif pool[t]>x['ds']: print('LATE',i,t,pool[t],'>',x['ds'])
    if len(v['rec'])!=4: print('NREC',i,len(v['rec']))
    if len(v['svg'])<600: print('SHORT',i,len(v['svg']))
print('items',len(items))
