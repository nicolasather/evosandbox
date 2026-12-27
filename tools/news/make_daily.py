"""Everyday news: small things of people's lives, put together from the lists below into data/news/daily.json.
Run from the root of the repository: python3 tools/news/make_daily.py. Change words here, not in the json.
None of it claims a real event: the game marks every line "A guess" (lib/news/daily.ts). Years: negative = BCE.
{b} = the thing in the list, {B} = the same with a capital letter."""
import json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
S, E = -3300000, 2025
# key, words, from, to
GAME = [('gazelle', 'gazelles', -2100000, -3000), ('zebra', 'zebras', -2000000, -3000), ('wildebeest', 'wildebeest', -1900000, -3000), ('warthog', 'wild pigs', -1700000, -3000), ('tortoise', 'tortoises', -2400000, -3000), ('porcupine', 'porcupines', -1500000, -3000),
  ('buffalo', 'buffalo', -1300000, -3000), ('waterbuck', 'antelope with ringed horns', -1800000, -3000), ('hippo', 'hippos', -1500000, -3000), ('guineafowl', 'guinea fowl', -900000, -3000), ('ducks', 'wild ducks', -500000, 1500), ('catfish', 'catfish', -1900000, 1500),
  ('hare', 'hares', -400000, 1900), ('horse', 'wild horses', -600000, -4000), ('reddeer', 'red deer', -800000, 1500), ('roe', 'roe deer', -700000, 1500), ('boar', 'wild boar', -700000, 1500), ('ibex', 'ibex', -400000, -3000), ('bison', 'bison', -600000, -3000), ('aurochs', 'aurochs', -600000, -3000),
  ('reindeer', 'reindeer', -350000, -6000), ('rhino', 'woolly rhinos', -300000, -14000), ('mammoth', 'mammoths', -300000, -9000), ('straight', 'straight-tusked elephants', -450000, -34000), ('elk', 'giant deer', -300000, -8000), ('saiga', 'saiga antelope', -150000, -6000), ('seal', 'seals', -100000, 1500), ('salmon', 'salmon', -90000, 1500), ('kangaroo', 'kangaroos', -60000, 1700), ('emu', 'emus', -60000, 1700)]
GAME_T = [('hunt', 'People begin to hunt {b}.', S), ('drink', 'The children are shown where {b} go to drink.', S), ('shy', '{B} have learned to keep away from people.', S), ('lost', 'The hunters come home with nothing. {B} have moved on.', S), ('season', 'Somebody has worked out where {b} go when the rains end.', -1500000),
  ('cry', 'A boy can call like {b}. Now and then one answers.', -900000), ('share', 'There is enough for everyone tonight, thanks to {b}.', S), ('fire', 'Meat of {b} is held over the fire for the first time in this valley.', -400000), ('skin', 'Skins of {b} keep a family warm through the winter.', -300000), ('ambush', 'Five people wait behind a rock for {b}. Nobody sneezes.', -600000), ('paint', 'Somebody draws {b} in the sand with a stick, and everyone knows what they are.', -70000), ('trade', 'Dried meat of {b} is given for good stone.', -120000),
  ('tracks', 'Fresh tracks of {b}. Nobody says a word for an hour.', S), ('bones', 'Bones of {b} are cracked for the marrow. Nothing is left for the hyenas.', S), ('more', 'The old ones say that there used to be more {b}.', S), ('run', '{B} run past, and everybody runs with them, without asking why.', S)]
