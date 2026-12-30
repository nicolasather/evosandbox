"""Builds data/earth/folk.json (how people live, for the People tab) from tools/earth/folk.txt, and data/earth/more.json (more figures for all four tabs) from more.txt. Run from anywhere: python3 tools/earth/build_folk.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); TABS = ('figures', 'people', 'nature', 'animals')
def read(name, tab=None):
    groups = []; by = {}; cur = None
    for i, l in enumerate(open(os.path.join(HERE, name), encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if not l or l.startswith('#'): continue
        c = [x.strip() for x in l.split('|')]
        if c[0] == '@tab': tab = c[1]; assert tab in TABS, (i, l); continue
        if c[0] == '@group': groups.append({'name': c[1], **({'tab': tab} if tab else {}), 'topics': []}); continue
        if c[0][0] in '*=':
            t = by.get(c[0][1:])
            if t is None: t = {'id': c[0][1:], 'label': c[1]}; by[t['id']] = t; groups[-1]['topics'].append(t)
            elif t['label'] != c[1]: sys.exit(f'{name}:{i}: two names for {t["id"]}')
            if c[0][0] == '*': assert len(c) == 6, (i, l); t.update(unit=c[2], digits=int(c[3]), sure=int(c[4]), line=[], **({'note': c[5]} if c[5] else {})); cur = ('line', t)
            else: t['steps'] = []; cur = ('steps', t)
            continue
        kind, t = cur
        if kind == 'line': assert len(c) == 2, (i, l); t['line'].append([int(c[0]), float(c[1])])
        else: assert len(c) == 3, (i, l); t['steps'].append([int(c[0]), c[1]] + ([c[2]] if c[2] else []))
        rows = t[kind]
        if len(rows) > 1 and rows[-1][0] <= rows[-2][0]: sys.exit(f'{name}:{i}: years must rise')
    for t in by.values():
        if 'line' in t and t['line'][-1][0] != t['sure'] and t['line'][-1][0] < t['sure']: sys.exit(f'{name}: {t["id"]} ends in {t["line"][-1][0]}, measured to {t["sure"]}')
    return groups
groups = read('folk.txt')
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

more = read('more.txt')
json.dump({'_note': 'Built by tools/earth/build_folk.py from tools/earth/more.txt: change it there. Everything after 2026 is a guess or a forecast, and the game says so.',
 'sources': ['Fire: F. Berna and others, PNAS 2012; fire struck at will in Barnham, Nature 2025. Stone tools: S. Harmand and others 2015; stone carried in western Kenya and Olorgesailie, Science Advances 2025 and Science 2018; Shangchen, Nature 2018.',
  'Energy: V. Smil; electricity: Ember 2025. Steel: World Steel Association. Plastic: R. Geyer and others 2017, OECD. Vehicles: rounded from several counts.',
  'Carbon dioxide let out: Global Carbon Budget 2024. Methane: ice cores, and NOAA from 1984.',
  'Air passengers: International Civil Aviation Organization. Travel to other countries: UN Tourism. Satellites: Union of Concerned Scientists, J. McDowell. Farthest flight: NASA, April 2026. All rounded.',
  'Births, deaths and age: Population Reference Bureau 2022; United Nations, World Population Prospects 2024. Births before 1950 are worked out from its rates.',
  'Income: Maddison Project Database 2020. Food, meat and farm animals: FAO. Hunger: The State of Food Security and Nutrition in the World 2025. Water: WHO and UNICEF 2025. Electricity: World Bank and others 2025. Telephones: ITU.',
  'Walking and sleep: people who hunt and gather today, by D. Raichlen, H. Pontzer and G. Yetish; steps: T. Althoff and others, Nature 2017. How old hunters get: M. Gurven and H. Kaplan 2007.',
  'The field of the Earth: the Geologic Time Scale 2020. The Moon: laser ranging. The pole star and near stars: worked out from their motions.',
  'Forest: Our World in Data, from FAO, Williams and HYDE. Trees: T. Crowther and others, Nature 2015. Arctic ice: NSIDC. Rise of the sea: IPCC 2021, B. Hamlington and others 2024. Ozone: United Nations 2022.',
  'Mammals by weight: L. Greenspoon and others, Nature Communications 2025. Elephants, rhinos, tigers, whales, pandas and gorillas: IUCN and its groups. Ants: P. Schultheiss and others, PNAS 2022.'],
 'groups': more}, open(os.path.join(HERE, '..', '..', 'data/earth/more.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({f"{g['tab']}: {g['name']}": len(g['topics']) for g in more}, sum(len(g['topics']) for g in more))
