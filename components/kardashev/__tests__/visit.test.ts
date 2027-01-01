import world from '@/data/earth/world.json';
import food from '@/data/life/food.json';
import { ANIMALS, factsAt, kinAt } from '@/lib/kardashev/story';
import { DEEP_ANIMALS, EVENTS } from '@/lib/kardashev/deep';
import { along, beside, extent, isScene, metres } from '../ground2d';
import { maskOf, paint, placeThen, plateOf, PLATES } from '../paleo';
import { bodyLines, clockFor, draws, habitatView, ofAnimal, ofCity, ofEvent, ofFact, ofKin } from '../visit';

describe('places one can go to', () => {
  it('every place has a ground that can be drawn, and lies on the Earth', () => {
    const all = [...[...ANIMALS, ...DEEP_ANIMALS].map(ofAnimal), ...EVENTS.map(ofEvent), ...[-3e6, -2.4e5].flatMap(y => kinAt(y).map(ofKin)), ...[-3e6, -2e4, 100, 1950].flatMap(y => factsAt(y, true).map(f => ofFact(f)!))];
    for (const v of all) { expect({ k: v.key, ok: isScene(v.scene) }).toEqual({ k: v.key, ok: true }); expect(Math.abs(v.p[0])).toBeLessThanOrEqual(90); expect(Math.abs(v.p[1])).toBeLessThanOrEqual(180); expect(v.text.length).toBeGreaterThan(10); }
    for (const f of [...world.facts, ...world.tales, ...world.deepFacts]) expect(isScene(f.s)).toBe(true);
  });
  it('never draws a city: it has a photograph, with its file and what it shows', () => {
    for (const [name, p] of Object.entries(world.cities as unknown as Record<string, [number, number]>)) {
      const v = ofCity({ id: 'city', label: 'Largest city', value: name, note: 'many people' }, p, 2027);
      expect({ name, draws: draws(v), photo: !!v.pic?.file && !!v.pic.caption && !!v.more }).toEqual({ name, draws: false, photo: true });
    }
    expect(draws(ofAnimal(ANIMALS[0]))).toBe(true);
  });
  it('has a photograph for every place of the food chains and webs that can still be seen', () => {
    for (const c of food.chains.filter(c => c.belt !== 'past')) expect({ id: c.id, ok: !!habitatView(`fc:${c.id}`)?.file }).toEqual({ id: c.id, ok: true });
    for (const w of ['kelp', 'savanna', 'wolves', 'arctic', 'reef', 'hellcreek']) expect({ w, ok: !!habitatView(`w:${w}`)?.caption }).toEqual({ w, ok: true });
    expect(habitatView('w:steppe')).toBeUndefined();
  });
  it('turns the clock to when an animal lived, and leaves it alone if it lives now', () => {
    const v = ofAnimal(ANIMALS.find(a => a.n === 'Woolly mammoth')!); expect(clockFor(v, -20000)).toBeNull(); const t = clockFor(v, 1900)!; expect(t).toBeGreaterThanOrEqual(v.from!); expect(t).toBeLessThan(v.to!);
    for (const a of [...ANIMALS, ...DEEP_ANIMALS]) for (const now of [-5e8, -1e6, 1700, 2025]) { const q = clockFor(ofAnimal(a), now); if (q !== null) { expect(q).toBeGreaterThanOrEqual(a.from); expect(q).toBeLessThan(a.gone); } }
  });
  it('compares with things of about that size', () => {
    expect(beside(3000).map(x => x.n)).toEqual(['Eiffel Tower', 'Burj Khalifa']); expect(beside(1.8)).toEqual([]); expect(along(180000).length).toBeGreaterThan(0);
    expect([metres(3000), metres(0.05), metres(1.75), metres(180000)]).toEqual(['3 km', '5 cm', '1.8 m', '180 km']);
    for (const e of EVENTS) if (e.f) { const x = extent({ fig: e.f }); expect(x.h).toBeGreaterThan(0); }
    expect(bodyLines({ w: '', p: [0, 0], s: ['s', 3], kg: 6000 })).toEqual(['3 m to the shoulder', '6 tonnes, as much as 86 people']);
  });
});
describe('the old map', () => {
  it('knows the plates of today, and moves nothing today', () => {
    expect([plateOf(40, -100), plateOf(-10, -55), plateOf(0, 20), plateOf(50, 10), plateOf(20, 78), plateOf(-25, 135), plateOf(-80, 0)]).toEqual(['NA', 'SA', 'AF', 'EU', 'IN', 'AU', 'AN']); expect(placeThen(40, -100, 0)).toEqual([40, -100]);
  });
  it('closes the Atlantic in the time of the dinosaurs, and keeps every place on the globe', () => {
    const far = (a: number[], b: number[]) => { const r = Math.PI / 180, s = Math.sin(a[0] * r) * Math.sin(b[0] * r) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.cos((a[1] - b[1]) * r); return Math.acos(Math.min(1, s)) / r; };
    const recife = [-8, -35], douala = [4, 9.7]; expect(far(recife, douala)).toBeGreaterThan(40); expect(far(placeThen(-8, -35, 200), placeThen(4, 9.7, 200))).toBeLessThan(9); // the corner of Brazil lay in the bend of Africa
    for (const age of [5, 66, 150, 250, 330, 420, 600]) for (let la = -85; la < 90; la += 17) for (let lo = -175; lo < 180; lo += 25) { const [a, b] = placeThen(la, lo, age); expect(Number.isFinite(a + b) && Math.abs(a) <= 90 && Math.abs(b) <= 180).toBe(true); }
  });
  it('paints land, sea and ice for every look', () => {
    const land = new Uint8Array(90 * 45); for (let y = 0; y < 45; y++) for (let x = 0; x < 90; x++) land[y * 90 + x] = (x > 40 && x < 55 && y > 12 && y < 32) || (x > 22 && x < 35 && y > 6 && y < 18) ? 1 : 0;
    const m = maskOf(land, 90, 45, 64, 32), out = new Uint8Array(64 * 32 * 4), share = (c: number) => out.filter((v, i) => i % 4 === c && v > 128).length / (64 * 32); expect(PLATES).toHaveLength(10);
    paint(250, 'dry', m, out); expect(share(0)).toBeGreaterThan(0.03); expect(share(0)).toBeLessThan(0.4); paint(680, 'snowball', m, out); expect(share(3)).toBeGreaterThan(0.95); paint(4500, 'lava', m, out); expect(share(0)).toBe(0);
  });
});
