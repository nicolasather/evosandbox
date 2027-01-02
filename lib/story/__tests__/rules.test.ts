/** @jest-environment jsdom */
import { getClip } from '@/lib/characters/clips';
import { dueAt, dueBeat, found, isDue, lastRoad, road, toNextRoad, traces, upcoming } from '../rules';
import { BEATS, CLUES, cluesOf } from '../script';
import { SHOWS } from '../shows';
import { readStory, story, type StorySave, type WorldId } from '../store';
import { GAMES } from '../games/list';
import creator from '@/data/story/creator.json';
const HOMES: Record<number, WorldId> = { 6: 'kip', 9: 'vex', 12: 'orra' }, QUEST: Record<number, WorldId> = { 4: 'kip', 7: 'vex', 10: 'orra' };
/** plays from the first find to the last, one find a minute, looking for clues or not */
function play(clues: boolean, until = 11_000): { order: number[]; at: Record<number, number>; s: StorySave } {
  let s = readStory(null), now = 1e12; const order: number[] = [], at: Record<number, number> = {};
  for (let finds = 0; finds <= until; finds++) {
    now += 60_000; const w = { finds, now, crew: finds >= 60 ? ['kip', 'vex', 'orra'] : finds >= 20 ? ['kip', 'vex'] : ['kip'] };
    if (clues) for (const c of CLUES) if (isDue(c, s, w)) s = { ...s, clues: [...s.clues, c.id] };
    for (const k of ['kip', 'vex', 'orra'] as const) if (road(s, w, k) === 'open') { const n = Number(Object.keys(HOMES).find(x => HOMES[Number(x)] === k)); s = { ...s, visited: [...s.visited, k], beats: [...s.beats, n], lastFinds: finds, lastDark: now }; order.push(n); at[n] = finds; }
    const b = dueBeat(s, w); if (!b) continue; s = { ...s, beats: [...s.beats, b.n], lastFinds: finds, lastDark: b.kind === 'C' ? now : s.lastDark, ending: b.n === 16 ? 'stay' : null, quest: QUEST[b.n] ? { ...s.quest, [QUEST[b.n]]: finds } : s.quest }; order.push(b.n); at[b.n] = finds;
  }
  return { order, at, s };
}
test('a new game goes through every beat, once and in order', () => { const { order, at } = play(true); expect(order).toEqual(BEATS.map(b => b.n)); for (const b of BEATS) { expect(at[b.n]).toBeGreaterThanOrEqual(b.finds); expect(at[b.n] - b.finds).toBeLessThanOrEqual(b.n === 16 ? 200 : 120); } }); // ten clues of the last stretch are two short of the gate: the stars of the three worlds are the rest
test('without one clue and without one game the end is reached all the same', () => { const { order, at, s } = play(false); expect(order).toEqual(BEATS.map(b => b.n)); expect(s.clues).toEqual([]); expect(at[16]).toBeLessThanOrEqual(10_400); });
test('no home opens before its time, however many clues there are', () => { const s = { ...readStory(null), quest: { kip: 100 }, clues: cluesOf('kip').map(c => c.id) }; expect(road(s, { finds: 1499, now: 0, crew: [] }, 'kip')).toBe('far'); expect(road(s, { finds: 1500, now: 0, crew: [] }, 'kip')).toBe('open'); expect(road({ ...s, clues: [] }, { finds: 1500, now: 0, crew: [] }, 'kip')).toBe('short'); expect(road({ ...s, clues: [] }, { finds: 1700, now: 0, crew: [] }, 'kip')).toBe('open'); expect(road({ ...s, quest: {} }, { finds: 9000, now: 0, crew: [] }, 'kip')).toBe('far'); });
test('somebody with 3,000 finds gets the quest first, and the road opens 200 finds later at the latest', () => { const s = { ...readStory(null), quest: { kip: 3000 } }; expect(road(s, { finds: 3100, now: 0, crew: [] }, 'kip')).toBe('short'); expect(road(s, { finds: 3200, now: 0, crew: [] }, 'kip')).toBe('open'); });
test('60 clues, each with a way to it', () => {
  expect(CLUES).toHaveLength(60); const kinds = { game: 0, craft: 0, look: 0 }; for (const c of CLUES) kinds[c.kind]++; expect(kinds).toEqual({ game: 24, craft: 18, look: 18 });
  for (const c of CLUES) { expect(c.way.length).toBeGreaterThan(8); if (c.kind === 'game') expect(GAMES.some(g => g.id === c.what && g.from <= c.finds)).toBe(true); if (c.kind === 'craft') expect(SHOWS[c.id]).toBeDefined(); }
  for (const c of CLUES) { const before = CLUES.filter(x => x.what === c.what && x.finds < c.finds).map(x => x.id); expect(dueAt(c.what, { ...readStory(null), clues: before }, { finds: c.finds })?.id).toBe(c.id); }
});
test('everything the crew does in the story is something it can do', () => { const clips = [...BEATS.flatMap(b => b.rows.map(r => r.clip)), ...Object.values(SHOWS).map(q => q.clip), ...creator.endings.flatMap(e => e.say.map(r => r.clip))].filter(Boolean) as string[]; for (const c of clips) expect([c, !!getClip(c)]).toEqual([c, true]); });
test('free play: all is open from the first moment', () => { const s = readStory(null), w = { finds: 0, now: 1e12, crew: [], free: true }; expect(dueBeat(s, w)?.n).toBe(1); expect(road(s, w, 'orra')).toBe('open'); expect(lastRoad(s, w)).toBe(true); expect(upcoming({ ...s, beats: [1, 2, 3, 3.5, 4, 4.5, 5] })?.n).toBe(6); });
test('the last road counts clues and stars', () => { const s = { ...readStory(null), clues: cluesOf('creator').map(c => c.id) }; expect(found(s, 'creator')).toBe(10); expect(traces(s)).toBe(10); expect(toNextRoad({ ...readStory(null), quest: { kip: 1 } }, 1400)).toBe(100); });
test('a new game keeps what was left for the next one', () => { story.set({ ending: 'stay', gift: { item: 'bone', mark: 3 }, beats: [1, 2], clues: ['K1'] }); story.restart(); expect(story.get()).toMatchObject({ waiting: true, gift: { item: 'bone', mark: 3 }, beats: [], clues: [], ending: null }); });
