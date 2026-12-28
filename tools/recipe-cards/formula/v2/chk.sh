cd /home/claude/evosandbox;bash /tmp/w/run.sh; python3 /home/claude/w2/reach.py | tail -2 | cut -c1-300; python3 - <<'P'
import json,collections,re
N=json.load(open('/tmp/w/new.json'))['nodes'];P=collections.Counter(tuple(sorted(r)) for n in N for r in n['rec'])
s=[n for n in N if len(n['rec'])<4]
print(len(N),sum(len(n['rec']) for n in N),'short',len(s),collections.Counter(n['id'].split('_')[0] for n in s).most_common(5),'dup',sum(v>1 for v in P.values()),[ (n['n'],n['rec']) for n in s if n['id'][:3]in('ni_','nb_')])
P
