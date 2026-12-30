import { LINES } from '../ground';
import { verge } from '../model';
import { SKIN } from '../skins';

describe('the road and what lies beside it', () => {
  const at = (road: number, yard = 0, deck = 0) => (d: number) => verge(d, { w: 3, road, yard, deck });
  it('the land stands higher than the road, whatever the road is made of', () => { for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8]) { expect(at(k)(0)).toBe(0); expect(at(k)(6.5)).toBeGreaterThan(0.2); } });
  it('a street has a kerb, a highway a ditch', () => { expect(at(6, 1)(3.1)).toBeCloseTo(0.17, 2); expect(at(7)(4.85)).toBeLessThan(-0.2); expect(at(7)(3)).toBe(0); });
  it('the net of the ground runs outwards without a gap', () => { let was = -1; for (const [a, b] of LINES) { const d = a * 3 + b; expect(d).toBeGreaterThanOrEqual(was); was = d; } });
  it('each surface has a place of its own', () => { expect(Object.values(SKIN)).toEqual(Array.from({ length: 28 }, (_, i) => i)); });
});
