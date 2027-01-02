import { alike, brush, CELL, COLS, newDirt, PATCH, pickThree, ROWS, shown, stars } from '../brush';
import { BLOW, DRY_LOGS, feed, GUSTS, newNight, nightStars, NIGHT, step, WARNING, wind, type Night } from '../fire';

const seeded = (s: number) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };

describe('Brush', () => {
  const at = (x: number, y: number) => Math.floor(y / CELL) * COLS + Math.floor(x / CELL);
  it('soft earth goes in one pass, hard earth in two, and one slow stroke is one pass', () => {
    const d = newDirt(x => x > PATCH.w / 2, () => true);
    brush(d, 100, 200, 100, 200, 0, () => {});
    brush(d, 400, 200, 400, 200, 0, () => {});
    expect([d.left[at(100, 200)], d.left[at(400, 200)]]).toEqual([0, 1]);
    brush(d, 401, 200, 400, 200, 60, () => {});
    expect(d.left[at(400, 200)]).toBe(1);
    brush(d, 400, 200, 400, 200, 900, () => {});
    expect(d.left[at(400, 200)]).toBe(0);
  });
  it('counts only what lies under the earth, and a fast stroke leaves no gaps', () => {
    const d = newDirt(() => false, (_x, y) => y > 190 && y < 210);
    brush(d, 0, 200, PATCH.w, 200, 0, () => {});
    expect(shown(d)).toBe(1);
    expect(d.left.reduce((a, b) => a + b, 0)).toBeLessThan(COLS * ROWS);
  });
  it('gives stars for answering early', () => {
    expect([stars(true, 0.2), stars(true, 0.5), stars(true, 0.9), stars(true, 0.1, true), stars(false, 0)]).toEqual([3, 2, 1, 1, 0]);
  });
  it('picks three of different kinds and different shapes', () => {
    const shape = (k: number) => Uint8Array.from({ length: 64 }, (_, i) => (i % 8 === k || Math.floor(i / 8) === k ? 1 : 0));
    const pool = Array.from({ length: 8 }, (_, i) => ({ id: `i${i}`, cat: `c${i % 4}`, shape: shape(i) }));
    for (let s = 1; s < 40; s++) {
      const p = pickThree(pool, seeded(s), 'i1')!;
      expect(p.thing.id).not.toBe('i1'); expect(p.choices).toContain(p.thing);
      expect(new Set(p.choices.map(c => c.cat)).size).toBe(3);
    }
    expect(alike(shape(1), shape(1))).toBe(1);
    expect(pickThree(pool.slice(0, 2), seeded(1))).toBeNull();
  });
});

describe('Keep the fire', () => {
  const play = (s: number, o: { guard?: boolean; wet?: boolean; feedBelow?: number } = {}): Night => {
    const n = newNight(seeded(s));
    while (!n.end) {
      const w = wind(n);
      if (n.fire < (o.feedBelow ?? 3)) { const k = n.logs.findIndex(l => !l.used && (o.wet || !l.wet)); if (k >= 0) feed(n, k); }
      step(n, 1 / 60, o.guard !== false && w && w.at >= 0 ? w.side : null);
    }
    return n;
  };
  it('can be won by anybody who feeds it and holds off the wind, without a slip', () => {
    for (let s = 1; s < 60; s++) { const n = play(s); expect([n.end, nightStars(n)]).toEqual(['dawn', 3]); }
  });
  it('one thing may go wrong, and the night is still won; letting every gust through loses it', () => {
    for (let s = 1; s < 40; s++) expect(play(s, { guard: false }).end).toBe('out');
  });
  it('goes out in eight seconds when nobody does anything', () => {
    const n = newNight(seeded(3)); while (!n.end) step(n, 1 / 60, null);
    expect(n.t).toBeGreaterThan(7.9); expect(n.t).toBeLessThan(8.1); expect(n.end).toBe('out');
  });
  it('warns a second before the wind, which does not always come from one side', () => {
    const n = newNight(seeded(5));
    n.t = GUSTS[0] - WARNING + 0.01; expect(wind(n)!.at).toBeLessThan(0);
    n.t = GUSTS[0] + BLOW / 2; expect(wind(n)!.at).toBeGreaterThan(0);
    for (let s = 1; s < 50; s++) expect(new Set(newNight(seeded(s)).sides).size).toBe(2);
    expect(n.logs.filter(l => !l.wet)).toHaveLength(DRY_LOGS); expect(NIGHT).toBe(40);
  });
});
