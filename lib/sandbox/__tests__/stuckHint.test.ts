import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { HINT_LINES, SAME_LINES, lineParts, pickLine, pickMergeIdea } from '@/lib/sandbox/stuckHint';

const fresh = () => new Engine(playDb);
const eraOf = (e: Engine, id: string) => e.db.eras.findIndex(x => x.id === e.get(id)!.era);

/** Make the first ready merge, `steps` times. */
function play(e: Engine, steps: number, check?: () => void) {
  for (let i = 0; i < steps; i++) {
    check?.();
    const n = e.db.nodes.find(n => !e.has(n.id) && e.isRecipeUnlocked(n.id) && n.rec.some(r => r.every(x => e.holds(x))));
    if (!n) return;
    e.combineMany(n.rec.find(r => r.every(x => e.holds(x)))!);
  }
}

describe('stuck hint: what to merge', () => {
  it('suggests held pieces that really make something new', () => {
    const e = fresh();
    play(e, 120, () => {
      const idea = pickMergeIdea(e)!;
      expect(idea).not.toBeNull();
      expect(idea.ids.every(i => e.holds(i))).toBe(true);
      expect(e.recipeOf(idea.ids)).toBe(idea.result);
      expect(e.has(idea.result)).toBe(false);
      expect(e.isRecipeUnlocked(idea.result)).toBe(true);
    });
  });

  it('stays on the current era while it has a ready merge', () => {
    const e = fresh();
    play(e, 200, () => {
      const now = e.db.eras.findIndex(x => x.id === e.currentEra().id);
      const hasNow = e.db.nodes.some(n => !n.hidden && !e.has(n.id) && eraOf(e, n.id) === now && e.isRecipeUnlocked(n.id)
        && n.rec.some(r => r.every(x => e.holds(x))));
      if (hasNow) expect(eraOf(e, pickMergeIdea(e)!.result)).toBe(now);
    });
  });

  it('does not repeat the previous suggestion while others exist', () => {
    const e = fresh();
    play(e, 20);
    const first = pickMergeIdea(e, [], () => 0)!;
    expect(pickMergeIdea(e, [first.result], () => 0)!.result).not.toBe(first.result);
  });

  it('is accepted by the engine as a discovery', () => {
    const e = fresh();
    const idea = pickMergeIdea(e)!;
    expect(e.combineMany(idea.ids).status).toBe('new');
  });
});

describe('stuck hint: wording', () => {
  const idea = { result: 'r', ids: ['wood', 'stone'], names: ['Wood', 'Stone'] };
  const say = (line: string, i = idea) => lineParts(line, i).map(p => p.text).join('');

  it('has many different phrasings', () => {
    expect(new Set([...HINT_LINES, ...SAME_LINES]).size).toBeGreaterThanOrEqual(30);
    HINT_LINES.forEach(l => expect(say(l)).toContain('Wood and Stone'));
  });

  it('words a pair of the same thing separately', () => {
    const twice = { result: 'r', ids: ['stone', 'stone'], names: ['Stone', 'Stone'] };
    expect(SAME_LINES).toContain(pickLine(twice));
    SAME_LINES.forEach(l => expect(say(l, twice)).not.toMatch(/\{/));
  });

  it('does not reuse a phrasing straight away', () => {
    const first = pickLine(idea, [], () => 0);
    expect(pickLine(idea, [first], () => 0)).not.toBe(first);
  });

  it('lists larger assemblies', () => {
    expect(say('{x}', { result: 'r', ids: ['a', 'b', 'c'], names: ['A', 'B', 'C'] })).toBe('A, B and C');
  });
});
