#!/usr/bin/env python3
"""People for "Who is more famous?" -> data/story/famous.json
usage: python3 tools/story/famous.py person_2020_update.csv.bz2
Source: Pantheon 2.0, update of 2020 (pantheon.world; Yu and others 2016, Scientific Data 3:150075). Its Historical Popularity Index counts in how many languages
there is an encyclopedia page about somebody and how it is read. Licence as its makers state it: CC BY-SA 4.0 (to be checked again on their page)."""
import bz2, csv, io, json, sys
NOT = {'Jack the Ripper', 'Pablo Escobar', 'Vlad the Impaler', 'Anne Frank', 'Judas Iscariot', 'Huang Xianfan', 'Rajneesh', 'Commodus', 'Ragnar Lodbrok', 'Ivar the Boneless'}
JOB = {'WRITER': ('Writer', 'c_quill'), 'PHILOSOPHER': ('Philosopher', 'c_book'), 'PAINTER': ('Painter', 'c_paintbrush'), 'COMPOSER': ('Composer', 'violin'), 'PHYSICIST': ('Physicist', 'b0_atom'), 'MATHEMATICIAN': ('Mathematician', 'abacus'),
 'EXPLORER': ('Explorer', 'c_ship'), 'ACTOR': ('Actor', 'c_mask'), 'SOCIAL ACTIVIST': ('Activist', 'c_newspaper'), 'INVENTOR': ('Inventor', 'c_light_bulb'), 'HISTORIAN': ('Historian', 'clay_tablet'), 'PHYSICIAN': ('Doctor', 'stethoscope'),
 'ASTRONOMER': ('Astronomer', 'telescope'), 'BIOLOGIST': ('Biologist', 'microscope'), 'MUSICIAN': ('Musician', 'piano'), 'ARCHITECT': ('Architect', 'c_bridge'), 'PSYCHOLOGIST': ('Psychologist', 'c_mirror'), 'ECONOMIST': ('Economist', 'coinage'),
 'CHEMIST': ('Chemist', 'b0_battery'), 'SINGER': ('Singer', 'c_gramophone'), 'FILM DIRECTOR': ('Film director', 'c_camera'), 'GEOGRAPHER': ('Geographer', 'c_globe'), 'ASTRONAUT': ('Astronaut', 'space_station'), 'DESIGNER': ('Designer', 'c_scissors'),
 'FASHION DESIGNER': ('Fashion designer', 'c_scissors'), 'SCULPTOR': ('Sculptor', 'hammer'), 'SOCCER PLAYER': ('Football player', 'nb_ball'), 'BOXER': ('Boxer', 'c_medal'), 'COMPUTER SCIENTIST': ('Computer scientist', 'computer'), 'ENGINEER': ('Engineer', 'steam_engine'),
 'PILOT': ('Pilot', 'c_airplane'), 'DANCER': ('Dancer', 'c_trophy'), 'LINGUIST': ('Linguist', 'c_dictionary'), 'SOCIOLOGIST': ('Sociologist', 'c_book'), 'ARTIST': ('Artist', 'c_paintbrush')}
people = [p for p in csv.DictReader(io.TextIOWrapper(bz2.open(sys.argv[1]), encoding='utf8')) if p.get('hpi') and p['alive'] in ('False', 'FALSE', 'f', '0') and p['birthyear'] and p['occupation'] in JOB and p['name'] not in NOT]
people.sort(key=lambda p: -float(p['hpi'])); out = []
for p in people[:420]:
    job, item = JOB[p['occupation']]; y = int(float(p['birthyear'])); out.append([p['name'], job, y, p['bplace_country'] or '', round(float(p['hpi']), 1), item])
json.dump(out, open('data/story/famous.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(len(out), out[0], out[-1])
