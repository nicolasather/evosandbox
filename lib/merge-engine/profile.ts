import { GLOBAL_SCOPE, type Facet, type SemanticProfile, type SourceType } from './types';

/* Builds a Semantic Item Profile from whatever is known about an item (spec 3.4).
   One function for static, AI-made, user-made and imported items: the source only changes `sourceType` and which facets exist.
   Missing data never blocks a merge: the profile is just marked `partial` or `provisional`.
   Text written by a player is DATA about the item. It is clipped and kept in fields; it is never an instruction (spec 3.4). */

export interface ProfileInput {
  itemId: string;
  name: string;
  sourceType: SourceType;
  scopeId?: string;
  aliases?: readonly string[];
  userDefinition?: string;
  /** free facts: [facetType, value, provenance] */
  facts?: ReadonlyArray<readonly [string, string, string]>;
  related?: readonly string[];
  revision?: number;
  /** optional: 'partial' when the caller knows the data is thin */
  status?: SemanticProfile['status'];
}

const clip = (s: string, n: number) => s.replace(/\s+/g, ' ').trim().slice(0, n);

export function buildProfile(input: ProfileInput): SemanticProfile {
  const facets: Facet[] = [];
  const name = clip(input.name, 120) || input.itemId;
  const userDef = input.userDefinition ? clip(input.userDefinition, 600) : undefined;
  facets.push({ type: 'identity', value: name, confidence: 1, provenance: userDef ? 'user_definition' : 'name' });
  if (userDef) facets.push({ type: 'identity', value: userDef, confidence: 1, provenance: 'user_definition' });
  for (const [type, value, provenance] of input.facts ?? []) {
    const v = clip(value, 300);
    if (v) facets.push({ type: clip(type, 40) || 'other', value: v, confidence: provenance === 'inference' ? 0.6 : 0.9, provenance: clip(provenance, 40) });
  }
  const richness = facets.length - 1 - (userDef ? 1 : 0);
  const status = input.status ?? (userDef || richness >= 2 ? 'complete' : richness >= 1 ? 'partial' : 'provisional');
  return {
    itemId: input.itemId,
    scopeId: input.scopeId ?? GLOBAL_SCOPE,
    sourceType: input.sourceType,
    name,
    aliases: (input.aliases ?? []).map(a => clip(a, 120)).filter(Boolean).slice(0, 12),
    userDefinition: userDef,
    shortIdentity: userDef ?? clip(input.facts?.find(f => f[0] === 'identity')?.[1] ?? name, 200),
    facets,
    related: (input.related ?? []).map(r => clip(r, 80)).filter(Boolean).slice(0, 20),
    revision: Math.max(1, Math.floor(input.revision ?? 1)),
    status,
  };
}

/** The static node fields the game has (data/db.json). Only reads; static data is never written (D8). */
export interface StaticProfileNode {
  id: string;
  n?: string;
  cat?: string;
  era?: string;
  l1?: string;
  l2?: string;
  tags?: readonly string[];
}

export function profileFromStatic(node: StaticProfileNode, itemClass?: string): SemanticProfile {
  const facts: Array<readonly [string, string, string]> = [];
  if (node.l1) facts.push(['identity', node.l1, 'static_data']);
  if (node.l2) facts.push(['function', node.l2, 'static_data']);
  if (node.cat) facts.push(['domain', node.cat, 'static_data']);
  if (node.era) facts.push(['time', node.era, 'static_data']);
  if (itemClass) facts.push(['other', `item class: ${itemClass}`, 'classification']);
  const profile = buildProfile({ itemId: node.id, name: node.n ?? node.id, sourceType: 'static', facts, related: node.tags ?? [], revision: 1 });
  return profile;
}

/** AI-made items are immutable once ready (never renamed), so their revision stays 1. A future edit feature must raise it. */
export function profileFromAi(item: { id: string; name: string; itemClass?: string; familyName?: string }): SemanticProfile {
  const facts: Array<readonly [string, string, string]> = [];
  if (item.itemClass) facts.push(['other', `item class: ${item.itemClass}`, 'classification']);
  if (item.familyName) facts.push(['form', item.familyName, 'family']);
  return buildProfile({ itemId: item.id, name: item.name, sourceType: 'ai_generated', facts, revision: 1 });
}
