#!/usr/bin/env python3
"""The story as the game plays it -> data/story/script.json, from the owner's file (du-lieu-cot-truyen.json).
usage: python3 tools/story/build.py PATH/du-lieu-cot-truyen.json
What only people need to read (Vietnamese stage directions) stays in that file; here a `cue` says what the scene does."""
import json, sys
src = json.load(open(sys.argv[1], encoding='utf8'))
WHO = {'Kip': 'kip', 'Vex': 'vex', 'Orra': 'orra', 'Tock': 'tock', 'Vox': 'vox', 'Ama': 'ama', 'Creator': 'creator', 'Màn hình': 'scene', 'Người chơi': 'player'}
DONE = {2: 'Hi, Vex', 3: 'Nice to meet you, Orra', 4: 'Yes, Kip', 7: 'Let’s find Vox', 8: 'Go on', 10: 'We’ll find it', 13: 'Show me'}
CUES = {(1, 0): 'nudge', (1, 3): 'step-back', (5, 0): 'knock', (5, 1): 'hush', (5, 2): 'answer', (11, 0): 'page', (11, 4): 'hush', (11, 6): 'hide',
        (14, 0): 'notes', (14, 1): 'tap', (14, 2): 'notes2', (15, 5): 'corners', (3.5, 0): 'near', (3.5, 2): 'hop-over', (3.5, 4): 'hush', (3.5, 6): 'dash',
        (4.5, 0): 'shake', (4.5, 2): 'edge', (15.5, 0): 'to-vex', (15.5, 2): 'near', (8, 0): 'measure', (8, 2): 'mark-vex', (8, 3): 'mark-orra'}