NO = {'run': {'tortoise', 'catfish', 'porcupine', 'hippo', 'ducks', 'guineafowl', 'salmon', 'seal', 'hare'}, 'bones': {'tortoise', 'catfish', 'porcupine', 'ducks', 'guineafowl', 'salmon', 'seal', 'hare', 'emu'}, 'tracks': {'catfish', 'salmon', 'seal', 'ducks'}, 'hunt': {'tortoise'}, 'skin': {'tortoise', 'catfish', 'salmon', 'ducks', 'guineafowl', 'porcupine', 'emu', 'hippo'}, 'drink': {'catfish', 'salmon', 'seal', 'ducks'}, 'cry': {'tortoise', 'catfish', 'salmon', 'hare', 'porcupine'}, 'season': {'tortoise', 'hippo', 'porcupine'}, 'ambush': {'tortoise', 'catfish'}, 'lost': {'tortoise'}, 'shy': {'hippo'}, 'share': {'hare', 'guineafowl'}}
DANGER = [('lion', 'lions', S, 1700), ('leopard', 'leopards', S, 1800), ('hyena', 'hyenas', S, 1800), ('croc', 'crocodiles', S, 1900), ('sabre', 'cats with dagger teeth', S, -450000), ('wolf', 'wolves', -800000, 1850), ('bear', 'cave bears', -240000, -25000), ('brown', 'brown bears', -100000, 1800), ('snake', 'snakes', S, 1900), ('cavelion', 'cave lions', -350000, -14000)]
DANGER_T = [('night', '{B} come close to the camp. Nobody sleeps.', S), ('stones', 'Six people with stones drive {b} away from a carcass.', S), ('move', 'The camp is moved, because of {b}.', S), ('tree', 'A girl sits in a tree until morning. Below are {b}.', S), ('sound', 'Small children learn the word for {b} before any other.', -300000), ('fire', '{B} do not like the fire. That is a good thing to know.', -400000), ('tooth', 'Somebody wears a tooth, and says that there were three {b}. There was one.', -100000), ('cave', 'The cave is perfect. Unfortunately {b} think so, too.', -500000),
  ('sleep', 'There are {b} asleep in the shade. People go round them, very quietly.', S), ('gone', 'The {b} have gone. Children play by the river again.', S), ('brave', 'A young man says that he is not afraid of {b}. Later he is found up a tree.', S)]
DNO = {'gone': {'snake'}, 'sleep': {'sabre'}, 'brave': {'leopard', 'snake', 'bear', 'croc'}, 'stones': {'croc', 'snake', 'bear'}, 'tooth': {'snake'}, 'cave': {'croc', 'snake', 'sabre', 'lion'}, 'tree': {'leopard', 'snake', 'bear', 'croc'}}
FOOD = [('figs', 'wild figs', S, 1500), ('berries', 'berries', S, 1900), ('tubers', 'roots dug up with a stick', S, 1500), ('nuts', 'nuts', S, 1900), ('eggs', "birds' eggs", S, 1900), ('termites', 'termites', S, 1500), ('honey', 'wild honey', S, 1800), ('snails', 'snails', -170000, 1900), ('mussels', 'mussels', -165000, 1900), ('mushrooms', 'mushrooms', -500000, 1900), ('onions', 'wild onions', -500000, 1500), ('lilies', 'roots of water lilies', -780000, 1500), ('grass', 'seeds of wild grass', -100000, -5000), ('acorns', 'acorns', -780000, 1500), ('crabs', 'crabs', -1900000, 1900), ('marrow', 'marrow', -2500000, -3000)]
FOOD_T = [('eat', 'People begin to eat {b}.', S), ('place', 'Somebody has found a place full of {b}, and for once tells the others.', S), ('sick', 'A boy eats {b} until he is ill. He will be all right by tomorrow.', S), ('hide', 'An old woman knows where to find {b}, even in a bad year.', S), ('carry', '{B} are carried home in a piece of bark instead of being eaten on the spot.', -2000000), ('keep', 'Some {b} are put aside for later. That is a new idea here.', -400000), ('cook', 'One can cook {b}. It is much better.', -400000),
  ('first', 'The first {b} of the year.', S), ('quarrel', 'Two sisters quarrel over {b}. Meanwhile their brother eats the lot.', S), ('reach', 'The best {b} are always just out of reach.', S), ('teach', 'A small girl shows an even smaller one how to get at {b}.', S)]
