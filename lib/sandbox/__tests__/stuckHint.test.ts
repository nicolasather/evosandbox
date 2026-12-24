import { Engine } from '@/lib/engine';
import { gameScale } from '@/lib/kardashev/engine';
import { playDb } from '@/lib/processing';
import { pickNextStep } from '@/lib/sandbox/nextStep';
import { ALL_STAGES, STAGE_AT, STAGE_ORDER, stagesFor } from '@/lib/sandbox/stages';
import { stuckDelay, STUCK_AGAIN_MS, STUCK_HINT_FIRST_MS, STUCK_HINT_MS, STUCK_MISS_MS } from '@/lib/sandbox/stuckHint';
import { FEATURES } from '@/lib/unlocks/registry';

/** Do exactly what the step says. */
function follow(e: Engine, hands = true) {
  const s = pickNextStep(e, { hands });
  if (!s) return null;
  const before = e.found.size;
  if (s.action) e.process(s.items[0].id, s.action); else e.combineMany(s.items.map(n => n.id), { player: true });
  return { step: s, grew: e.found.size > before };
}

describe('when a player counts as stuck', () => {
  it('waits longest in the quiet, helps a newcomer sooner, and answers a row of misses almost at once', () => {
    expect(stuckDelay({ made: 9, misses: 0, dismissed: false })).toBe(STUCK_HINT_MS);
    expect(stuckDelay({ made: 0, misses: 0, dismissed: false })).toBe(STUCK_HINT_FIRST_MS);
    expect(stuckDelay({ made: 9, misses: 3, dismissed: false })).toBe(STUCK_MISS_MS);
    expect(stuckDelay({ made: 9, misses: 9, dismissed: true })).toBe(STUCK_AGAIN_MS);
  });
});

describe('the next step', () => {
  it('starts with a major invention, from two things a new player holds', () => {
    const e = new Engine(playDb);
    const s = pickNextStep(e, { hands: false })!;
    expect(s.action).toBeNull();
    expect(s.items.every(n => e.holds(n.id))).toBe(true);
    expect(e.isMajor(s.result.id)).toBe(true);
  });

  it('never asks for the hands while the techniques are not on screen', () => {
    const e = new Engine(playDb);
    for (let i = 0; i < 12; i++) { const r = follow(e, false)!; expect(r.step.action).toBeNull(); expect(r.grew).toBe(true); }
  });

  it('always works, and leads into the next era', () => {
    const e = new Engine(playDb);
    let i = 0;
    for (; i < 90 && e.currentEra().id === 'origins'; i++) expect(follow(e)!.grew).toBe(true);
    expect(e.currentEra().id).toBe('fire');
  });

  it('carries a player who follows every step to the last era without one wrong word', () => {
    const e = new Engine(playDb, { scale: gameScale(), hands: false });
    let i = 0;
    for (; i < 1500 && e.currentEra().id !== 'simulation'; i++) { const f = follow(e, e.found.size > 7); expect([f?.step.result.id, f?.grew]).toEqual([f?.step.result.id, true]); }
    expect(e.currentEra().id).toBe('simulation');
  }, 120_000);

  it('offers something else after one was sent away', () => {
    const e = new Engine(playDb);
    const a = pickNextStep(e)!, b = pickNextStep(e, { skip: new Set([a.result.id]) })!;
    expect(b.result.id).not.toBe(a.result.id);
  });

  it('a find made from a shown recipe counts as helped in the journal, one made alone does not', () => {
    const e = new Engine(playDb);
    e.combineMany(['stone', 'wood']);
    expect(e.journal().noHintPercent).toBe(100);
    const s = pickNextStep(e)!;
    e.noteShown(s.result.id);
    e.combineMany(s.items.map(n => n.id));
    expect(e.journal().noHintPercent).toBe(50);
  });
});

describe('the workspace fills up one thing at a time', () => {
  it('is empty at the start', () => { expect(stagesFor(0).size).toBe(0); });
  it('never brings two new things on the same discovery, counting the doors of the unlock registry too', () => {
    const at = [...STAGE_ORDER.map(id => STAGE_AT[id]), ...FEATURES.filter(f => f.rule.made && !f.rule.era).map(f => f.rule.made!)];
    // the title bar and the Earth tab in it arrive together on purpose
    expect(at.length - new Set(at).size).toBe(1);
    expect(STAGE_AT.topbar).toBe(FEATURES.find(f => f.id === 'earth')!.rule.made);
  });
  it('is complete for an advanced player', () => { expect(stagesFor(999)).toEqual(ALL_STAGES); });
});