# what is looked for and where: id -> (kind of thing, what it is called in the Journal, the way there)
LOOK = {
 'K1': ('bones', 'Whose bones?', 'Open Games on the workbench. Play “Whose bones?”. Five right answers in a row.'),
 'K2': ('hammer', 'Hammer', 'Make a hammer, or put one on the table.'),
 'K3': ('jupiter', 'The planets through time', 'Open Explore. The planets through time. Jupiter.'),
 'K4': ('brush', 'Brush', 'Open Games on the workbench. Win a round of Brush.'),
 'K5': ('turtle_bone', 'Turtle Bone', 'Make a turtle bone, or put one on the table.'),
 'K6': ('deepsea', 'Life on Earth', 'Open Explore. Life on Earth. Food chains. Choose another place. The sea. The deep sea.'),
 'K7': ('fishing_line', 'Fishing Line', 'Make a fishing line, or put one on the table.'),
 'K8': ('bigger', 'Which is bigger?', 'Open Games on the workbench. Play “Which is bigger?”. Five right answers in a row.'),
 'K9': ('stone_oil_lamp', 'Stone Oil Lamp', 'Make a stone oil lamp, or put one on the table.'),
 'K10': ('rope', 'Rope', 'Make a rope, or put one on the table.'),
 'K11': ('fire', 'Keep the fire', 'Open Games on the workbench. Keep the fire until morning.'),
 'K12': ('quiet', 'Why is it so quiet?', 'Open Explore. Why is it so quiet? Open “They live under the ice”.'),
 'K13': ('bones', 'Whose bones?', 'Play “Whose bones?” again. Five right answers in a row.'),
 'K14': ('snow', 'Before people', 'Open Explore. Before people. Move the time to Snowball Earth.'),
 'V1': ('joke', 'Real or joke?', 'Open Games on the workbench. Play “Real or joke?”. Five right answers in a row.'),
 'V2': ('es_297475', 'Hide Mark', 'Make a hide mark, or put one on the table.'),
 'V3': ('tally_stick', 'Tally Stick', 'Make a tally stick, or put one on the table.'),
 'V4': ('road', 'Timeline', 'Open the Timeline. Go to about 25,000 BCE, into the snow.'),
 'V5': ('when', 'When is this?', 'Open Games on the workbench. Play “When is this?”. Five right answers in a row.'),
 'V6': ('ni_hide_ball', 'Hide Ball', 'Make a hide ball, or put one on the table.'),
 'V7': ('kalpana', 'Homes in space', 'Open Explore. Homes in space. Kalpana One.'),
 'V8': ('ni_thigh_spinning', 'Thigh Spinning', 'Make thigh spinning, or put it on the table.'),
 'V9': ('throw', 'Throw and catch', 'Open Games on the workbench. Win a round of Throw and catch.'),
 'V10': ('calendar', 'Your history', 'Open the Archive. Your history. Look at the tenth day.'),
 'V11': ('spin', 'Keep it turning', 'Open Games on the workbench. Win a round of Keep it turning.'),
 'V12': ('monarch', 'The animals', 'Open Explore. The animals. Monarch butterfly. How a life goes.'),
 'V13': ('spin', 'Keep it turning', 'Win another round of Keep it turning.'),
 'V14': ('joke', 'Real or joke?', 'Play “Real or joke?” again. Five right answers in a row.'),
 'V15': ('flute', 'Flute', 'Make a flute, or put one on the table.'),
 'V16': ('throw', 'Throw and catch', 'Win another round of Throw and catch.'),
 'O1': ('famous', 'Who is more famous?', 'Open Games on the workbench. Play “Who is more famous?”. Five right answers in a row.'),
 'O2': ('binding', 'Knotted Cord', 'Make a knotted cord, or put one on the table.'),
 'O3': ('item', 'The last footnote', 'Read about anything you have. Look at the very end.'),
 'O4': ('erav_22070', 'Paleolithic storyteller', 'Make a Paleolithic storyteller, or put one on the table.'),
 'O5': ('silent', 'Languages', 'Open Explore. Languages. Alive or silent.'),
 'O6': ('echo', 'Echo', 'Open Games on the workbench. Win a round of Echo.'),
 'O7': ('hello', 'Where do they say this?', 'Open Games on the workbench. Play “Where do they say this?”. Five right answers in a row.'),
 'O8': ('graph', 'Graph', 'Open the Graph. Press Whole graph.'),
 'O9': ('es_282494', 'Carved Bell', 'Make a carved bell, or put one on the table.'),
 'O10': ('ticker', 'The small ads', 'Read the news line at the bottom for a while.'),
 'O11': ('tallies', 'Tally Marks', 'Make tally marks, or put them on the table.'),
 'O12': ('famous', 'Who is more famous?', 'Play “Who is more famous?” again. Five right answers in a row.'),
 'O13': ('echo', 'Echo', 'Win another round of Echo.'),
 'O14': ('exp26_iron_tannin_ink', 'Iron Tannin Ink', 'Make iron tannin ink, or put some on the table.'),
 'O15': ('signal', 'The galaxy', 'Open Explore. The galaxy. Pick the signal that is farthest away.'),
 'O16': ('c_feather', 'Feather', 'Make a feather, or put one on the table.'),
 'O17': ('hello', 'Where do they say this?', 'Play “Where do they say this?” again. Five right answers in a row.'),
 'O18': ('when', 'When is this?', 'Play “When is this?” again. Five right answers in a row.'),
 'O19': ('journal', 'Journal', 'Open the Journal. Turn to the song.'),
 'O20': ('echo', 'Echo', 'Win one more round of Echo.'),
 'C1': ('connect', 'Connect', 'Open Games on the workbench. Connect the three homes.'),
 'C2': ('c_honeycomb', 'Honeycomb', 'Make a honeycomb, or put one on the table.'),
 'C3': ('tunnel', 'The journey through time', 'Open Settings. Replay the journey through time. Watch the walls.'),
 'C4': ('bigger', 'Which is bigger?', 'Play “Which is bigger?” again. Five right answers in a row.'),
 'C5': ('es_312433', 'Star Sign', 'Make a star sign, or put one on the table.'),
 'C6': ('milestones', 'Milestones', 'Open Milestones. Read the first line.'),
 'C7': ('brush', 'Brush', 'Win another round of Brush.'),
 'C8': ('copy', 'The saved games', 'Open Settings. Your game: save a copy, or open one.'),
 'C9': ('connect', 'Connect', 'Connect the three homes once more.'),
 'C10': ('landing', 'The very first page', 'Go back to the very first page, or open the game again.'),
}
def rows(l, n=None):
    out = []
    for i, r in enumerate(l):
        o = {'who': WHO[r['who']], 'ms': r.get('ms') or 0}
        if r.get('clip'): o['clip'] = r['clip']
        if r.get('say'): o['say'] = r['say']
        if (n, i) in CUES: o['cue'] = CUES[(n, i)]
        out.append(o)
    return out
beats = []
for b in src['beats']:
    beats.append({'n': b['n'], 'finds': b['finds'], 'kind': b['kind'][0], 'rows': rows(b['rows'], b['n']), **({'done': DONE[b['n']]} if b['n'] in DONE else {})})
    x = src['beats_extra'].get(str(b['n']))
    if x: n = b['n'] + .5; beats.append({'n': n, 'finds': b['finds'], 'kind': 'B', 'rows': rows(x, n)})
hints = src['hints']; keys = list(hints); clues = []
for c in src['clues']:
    what, name, way = LOOK[c['id']]; kind = {'Game': 'game', 'Ghép': 'craft', 'Xem': 'look'}[c['way']]
    if kind == 'craft': assert c['item_id'] == what, c['id']
    o = {'id': c['id'], 'finds': c['finds'], 'kind': kind, 'what': what, 'name': name, 'way': way, 'hint': hints[c['place']]}
    if c['say']: o['who'] = WHO[c['who']]; o['say'] = c['say']
    clues.append(o)
