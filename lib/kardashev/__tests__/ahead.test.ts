import { barrowOf } from '../barrow';
import { heatOf } from '../heat';
import { held, trialsOf, TRIALS, waitingAt } from '../trials';

const all = new Set(TRIALS.flatMap(t => t.items)), of = (n: number) => new Set(TRIALS.slice(0, n).flatMap(t => t.items.slice(0, t.need)));
describe('the teenage years of a civilization', () => {
  it('the scale waits at the first open danger, loses nothing, and goes on when it is safe', () => {
    expect(held(0.5, 0, of(0))).toBe(0.5); expect(held(0.95, 0, of(0))).toBe(TRIALS[0].k); expect(held(0.95, 0, of(1))).toBe(TRIALS[1].k); expect(held(0.95, 0, of(3))).toBe(0.95); expect(held(2.5, 0, all)).toBe(2.5);
  });
  it('a world that began at Type I has them behind it', () => { expect(held(1.2, 1, of(0))).toBe(1.2); });
  it('says what is still missing', () => { expect(waitingAt(of(0))!.id).toBe('atom'); expect(waitingAt(all)).toBeNull(); expect(trialsOf(of(2)).filter(t => t.done)).toHaveLength(2); });
});
describe('waste heat', () => {
  it('is next to nothing today and full near Type I', () => { expect(heatOf(0.3).text).toBe('Next to nothing'); expect(heatOf(0.73).text).toBe('0.3%'); expect(heatOf(0.9).share).toBeLessThan(0.2); expect(heatOf(1)).toMatchObject({ share: 1 }); });
});
describe('the scale that goes inward', () => {
  it('climbs with the smallest thing that is held', () => { expect(barrowOf(new Set()).level).toBe('I'); expect(barrowOf(new Set(['crispr_cas9'])).level).toBe('II'); expect(barrowOf(new Set(['large_hadron_collider', 'crispr_cas9'])).level).toBe('VI'); expect(barrowOf(new Set(), 5).level).toBe('VI'); });
});
