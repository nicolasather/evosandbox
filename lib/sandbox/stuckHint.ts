/* ============================================================================
   STUCK HINT (merge only) — which pieces to suggest when nothing new has been
   made for a while, and how to say it. Pure functions: no timers, no React.

   Timeline rule: suggest something from the era the player has reached; if that
   era has nothing ready, the nearest earlier era; only then a later one.
   A suggestion names the pieces, never what they make.
   ========================================================================== */
import type { Engine } from '../engine';

/** Nothing new for this long counts as stuck. */
export const STUCK_HINT_MS = 15_000;
/** How many recent suggestions are not repeated while others exist. */
const REMEMBER = 5;

export interface MergeIdea {
  /** What it would make (never shown). */
  result: string;
  /** Held pieces that make it. */
  ids: string[];
  names: string[];
}

/** `{x}` is the list of pieces ("Wood and Stone"). */
export const HINT_LINES: readonly string[] = [
  'How about trying {x}?',
  '{x} could be the case.',
  'What happens if you put {x} together?',
  'Maybe {x} have something to say to each other.',
  'Give {x} a go.',
  'Your ancestors might have tried {x}.',
  'Psst… {x}.',
  'Have you tried {x} yet?',
  '{x} look like a promising match.',
  'A hunch: {x}.',
  'Why not bring {x} together?',
  'Something is waiting between {x}.',
  'Try your luck with {x}.',
  'If I were you, I would try {x}.',
  '{x}: worth a shot.',
  'The next step might be {x}.',
  'Let {x} meet on the bench.',
  'Curious what {x} would make?',
  '{x} might surprise you.',
  'History suggests {x}.',
  'One idea: combine {x}.',
  'Stuck? {x} could get you moving.',
  'The bench is quiet. Try {x}.',
  'Somebody, long ago, put {x} together.',
  'Look again at {x}.',
  'There may be a discovery hiding in {x}.',
  'Experiment time: {x}.',
  'What about {x}?',
];

/** For a pair of the same thing; `{a}` is its name. */
export const SAME_LINES: readonly string[] = [
  'How about trying {a} with {a}?',
  'Two pieces of {a} could be the case.',
  'What if {a} met another {a}?',
  'Double up: {a} and {a}.',
  'Sometimes the answer is more {a}.',
  'Try {a} against itself.',
  'One {a} is not enough here. Use two.',
  'Psst… {a}, twice.',
];

export function joinNames(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

const pick = <T,>(list: readonly T[], rng: () => number): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** Every undiscovered result the player could merge right now, one entry per result and way in. */
function readyMerges(engine: Engine): { era: number; result: string; ids: string[] }[] {
  const eraIndex = new Map(engine.db.eras.map((e, i) => [e.id, i]));
  const out: { era: number; result: string; ids: string[] }[] = [];
  for (const n of engine.db.nodes) {
    if (n.hidden || engine.has(n.id) || !engine.isRecipeUnlocked(n.id) || engine.regionLocked(n.id)) continue;
    for (const r of n.rec ?? []) {
      // the pieces must be held, and this exact set must really make this entry
      if (r.every(i => engine.holds(i)) && engine.recipeOf(r) === n.id) out.push({ era: eraIndex.get(n.era) ?? 0, result: n.id, ids: r });
    }
  }
  return out;
}

/** One suggestion from the player's point on the timeline, or null when no merge is ready. */
export function pickMergeIdea(engine: Engine, recent: readonly string[] = [], rng: () => number = Math.random): MergeIdea | null {
  const all = readyMerges(engine);
  if (!all.length) return null;
  const now = engine.db.eras.findIndex(e => e.id === engine.currentEra().id);
  // 0 = this era, then earlier eras (nearest first), then later ones
  const rank = (era: number) => (era <= now ? now - era : engine.db.eras.length + era - now);
  const best = Math.min(...all.map(c => rank(c.era)));
  let pool = all.filter(c => rank(c.era) === best);
  // pairs are easier to act on than larger assemblies
  const smallest = Math.min(...pool.map(c => c.ids.length));
  pool = pool.filter(c => c.ids.length === smallest);
  const fresh = pool.filter(c => !recent.slice(-REMEMBER).includes(c.result));
  if (fresh.length) pool = fresh;
  // choose the result first, so an entry with many ways in is not favoured
  const result = pick([...new Set(pool.map(c => c.result))], rng);
  const way = pick(pool.filter(c => c.result === result), rng);
  return { result, ids: way.ids, names: way.ids.map(i => engine.get(i)!.n) };
}

/** A phrasing for this idea that differs from the last ones used. */
export function pickLine(idea: MergeIdea, used: readonly string[] = [], rng: () => number = Math.random): string {
  const same = idea.names.length === 2 && idea.ids[0] === idea.ids[1];
  const lines = same ? SAME_LINES : HINT_LINES;
  const fresh = lines.filter(l => !used.slice(-REMEMBER).includes(l));
  return pick(fresh.length ? fresh : lines, rng);
}

/** Split a phrasing into plain text and piece names, so names can be emphasised. */
export function lineParts(line: string, idea: MergeIdea): { text: string; name: boolean }[] {
  return line.split(/(\{x\}|\{a\})/).filter(Boolean).flatMap(part => {
    if (part === '{a}') return [{ text: idea.names[0], name: true }];
    if (part !== '{x}') return [{ text: part, name: false }];
    return idea.names.flatMap((n, i) => [
      ...(i ? [{ text: i === idea.names.length - 1 ? ' and ' : ', ', name: false }] : []),
      { text: n, name: true },
    ]);
  });
}
