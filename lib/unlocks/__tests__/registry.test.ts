import { ALL_FEATURES, ERA_IDS, FEATURES, requirementText, ruleHolds, SWITCHED_OFF, unlockedFor } from '../registry';
import { parseUnlockMemory } from '../store';

describe('unlock rules', () => {
  it('opens nothing for a brand-new player', () => {
    expect(unlockedFor({ made: 0, eraIndex: 0 }).size).toBe(0);
  });

  it('opens the bench-side features by discoveries, one door at a time', () => {
    const at = (made: number) => unlockedFor({ made, eraIndex: 0 });
    const order = FEATURES.filter(f => f.rule.made !== undefined && !f.rule.era).sort((a, b) => a.rule.made! - b.rule.made!);
    order.forEach((f, i) => {
      expect(at(f.rule.made! - 1).has(f.id)).toBe(false);
      expect(at(f.rule.made!).size).toBe(i + 1); // nothing else opens with it
      expect(at(f.rule.made!).has(f.id)).toBe(true);
    });
    expect(order.map(f => f.id)).toEqual(['earth', 'archive', 'graph', 'journal', 'companion', 'collection', 'goals', 'timeline', 'explore', 'online']);
  });

  it('the Museum, Trade, Scenarios, Visitors and the questions are switched off: they never open and are nowhere listed', () => {
    const all = unlockedFor({ made: 9999, eraIndex: ERA_IDS.length - 1 });
    for (const id of ['museum', 'trade', 'events', 'visitors', 'minpath', 'quiz'] as const) {
      expect(SWITCHED_OFF.has(id)).toBe(true);
      expect(all.has(id)).toBe(false);
      expect(FEATURES.some(f => f.id === id)).toBe(false);
      expect(ALL_FEATURES.some(f => f.id === id)).toBe(true); // kept, to be switched on again
    }
  });

  it('gives the Explore button and the Online tab their own doors, well after the Earth', () => {
    const at = (made: number) => unlockedFor({ made, eraIndex: 0 });
    expect(at(5).has('earth')).toBe(true);
    expect(at(39).has('explore')).toBe(false);
    expect(at(40).has('explore')).toBe(true);
    expect(at(49).has('online')).toBe(false);
    expect(at(50).has('online')).toBe(true);
  });

  it('keeps the optional layer closed until its milestones', () => {
    expect(unlockedFor({ made: 0, eraIndex: ERA_IDS.indexOf('trade') }).has('eggs')).toBe(true);
    expect(unlockedFor({ made: 0, eraIndex: ERA_IDS.indexOf('metallurgy') }).has('eggs')).toBe(true);
    expect(unlockedFor({ made: 0, eraIndex: ERA_IDS.indexOf('agriculture') }).has('eggs')).toBe(false);
  });

  it('opens the rest era by era and never earlier', () => {
    const era = (id: string) => unlockedFor({ made: 0, eraIndex: ERA_IDS.indexOf(id as never) });
    expect(era('agriculture').has('world')).toBe(true);
    expect(era('fire').has('world')).toBe(false);
  });

  it('is chronological: the feature list never asks for an earlier era than the one before it', () => {
    let last = -1;
    for (const f of FEATURES) {
      if (f.rule.era === undefined) continue;
      const r = ERA_IDS.indexOf(f.rule.era as never);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
  });

  it('uses only real era ids, and every feature has a rule', () => {
    for (const f of FEATURES) {
      expect(f.rule.made !== undefined || f.rule.era !== undefined).toBe(true);
      if (f.rule.era) expect(ERA_IDS).toContain(f.rule.era);
    }
  });

  it('a late player has everything', () => {
    expect(unlockedFor({ made: 900, eraIndex: ERA_IDS.length - 1 }).size).toBe(FEATURES.length);
  });

  it('an empty rule always holds, an unknown era never does', () => {
    expect(ruleHolds({}, { made: 0, eraIndex: 0 })).toBe(true);
    expect(ruleHolds({ era: 'nope' }, { made: 99, eraIndex: 99 })).toBe(false);
  });

  it('says what is still needed', () => {
    const f = FEATURES.find(x => x.id === 'graph')!;
    expect(requirementText(f, id => id)).toBe('Make 12 discoveries');
    const m = FEATURES.find(x => x.id === 'world')!;
    expect(requirementText(m, id => `the ${id} era`)).toBe('Reach the agriculture era');
  });
});

describe('unlock memory', () => {
  it('survives garbage', () => {
    expect(parseUnlockMemory(null).told).toEqual([]);
    expect(parseUnlockMemory('{nope').opened).toEqual([]);
    expect(parseUnlockMemory('{"told":["graph",5],"opened":"x"}')).toEqual({ v: 1, told: ['graph'], opened: [] });
  });
});
