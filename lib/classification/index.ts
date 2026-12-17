/* Item classification (pre-Gemini sprint).

   Four classes, as requested by the owner:
     real_world        technology, material or idea that exists or existed in human history
     future            a technology that does not exist yet but is plausibly projected (dated after REFERENCE_YEAR)
     speculative       fiction, never built, or unproven concepts; no claim that it can exist
     non_civilization  nature that no society made: raw organisms, body parts, primitives, natural phenomena

   Pure and offline: no network, no clock. The class is derived from fields that already exist in the data, then the
   owner's overrides (data/classification/overrides.json) win. Nothing here edits data/db.json. */

export const ITEM_CLASSES = ['real_world', 'future', 'speculative', 'non_civilization'] as const;
export type ItemClass = (typeof ITEM_CLASSES)[number];

/** The year the data was last reviewed. A dated item after this year is `future`. */
export const REFERENCE_YEAR = 2026;

export const ITEM_CLASS_LABEL: Readonly<Record<ItemClass, string>> = {
  real_world: 'Real-world',
  future: 'Future technology',
  speculative: 'Speculative technology',
  non_civilization: 'Non-civilization',
};

export const isItemClass = (v: unknown): v is ItemClass => typeof v === 'string' && (ITEM_CLASSES as readonly string[]).includes(v);

/** The default for an AI item whose class is missing or invalid: a made-up combination has no history behind it. */
export const DEFAULT_AI_ITEM_CLASS: ItemClass = 'speculative';

export interface ClassifiableNode {
  id: string;
  cat?: string;
  ds?: number;
  primitive?: boolean;
  artifactType?: string;
  tags?: readonly string[];
}

export interface ClassResult { itemClass: ItemClass; reason: string }

const SPECULATIVE_TAGS = new Set(['speculative', 'fictional_technology', 'fictional-tech', 'hypothetical']);
const FUTURE_TAGS = new Set(['future', 'future_technology']);
const NATURAL_ARTIFACT_TYPES = new Set(['plant', 'biological']);
const SPECULATIVE_ARTIFACT_TYPES = new Set(['unbuilt computing design']);

export type ClassOverrides = Readonly<Record<string, ItemClass>>;

/** Class of one static item. `overrides` (the owner's decisions) come first, then data-derived rules, then real_world. */
export function classifyNode(node: ClassifiableNode, overrides: ClassOverrides = {}): ClassResult {
  const o = overrides[node.id];
  if (o && isItemClass(o)) return { itemClass: o, reason: 'override' };
  const tags = node.tags ?? [];
  if (node.primitive) return { itemClass: 'non_civilization', reason: 'primitive' };
  if (node.cat === 'biology') return { itemClass: 'non_civilization', reason: 'category:biology' };
  if (node.artifactType && NATURAL_ARTIFACT_TYPES.has(node.artifactType)) return { itemClass: 'non_civilization', reason: `artifactType:${node.artifactType}` };
  if (tags.some(t => FUTURE_TAGS.has(t))) return { itemClass: 'future', reason: 'tag:future' };
  if (typeof node.ds === 'number' && node.ds > REFERENCE_YEAR) return { itemClass: 'future', reason: `dated:${node.ds}` };
  if (tags.some(t => SPECULATIVE_TAGS.has(t))) return { itemClass: 'speculative', reason: 'tag:speculative' };
  if (node.artifactType && SPECULATIVE_ARTIFACT_TYPES.has(node.artifactType)) return { itemClass: 'speculative', reason: `artifactType:${node.artifactType}` };
  return { itemClass: 'real_world', reason: 'default' };
}

/** Counts per class, for reports and tests. */
export function tallyClasses(classes: Iterable<ItemClass>): Record<ItemClass, number> {
  const t: Record<ItemClass, number> = { real_world: 0, future: 0, speculative: 0, non_civilization: 0 };
  for (const c of classes) t[c]++;
  return t;
}

/** Only real-world and non-civilization items belong to the historical record. Future and speculative items are the
 *  frontier: they are collectable but never move the historical era. */
export const isHistorical = (c: ItemClass): boolean => c === 'real_world';
export const countsForCivilizationIndex = (c: ItemClass): boolean => c !== 'non_civilization';
