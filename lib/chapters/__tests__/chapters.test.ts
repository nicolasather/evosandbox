import type { Discovery } from '@/lib/types';

/* The whole game, as players have it: the switches are read when the catalogue is put together, so they come first. */
process.env.NEXT_PUBLIC_EXPANSION_3255 = 'on'; process.env.NEXT_PUBLIC_ERA_RULE = 'on';
/* eslint-disable @typescript-eslint/no-require-imports */
const { AGE_MAJORS, AGES } = require('@/lib/ages') as typeof import('@/lib/ages');
const { Engine } = require('@/lib/engine') as typeof import('@/lib/engine');
const { STEPS } = require('@/lib/kardashev/barrow') as typeof import('@/lib/kardashev/barrow');
const { gameScale } = require('@/lib/kardashev/engine') as typeof import('@/lib/kardashev/engine');
const { CLUES } = require('@/lib/kardashev/quiet') as typeof import('@/lib/kardashev/quiet');
const { TRIALS } = require('@/lib/kardashev/trials') as typeof import('@/lib/kardashev/trials');
const { playDb } = require('@/lib/processing') as typeof import('@/lib/processing');
const { CHAPTERS, forgetChapter, inChapter } = require('..') as typeof import('..');

const ids: Map<string, Discovery> = new Map(playDb.nodes.map(n => [n.id, n]));
const raw = new Set(playDb.primitives);

describe('the places where a game can begin', () => {
  beforeEach(() => { window.localStorage.clear(); forgetChapter(); });
  it('the first chapter keeps the names of every old save', () => { expect(inChapter('evo.save')).toBe('evo.save'); expect(inChapter('evo.save', CHAPTERS[1])).toBe('evo.save@now'); });
  it.each(CHAPTERS.slice(1).map(c => [c.id, c] as const))('%s: everything in the bag exists and is there by the end of its first year', (_, c) => {
    for (const id of c.bag) { expect(ids.has(id)).toBe(true); expect(ids.get(id)!.ds).toBeLessThanOrEqual(c.year + 1); }
    expect(new Set(c.bag).size).toBe(c.bag.length);
  });
  it('from 2026 a hundred things in a row can be made, all of them new, and the first age is finished on the way', () => {
    const c = CHAPTERS[1]; window.localStorage.setItem('evo.chapter', c.id); forgetChapter();
    const e = new Engine(playDb, { scale: gameScale(), start: c });
    for (let i = 0; i < 100; i++) {
      const later = e.withinReach(true).filter(n => n.ds > c.year); expect(later.length).toBeGreaterThan(0);
      const n = later.find(x => e.world.isMajor(x.id)) ?? later[0], r = n.rec!.find(q => q.every(p => e.holds(p)) && e.recipeOf(q) === n.id)!; e.combineMany(r, { player: true });
    }
    expect(e.made).toBeGreaterThanOrEqual(100); expect(e.world.eraComplete('minds', e.found)).toBe(true);
  });
});

describe('lists that name things of the game', () => {
  it('every great find of the ages ahead is there and dated in its age', () => {
    expect(AGE_MAJORS.length).toBeGreaterThan(40);
    AGES.forEach((a, i) => { const next = AGES[i + 1]?.from ?? Infinity; for (const m of a.great) { const n = ids.get(m)!; expect(n && n.era === a.id && n.ds >= a.from && n.ds < next).toBe(true); expect(n.rec!.length).toBeGreaterThanOrEqual(4); } });
  });
  it('dangers have enough safeguards', () => { for (const t of TRIALS) { expect(t.items.filter(i => ids.has(i)).length).toBe(t.items.length); expect(t.items.length).toBeGreaterThan(t.need + 2); } });
  it('the inward scale and the silent sky point at real entries', () => { for (const s of STEPS) for (const i of s.items) expect(ids.has(i)).toBe(true); for (const c of CLUES) expect(ids.has(c.item) && !raw.has(c.item)).toBe(true); });
});
