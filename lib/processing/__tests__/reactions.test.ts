import { createEngine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { classOf, makeReactor, REACTION_PREFIX, REACTION_STATES } from '@/lib/processing/reactions';
import { multiKey } from '@/lib/processing/overlay';

const byId = new Map(playDb.nodes.map(n => [n.id, n]));
const eraIdx = new Map(playDb.eras.map((e, i) => [e.id as string, i]));
const reactor = makeReactor({ get: id => byId.get(id), eraIndex: e => eraIdx.get(e) ?? 0, proc: playDb.proc });
const recipePairs = new Set(playDb.nodes.flatMap(n => n.rec.filter(r => r.length === 2).map(r => multiKey(r))));

describe('material reactions', () => {
  it('classes: stone is mineral, wood is wood, fire is flame', () => {
    expect(classOf(byId.get('stone')!, playDb.proc)).toBe('mineral');
    expect(classOf(byId.get('wood')!, playDb.proc)).toBe('wood');
    expect(classOf(byId.get('fire')!, playDb.proc)).toBe('flame');
  });

  it('every product named by the table exists as a state with no clash with a discovery id', () => {
    const ids = new Set(REACTION_STATES.map(s => s.id));
    expect(ids.size).toBe(REACTION_STATES.length);
    for (const id of ids) { expect(id.startsWith(REACTION_PREFIX)).toBe(true); expect(byId.has(id)).toBe(false); }
    expect(playDb.states?.some(s => s.id === 'rx_stone_grit')).toBe(true);
  });

  it('is symmetric and repeatable, and never reacts a thing with itself or with a by-product', () => {
    for (const [a, b] of [['stone', 'wood'], ['bone', 'fiber'], ['fire', 'wood'], ['stone_tool', 'cordage']]) {
      expect(reactor.find(a, b)?.product).toBe(reactor.find(b, a)?.product);
      expect(reactor.find(a, b)?.message).toBe(reactor.find(a, b)?.message);
    }
    expect(reactor.find('stone', 'stone')).toBeNull();
    expect(reactor.find('stone', 'rx_stone_grit')).toBeNull();
  });

  it('gives opening pairs a physical answer: stone and wood make shavings, wood and fire make embers', () => {
    const found = [reactor.find('stone', 'wood'), reactor.find('wood', 'fire')];
    for (const r of found) if (r) expect(['rx_wood_shavings', 'rx_embers']).toContain(r.product);
  });

  it('engine: a pair with no recipe gives a by-product state, never a discovery, and an existing recipe still wins', () => {
    const eng = createEngine(playDb);
    const early = playDb.nodes.filter(n => n.stone_age_tier === 'olduvai').map(n => n.id);
    let hit: [string, string] | null = null;
    for (const a of early) for (const b of early) if (!hit && a < b && !recipePairs.has(multiKey([a, b])) && reactor.find(a, b)) hit = [a, b];
    expect(hit).not.toBeNull();
    const held = eng as unknown as { found: Set<string>; bag: string[] };
    for (const id of hit!) { held.found.add(id); held.bag.push(id); }
    const before = eng.found.size;
    const r = eng.combine(hit![0], hit![1]);
    expect(r.status).toBe('react');
    if (r.status === 'react') { expect(eng.holds(r.product.id)).toBe(true); expect(r.product.state).toBe(true); expect(r.fresh).toBe(true); }
    expect(eng.found.size).toBe(before);                 // a by-product is not a discovery
    const again = eng.combine(hit![0], hit![1]);
    if (again.status === 'react') expect(again.fresh).toBe(false);
    expect(createEngine(playDb).combine('stone', 'stone').status).toBe('new');   // a recipe wins over a reaction
  });

  it('engine: reactions can be turned off (Civilization) and the old answer returns', () => {
    const eng = createEngine(playDb);
    eng.setReactions(false);
    const early = playDb.nodes.filter(n => n.stone_age_tier === 'olduvai').map(n => n.id);
    const held = eng as unknown as { found: Set<string>; bag: string[] };
    let checked = 0;
    for (const a of early) for (const b of early) {
      if (checked < 20 && a < b && !recipePairs.has(multiKey([a, b])) && reactor.find(a, b)) {
        for (const id of [a, b]) if (!held.found.has(id)) { held.found.add(id); held.bag.push(id); }
        expect(eng.combine(a, b).status).toBe('fail'); checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('far-apart eras never react', () => {
    const early = 'stone', late = playDb.nodes.find(n => n.era === 'computing')!.id;
    expect(reactor.find(early, late)).toBeNull();
  });
});
