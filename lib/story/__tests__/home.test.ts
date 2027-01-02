import data from '@/data/story/home-kip.json';
import { getClip } from '@/lib/characters/clips';

it('acts only with clips that exist', () => { const no = data.inside.flatMap(r => ('clip' in r && r.clip && !getClip(r.clip) ? [r.clip] : [])); expect([...no, ...['idle-breathe', 'walk-hurry', 'emote-smile', 'guide-nod-correct'].filter(c => !getClip(c))]).toEqual([]); });
it('every thing in the house has one right answer among its choices', () => { for (const o of data.objects) expect(o.choices).toContain(o.right); });
