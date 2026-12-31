import type { Discovery } from '@/lib/types';

/* The whole game, as players have it: the switches are read when the catalogue is put together, so they come first. */
process.env.NEXT_PUBLIC_EXPANSION_3255 = 'on'; process.env.NEXT_PUBLIC_ERA_RULE = 'on';
/* eslint-disable @typescript-eslint/no-require-imports */
const { AGE_MAJORS, AGES } = require('@/lib/ages') as typeof import('@/lib/ages');
const { STEPS } = require('@/lib/kardashev/barrow') as typeof import('@/lib/kardashev/barrow');
const { IDEAS, SEARCHES } = require('@/lib/kardashev/quiet') as typeof import('@/lib/kardashev/quiet');
const { TRIALS } = require('@/lib/kardashev/trials') as typeof import('@/lib/kardashev/trials');
const { playDb } = require('@/lib/processing') as typeof import('@/lib/processing');

const ids: Map<string, Discovery> = new Map(playDb.nodes.map(n => [n.id, n]));
const raw = new Set(playDb.primitives);

describe('lists that name things of the game', () => {
  it('every great find of the ages ahead is there and dated in its age', () => {
    expect(AGE_MAJORS.length).toBeGreaterThan(40);
    AGES.forEach((a, i) => { const next = AGES[i + 1]?.from ?? Infinity; for (const m of a.great) { const n = ids.get(m)!; expect(n && n.era === a.id && n.ds >= a.from && n.ds < next).toBe(true); expect(n.rec!.length).toBeGreaterThanOrEqual(4); } });
  });
  it('dangers have enough safeguards', () => { for (const t of TRIALS) { expect(t.items.filter(i => ids.has(i)).length).toBe(t.items.length); expect(t.items.length).toBeGreaterThan(t.need + 2); } });
  it('the inward scale and the silent sky point at real entries', () => { for (const s of STEPS) for (const i of s.items) expect(ids.has(i)).toBe(true); for (const c of [...IDEAS, ...SEARCHES]) if (c.item) expect(ids.has(c.item) && !raw.has(c.item)).toBe(true); });
});
