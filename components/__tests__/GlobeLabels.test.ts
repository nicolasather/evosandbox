import { placeLabel, type LabelBox } from '@/lib/world/overlay';

const overlap = (a: LabelBox, b: LabelBox) => a.x < b.x + b.w && a.x + a.w > b.x && a.y - a.h < b.y && a.y > b.y - b.h;

describe('globe place names', () => {
  it('never prints two names over each other, even when their places are the same point', () => {
    const placed: LabelBox[] = [];
    for (let i = 0; i < 5; i++) placeLabel(placed, 200, 200, 90, 800);
    placed.forEach((a, i) => placed.slice(i + 1).forEach(b => expect(overlap(a, b)).toBe(false)));
  });
  it('keeps a name inside the screen', () => {
    expect(placeLabel([], 780, 100, 90, 800).x).toBe(702);
    expect(placeLabel([], -30, 100, 90, 800).x).toBe(8);
  });
});
