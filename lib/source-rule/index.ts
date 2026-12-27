import sourcesJson from '@/data/source-rule/sources.json';
import versionsJson from '@/data/source-rule/versions.json';
import { fitsInTime } from '../era-rule/window';
import type { Discovery } from '../types';

/* ============================================================================
   THE SOURCE RULE: a way of making "Clipper roast" uses an earlier roast and the
   thing that really is the source of "Clipper" (the clipper ship), not two other
   items that only share one of its words.

   data/source-rule/sources.json names, for each such first word, the items that
   are its source. A word with no row has no source item in the game yet: its
   items keep their old ways until one is added. To add a source: add the item to
   the game, then add its name to the row for that word.
   ========================================================================== */

export const SOURCES = sourcesJson as unknown as Record<string, string[]>;

/** The thing as it stood at one time ("1850s abacus"): data/source-rule/versions.json, by the name of the thing. */
const VERSIONS = versionsJson as unknown as Record<string, string[]>;

/** Items named "<word> <thing>" by the list formulas. Hand written items are never touched. */
const FORMULA = /^(spree\d*|mega|intg|r1\dp\d+)_/;
const WAYS = 4;
/** How many of the latest earlier things of the same kind a way may start from. */
const LATEST = 8;

export function splitName(n: string): [string, string] | null {
  const space = n.indexOf(' ');
  return space < 0 ? null : [n.slice(0, space), n.slice(space + 1).toLowerCase()];
}

export const isFormulaItem = (n: Discovery): boolean => FORMULA.test(n.id) && splitName(n.n) !== null;

const pair = (a: string, b: string) => (a <= b ? `${a} ${b}` : `${b} ${a}`);
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** Everything that can be made (item -> the round it first can be), using only the ways of the items `open` lets in. */
function closure(nodes: Discovery[], open: (n: Discovery) => boolean): Map<string, number> {
  const known = new Set(nodes.map(n => n.id));
  const done = new Map<string, number>();
  let waiting = nodes.filter(n => open(n));
  // things with no way of their own are the starting pieces
  for (const n of waiting) if (!n.rec.length) done.set(n.id, 0);
  waiting = waiting.filter(n => n.rec.length);
  for (let round = 1; waiting.length; round++) {
    const ready = waiting.filter(n => n.rec.some(r => r.every(i => done.has(i) || !known.has(i))));
    if (!ready.length) break;
    for (const n of ready) done.set(n.id, round);
    waiting = waiting.filter(n => !done.has(n.id));
  }
  return done;
}

