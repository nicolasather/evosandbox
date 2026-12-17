import rawDb from '@/data/db.json';
import processingJson from '@/data/processing.json';
import { Engine, STUCK_AFTER } from '@/lib/engine';
import { applyProcessing } from '@/lib/processing/overlay';
import { DROP_GRACE_MS, THROW_SPEED, isDrop, isPlayerAttempt } from '@/lib/sandbox/attemptOrigin';
import type { Db } from '@/lib/types';

const db = applyProcessing(rawDb as unknown as Db, processingJson as unknown as ProcessingDataT);
type ProcessingDataT = Parameters<typeof applyProcessing>[1];
const fresh = () => new Engine(db);

/** A bench with a few finds, and a supply of distinct pairs that make nothing (no recipe). */
function bench() {
  const e = fresh();
  for (let k = 0; k < 10; k++) {
    const held = e.inventory().map(n => n.id);
    let done = false;
    for (const a of held) { for (const b of held) {
      const rid = e.recipeOf([a, b]);
      if (rid && !e.has(rid) && e.isRecipeUnlocked(rid)) { e.combineMany([a, b]); done = true; break; }
    } if (done) break; }
    if (!done) break;
  }
  const ids = e.inventory().map(n => n.id);
  const misses: [string, string][] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i; j < ids.length; j++) {
    const pair: [string, string] = [ids[i], ids[j]];
    if (!e.recipeOf(pair)) misses.push(pair);
  }
  if (misses.length < 12) throw new Error('not enough empty pairs for the test: ' + misses.length);
  e.streak = 0;
  return { e, misses };
}

describe('STUCK_AFTER counts only attempts the player made by dragging', () => {
  it('keeps the existing threshold', () => {
    expect(STUCK_AFTER).toBe(4);
  });

  it('a miss from a player drag counts', () => {
    const { e, misses } = bench();
    e.combineMany(misses[0], { player: true });
    expect(e.streak).toBe(1);
    e.combineMany(misses[1]); // default: the player's own act
    expect(e.streak).toBe(2);
  });

  it('a miss from an autonomous collision never counts, however many there are', () => {
    const { e, misses } = bench();
    for (const m of misses.slice(0, 12)) e.combineMany(m, { player: false });
    expect(e.streak).toBe(0);
    expect(e.hintView().stuck).toBe(false);
  });

  it('autonomous misses do not add to a run of player misses', () => {
    const { e, misses } = bench();
    e.combineMany(misses[0]);
    e.combineMany(misses[1], { player: false });
    e.combineMany(misses[2], { player: false });
    expect(e.streak).toBe(1);
  });

  it('player misses reach STUCK_AFTER; autonomous ones in between change nothing', () => {
    const { e, misses } = bench();
    for (let i = 0; i < STUCK_AFTER - 1; i++) { e.combineMany(misses[i], { player: true }); e.combineMany(misses[i + 6], { player: false }); }
    expect(e.hintView().stuck).toBe(false);
    e.combineMany(misses[STUCK_AFTER - 1], { player: true });
    expect(e.streak).toBe(STUCK_AFTER);
    expect(e.hintView().stuck).toBe(true);
  });

  it('a discovery resets the counter', () => {
    const { e, misses } = bench();
    e.combineMany(misses[0]);
    e.combineMany(misses[1]);
    expect(e.streak).toBe(2);
    const before = e.order.length;
    let found = false;
    const ids = e.inventory().map(n => n.id);
    outer: for (const a of ids) for (const b of ids) {
      const rid = e.recipeOf([a, b]);
      if (rid && !e.has(rid) && e.isRecipeUnlocked(rid)) { found = e.combineMany([a, b]).status === 'new'; break outer; }
    }
    expect(found).toBe(true);
    expect(e.order.length).toBe(before + 1);
    expect(e.streak).toBe(0);
  });

  it('an autonomous collision that makes a discovery still resets the counter and is kept', () => {
    const { e, misses } = bench();
    e.combineMany(misses[0]);
    expect(e.streak).toBe(1);
    const ids = e.inventory().map(n => n.id);
    let status = '';
    outer: for (const a of ids) for (const b of ids) {
      const rid = e.recipeOf([a, b]);
      if (rid && !e.has(rid) && e.isRecipeUnlocked(rid)) { status = e.combineMany([a, b], { player: false }).status; break outer; }
    }
    expect(status).toBe('new');
    expect(e.streak).toBe(0);
  });

  it('an autonomous repeat of an already-known route is not a miss either', () => {
    const { e } = bench();
    e.combineMany(['stone', 'stone'], { player: false });
    expect(e.streak).toBe(0);
    e.combineMany(['stone', 'stone'], { player: true });
    expect(e.streak).toBe(1);
  });
});

describe('who made the meeting (the bench rules)', () => {
  const A = { id: 'a' }, B = { id: 'b' }, C = { id: 'c' };
  const stamps = (m: [object, number][]) => new Map<object, number>(m);

  it('the piece the player is holding makes it a player attempt', () => {
    expect(isPlayerAttempt([A, B], A, stamps([]), 1000)).toBe(true);
  });

  it('two pieces drifting with nothing held are autonomous', () => {
    expect(isPlayerAttempt([A, B], null, stamps([]), 1000)).toBe(false);
  });

  it('holding a different piece does not make other pieces meeting a player attempt', () => {
    expect(isPlayerAttempt([A, B], C, stamps([]), 1000)).toBe(false);
  });

  it('a piece set down a moment ago still counts, an old drop does not', () => {
    const m = stamps([[A, 1000]]);
    expect(isPlayerAttempt([A, B], null, m, 1000 + DROP_GRACE_MS - 1)).toBe(true);
    expect(isPlayerAttempt([A, B], null, m, 1000 + DROP_GRACE_MS)).toBe(false);
  });

  it('a throw is momentum; a slow release or a stopped pointer is a drop', () => {
    expect(isDrop(THROW_SPEED * 2, 0, true)).toBe(false);
    expect(isDrop(10, 10, true)).toBe(true);
    expect(isDrop(THROW_SPEED * 5, 0, false)).toBe(true); // the pointer had already stopped
  });
});
