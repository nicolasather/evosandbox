"""Builds data/earth/folk.json (how people live, for the People tab) from tools/earth/folk.txt. Run from anywhere: python3 tools/earth/build_folk.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); groups = []; by = {}; cur = None
for i, l in enumerate(open(os.path.join(HERE, 'folk.txt'), encoding='utf-8'), 1):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c = [x.strip() for x in l.split('|')]
    if c[0] == '@group': groups.append({'name': c[1], 'topics': []}); continue
    if c[0][0] in '*=':
        t = by.get(c[0][1:])
        if t is None: t = {'id': c[0][1:], 'label': c[1]}; by[t['id']] = t; groups[-1]['topics'].append(t)
        if c[0][0] == '*': assert len(c) == 6, (i, l); t.update(unit=c[2], digits=int(c[3]), sure=int(c[4]), line=[], **({'note': c[5]} if c[5] else {})); cur = ('line', t)
        else: t['steps'] = []; cur = ('steps', t)
        continue
    kind, t = cur
    if kind == 'line': assert len(c) == 2, (i, l); t['line'].append([int(c[0]), float(c[1])])
    else: assert len(c) == 3, (i, l); t['steps'].append([int(c[0]), c[1]] + ([c[2]] if c[2] else []))
    rows = t[kind]
    if len(rows) > 1 and rows[-1][0] <= rows[-2][0]: sys.exit(f'folk.txt:{i}: years must rise')
out = {'_note': 'Built by tools/earth/build_folk.py from tools/earth/folk.txt: change it there. Everything after 2025 is a guess or a forecast, and the game says so.',
 'sources': ['Children per woman: United Nations, World Population Prospects 2024, by the World Bank from 1960; before 1950 a general estimate, "five and often more", as in Our World in Data.',
  'Years at school: J.-W. Lee and H. Lee 2016, and later work, as published by Our World in Data. Before 1870 a guess.',
  'Height: NCD Risk Factor Collaboration 2016 for the world; G. Clark, A Farewell to Alms, 2008, for old bones and soldiers in Europe. Older humans: a general estimate.',
  'Work: M. Dyble and others, Nature Human Behaviour 2019, for hunters and farmers; M. Huberman and C. Minns, and D. Costa, as told by Our World in Data, for the time since 1870.',
  'Great poverty: Our World in Data, from the World Bank and F. Bourguignon and C. Morrisson 2002. 2025: as in 2018.',
  'Work on the land: FAO 2025 for the year 2023; before that rounded.', 'Languages: D. Blasi and others, Science 2026. Internet: International Telecommunication Union 2025; before that rounded.'],
 'groups': groups}
json.dump(out, open(os.path.join(HERE, '..', '..', 'data/earth/folk.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({g['name']: [t['id'] for t in g['topics']] for g in groups})