/** `listed` is the same items with every way written for them, before the era rule took any out. */
export function applySourceRule(nodes: Discovery[], eraOrder: string[], listed: Discovery[] = nodes): Discovery[] {
  const rank = new Map(eraOrder.map((e, i) => [e, i]));
  // oldest first; a way only ever starts from a thing that stands earlier in this line, so no circle can form
  const line = nodes.map((_, i) => i).sort((a, b) => nodes[a].ds - nodes[b].ds || a - b);

  const byId = new Map(nodes.map(n => [n.id, n]));
  const byName = new Map<string, Discovery>();
  for (const i of line) {
    const n = nodes[i], key = n.n.toLowerCase();
    // the Span lists (es_) came later and do not remake the ways of older list items
    if (!n.hidden && !n.id.startsWith('es_') && !byName.has(key)) byName.set(key, n);
  }
  const usable = (result: Discovery, piece: Discovery) =>
    piece.id !== result.id && fitsInTime(result.ds, piece.id, piece.ds) && rank.get(piece.era)! <= rank.get(result.era)!;

  // what can be made without any list item: a source from this set can never wait on the thing it is a source for
  const independent = closure(nodes, n => !isFormulaItem(n));
  // the step at which each thing first becomes makeable in the game as it was
  const step = closure(nodes, () => true);
  const sourcesFor = (n: Discovery) => (SOURCES[splitName(n.n)![0]] ?? [])
    .map(s => byName.get(s.toLowerCase()))
    .filter((s): s is Discovery => !!s && !isFormulaItem(s) && usable(n, s) && (independent.has(s.id) || (step.get(s.id) ?? Infinity) < (step.get(n.id) ?? 0)));

  /** For every list item that can be remade: its sources and the things it may start from. */
  const plan: { at: number; sources: Discovery[]; starts: Discovery[] }[] = [];
  const earlier = new Map<string, Discovery[]>();
  for (const i of line) {
    const n = nodes[i];
    if (n.hidden || !isFormulaItem(n)) continue;
    const [, thing] = splitName(n.n)!;
    const kin = earlier.get(thing) ?? [];
    const sources = sourcesFor(n);
    if (sources.length) {
      const starts: Discovery[] = [];
      const plain = byName.get(thing);
      if (plain && !isFormulaItem(plain) && usable(n, plain) && independent.has(plain.id)) starts.push(plain);
      // the latest version of the thing that is close enough in time
      const version = (VERSIONS[thing] ?? []).map(id => byId.get(id)).filter((v): v is Discovery => !!v && usable(n, v) && independent.has(v.id)).sort((a, b) => b.ds - a.ds)[0];
      if (version) starts.push(version);
      const latest: Discovery[] = [];
      for (let k = kin.length - 1; k >= 0 && latest.length < LATEST; k--) if (usable(n, kin[k])) latest.push(kin[k]);
      const turn = latest.length ? hash(n.id) % latest.length : 0;
      starts.push(...latest.slice(turn), ...latest.slice(0, turn));
      if (starts.length) plan.push({ at: i, sources, starts });
    }
    earlier.set(thing, [...kin.slice(-4 * LATEST), n]);
  }

  // A pair of pieces answers once. Pairs written for another item stay that item's, even when its ways are remade:
  // the lists themselves must never claim one pair twice.
  const remade = new Set(plan.map(p => p.at));
  const owner = new Map<string, number>();
  const own = (list: Discovery[]) => list.forEach((n, i) => { for (const r of n.rec) if (r.length === 2) owner.set(pair(r[0], r[1]), i); });
  own(listed);
  own(nodes);
  /** Claims the pair for item `at`; false when it is another item's, or this item has it already. */
  const claimed = new Set<string>();
  const claim = (at: number, a: string, b: string): boolean => {
    const key = pair(a, b), held = owner.get(key);
    if (claimed.has(key) || (held !== undefined && held !== at)) return false;
    claimed.add(key);
    owner.set(key, at);
    return true;
  };
  nodes.forEach((n, i) => { if (!remade.has(i)) for (const r of n.rec) if (r.length === 2) claimed.add(pair(r[0], r[1])); });

  const out = nodes.slice();
  const startsOf = new Map(plan.map(p => [p.at, p.starts])), sourcesOf = new Map(plan.map(p => [p.at, p.sources]));
  const rewritten: { at: number; ways: string[][] }[] = [];
  for (const { at, sources, starts } of plan) {
    const ways: string[][] = [];
    const add = (from: Discovery, source: Discovery) => {
      if (ways.length < WAYS && from.id !== source.id && claim(at, from.id, source.id)) ways.push([from.id, source.id]);
    };
    // different starting things first, then every other combination
    for (let k = 0; k < Math.min(WAYS, starts.length); k++) add(starts[k], sources[k % sources.length]);
    for (const from of starts) for (const source of sources) add(from, source);
    rewritten.push({ at, ways });
  }

  // fewer than four logical ways: the old ones make up the number, those that use a source first
  for (const { at, ways } of rewritten) {
    const n = nodes[at];
    if (ways.length < WAYS) {
      const [word] = splitName(n.n)!;
      const good = new Set((SOURCES[word] ?? []).map(s => byName.get(s.toLowerCase())?.id));
      for (const r of [...n.rec].sort((a, b) => Number(b.some(i => good.has(i))) - Number(a.some(i => good.has(i))))) {
        if (ways.length >= WAYS) break;
        if (r.length !== 2 || claim(at, r[0], r[1])) ways.push(r);
      }
    }
    // very few are still short: two earlier things of the same kind
    const starts = startsOf.get(at)!;
    for (let a = 0; a < starts.length && ways.length < WAYS; a++) {
      for (let b = a + 1; b < starts.length && ways.length < WAYS; b++) {
        if (claim(at, starts[a].id, starts[b].id)) ways.push([starts[a].id, starts[b].id]);
      }
    }
    // the last gap is filled by three pieces: two earlier things and the source
    const sources = sourcesOf.get(at)!;
    for (let a = 0; a < starts.length && ways.length < WAYS; a++) {
      for (let b = a + 1; b < starts.length && ways.length < WAYS; b++) ways.push([starts[a].id, starts[b].id, sources[0].id]);
    }
    // a thing with a single earlier thing: an old way with that thing added to it
    for (const r of n.rec) {
      if (ways.length >= WAYS) break;
      if (!r.includes(starts[0].id)) ways.push([...r, starts[0].id]);
    }
    out[at] = { ...n, rec: ways };
  }
  return out;
}
