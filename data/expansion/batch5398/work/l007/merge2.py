import json, os
W='/home/claude/evo_src/repo/data/expansion/batch5398/work'
out=json.load(open(W+'/out/out_lot_007.json',encoding='utf-8'))['items']  # SVG base
def parse(path, want):
    cur=None; res={}
    for line in open(path,encoding='utf-8'):
        line=line.rstrip('\n')
        if line.startswith('## '): cur=line[3:].strip(); res[cur]={}
        elif line.startswith('REC: ') and want=='rec':
            res[cur]['rec']=[[a.strip(),b.strip()] for a,b in (p.strip().split('|') for p in line[5:].split(';'))]
        elif line.startswith('SVG: ') and want=='svg':
            res[cur]['svg']=line[5:].strip().replace("'",'"')
    return res
recs=parse(W+'/l007/recs.txt','rec')
svgs=parse(W+'/l007/svg_fix.txt','svg')
for k,v in recs.items(): out[k]['rec']=v['rec']
for k,v in svgs.items(): out[k]['svg']=v['svg']
json.dump({'items':out}, open(W+'/out/out_lot_007.json','w',encoding='utf-8'), ensure_ascii=False)
print('recs', len(recs), 'svgs', len(svgs), 'items', len(out))
