#!/bin/bash
# usage: chk.sh <first_index> <last_index>  (1-based lot positions)
W=/home/claude/evo_src/repo/data/expansion/batch5398/work
python3 - "$1" "$2" <<'PY'
import json,sys
a,b=int(sys.argv[1]),int(sys.argv[2])
W='/home/claude/evo_src/repo/data/expansion/batch5398/work/'
lot=json.load(open(W+'lots/lot_006.json'))[a-1:b]
out=json.load(open(W+'out/out_lot_006.json'))
sub={'items':{x['id']:out['items'][x['id']] for x in lot if x['id'] in out['items']}}
json.dump(lot,open('/tmp/evo006_hand/lot_sub.json','w'),ensure_ascii=False)
json.dump(sub,open('/tmp/evo006_hand/out_sub.json','w'),ensure_ascii=False)
PY
python3 $W/check_lot2.py /tmp/evo006_hand/out_sub.json /tmp/evo006_hand/lot_sub.json