SEEN = [('elephants', 'elephants', S, -20000), ('giraffes', 'giraffes', S, -3000), ('shortneck', 'giraffes with short necks', S, -1050000), ('chin', 'elephants with tusks in the chin', S, -1050000), ('baboons', 'baboons as big as a man', -3000000, -420000), ('ostriches', 'ostriches', S, -3000), ('blackrhino', 'rhinos', S, -3000), ('monkeys', 'monkeys', S, -3000), ('vultures', 'vultures', S, -3000), ('storks', 'storks', S, 1900), ('threetoed', 'horses with three toes', S, -1050000)]
SEEN_T = [('pass', '{B} go by all night long.', S), ('hide', 'A child sees {b} for the first time, and hides behind its mother.', S), ('walk', 'Somebody can walk like {b}. The others fall over laughing.', S), ('look', '{B} have noticed something. People look where they are looking.', S), ('rain', '{B} are moving. So there is rain somewhere.', S), ('water', 'Where there are {b}, there is water. People have learned that much.', S)]
SNO = {'pass': {'vultures', 'storks', 'monkeys'}, 'water': {'vultures', 'ostriches'}, 'rain': {'monkeys', 'vultures'}}
FNO = {'first': {'marrow', 'crabs', 'tubers', 'honey', 'termites', 'mussels'}, 'quarrel': {'tubers', 'lilies'}, 'reach': {'snails', 'mussels', 'marrow', 'tubers', 'mushrooms', 'onions', 'lilies', 'grass', 'crabs', 'termites'}, 'cook': {'honey', 'berries', 'figs'}, 'keep': {'termites', 'eggs', 'crabs', 'snails', 'mussels', 'mushrooms', 'marrow'}, 'place': {'marrow'}, 'hide': {'marrow'}, 'carry': {'marrow', 'honey', 'termites'}}
FLOCK = [('sheep', 'sheep', -8000, 1950), ('goats', 'goats', -8000, 1950), ('cattle', 'cattle', -7500, 1950), ('pigs', 'pigs', -7500, 1950), ('donkeys', 'donkeys', -3800, 1950), ('hens', 'hens', -1200, 1950), ('geese', 'geese', -1300, 1950), ('bees', 'bees', -2400, 1950), ('horses', 'horses', -2000, 1950)]
FLOCK_T = [('field', "The neighbour's {b} are in the field again.", -8000), ('storm', 'After the storm all the {b} are still there. Nobody can believe it.', -8000), ('count', 'A girl of seven looks after {b} all summer, and loses none.', -8000), ('dowry', 'A wedding is agreed on. It costs a good many {b}.', -6000), ('ill', 'The {b} are ill. People ask the gods, and then the woman next door.', -7000), ('market', 'At the market {b} cost twice what they did last year.', -2500), ('tax', 'The tax man counts the {b}. He counts them again.', -2800)]
CROP = [('barley', 'barley', -8500, 1950), ('wheat', 'wheat', -8500, 2025), ('rice', 'rice', -6500, 2025), ('millet', 'millet', -6500, 2025), ('beans', 'beans', -7000, 2025), ('maize', 'maize', -5000, 2025), ('onion', 'onions', -4500, 2025), ('olives', 'olives', -4000, 2025), ('grapes', 'grapes', -5500, 2025), ('dates', 'dates', -4500, 2025), ('potatoes', 'potatoes', -5000, 2025), ('lentils', 'lentils', -8300, 2025)]
CROP_T = [('sow', 'A family sows {b} on a new piece of land. The stones come first.', -8500), ('hail', 'Hail falls on the {b}, a week before the harvest.', -8500), ('best', 'Somebody keeps the best {b} for sowing, although everybody is hungry.', -8500), ('mice', 'Mice are in the {b}. A cat is given a home.', -7500), ('good', 'The best year for {b} that the old people can remember.', -8500), ('path', 'Two villages argue about whose {b} stand on the path.', -7000), ('feast', 'The {b} are in. There is music until morning.', -8500)]
TRADE = [('potter', 'potter', -6500, 1900), ('weaver', 'weaver', -5000, 1850), ('smith', 'smith', -3500, 1920), ('baker', 'baker', -2800, 2025), ('miller', 'miller', -1500, 1900), ('tanner', 'tanner', -4000, 1900), ('carpenter', 'carpenter', -4000, 2025), ('boatman', 'boatman', -4500, 1950), ('brewer', 'brewer', -3400, 1900), ('ropemaker', 'rope maker', -3000, 1900), ('basket', 'basket maker', -7000, 1950), ('scribe', 'scribe', -3000, 1800), ('mason', 'mason', -2700, 1950), ('dyer', 'dyer', -2000, 1900), ('shoemaker', 'shoemaker', -1500, 1950), ('barber', 'barber', -2000, 2025)]
TRADE_T = [('son', "The {b}'s son does not want to be a {b}.", -7000), ('daughter', "The {b}'s daughter is better at it than he is, and everybody knows.", -7000), ('away', 'The {b} has gone away, and nobody else knows how it was done.', -7000), ('price', 'The {b} wants more. The whole street talks of nothing else.', -2500), ('two', 'A second {b} opens round the corner. There will be trouble.', -2500), ('late', 'It will be ready tomorrow, says the {b}, as he did yesterday.', -6000), ('trick', 'The {b} has a new trick and shows it to nobody.', -7000), ('song', 'The {b} sings at work, always the same song.', -7000)]
MODERN = [('wireless', 'a radio', 1922, 1965), ('car', 'a car', 1905, 1960), ('fridge', 'a refrigerator', 1930, 1975), ('tv', 'a television', 1948, 1980), ('washer', 'a washing machine', 1925, 1990), ('phone', 'a telephone', 1890, 1985), ('bicycle', 'a bicycle', 1885, 1950), ('computer', 'a computer', 1980, 2005), ('mobile', 'a mobile phone', 1994, 2012), ('sewing', 'a sewing machine', 1855, 1940), ('lamp', 'an electric lamp', 1885, 1950), ('pump', 'an electric pump', 1920, 2020)]
MODERN_T = [('first', 'The first family in the street has {b}. The whole street comes to look.', 1850), ('grandma', 'Grandmother says that she does not need {b}. A week later nobody else gets near it.', 1850), ('broken', 'There is {b} in the village, and one man who can repair it. He is on holiday.', 1850), ('save', 'A couple saves for two years, and buys {b}.', 1850), ('without', 'A child asks how people ever lived without {b}.', 1850), ('noise', 'Next door they have {b}, and one can hear it.', 1850)]
MNO = {'noise': {'lamp', 'bicycle', 'mobile', 'computer', 'fridge'}}
# lines of their own: words, from, to
LIFE = '''The wind turns, and it smells of rain. Everyone walks faster.|-3300000|-5000
A child falls asleep on its mother's back, and is carried ten kilometres.|-3300000|1800
A stone is picked up, looked at and put back. It is not the right one.|-3300000|-5000
Somebody is stung, and shouts, and everybody laughs.|-3300000|2025
The river has dried up. An old one digs in the sand, and there is water.|-3300000|1900
Two groups meet at the river. They look at each other for a long time, and then both drink.|-3300000|-8000
A mother picks something out of her child's hair, and eats it.|-3300000|-300000
Thunder. Everybody sits close together under one tree, which is a bad idea.|-3300000|1750
A young male leaves for another group. His mother looks after him until he is a dot.|-3300000|-300000
Somebody chews the food for an old one who has no teeth left.|-1800000|1900
A grandmother finds more to eat than anyone else today.|-1900000|1900
A good stone is carried all day, just in case.|-2600000|-4000
A left-handed person makes a tool that nobody else can use.|-1800000|2025
A little girl knocks two stones together as her aunt does. She hits her thumb.|-2600000|-4000
The moon turns red. People stop talking.|-1500000|1700
The group is twelve people now, because of a baby.|-2000000|-10000
Everybody has walked for three days. There is grass again.|-3300000|-5000
Somebody points at the hills with a whole arm, and everybody understands.|-2000000|-100000
An old place is found again, with last year's stones still lying about.|-2000000|-9000
Lightning hits a tree. Somebody walks up to it, instead of away.|-1500000|-300000
A burning branch is carried home. It goes out on the way.|-1000000|-300000
Rain has put out the fire. Somebody has to walk to the neighbours.|-400000|1800
There are stories round the fire tonight. One of them may even be true.|-300000|1900
Smoke keeps the flies away. It also makes everyone cry.|-400000|1900
Somebody dances. After a while everybody does.|-300000|2025
A man combs his hair with a fish bone, for the first time in his life. There is someone he likes.|-100000|-5000
Somebody hums, and a baby stops crying. That will be kept.|-300000|2025
A stone is given back after a whole year. It had only been lent.|-200000|-5000
Someone finds a shell a hundred kilometres from the sea, and wonders.|-150000|1800
Two people who have no word in common trade a knife for a skin.|-120000|1900
A new red for the face is the talk of three camps.|-120000|-5000
An old man knows the names of forty stars. He makes up a few more.|-60000|1800
A joke is told that will still be told in ten thousand years.|-60000|-5000
A hole in the shoe. It is mended with sinew and lasts for another winter.|-45000|-3000
Snow until the roof. The dogs sleep on everybody's feet.|-14000|1900
A puppy steals the best piece, and nobody hits it.|-14000|2025
Somebody leaves a hand on the wall of a cave, in red.|-60000|-8000
A boy throws his spear further than his father. His father says that it was the wind.|-300000|-3000
The ice on the lake sings at night.|-40000|2025
A flute is heard from the other side of the valley. Somebody answers.|-42000|-2000
The path to the well is worn a hand deep.|-8000|1950
Somebody decides to stay here next year, too.|-12000|-4000
The roof leaks, always over the same bed.|-9000|2025
A wall falls down. The neighbours say that they had said so.|-9000|2025
A child is given the name of its great-grandfather, and has his ears.|-8000|2025
Twins are born. Nobody can tell which is which until one of them laughs.|-300000|2025
There are strangers in the village. They have salt.|-7000|1900
A lost ring is found inside a fish. It is not the right ring.|-2500|1900
A bridge is finished. The first to cross it is a goat.|-3000|1900
A letter is three months late. All the news in it is wrong by now.|-2400|1850
A student sleeps through the lesson and dreams of it.|-2500|2025
The well has a new rope. People had talked about it for a year.|-3000|1920
A wedding lasts four days. On the fifth nobody can stand up.|-3000|2025
Somebody has written his name on a wall. Three others write that he cannot spell.|-600|2025
A ship is late. The whole harbour looks at the same spot on the horizon.|-2500|1900
The bread has risen by itself overnight. Nobody touches it, and then somebody does.|-4000|-2000
A traveller tells of a country without winter. He is not believed.|-3000|1700
Somebody is the first in the family to read.|-2500|2025
A lamp is left burning for a son who is on his way home.|-3000|1950
A theatre is full to the last seat, and it rains.|-500|1950
Somebody argues for a whole evening about whether the Earth is round.|-450|1700
A chess player loses to his daughter and asks for another game.|700|2025
A clock is set by the Sun, and the Sun is right.|1350|1900
A boy counts how long the thunder takes after the lightning.|1600|2025
The post coach is stuck in the mud. The passengers push, all classes together.|1650|1850
A coffee house is loud with news, some of it new.|1650|2025
Somebody sees the sea for the first time, from a train.|1840|1970
The factory whistle goes at five. The whole street gets up.|1830|1970
A class has its photograph taken. One boy has moved.|1860|1990
A village gets electric light, and sees how dusty it is.|1890|1975
Two children talk through tins on a string, and it works.|1880|2025
A football goes through a window. Nobody has seen anything.|1880|2025
The last lamplighter hands in his ladder.|1920|1970
A letter from the other side of the world is there in four days.|1935|2000
The bus is full. It stops anyway.|1920|2025
A thousand people wait for a rocket, and the count is stopped at nine.|1960|2025
A grandfather talks to a screen, and his granddaughter answers from another continent.|2004|2025
Somebody has read all the messages, and now there are eleven more.|1998|2025
The network is down for an hour. People talk to each other.|2000|2025
A solar panel goes up on the roof of a goat shed.|2008|2025'''
out = []
def cross(kind, things, temps, no={}):
    for tk, t, since in temps:
        for bk, b, a, z in things:
            if bk in no.get(tk, ()): continue
            y0, y1 = max(a, since), z
            if y0 >= y1: continue
            out.append({'i': f'{kind}.{tk}.{bk}', 'a': y0, 'z': y1, 't': t.replace('{b}', b).replace('{B}', b[0].upper() + b[1:])})
cross('g', GAME, GAME_T, NO); cross('x', DANGER, DANGER_T, DNO); cross('f', FOOD, FOOD_T, FNO); cross('s', SEEN, SEEN_T, SNO); cross('k', FLOCK, FLOCK_T); cross('c', CROP, CROP_T); cross('w', TRADE, TRADE_T, {'late': {'barber', 'boatman', 'baker'}, 'trick': {'boatman'}}); cross('m', MODERN, MODERN_T, MNO)
import zlib
for l in LIFE.split('\n'):
    t, a, z = l.split('|'); out.append({'i': f'l.{zlib.crc32(t.encode()):08x}', 'a': int(a), 'z': int(z), 't': t})
assert len({o['i'] for o in out}) == len(out) == len({o['t'] for o in out})
json.dump({'_note': 'Built by tools/news/make_daily.py: change words there. Everyday life, made up: no line claims a real event. a, z = first and last year it fits.', 'daily': out}, open(os.path.join(ROOT, 'data/news/daily.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out)); [print(y, sum(o['a'] <= y <= o['z'] for o in out)) for y in (-3200000, -2500000, -2000000, -1600000, -800000, -400000, -100000, -20000, -7000, -2000, 500, 1700, 1930, 2010)]
