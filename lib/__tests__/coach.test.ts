import rawDb from '@/data/db.json';
import processingJson from '@/data/processing.json';
import { Engine, STUCK_AFTER } from '@/lib/engine';
import { applyProcessing } from '@/lib/processing/overlay';
import { INSIGHTS, insightFor } from '@/lib/processing/insights';
import type { ProcessingData } from '@/lib/processing/types';
import type { Db } from '@/lib/types';

const db = applyProcessing(rawDb as unknown as Db, processingJson as unknown as ProcessingData);
const fresh = () => new Engine(db);
describe('the one hint', () => {
  it('points the way for a piece of work: kind of find, kind of work, no piece, no recipe', () => {
    const e = fresh();
    const v = e.requestHint('sharp_stone');
    if ('error' in v) throw new Error(v.error);
    expect(v.text).toMatch(/hiding among your/i);
    expect(v.text).toMatch(/Smash/);
    expect(v.action).toBe('smash');
    expect(v.text).not.toMatch(/Try Smash on|Stone\./);
    expect(v).not.toHaveProperty('level');
    expect(v).not.toHaveProperty('ghost');
    expect(v).not.toHaveProperty('highlightId');
  });

  it('never names the target', () => {
    const e = fresh();
    const v = e.requestHint('sharp_stone');
    if ('error' in v) throw new Error(v.error);
    expect(v.text).not.toMatch(/sharp stone/i);
  });

  it('says an assembly is put together, and never names an ingredient', () => {
    const e = fresh();
    e.process('stone', 'smash');
    e.process('wood', 'smash');
    const v = e.requestHint('hafted_tool');
    if ('error' in v) throw new Error(v.error);
    expect(v.text).toMatch(/put together/i);
    for (const n of ['Stone', 'Stick', 'Fibre Strands']) expect(v.text).not.toContain(n);
  });

  it('does not change when asked again or after more misses', () => {
    const e = fresh();
    const first = e.requestHint();
    if ('error' in first) throw new Error(first.error);
    for (let i = 0; i < 6; i++) e.combineMany(['bone', 'bone']);
    const again = e.requestHint();
    if ('error' in again) throw new Error(again.error);
    expect(again.text).toBe(first.text);
    expect(again.targetId).toBe(first.targetId);
  });

  it('peekHint reads only: it opens nothing and changes no state', () => {
    const e = fresh();
    const v0 = e.getVersion();
    const peek = e.peekHint();
    expect(peek?.text).toMatch(/hiding among your/i);
    expect(e.hintView().targetId).toBeNull();
    expect(e.getVersion()).toBe(v0);
  });
});

describe('the coach', () => {
  it('says nothing while play is going well', () => {
    const e = fresh();
    expect(e.hintView().coach).toBeNull();
  });

  it('nudges toward hands when the player has only ever put things together', () => {
    const e = fresh();
    (e as unknown as { streak: number }).streak = STUCK_AFTER; // a run of pairs that made nothing
    const c = e.hintView().coach;
    expect(c).toMatch(/hands/i);
  });

  it('hints at techniques still to be found once hands have been tried, without naming one', () => {
    const e = fresh();
    e.process('stone', 'brush');
    e.process('fiber', 'smash');
    for (let i = 0; i < STUCK_AFTER + 1; i++) e.process('bone', 'brush');
    const c = e.hintView().coach;
    expect(c).toMatch(/ways of working/i);
    expect(c).not.toMatch(/cut|carve|twist|burn/i);
  });
});

describe('insights', () => {
  it('are all distinct, point at real materials, and name a property', () => {
    const ids = new Set(INSIGHTS.map(i => i.id));
    expect(ids.size).toBe(INSIGHTS.length);
    const known = new Set([...db.nodes.map(n => n.id), ...(db.states ?? []).map(s => s.id)]);
    for (const i of INSIGHTS) { expect(known.has(i.from)).toBe(true); expect(i.property).toBeTruthy(); expect(i.text.length).toBeGreaterThan(10); }
    expect(insightFor('stone', 'smash', 'done')).toBeDefined();
  });

  it('are noticed once, and are never a recipe', () => {
    const e = fresh();
    const r = e.process('stone', 'smash');
    expect(r.status === 'done' && r.insight?.property).toBe('brittle');
    const again = e.process('stone', 'smash');
    expect(again.status === 'nothing' && again.insight).toBeUndefined();
    for (const i of INSIGHTS) expect(i.text).not.toMatch(/[A-Z][a-z]+ \+ [A-Z]/);
  });

  it('are noticed on a refusal too — what a material is NOT is a fact about it', () => {
    const e = fresh();
    e.states.add('water'); e.bag.push('water');
    const r = e.process('water', 'smash');
    expect(r.status === 'nothing' && r.insight?.property).toBe('fluid');
  });

  it('survive a save and are not shown twice', () => {
    const store: Record<string, string> = {};
    (globalThis as unknown as { window: unknown }).window = { localStorage: {
      getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } } };
    try {
      const e = fresh();
      e.process('stone', 'smash');
      const g = fresh();
      expect(g.load()).toBe(true);
      expect(g.insightsSeen()).toContain('stone.smash.done');
      expect(g.knows('cut')).toBe(true);
      expect(g.takeReveals()).toEqual([]);
    } finally { delete (globalThis as unknown as { window?: unknown }).window; }
  });
});
