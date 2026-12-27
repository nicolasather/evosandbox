import '@/lib/expansion/envOn';
import cfg from '@/data/kardashev/config.json';
import { buildKardashev, kardashev, kOfWatts, wattsOf, yearAt, yearText, type KItem } from '../index';
import { kardashevModel } from '../static';
import { landmarksOf, LANDMARKS, levelsOf, missingFrom } from '../features';
import { roleOf, weigh, reason } from '../weigh';
import { liveK, madeBy } from '../live';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';

const m = kardashevModel();
const all = [...m.items.keys()];
const hist = [...m.items.values()].filter(i => i.itemClass !== 'future' && i.itemClass !== 'speculative').map(i => i.id);

describe('the scale', () => {
  test('every item of the shipped game raises it, and not by the same amount', () => {
    expect([...m.gain.values()].reduce((a, v) => Math.min(a, v), Infinity)).toBeGreaterThan(0);
    expect(new Set([...m.gain.values()].map(x => x.toPrecision(6))).size).toBeGreaterThan(100);
  });
  test('nothing held = the start; all real-world items = 0.73; everything = above it', () => {
    expect(kardashev(m, []).k).toBe(cfg.startK);
    expect(kardashev(m, hist).k).toBeCloseTo(0.73, 9);
    expect(kardashev(m, all).k).toBeGreaterThan(0.73);
    expect(kardashev(m, all).k).toBeCloseTo(m.maxK, 9);
  });
  test('no single item jumps the scale', () => { expect([...m.gain.values()].reduce((a, v) => Math.max(a, v), -Infinity)).toBeLessThan(0.03); });
  test('adding items re-fits: history still ends at 0.73, the ceiling rises, 1 and 2 can be passed', () => {
    const more = (n: number): KItem[] => Array.from({ length: n }, (_, i) => ({ id: `new_${i}`, era: i % 2 ? 'fire' : 'simulation', itemClass: i % 2 ? 'real_world' : 'future', weight: i % 2 ? 2 : 9 }));
    const grown = (n: number) => buildKardashev(m.eraIds, [...m.items.values(), ...more(n)], cfg);
    const a = grown(500);
    expect(kardashev(a, [...a.items.values()].filter(i => i.itemClass === 'real_world' || i.itemClass === 'non_civilization').map(i => i.id)).k).toBeCloseTo(0.73, 9);
    expect(a.maxK).toBeGreaterThan(m.maxK - 1e-6);   // held at the ceiling of 2: only rounding moves it
    expect(grown(4000).maxK).toBeGreaterThan(1);
    expect(grown(40000).maxK).toBeGreaterThan(2);
  });
  test('an era nobody configured still works, and an empty catalogue does not break', () => {
    const it = (id: string, era: string): KItem => ({ id, era, itemClass: 'real_world', weight: 1 });
    const x = buildKardashev(['origins', 'brand_new', 'simulation'], [it('a', 'origins'), it('b', 'brand_new'), it('c', 'simulation'), it('d', 'unlisted')], cfg);
    expect([...x.gain.values()].reduce((a, v) => Math.min(a, v), Infinity)).toBeGreaterThanOrEqual(0);
    expect(x.gain.get('b')).toBeGreaterThan(0);
    expect(kardashev(x, ['a', 'b', 'c', 'd']).k).toBeCloseTo(0.73, 9);
    expect(kardashev(buildKardashev([], [], cfg), []).k).toBe(cfg.startK);
  });
  test('watts and K are inverse', () => { expect(kOfWatts(wattsOf(0.73))).toBeCloseTo(0.73, 12); });
  test('gives the year of a level: read off history, then a forecast from the growth of energy use', () => {
    expect(yearAt(m, 0)).toEqual({ year: -3300000, forecast: false });
    expect(yearAt(m, 0.391).year).toBeLessThan(0);
    expect(Math.round(yearAt(m, 0.614).year)).toBe(1900);
    expect(yearAt(m, 0.73).forecast).toBe(false);
    const one = yearAt(m, 1), two = yearAt(m, 2);
    expect(one.forecast).toBe(true); expect(one.year).toBeGreaterThan(2600); expect(one.year).toBeLessThan(2800);
    expect(two.year - one.year).toBeCloseTo((10 * Math.LN10) / Math.log(1 + cfg.forecast.growthPerYear), 6);
    let last = -Infinity; for (let k = 0; k <= 2; k += 0.01) { const y = yearAt(m, k).year; expect(y).toBeGreaterThanOrEqual(last); last = y; }
    expect([yearText(-3300000), yearText(-12034), yearText(-2000), yearText(1903), yearText(2712)]).toEqual(['3.3 million BCE', '12,000 BCE', '2,000 BCE', '1900', '2700']);
  });
  test('key inventions weigh more than others, but the whole catalogue counts', () => {
    const era = [...m.items.values()].filter(i => i.era === 'electric' && i.itemClass === 'real_world');
    const sum = (f: (i: KItem) => boolean) => era.filter(f).reduce((s, i) => s + m.gain.get(i.id)!, 0);
    expect(sum(i => !!i.key) / sum(() => true)).toBeCloseTo(cfg.keyShare, 2);
  });
});

