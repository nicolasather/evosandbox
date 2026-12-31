import { EVENTS } from '@/lib/kardashev/deep';
import { ALARM, between, JOKES, freshJoke, jokeAt, lookAtBench, mayJoke, remarkOn, smallAlarm, watchBench } from '../funny';

test('a joke fits the year, and all of them come before one comes twice', () => {
  for (const year of [-3_300_000, -2_000_000, -300_000, -40_000, -9000, -3000, -500, 200, 1200, 1700, 1850, 1930, 1990, 2026, 2300, 6000, 700_000]) {
    const pool = JOKES.filter(j => j.a <= year && year <= j.z); expect(pool.length).toBeGreaterThan(14);
    const seen = new Set(pool.map((_, i) => jokeAt(year, i, 5)!.t)); expect(seen.size).toBe(pool.length);
  }
  for (const j of JOKES) { expect(j.a).toBeLessThan(j.z); expect(j.t.length).toBeLessThan(170); }
});
test('none is told twice while the years move on, and every time has its own', () => {
  const told = new Set<string>(), seen: string[] = []; for (let y = -3000; y < 2030; y += 75) seen.push(freshJoke(y, told, 3)!.t);
  expect(new Set(seen).size).toBe(seen.length); expect(JOKES.length).toBeGreaterThan(600);
  const now = JOKES.filter(j => j.a <= 1000 && 1000 <= j.z).length, one = new Set<string>(); for (let i = 0; i < now + 3; i++) expect(freshJoke(1000, one, 1)).toBeTruthy();
});
test('nothing is made fun of where people died', () => {
  for (const n of ['Vesuvius', 'Lisbon', 'The Shaanxi earthquake', 'The Indian Ocean wave', 'The Tōhoku wave', 'Krakatoa', 'Mount Pelée', 'Tambora']) {
    const e = EVENTS.find(q => q.n === n)!; expect(e).toBeDefined(); expect(mayJoke(e)).toBe(false); expect(remarkOn(e, 1)).toBeNull();
  }
  expect(remarkOn(EVENTS.find(q => q.n === 'Toba')!, 0)).toBeTruthy();
});
test('every kind of event has a name, and one that may be smiled at has a remark', () => {
  for (const e of EVENTS) { expect(ALARM[e.k]).toBeTruthy(); if (mayJoke(e)) expect(remarkOn(e, 3)).toBeTruthy(); }
});
test('an alarm is only what lies between two looks at the clock', () => {
  expect(between(EVENTS, -80_000, -45_000).map(e => e.y)).toEqual([-50_000, -74_000]);
  expect(between(EVENTS, -45_000, -45_000)).toEqual([]);
});
test('the bench is spoken of when it is quiet, stuck or on a roll, and not all the time', () => {
  let w = watchBench(10, 0, 0), g; const at = (made: number, failed: number, s: number) => { ({ w, gag: g } = lookAtBench(w, made, failed, s * 1000)); return g; };
  expect(at(10, 7, 101)).toBeNull(); expect(at(10, 8, 105)).toBe('fails'); expect(at(10, 30, 120)).toBeNull();
  expect(at(15, 30, 210)).toBe('streak'); expect(at(15, 30, 300)).toBeNull(); expect(at(15, 30, 380)).toBe('idle');
  expect(at(0, 0, 900)).toBeNull(); // started over
});
test('in the long quiet times there is always a little alarm that fits, marked as made up, and none twice', () => {
  for (const year of [-3_290_000, -2_500_000, -900_000, -50_000, -6000, 300, 1750, 1990, 2090, 2500, 60_000]) {
    const told = new Set<string>(); let n = 0; for (let e = smallAlarm(year, told, 7); e; e = smallAlarm(year, told, 7)) { expect(e.guess).toBe(true); expect(told.has(e.id)).toBe(false); expect(remarkOn(e, n)).toBeTruthy(); told.add(e.id); n++; }
    expect(n).toBeGreaterThan(1);
  }
});
