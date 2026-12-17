import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { multiKey } from '@/lib/processing/overlay';
import { markup } from '@/lib/glyphs';
import { createAiRuntime, AI_MIRROR_KEY } from '../client/runtime';
import { innerOf } from '../art/validateSvg';
import { makePayload } from '../testing/payloadFixture';

/* M5: runtime AI items inside the real engine and the real game data (playDb). */

const fresh = () => new Engine(playDb, { reactions: false });
const runtime = () => createAiRuntime({ storage: window.localStorage, fetchImpl: async () => { throw new Error('no network in this test'); } });

/** Two HELD items with no recipe (the case where the game would ask the AI). Every primitive pair has a recipe,
 *  so the engine first makes what the primitives make, then looks among what it holds. */
function failingPrimitivePair(e: Engine): [string, string] {
  const p = playDb.primitives;
  for (let i = 0; i < p.length; i++) for (let j = i; j < p.length; j++) e.combine(p[i], p[j]);
  const held = [...e.found];
  for (let i = 0; i < held.length; i++) for (let j = i; j < held.length; j++) {
    if (!e.recipeOf([held[i], held[j]])) return [held[i], held[j]];
  }
  throw new Error('no held pair without a recipe; pick another fixture');
}

function staticRecipeSnapshot(e: Engine): Map<string, string | null> {
  const m = new Map<string, string | null>();
  for (const n of playDb.nodes) for (const r of n.rec ?? []) m.set(multiKey(r), e.recipeOf([...r]));
  return m;
}

beforeEach(() => window.localStorage.clear());

describe('Engine.addRuntimeItem', () => {
  test('static + static still works and every static recipe is unchanged after AI items are added', () => {
    const e = fresh();
    const before = staticRecipeSnapshot(e);
    expect(before.size).toBeGreaterThan(60_000); // the game as played (playDb), all sizes
    const [a, b] = failingPrimitivePair(e);
    const ai = makePayload('s1', 'Test Kiln Bowl');
    expect(runtime().register(e, ai, a, b)).toBe(true);
    expect(staticRecipeSnapshot(e)).toEqual(before);
    expect(e.recipeOf(['stone', 'stone'])).toBe('sharp_stone'); // a real static recipe
    expect(['new', 'known']).toContain(e.combine('stone', 'stone').status);
    expect(e.db.nodes).toBe(playDb.nodes);
    expect(e.db.nodes.some(n => n.id === ai.id)).toBe(false); // catalogue and counts untouched
  });

  test('static + static with no recipe → AI item → it is made through the normal path and saved', () => {
    const e = fresh();
    const [a, b] = failingPrimitivePair(e);
    expect(e.combine(a, b).status).toBe('fail');
    const ai = makePayload('s2', 'Test Ember Pot');
    expect(runtime().register(e, ai, a, b)).toBe(true);
    const res = e.combine(a, b);
    expect(res.status).toBe('new');
    if (res.status !== 'new') return;
    expect(res.node.id).toBe(ai.id);
    expect(res.node.aiGenerated).toBe(true);
    expect(res.node.l1 + res.node.l2 + res.node.l3).toBe(''); // no description (D3)
    expect(res.node.visualArchetype).toBe(ai.model25d.archetype);
    expect(res.node.visualTint).toBe(ai.model25d.tint);
    expect(e.has(ai.id)).toBe(true);
    expect(e.triedPair(a, b)).toBe(false);                    // the earlier failure no longer says "tried before"
    expect(markup({ id: ai.id, vis: 'ai', cat: 'material' })).toBe(innerOf(ai.svg2d)); // its own drawing
  });

  test('AI + static and AI + AI combinations work', () => {
    const e = fresh();
    const rt = runtime();
    const [a, b] = failingPrimitivePair(e);
    const ai1 = makePayload('m1', 'Test Alpha Thing');
    rt.register(e, ai1, a, b);
    expect(e.combine(a, b).status).toBe('new');

    const other = playDb.primitives.find(p => !e.recipeOf([ai1.id, p]))!;
    const ai2 = makePayload('m2', 'Test Beta Thing', '21', null);
    expect(rt.register(e, ai2, ai1.id, other)).toBe(true);    // AI + static
    expect(e.combine(ai1.id, other).status).toBe('new');

    const ai3 = makePayload('m3', 'Test Gamma Thing', '34');
    expect(rt.register(e, ai3, ai1.id, ai2.id)).toBe(true);   // AI + AI
    const r3 = e.combine(ai2.id, ai1.id);                     // order does not matter
    expect(r3.status === 'new' && r3.node.id).toBe(ai3.id);
    expect(e.usesOf(ai1.id).sort()).toEqual([ai2.id, ai3.id].sort());
  });

  test('duplicates: same item or recipe twice changes nothing', () => {
    const e = fresh();
    const rt = runtime();
    const [a, b] = failingPrimitivePair(e);
    const ai = makePayload('d1', 'Test Twice Item');
    expect(rt.register(e, ai, a, b)).toBe(true);
    const r = e.addRuntimeItem({ id: ai.id, name: ai.name, archetype: 'vessel', family: 'earth', tint: null, recipes: [[b, a]] });
    expect(r.ok && r.added).toBe(false);
    expect(r.ok && r.recipesAdded).toBe(0);
    expect(e.runtimeItems()).toHaveLength(1);
    expect(e.get(ai.id)!.rec).toHaveLength(1);
  });

  test('a static recipe always wins; bad ids, taken names and unknown ingredients are refused', () => {
    const e = fresh();
    const owner = e.recipeOf(['stone', 'stone']);
    expect(e.addRuntimeItem({ id: 'ai-aaaaaaaaaaaaaaaa', name: 'Test X', archetype: 'blade', family: 'stone', tint: null, recipes: [['stone', 'stone']] }))
      .toEqual({ ok: false, reason: 'no_recipe' });
    expect(e.recipeOf(['stone', 'stone'])).toBe(owner);
    expect(e.addRuntimeItem({ id: 'sharp_stone', name: 'Test X', archetype: 'blade', family: 'stone', tint: null, recipes: [] }))
      .toEqual({ ok: false, reason: 'bad_id' });
    expect(e.addRuntimeItem({ id: 'ai-bbbbbbbbbbbbbbbb', name: playDb.nodes[0].n, archetype: 'blade', family: 'stone', tint: null, recipes: [['stone', 'wood']] }))
      .toEqual({ ok: false, reason: 'name_taken' });
    expect(e.addRuntimeItem({ id: 'ai-cccccccccccccccc', name: 'Test Y', archetype: 'blade', family: 'stone', tint: null, recipes: [['stone', 'ai-nothere0000000']] }))
      .toEqual({ ok: false, reason: 'no_recipe' });
    expect(e.runtimeItems()).toHaveLength(0);
  });

  test('an invalid payload registers nothing (engine, art and mirror unchanged)', () => {
    const e = fresh();
    const [a, b] = failingPrimitivePair(e);
    const good = makePayload('bad1', 'Test Bad Item');
    const rt = runtime();
    expect(rt.register(e, { ...good, svg2d: good.svg2d.replace('</svg>', '<script>x()</script></svg>') }, a, b)).toBe(false);
    expect(rt.register(e, { ...good, model25d: { ...good.model25d, archetype: 'nope' } }, a, b)).toBe(false);
    expect(rt.register(e, { ...good, name: '<b>x</b>' }, a, b)).toBe(false);
    expect(e.runtimeItems()).toHaveLength(0);
    expect(window.localStorage.getItem(AI_MIRROR_KEY)).toBeNull();
    expect(e.combine(a, b).status).not.toBe('error');
  });
});