describe('what an item is worth', () => {
  const role = (name: string, cat = 'technology', itemClass: KItem['itemClass'] = 'real_world') => roleOf({ name, cat, itemClass });
  test('energy decides', () => {
    expect(role('Fire')).toBe('source'); expect(role('Steam engine')).toBe('source'); expect(role('Coal')).toBe('source');
    expect(role('Railway')).toBe('machine'); expect(role('Agriculture')).toBe('food'); expect(role('Needle', 'material')).toBe('tool');
    expect(role('Game engine', 'computing')).toBe('idea'); expect(role('Flute', 'culture')).toBe('culture');
    expect(role('3D printer', 'energy')).toBe('tool');
  });
  test('future items are judged by the size of what they run on', () => {
    expect(role('Self-cleaning clothes', 'engineering', 'future')).toBe('home'); expect(role('Orbital ring', 'engineering', 'future')).toBe('planet');
    expect(role('Mars elevator', 'engineering', 'future')).toBe('system'); expect(role('Dyson sphere', 'engineering', 'future')).toBe('star');
  });
  test('key technology and reach add to it; an override wins', () => {
    const x = { id: 'x', name: 'Needle', cat: 'material', itemClass: 'real_world' as const, key: 1, opens: 0 };
    expect(weigh({ ...x, key: 10 }).weight).toBeGreaterThan(weigh(x).weight);
    expect(weigh({ ...x, opens: 99 }).weight).toBeCloseTo(weigh(x).weight * 3, 9);
    expect(weigh(x, { x: 50 }).weight).toBe(50);
    expect(reason(weigh({ ...x, key: 10, opens: 14 }))).toBe('A tool or material, a major invention, opens 14 items');
  });
  test('fire outweighs an ordinary item of its era', () => { expect(m.gain.get('fire')!).toBeGreaterThan(5 * [...m.gain].filter(([i]) => m.items.get(i)!.era === 'fire').map(x => x[1]).sort((a, b) => a - b)[40]); });
});

describe('a slow start (owner, 27/12/2026)', () => {
  test('a hundred of the best finds before 8000 BCE stay under 0.05', () => {
    const early = playDb.nodes.filter(n => (n.ds ?? 0) <= -8000).map(n => m.gain.get(n.id) ?? 0).sort((a, b) => b - a);
    expect(early.slice(0, 100).reduce((a, b) => a + b, 0)).toBeLessThan(0.05);
  });
  test('birch wood is wood; what comes after Type II reaches past one star', () => {
    const role = (name: string) => roleOf({ name, cat: 'technology', itemClass: 'future' });
    expect([role('Birch desk'), role('Birch planet'), role('Post-Type-II Void-Crossing Ark')]).toEqual(['home', 'star', 'galaxy']);
  });
  test('evening out moves the shares, never the ends', () => {
    const list = [...m.items.values()];
    for (const spread of [0, 0.5, 1]) expect(buildKardashev(m.eraIds, list, { ...cfg, spread }).maxK).toBeCloseTo(2, 4);
  });
});

describe('landmarks', () => {
  test('all point at items that exist', () => {
    for (const l of LANDMARKS) expect([l.id, l.items.filter(i => !m.items.has(i))]).toEqual([l.id, []]);
  });
  test('making the item starts it, the scale builds it', () => {
    expect(landmarksOf(new Set(), 3).size).toBe(0);
    const has = new Set(['dyson_sphere']);
    expect(landmarksOf(has, 0.8).get('sphere')).toBeLessThan(0.1);
    expect(landmarksOf(has, 2).get('sphere')).toBe(1);
  });
  test('sliding back takes things away in their order, and never adds a light', () => {
    const e = new Engine(playDb); for (const n of [...playDb.nodes].sort((a, b) => a.ds - b.ds)) if (m.items.get(n.id)?.itemClass === 'real_world' && !e.found.has(n.id)) { e.found.add(n.id); e.order.push(n.id); }
    const l = liveK(e), then = (k: number) => kardashev(l.model, madeBy(l, k));
    expect(levelsOf(then(0.3)).electric).toBeLessThan(0.01); expect(levelsOf(then(0.3)).network).toBeLessThan(0.01);
    expect(missingFrom(then(0.3), l.state).slice(0, 3)).toEqual(['No satellites', 'No electric light', 'No factories']);
    expect(missingFrom(l.state, l.state)).toEqual([]);
    let last = -1; for (let k = 0; k <= l.state.k; k += l.state.k / 40) { const x = levelsOf(then(k)).electric; expect(x).toBeGreaterThanOrEqual(last - 1e-9); last = x; }
  });
});

test('a running game: the scale follows each discovery and can look back', () => {
  const e = new Engine(playDb);
  expect(liveK(e).state.k).toBeCloseTo(cfg.startK, 2);
  const before = liveK(e).state.k;
  e.combine('stone', 'stone');
  const l = liveK(e);
  expect(l.state.k).toBeGreaterThan(before);
  expect(liveK(e)).toBe(l);
  expect(madeBy(l, l.state.k)).toEqual(new Set(l.found));
  expect(madeBy(l, cfg.startK)).toEqual(new Set(playDb.primitives));
});
