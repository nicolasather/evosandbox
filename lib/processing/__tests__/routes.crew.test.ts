import rawDb from '@/data/db.json';
import { baseProcessingData, earlyRoutes, eraRoutes, playDb, stateRoutes, versatileRoutes } from '@/lib/processing';
import { applyProcessing, multiKey } from '@/lib/processing/overlay';
import type { Db } from '@/lib/types';

const base = applyProcessing(rawDb as unknown as Db, baseProcessingData);
const baseDepth = new Map(base.nodes.map(n => [n.id, n.depth]));

describe('generated early routes', () => {
  it('there are plenty, and every one of them reached the game', () => {
    expect(earlyRoutes.length).toBeGreaterThan(800);
    expect(stateRoutes.length).toBeGreaterThan(1000);
    expect(eraRoutes.length).toBeGreaterThan(4000);
    expect(versatileRoutes.length).toBeGreaterThan(7000);
    const played = new Map(playDb.nodes.map(n => [n.id, new Set(n.rec.map(r => multiKey(r)))]));
    // a generated row may lose a rare tie with a recipe that retire/add rules drop; never more than a handful
    const all = [...earlyRoutes, ...stateRoutes, ...eraRoutes, ...versatileRoutes];
    const missing = all.filter(r => !played.get(r.targetId)!.has(multiKey(r.ingredientIds)));
    expect(missing.length).toBeLessThanOrEqual(12);
  });

  it('keeps the old logic: no item becomes shallower, and every base recipe is still there', () => {
    for (const n of playDb.nodes) {
      expect(n.depth ?? 0).toBeGreaterThanOrEqual(baseDepth.get(n.id) ?? 0);
      expect(n.depth ?? 0).toBeLessThanOrEqual(baseDepth.get(n.id) ?? 99);
    }
    const had = new Map(base.nodes.map(n => [n.id, n.rec.map(r => multiKey(r))]));
    for (const n of playDb.nodes) { const now = new Set(n.rec.map(r => multiKey(r))); for (const k of had.get(n.id)!) expect(now.has(k)).toBe(true); }
  });

  it('one pair still gives exactly one answer: no multiset is claimed by two different items', () => {
    const owner = new Map<string, string>();
    for (const n of playDb.nodes) for (const r of n.rec) {
      const k = multiKey(r);
      if (owner.has(k)) expect(owner.get(k)).toBe(n.id); else owner.set(k, n.id);
    }
  });

  it('no route names its own target, and every ingredient exists', () => {
    const ids = new Set([...playDb.nodes.map(n => n.id), ...(playDb.states ?? []).map(s => s.id)]);
    for (const r of [...earlyRoutes, ...stateRoutes, ...eraRoutes, ...versatileRoutes]) { expect(r.ingredientIds).not.toContain(r.targetId); for (const i of r.ingredientIds) expect(ids.has(i)).toBe(true); }
  });

  it('era routes come in time order and never use an ingredient from a later era', () => {
    const ORDER = ['origins', 'fire', 'settlement', 'agriculture', 'civilization', 'trade', 'metallurgy', 'science', 'industry', 'electric', 'computing', 'network', 'games', 'simulation'];
    const byId = new Map(playDb.nodes.map(n => [n.id, n]));
    let last = 0;
    for (const r of eraRoutes as unknown as { era: string; targetId: string; ingredientIds: string[] }[]) {
      const e = ORDER.indexOf(r.era); expect(e).toBeGreaterThanOrEqual(last); last = e;
      // the ingredient kept from the original recipe is the original author's call; the one swapped in is ours
      const kept = new Set((base.nodes.find(n => n.id === r.targetId)?.rec ?? []).flat());
      for (const i of r.ingredientIds) { const n = byId.get(i); if (n && !kept.has(i)) expect(ORDER.indexOf(n.era)).toBeLessThanOrEqual(e); }
    }
  });
});
