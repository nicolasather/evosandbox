import { Pace, type Verdict } from '../pace';

const run = (p: Pace, gaps: number[], ms: number): Verdict[] => { const out: Verdict[] = []; for (let t = 0, i = 0; t < ms; t += gaps[i % gaps.length], i++) { const v = p.tick(gaps[i % gaps.length]); if (v) out.push(v); } return out; };

describe('Pace', () => {
  it('sees a card that is far behind, though most of its pictures come quickly', () => { expect(run(new Pace(), [11, 11, 16, 330], 3000)[0]).toBe('far behind'); });
  it('gives a slightly slow machine a second look before it takes anything away', () => { const p = new Pace(); expect(run(p, [30], 1200)).toEqual([]); expect(run(p, [30], 1230)).toEqual(['behind']); });
  it('leaves a smooth one alone, and one stumble too', () => { expect(run(new Pace(), [16.7], 5000)).toEqual([]); const p = new Pace(); p.tick(250); expect(run(p, [16.7], 3000)).toEqual([]); });
  it('does not blame the card for a long stop of the page', () => { const p = new Pace(); expect(p.tick(4000)).toBeNull(); expect(run(p, [16.7], 3000)).toEqual([]); });
  it('says when there is room, and waits longer each time that proves wrong', () => {
    const p = new Pace(24, 4), wait = () => { let t = 0; while (p.tick(16.7) !== 'room') t += 16.7; p.tried(); return t; };
    const first = wait(); expect(run(p, [60], 1300)).toEqual(['far behind']); const second = wait(); expect(second).toBeGreaterThan(first * 2.5);
  });
});
