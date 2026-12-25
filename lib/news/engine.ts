import templatesFile from '@/data/news/templates.json';
import type { EraInfo, ItemInfo, NewsContext, NewsEvent, NewsGeo, NewsSnapshot } from './types';

/* WORLD NEWS / EVENT ENGINE.
   Pure and deterministic: `diffNews(prev, next, ctx, seed, seq)` turns what changed between two snapshots into news.
   Same inputs, same feed, on every machine. No clock, no network, no model call: wording comes from data/news/templates.json.
   News is storytelling only. It never changes recipes, resources or any gameplay number. */

export interface Templates {
  era_open: string[]; era_complete: string[]; milestone: string[];
  discovery_real_world: string[]; discovery_future: string[]; discovery_speculative: string[]; discovery_non_civilization: string[];
  index_milestone: string[]; frontier_first: string[]; ai_item: string[];
  /** what people do with a thing, by its category */
  people: Readonly<Record<string, string[]>>;
  /** from, to: years between which it makes sense; left out = always */
  world: { id: string; text: string; requires: string[]; from?: number; to?: number }[];
}
export const TEMPLATES: Templates = templatesFile as unknown as Templates;

/** Index milestones are reported every this many points. */
export const INDEX_STEP = 10;
/** At most this many discovery lines per diff: a burst of unlocks (a loaded save) becomes one summary, not a flood. */
export const MAX_DISCOVERIES_PER_DIFF = 5;

function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
const pick = <T,>(xs: readonly T[], key: string): T => xs[hash32(key) % xs.length];
/** The part of a sentence that stays the same whatever it is about. */
const frame = (t: string) => t.replace(/\{\w+\}/g, '').trim();
/** Like pick, but a sentence that was used lately has to wait. */
export function fresh(xs: readonly string[], key: string, recent: readonly string[]): string {
  const at = hash32(key) % xs.length; for (let i = 0; i < xs.length; i++) { const t = xs[(at + i) % xs.length], f = frame(t); if (!recent.some(r => r.includes(f))) return t; } return xs[at];
}
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export function emptySnapshot(): NewsSnapshot {
  return { unlocked: new Set(), openEras: new Set(), completeEras: new Set(), indexScore: 0 };
}

export function diffNews(prev: NewsSnapshot, next: NewsSnapshot, ctx: NewsContext, seed: string, startSeq: number, tpl: Templates = TEMPLATES, /** the latest headlines, the newest last */ before: readonly string[] = []): NewsEvent[] {
  const out: NewsEvent[] = [], lately = () => [...before.slice(-10), ...out.map(e => e.headline)];
  let seq = startSeq;
  const push = (e: Omit<NewsEvent, 'seq' | 'source'>) => out.push({ ...e, seq: seq++, source: 'template' });

  for (const id of next.openEras) {
    if (prev.openEras.has(id)) continue;
    const era = ctx.era(id);
    if (!era || era.index === 0) continue;
    push({ id: `era_open:${id}`, kind: 'era_open', eraId: id, headline: fill(pick(tpl.era_open, `${seed}:eo:${id}`), { era: era.name }) });
  }
  for (const id of next.completeEras) {
    if (prev.completeEras.has(id)) continue;
    const era = ctx.era(id);
    if (!era) continue;
    push({ id: `era_complete:${id}`, kind: 'era_complete', eraId: id, headline: fill(pick(tpl.era_complete, `${seed}:ec:${id}`), { era: era.name }) });
  }

  const added = [...next.unlocked].filter(id => !prev.unlocked.has(id)).map(id => ctx.item(id)).filter((x): x is ItemInfo => !!x);
  const frontierSeen = [...prev.unlocked].some(id => { const c = ctx.item(id)?.itemClass; return c === 'future' || c === 'speculative'; });
  let said = 0;
  let frontierDone = false;
  for (const it of added) {
    const isFrontier = it.itemClass === 'future' || it.itemClass === 'speculative';
    if (isFrontier && !frontierSeen && !frontierDone) {
      frontierDone = true;
      push({ id: 'frontier_first', kind: 'frontier_first', itemId: it.id, itemClass: it.itemClass, eraId: it.eraId, headline: fill(pick(tpl.frontier_first, `${seed}:ff`), { item: it.name }) });
      continue;
    }
    if (said >= MAX_DISCOVERIES_PER_DIFF) continue;
    said++;
    const geo: NewsGeo | undefined = ctx.geoOf?.(it.id);
    const major = it.ai ? undefined : ctx.majorOf?.(it.id);
    if (major) {
      push({
        id: `milestone:${it.id}`, kind: 'milestone', itemId: it.id, itemClass: it.itemClass, eraId: it.eraId, geo,
        headline: fill(fresh(tpl.milestone, `${seed}:m:${it.id}`, lately()), { item: it.name }), ...(major.detail ? { detail: major.detail } : {}),
      });
      continue;
    }
    const list = it.ai ? tpl.ai_item : tpl[`discovery_${it.itemClass}` as const];
    push({
      id: `discovery:${it.id}`, kind: it.ai ? 'ai_item' : 'discovery', itemId: it.id, itemClass: it.itemClass, eraId: it.eraId, geo,
      headline: fill(fresh(list, `${seed}:d:${it.id}`, lately()), { item: it.name }), ...(ctx.aboutOf?.(it.id) ? { detail: ctx.aboutOf(it.id) } : {}),
    });
  }
  if (added.length > said + (frontierDone ? 1 : 0) && said >= MAX_DISCOVERIES_PER_DIFF) {
    const more = added.length - said - (frontierDone ? 1 : 0);
    if (more > 0) push({ id: `discovery_more:${startSeq}`, kind: 'discovery', headline: `${more} more discoveries are added to the record.` });
  }

  const from = Math.floor(prev.indexScore / INDEX_STEP);
  const to = Math.floor(next.indexScore / INDEX_STEP);
  if (to > from) {
    const m = to * INDEX_STEP;
    push({ id: `index:${m}`, kind: 'index_milestone', headline: fill(pick(tpl.index_milestone, `${seed}:ix:${m}`), { score: m }) });
  }
  return out;
}

/** A background world event (weather, markets, outages). Model C: it depends on technologies REALLY unlocked (`requires`, all of them,
 *  with their whole chain), never on the Civilization Index or on how many items the player holds. Deterministic from the seed and the
 *  number of world events so far. Returns null when nothing fits. Narrative only: no gameplay effect. */
export function worldEvent(seed: string, n: number, valid: ReadonlySet<string>, seq: number, tpl: Templates = TEMPLATES, year?: number, told: readonly string[] = []): NewsEvent | null {
  const fit = tpl.world.filter(w => w.requires.length > 0 && w.requires.every(id => valid.has(id)) && (year === undefined || ((w.from ?? -Infinity) <= year && year <= (w.to ?? Infinity))));
  if (!fit.length) return null;
  const unsaid = fit.filter(w => !told.includes(w.text)), ok = unsaid.length ? unsaid : fit;
  const w = pick(ok, `${seed}:w:${n}`);
  return { id: `world:${w.id}:${n}`, kind: 'world', seq, headline: w.text, source: 'template' };
}

export type { EraInfo, ItemInfo };
