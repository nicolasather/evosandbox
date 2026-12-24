import { stoneColour } from '../stoneColour';
const rgb = (s: string) => s.match(/\d+/g)!.map(Number);
it('a stone glows redder, then brighter, as it heats', () => {
  const [cold, red, white] = [0, .45, 1].map(h => rgb(stoneColour(h, null, 0)));
  expect(red[0] - red[2]).toBeGreaterThan(cold[0] - cold[2]);
  expect(white[1]).toBeGreaterThan(red[1]);
});
it('a facet turned to the light is lighter than one turned away, and no value leaves the range', () => {
  for (const end of [null, 'success', 'overheated', 'thermal-shock', 'underfired'] as const) for (const h of [-1, 0, .5, 2]) {
    const a = rgb(stoneColour(h, end, .3)), b = rgb(stoneColour(h, end, -.3));
    expect(a[0] + a[1] + a[2]).toBeGreaterThan(b[0] + b[1] + b[2]);
    for (const v of [...a, ...b]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(255); }
  }
});
