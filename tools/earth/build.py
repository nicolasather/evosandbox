"""Puts tools/earth/*.txt together into data/earth/world.json (what the Earth tab tells besides data/earth/story.json).
Run from the root of the repository: python3 tools/earth/build.py. The text files are the place to change words, places and figures."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
def rows(name, n):
    out = []
    for i, l in enumerate(open(os.path.join(HERE, name), encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if not l or l.startswith('#'): continue
        c = [x.strip() for x in l.split('|')]
        if len(c) != n: sys.exit(f'{name}:{i}: {len(c)} columns instead of {n}: {l[:80]}')
        out.append(c)
    return out
def at(s):
    a, b = (float(x) for x in s.split(',')); assert -90 <= a <= 90 and -180 <= b <= 180, s; return [a, b]
KINDS = {'thing', 'ice', 'drop', 'plume', 'crater', 'wave'}
def fig(s):
    if not s: return None
    k, v, l = s.split(':', 2); assert k in KINDS, s; return {'k': k, 'm': float(v), 'l': l}
def size(s):
    assert re.match(r'^[stlw]\d', s), s; return [s[0], float(s[1:])]
def clean(d): return {k: v for k, v in d.items() if v not in (None, '')}
num = lambda s: float(s) if s else None

story = json.load(open(os.path.join(ROOT, 'data/earth/story.json'), encoding='utf-8')); hum = json.load(open(os.path.join(ROOT, 'data/news/humanity.json'), encoding='utf-8'))['humanity']
zoo = {n: clean({'w': w, 'p': at(p), 's': size(s), 'kg': num(kg)}) for n, w, p, s, kg in rows('zoo.txt', 5)}
missing = [a['n'] for a in story['animals'] if a['n'] not in zoo]; assert not missing, missing
new = [clean({'n': n, 'from': int(a), 'gone': int(b), 'where': wh, 't': t, 'w': w, 'p': at(p), 's': size(s), 'kg': num(kg)}) for n, a, b, wh, w, p, s, kg, t in rows('zoo_new.txt', 9)]
deep = [clean({'n': n, 'from': -float(a) * 1e6, 'gone': -float(b) * 1e6, 'where': wh, 't': t, 'w': w, 'p': at(p), 's': size(s), 'kg': num(kg)}) for n, a, b, wh, w, p, s, kg, t in rows('zoo_deep.txt', 9)]
def place(c): return clean({'at': c[1], 'p': at(c[2]), 's': c[3], 'f': fig(c[4]), 'm': c[5] if len(c) > 5 else None})
facts = [place(c) for c in rows('facts.txt', 6)]; tales = [place(c) for c in rows('humanity.txt', 5)]
assert len(facts) == len(story['facts']) and len(tales) == len(hum), (len(facts), len(tales))
deep_facts = [clean({'from': -float(a) * 1e6, 'to': -float(b) * 1e6, 'at': pl, 'p': at(p), 's': s, 'f': fig(f), 't': t, 'm': m}) for a, b, pl, p, s, f, t, m in rows('facts_deep.txt', 8)]
events = [clean({'y': int(y), 'n': n, 'k': k, 'at': pl, 'p': at(p), 'z': int(z), 'f': fig(f), 't': t, 'm': m}) for y, n, k, pl, p, z, f, t, m in rows('events.txt', 9)]
events.sort(key=lambda e: e['y'])
kin = [clean({'n': n, 'w': w, 'p': at(p), 's': size(s), 'kg': num(kg), 'role': r, 'tag': tag, 't': t}) for n, w, p, s, kg, r, tag, t in rows('kin.txt', 8)]
assert {k['n'] for k in kin} == {h[0] for h in story['humans']}
# times to come: guesses, and marked as such
future = [clean({'n': n, 'from': int(a), 'gone': int(b), 'where': wh, 'shape': sh, 'robot': 1 if k == 'robot' else None, 'p': at(p), 's': size(s), 'kg': num(kg), 'h': h, 't': t, 'w': ''}) | {'w': ''} for n, a, b, wh, sh, k, p, s, kg, h, t in rows('future.txt', 11)]
L = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))
# the ground they stood on, for the picture of the place (same words as the scenes of the facts)
HOME = {
 'sea': "Steller's sea cow;Caribbean monk seal;Dickinsonia;Charnia;Kimberella;Anomalocaris;Opabinia;Hallucigenia;Pikaia;Trilobites;Cameroceras;Isotelus;Eurypterus;Dunkleosteus;Tully monster;Helicoprion;Shonisaurus;Ichthyosaurus;Leedsichthys;Archelon;Mosasaurus;Basilosaurus;Megalodon;Livyatan;Baiji;Chinese paddlefish",
 'shore': 'Great auk;Labrador duck;Jaekelopterus;Tiktaalik;Ichthyostega;Sarcosuchus;Spinosaurus;Archaeopteryx;Ambulocetus;Pelagornis;Purussaurus;Laysan rail;Dusky seaside sparrow;Alaotra grebe;Bramble Cay melomys;Prototaxites;Falkland Islands wolf;Dodo;Rodrigues solitaire',
 'snow': "Woolly rhinoceros;Cave lion;Woolly mammoth;Cave bear;Cave hyena;Elasmotherium;Giant short-faced bear;American mastodon;Giant beaver",
 'jungle': "Gigantopithecus;Stegodon of Flores;Giant lemur;Elephant bird;Gastric-brooding frog;Kauaʻi ʻōʻō;Golden toad;Poʻouli;Christmas Island pipistrelle;Javan tiger;Mountain mist frog;Arthropleura;Meganeura;Hylonomus;Titanoboa;Gastornis;Eohippus;Darwinius;Moa-nalo;Paradise parrot",
 'forest': "Moa;Haast's eagle;Huia;Aurochs;Passenger pigeon;Carolina parakeet;Thylacine;Japanese wolf;Irish elk;Straight-tusked elephant;Southern mammoth;Adzebill;Zygomaturus;Iguanodon;Microraptor;Brachiosaurus;Argentinosaurus;Triceratops;Tyrannosaurus;Dilophosaurus;Plateosaurus;Morganucodon;Schomburgk's deer;Ardipithecus;Wonambi;Pinta giant tortoise",
 'desert': 'Megalania;Genyornis;Marsupial lion;Short-faced kangaroo;Diprotodon;Syrian wild ass;Arabian ostrich;Bubal hartebeest;Dimetrodon;Inostrancevia;Lystrosaurus;Eoraptor;Coelophysis;Velociraptor;Camelops;American camel',
 'rock': 'Pyrenean ibex;Balearic goat;Cyprus dwarf hippo;Dwarf elephant of Sicily;Atlas bear;Teratornis;Argentavis;Falkland Islands wolf',
}
ground = {n: k for k, v in HOME.items() for n in v.split(';')}
names = {a['n'] for a in story['animals']} | {a['n'] for a in new + deep}; unknown = set(ground) - names - {'Camelops'}; assert not unknown, unknown
for n, a in [*zoo.items(), *((a['n'], a) for a in new + deep)]: a['h'] = ground.get(n, 'savanna')
pics = {w: [f, 1] if c else [f] for w, f, c in rows('pictures.txt', 3)}
wanted = {a['w'] for a in [*zoo.values(), *new, *deep, *kin]}; print('no picture:', sorted(wanted - set(pics))); assert not set(pics) - wanted, set(pics) - wanted
cityViews = {n: [f, c, t] for n, f, c, t in rows('cities.txt', 4)}
assert set(cityViews) == set(story_cities := {c[1] for c in story['cities']}), set(cityViews) ^ story_cities
habitatViews = {k: [f.replace('_', ' '), c] for k, f, c in rows('habitats.txt', 3)}
food = json.load(open(os.path.join(ROOT, 'data/life/food.json'), encoding='utf-8'))
assert {'fc:' + c['id'] for c in food['chains'] if c['belt'] != 'past'} <= set(habitatViews), 'a food chain without its photograph'
out = {'_note': 'Built by tools/earth/build.py from tools/earth/*.txt and lines.json: change it there. Years: negative = BCE. s = size in metres (s shoulder, t tall, l long, w wings); w = article in the English Wikipedia, pics = the picture of an article on Wikimedia Commons (1 = the animal stands free). Figures and dates are rounded, from general knowledge; the sources of the lines are in lines.json.',
       **L, 'kin': kin, 'pics': pics, 'zoo': zoo, 'animals': new, 'deepAnimals': deep, 'facts': facts, 'tales': tales, 'deepFacts': deep_facts, 'events': events, 'future': future, 'cityViews': cityViews, 'habitatViews': habitatViews}
json.dump(out, open(os.path.join(ROOT, 'data/earth/world.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items() if hasattr(v, '__len__')})
