import { aliveAt, crowdSure, crowdWords, fewAt, H, ofHeat, paintCrowd, partsAt, shareAt, spreadAt, toHeat, townsAt, W, YEARS } from '../crowd';

const at = (d: Uint8Array, lat: number, lon: number) => d[(Math.floor((lat + 90) * 2) * W + Math.floor((lon + 180) * 2)) * 2];
describe('the map of where people live', () => {
  it('shares out exactly as many people as there are, in every age', () => {
    for (const y of [...YEARS, -40_000, 1348, 1969, 2077, 9000]) { const all = aliveAt(y), sum = partsAt(y).reduce((a, p) => a + p.people, 0); expect(all).toBeGreaterThan(1000); expect(Math.abs(sum / all - 1)).toBeLessThan(1e-6); for (const p of partsAt(y)) expect(p.people).toBeGreaterThanOrEqual(0); }
  });
  it('begins in Africa, and puts most people in Asia today', () => {
    expect(shareAt(-3_000_000)[0]).toMatchObject({ n: 'Africa' }); for (const y of [-3_000_000, -2_500_000, -2_300_000]) expect(shareAt(y)[0].share).toBeGreaterThan(0.95);
    const now = shareAt(2025), share = (n: string) => now.find(q => q.n === n)?.share ?? 0; expect(share('South Asia')).toBeGreaterThan(0.2); expect(share('Africa')).toBeGreaterThan(0.15); expect(share('Africa')).toBeLessThan(0.22);
    expect(shareAt(2100)[0].n).toBe('Africa');
  });
  it('is hot where many live and dark where nobody does', () => {
    const d = paintCrowd(2025); expect(d).toHaveLength(W * H * 2); expect(at(d, 25, 85)).toBeGreaterThan(at(d, 60, 100)); expect(at(d, -80, 0)).toBe(0); expect(crowdWords(d, -80, 0)).toBe('Nobody lives here'); expect(crowdWords(d, 25, 85)).toMatch(/^About .* people to a square kilometre$/);
    const old = paintCrowd(-1_900_000); expect(at(old, 45, -100)).toBe(0); expect(at(old, -3, 35)).toBeGreaterThan(60); expect(crowdWords(old, -3, 35, true)).toMatch(/one person in|people to|person to/);
  });
  it('has nobody living on the sea before the guesses begin', () => { for (const y of [-2_000_000, 1500, 2025, 2099]) expect(partsAt(y).find(p => p.id === 'sea')?.people).toBe(0); expect(partsAt(2400).find(p => p.id === 'sea')?.people).toBeGreaterThan(1e6); });
  it('reads its own colours back, on both scales', () => { for (const few of [false, true]) for (const v of [0.01, 1, 20]) expect(ofHeat(toHeat(v, few), few)).toBeCloseTo(v, 6); expect(fewAt(-10_000)).toBe(true); expect(fewAt(1)).toBe(false); });
  it('says how sure it is about the past', () => { expect(crowdSure(2300)).toBe(''); expect(crowdSure(2060)).toBe(''); /* the page about fact and play says it for all of them */ expect(crowdSure(-50_000)).toMatch(/sketch/); expect(townsAt(-10_000)).toBe(0); expect(townsAt(2025)).toBe(1); });
  it('calls no land empty once people live everywhere', () => {
    expect(spreadAt(1000)).toBe(0); expect(spreadAt(2025)).toBe(1); expect(spreadAt(2850)).toBe(1); const d = paintCrowd(2850), gobi = [43, 105] as const, none = new Uint8Array(d.length);
    expect(crowdWords(d, ...gobi, false, spreadAt(2850), 'land')).not.toMatch(/Nobody/); expect(crowdWords(none, ...gobi, false, 1, 'land')).toBe('Only a few people, scattered far apart');
    expect(crowdWords(none, 0, -140, false, 1, 'sea')).toBe('Open sea'); expect(crowdWords(none, 45, -100, true, spreadAt(-1_900_000), 'land')).toBe('Nobody lives here');
  });
});
