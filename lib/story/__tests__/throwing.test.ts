import { CATCHES, solve, THROW, throwStep } from '../throwing';
test('the throw that is shown after three misses is caught, and aiming straight at him misses', () => {
  const fly = (vx: number, vy: number) => { const b = { x: THROW.from[0], y: THROW.from[1], vx, vy, t: 0 }; for (let i = 0; i < 900; i++) { const r = throwStep(b, 0.016); if (r !== 'flies') return r; } return 'out'; };
  const s = solve(THROW.from, THROW.goal, THROW.turn, 1.7)!;
  expect(fly(...THROW.sure as [number, number])).toBe('caught'); expect(fly(...s)).toBe('caught');
  const dx = THROW.goal[0] - THROW.from[0], dy = THROW.goal[1] - THROW.from[1], l = Math.hypot(dx, dy);
  expect(fly((dx / l) * 1.2, (dy / l) * 1.2)).toBe('out');
});
test('each place where he stands can be reached', () => { for (const c of CATCHES) expect([1.2, 1.5, 1.8, 2.1].some(v => solve(THROW.from, c.goal, THROW.turn, v) !== null)).toBe(true); });
