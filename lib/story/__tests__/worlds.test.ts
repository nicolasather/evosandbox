/** @jest-environment jsdom */
import { HAND, knocked, MERCY, SPOTS, STARS, wayTo, WORLDS } from '../worlds';
import { readStory, story, STORY_KEY } from '../store';
import kip from '@/data/story/home-kip.json';
import { getClip } from '@/lib/characters/clips';

describe('the three worlds', () => {
  const k = WORLDS[0];
  it('each has a home and five places, and nine traces make the hand', () => {
    expect(WORLDS.map(w => [w.id, w.finds, w.clues])).toEqual([['kip', 1500, 10], ['vex', 4000, 11], ['orra', 8000, 14]]);
    for (const w of WORLDS) { expect(w.places).toHaveLength(5); expect(SPOTS[w.id]).toHaveLength(6); }
    expect(STARS).toHaveLength(9); expect(HAND).toHaveLength(9);
  });
  it('the way opens with finds and clues together, or by itself a little later, never before', () => {
    expect(wayTo(k, 1499, 14, { visited: [] })).toBe('strange');
    expect(wayTo(k, 1500, 9, { visited: [] })).toBe('strange');
    expect(wayTo(k, 1500, 10, { visited: [] })).toBe('open');
    expect(wayTo(k, 1500 + MERCY, 0, { visited: [] })).toBe('open');
    expect(wayTo(k, 10, 0, { visited: ['kip'] })).toBe('seen');
  });
  it('hears long, short, short and nothing else', () => {
    const ok = (a: number[]) => knocked(a, kip.puzzle.gaps, kip.puzzle.slack);
    expect(ok([0, 700, 1050])).toBe(true); expect(ok([0, 850, 1120])).toBe(true);
    expect(ok([0, 350, 1050])).toBe(false); expect(ok([0, 400, 800])).toBe(false); expect(ok([0, 700])).toBe(false);
  });
});

describe('the visit to Kip', () => {
  it('uses only moves the crew knows, and every object has its right answer', () => {
    for (const r of kip.inside as { clip?: string }[]) if (r.clip) expect([r.clip, !!getClip(r.clip)]).toEqual([r.clip, true]);
    for (const o of kip.objects) expect(o.choices).toContain(o.right);
    expect(kip.inside.filter(r => 'say' in r)).toHaveLength(19);
  });
});

describe('the story save', () => {
  beforeEach(() => { window.localStorage.clear(); story._forget(); });
  it('remembers across a reload, once each', () => {
    story.find('kip-3'); story.find('kip-3'); story.visit('kip'); story._forget();
    expect(story.get()).toMatchObject({ v: 1, answered: [], visited: ['kip'], places: ['kip-3'] });
  });
  it('survives nonsense, and never touches another save', () => {
    window.localStorage.setItem('evo.sandbox.v1', 'mine'); window.localStorage.setItem(STORY_KEY, '{oops');
    expect(story.get().places).toEqual([]); story.find('orra-2'); story.clear();
    expect(window.localStorage.getItem('evo.sandbox.v1')).toBe('mine');
    expect(readStory({ places: ['kip-9', 4, 'vex-1', 'vex-1'], visited: 'x' })).toMatchObject({ v: 1, answered: [], visited: [], places: ['vex-1'] });
  });
});