describe('persistence after reload', () => {
  test('a new engine restores AI items from the mirror before loading the save', () => {
    const e1 = fresh();
    const rt1 = runtime();
    const [a, b] = failingPrimitivePair(e1);
    const ai1 = makePayload('p1', 'Test Saved One');
    rt1.register(e1, ai1, a, b);
    e1.combine(a, b);
    const other = playDb.primitives.find(p => !e1.recipeOf([ai1.id, p]))!;
    const ai2 = makePayload('p2', 'Test Saved Two', '23');
    rt1.register(e1, ai2, ai1.id, other);
    e1.combine(ai1.id, other);
    expect(window.localStorage.getItem(AI_MIRROR_KEY)).toContain(ai2.id);

    // "reload": new runtime + new engine, mirror first (AI + AI order resolved), then the save
    const e2 = fresh();
    expect(runtime().restore(e2)).toBe(2);
    expect(e2.load()).toBe(true);
    expect(e2.has(ai1.id) && e2.has(ai2.id)).toBe(true);
    expect(e2.recipeOf([other, ai1.id])).toBe(ai2.id);
    const again = e2.combine(ai1.id, other);
    expect(again.status).toBe('known');                       // route restored from the save's steps
  });

  test('without the mirror the save would lose AI items (why restore runs first)', () => {
    const e1 = fresh();
    const rt1 = runtime();
    const [a, b] = failingPrimitivePair(e1);
    const ai = makePayload('p3', 'Test Lost One');
    rt1.register(e1, ai, a, b);
    e1.combine(a, b);
    window.localStorage.removeItem(AI_MIRROR_KEY);
    const e2 = fresh();
    e2.load();
    expect(e2.has(ai.id)).toBe(false);
  });

  test('a corrupted or tampered mirror is ignored, never thrown on', () => {
    window.localStorage.setItem(AI_MIRROR_KEY, '{not json');
    expect(runtime().restore(fresh())).toBe(0);
    const ai = makePayload('t1', 'Test Tampered');
    window.localStorage.setItem(AI_MIRROR_KEY, JSON.stringify({ v: 1, items: [{ ...ai, svg2d: '<svg onload=x>' }], recipes: [{ a: 'stone', b: 'wood', result: ai.id }] }));
    const e = fresh();
    expect(runtime().restore(e)).toBe(0);
    expect(e.runtimeItems()).toHaveLength(0);
  });
});