line = lambda l: {'who': WHO[l[-2]], 'say': l[-1]}
g, gl, rv = src['game_lines'], src['gate_lines'], src['revisit']
out = {'_note': 'Made by tools/story/build.py from the owner’s story file. Change it there or in that script.',
 'beats': beats, 'clues': clues,
 'gates': {WHO[k]: v for k, v in src['gates'].items()},
 'ambient': {k: [line(l) for l in v] for k, v in zip(('kip', 'vex', 'orra', 'creator'), src['ambient'].values())},
 'gameLines': dict(zip(('first', 'five', 'ten', 'twenty', 'lost', 'missed', 'record', 'won', 'again', 'tale'), (line(l) for l in g))),
 'gateLines': dict(zip(('kip:short', 'vex:short', 'orra:short', 'late', 'open', 'wait', 'copy', 'gift'), (line(l) for l in gl))),
 'revisit': {k: [l[1] for l in rv if WHO[l[0]] == k] for k in ('tock', 'vox', 'ama')},
 'tales': [{'days': d['after_days'], 'title': d['title'], 'rows': [{'who': WHO[l['who']], 'ms': 0, 'say': l['say']} for l in d['lines']]} for d in src['daily']],
 'pages': [
  {'id': 'kip', 'ask': 'Who knocked?', 'lines': [[3, 'Somebody under the ice knocks every night.'], [6, 'It is how they say goodnight.'], [9, 'One night, something else knocked back.']]},
  {'id': 'vex', 'ask': 'Is Vox still counting?', 'lines': [[3, 'The street there goes up and over.'], [7, 'Vex jumped before the count was done.'], [10, 'The count has stopped at nine.']]},
  {'id': 'orra', 'ask': 'What is the last line?', 'lines': [[4, 'Nobody there can write things down.'], [8, 'So they sing every name.'], [13, 'Only one name is missing.']]},
  {'id': 'creator', 'ask': 'Whose hand was it?', 'lines': [[2, 'All three carry the same mark.'], [4, 'All three know the same tune.'], [6, 'Somebody sat at this table before you.']]}],
 'starLines': {'kip': 'Somebody came here, and listened for a long time.', 'vex': 'Somebody was here when Vex jumped.', 'orra': 'Somebody stayed until the end of the song.'}}
json.dump(out, open('data/story/script.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
c = src['creator']
def ans(l): return [{'who': WHO[x['who']], 'say': x['say']} for x in l]
json.dump({'_note': out['_note'], 'arrive': rows(c['arrive']), 'questions': [{'q': q['q'], 'a': ans(q['a'])} for q in c['questions']], 'then': rows(c['then']),
 'endings': [{'id': {'Stay': 'stay', 'Go home': 'home', 'You choose': 'choose'}[e['id']], 'name': e['id'], 'say': [{'who': WHO[x['who']], 'say': x['say'], 'clip': x['clip'], 'ms': 0} for x in e['say']]} for e in c['endings']], 'gift': rows(c['gift'])},
 open('data/story/creator.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
CUE_VEX = {0: 'hush', 1: 'vex-in', 2: 'kip-in', 3: 'vox-in', 5: 'again', 7: 'orra-in', 9: 'land', 10: 'fall', 11: 'hush', 13: 'turns', 16: 'hug', 20: 'objects', 25: 'ready', 28: 'leave'}
CUE_ORRA = {0: 'hush', 1: 'kip-in', 2: 'orra-in', 3: 'vex-in', 4: 'ama-in', 5: 'names', 6: 'stop', 9: 'looks', 12: 'wave', 13: 'knot', 14: 'sing', 15: 'glow', 18: 'page', 19: 'objects', 27: 'leave'}
AT = {'Vex': (('ball', 600, 330), ('calendar', 1380, 728), ('chair', 1010, 690)), 'Orra': (('rope', 1162, 601), ('bell', 1480, 790), ('paper', 330, 636))}
PUZZLE = {'Vex': {'line': 'Throw it where he WILL be!', 'how': 'Pull back from the ball and let go.', 'miss': 'Lead him! Throw ahead!', 'won': 'He caught it. He did not turn round.'},
          'Orra': {'line': 'Put them in order.', 'how': 'Each piece begins where the last one ended.', 'miss': 'Follow the last note.', 'won': 'The ring closed.'}}
for h in src['homes'][1:]:
    cues = CUE_VEX if h['id'] == 'Vex' else CUE_ORRA; rs = rows(h['inside'])
    for i, c in cues.items(): rs[i]['cue'] = c
    obj = [{'id': i, 'x': x, 'y': y, 'choices': o['choices'], 'right': o['right'], 'say': o['say']} for (i, x, y), o in zip(AT[h['id']], h['objects'])]
    json.dump({'_note': out['_note'], 'inside': rs, 'objects': obj, 'again': [{'who': k, 'say': t} for k in (('vox',) if h['id'] == 'Vex' else ('ama',)) for t in out['revisit'][k]], 'puzzle': PUZZLE[h['id']]},
              open(f"data/story/home-{h['id'].lower()}.json", 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(beats), 'beats', len(clues), 'clues')
