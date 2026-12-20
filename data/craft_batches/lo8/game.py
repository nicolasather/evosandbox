import json
ROOT='/home/user/evosandbox/'
def load():
    base=json.load(open(ROOT+'data/db.json'))['nodes']
    layer=json.load(open(ROOT+'data/expansion/merge/layer.json'))['nodes']
    nodes=base+layer
    by_name={}
    for x in nodes: by_name.setdefault(x['n'].strip().lower(),[]).append(x['id'])
    ids={x['id']:x for x in nodes}
    pairs={}
    for x in nodes:
        for r in x.get('rec',[]):
            if len(r)==2:
                k=tuple(sorted(r))
                pairs.setdefault(k,[]).append(x['id'])
    return nodes,by_name,ids,pairs
